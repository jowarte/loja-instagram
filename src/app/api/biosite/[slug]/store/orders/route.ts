import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generatePixEmvPayload, parseStoreSettings } from "@/lib/bioflow/storeUtils";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();

    const site = await prisma.bioSite.findUnique({ where: { slug } });
    if (!site) return NextResponse.json({ error: "Loja não encontrada." }, { status: 404 });

    const settings = parseStoreSettings(site.storeSettings);
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
    }

    const subtotal = Number(body.subtotal || 0);
    const shippingCost = Number(body.shippingCost || 0);
    const discountAmount = Number(body.discountAmount || 0);
    const total = Math.max(0, Number((subtotal - discountAmount + shippingCost).toFixed(2)));
    const depositPct = settings.depositEnabled ? Number(settings.depositPercent || 50) : 0;
    const depositAmount = depositPct > 0 ? Number(((total * depositPct) / 100).toFixed(2)) : 0;
    const chargeAmount = depositAmount > 0 ? depositAmount : total;
    const orderNumber = `PED-${Date.now().toString().slice(-6)}`;
    const paymentMethod = String(body.paymentMethod || "PIX").toUpperCase();

    const order = await prisma.bioStoreOrder.create({
      data: {
        bioSiteId: site.id,
        orderNumber,
        customerName: String(body.customerName || "Cliente").trim(),
        customerPhone: String(body.customerPhone || "").replace(/\D/g, ""),
        customerEmail: body.customerEmail ? String(body.customerEmail).trim() : null,
        customerCep: body.customerCep ? String(body.customerCep).replace(/\D/g, "") : null,
        customerAddress: body.customerAddress ? String(body.customerAddress).trim() : null,
        deliveryType: String(body.deliveryType || "Entrega"),
        shippingMethod: body.shippingMethod ? String(body.shippingMethod) : null,
        shippingCost,
        paymentMethod,
        paymentStatus: "PENDING",
        status: "NEW",
        items: JSON.stringify(items),
        subtotal,
        discountAmount,
        couponCode: body.couponCode ? String(body.couponCode).toUpperCase() : null,
        giftName: body.giftName ? String(body.giftName) : null,
        total,
        depositAmount,
        orderSource: body.orderSource ? String(body.orderSource) : "Direto",
        notes: body.notes ? String(body.notes) : null,
      },
    });

    // Incrementa uso do cupom se aplicado
    if (body.couponCode) {
      await prisma.bioStoreCoupon
        .updateMany({
          where: { bioSiteId: site.id, code: String(body.couponCode).toUpperCase() },
          data: { usedCount: { increment: 1 } },
        })
        .catch(() => {});
    }

    // Gera PIX EMV dinâmico com valor exato (ou entrada 50%)
    let pixPayload = "";
    if (site.pixKey) {
      pixPayload = generatePixEmvPayload({
        pixKey: site.pixKey,
        merchantName: site.businessName || site.name,
        amount: chargeAmount,
        txid: orderNumber,
      });
    }

    // Integração Mercado Pago Checkout Pro (se configurado na loja)
    let externalPayUrl: string | null = null;
    if (paymentMethod === "MERCADO_PAGO" && settings.mercadoPagoAccessToken) {
      try {
        const origin = req.nextUrl.origin;
        const mpRes = await fetch("https://api.mercadopago.com/checkout/preferences", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${settings.mercadoPagoAccessToken.trim()}`,
          },
          body: JSON.stringify({
            external_reference: order.id,
            notification_url: `${origin}/api/biosite/webhooks/payment?siteId=${site.id}`,
            items: [
              {
                title: `${depositAmount > 0 ? `Entrada (${depositPct}%) ` : ""}Pedido ${orderNumber} — ${site.businessName || site.name}`,
                quantity: 1,
                currency_id: "BRL",
                unit_price: chargeAmount,
              },
            ],
            back_urls: {
              success: `${origin}/biosite/${slug}?pedido=ok`,
              failure: `${origin}/biosite/${slug}`,
              pending: `${origin}/biosite/${slug}`,
            },
            auto_return: "approved",
          }),
        });
        if (mpRes.ok) {
          const mpData = await mpRes.json();
          externalPayUrl = mpData.init_point || null;
          if (externalPayUrl) {
            await prisma.bioStoreOrder.update({
              where: { id: order.id },
              data: { externalPayUrl, externalPayId: mpData.id || null },
            });
          }
        }
      } catch {}
    } else if (paymentMethod === "INFINITEPAY" && settings.infinitePayHandle) {
      const handle = settings.infinitePayHandle.replace(/^@/, "").trim();
      const amountCents = Math.round(chargeAmount * 100);
      externalPayUrl = `https://checkout.infinitepay.io/${encodeURIComponent(handle)}?amount=${amountCents}&order_nsu=${encodeURIComponent(orderNumber)}`;
      await prisma.bioStoreOrder.update({
        where: { id: order.id },
        data: { externalPayUrl },
      });
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      depositAmount: order.depositAmount,
      chargeAmount,
      pixPayload,
      externalPayUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro ao criar pedido." }, { status: 500 });
  }
}
