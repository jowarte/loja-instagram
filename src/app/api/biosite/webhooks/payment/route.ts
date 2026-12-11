import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { parseStoreSettings } from "@/lib/bioflow/storeUtils";

async function confirmOrderPayment(orderId: string) {
  const order = await prisma.bioStoreOrder.findUnique({ where: { id: orderId } });
  if (!order || order.paymentStatus === "PAID") return order;

  const updated = await prisma.bioStoreOrder.update({
    where: { id: order.id },
    data: { paymentStatus: "PAID" },
  });

  const alreadyTx = await prisma.bioStoreTransaction.findFirst({
    where: { bioSiteId: order.bioSiteId, orderId: order.id },
  });

  if (!alreadyTx) {
    const paidAmount = order.depositAmount > 0 ? order.depositAmount : order.total;
    await prisma.bioStoreTransaction.create({
      data: {
        bioSiteId: order.bioSiteId,
        type: "INCOME",
        category: "Vendas (Automático)",
        description: `Pedido ${order.orderNumber} — ${order.customerName}`,
        amount: paidAmount,
        orderId: order.id,
      },
    });
  }
  return updated;
}

export async function POST(req: NextRequest) {
  try {
    const siteId = req.nextUrl.searchParams.get("siteId") || "";
    const body = await req.json().catch(() => ({}));

    // 1. Webhook Mercado Pago
    const mpPaymentId = body?.data?.id || req.nextUrl.searchParams.get("data.id") || req.nextUrl.searchParams.get("id");
    if (mpPaymentId && siteId) {
      const site = await prisma.bioSite.findUnique({ where: { id: siteId } });
      const settings = parseStoreSettings(site?.storeSettings);
      if (settings.mercadoPagoAccessToken) {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${mpPaymentId}`, {
          headers: { Authorization: `Bearer ${settings.mercadoPagoAccessToken.trim()}` },
        });
        if (mpRes.ok) {
          const mpPay = await mpRes.json();
          if (mpPay.status === "approved" && mpPay.external_reference) {
            await confirmOrderPayment(String(mpPay.external_reference));
          }
        }
      }
      return NextResponse.json({ received: true });
    }

    // 2. Webhook InfinitePay (order_nsu = orderNumber)
    const orderNsu = body?.order_nsu || body?.orderNsu;
    const paid = body?.paid === true || body?.status === "approved" || body?.status === "paid";
    if (orderNsu && paid) {
      const order = await prisma.bioStoreOrder.findFirst({
        where: { orderNumber: String(orderNsu) },
      });
      if (order) await confirmOrderPayment(order.id);
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro no webhook." }, { status: 500 });
  }
}
