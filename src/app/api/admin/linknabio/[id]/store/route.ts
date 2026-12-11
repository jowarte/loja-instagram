import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import prisma from "@/lib/prisma";
import { parseStoreSettings } from "@/lib/bioflow/storeUtils";
import type { CatalogGroup, CatalogItem } from "@/lib/bioflow/types";

async function authorizeSite(siteId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const user = session.user as any;
  const site = await prisma.bioSite.findUnique({ where: { id: siteId } });
  if (!site) return null;
  const isAdmin = user.role === "superadmin" || user.role === "admin";
  if (!isAdmin && site.vendorId !== user.vendorId) {
    const access = await prisma.bioSiteAccess.findUnique({
      where: { bioSiteId_email: { bioSiteId: siteId, email: String(user.email || "") } },
    });
    if (!access) return null;
  }
  return site;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const site = await authorizeSite(id);
    if (!site) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

    const [orders, coupons, suppliers, transactions, quotes, bookings] = await Promise.all([
      prisma.bioStoreOrder.findMany({ where: { bioSiteId: id }, orderBy: { createdAt: "desc" } }),
      prisma.bioStoreCoupon.findMany({ where: { bioSiteId: id }, orderBy: { createdAt: "desc" } }),
      prisma.bioStoreSupplier.findMany({ where: { bioSiteId: id }, orderBy: { createdAt: "desc" } }),
      prisma.bioStoreTransaction.findMany({ where: { bioSiteId: id }, orderBy: { date: "desc" } }),
      prisma.bioStoreQuote.findMany({ where: { bioSiteId: id }, orderBy: { createdAt: "desc" } }),
      prisma.bioBooking.findMany({ where: { bioSiteId: id }, orderBy: { date: "asc" } }),
    ]);

    // Agrupa clientes pelos pedidos para CRM com histórico e ranking de gastos
    const customerMap = new Map<string, {
      key: string;
      name: string;
      phone: string;
      email: string | null;
      totalSpent: number;
      ordersCount: number;
      lastOrderAt: Date;
      orders: typeof orders;
    }>();

    for (const o of orders) {
      const key = o.customerPhone || o.customerName;
      const existing = customerMap.get(key);
      if (existing) {
        existing.totalSpent += o.total;
        existing.ordersCount += 1;
        existing.orders.push(o);
        if (o.createdAt > existing.lastOrderAt) {
          existing.lastOrderAt = o.createdAt;
          existing.name = o.customerName;
        }
      } else {
        customerMap.set(key, {
          key,
          name: o.customerName,
          phone: o.customerPhone,
          email: o.customerEmail,
          totalSpent: o.total,
          ordersCount: 1,
          lastOrderAt: o.createdAt,
          orders: [o],
        });
      }
    }

    const customers = Array.from(customerMap.values()).sort((a, b) => b.totalSpent - a.totalSpent);

    // Analytics: origem das vendas (Instagram, WhatsApp, Google, Facebook, Direto)
    const sourceMap = new Map<string, { source: string; count: number; total: number }>();
    for (const o of orders) {
      const src = o.orderSource || "Direto";
      const cur = sourceMap.get(src) || { source: src, count: 0, total: 0 };
      cur.count += 1;
      cur.total += o.total;
      sourceMap.set(src, cur);
    }
    const analyticsBySource = Array.from(sourceMap.values()).sort((a, b) => b.total - a.total);

    return NextResponse.json({
      orders,
      coupons,
      suppliers,
      transactions,
      quotes,
      bookings,
      customers,
      analyticsBySource,
      storeSettings: parseStoreSettings(site.storeSettings),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro ao carregar loja." }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const site = await authorizeSite(id);
    if (!site) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

    const body = await req.json();
    const { action } = body;

    if (action === "update_order_status") {
      const { orderId, status, paymentStatus } = body;
      const prev = await prisma.bioStoreOrder.findFirst({ where: { id: orderId, bioSiteId: id } });
      if (!prev) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

      const updated = await prisma.bioStoreOrder.update({
        where: { id: orderId },
        data: {
          ...(status ? { status } : {}),
          ...(paymentStatus ? { paymentStatus } : {}),
        },
      });

      // Lança entrada automática no financeiro quando o pedido é marcado como pago
      if (paymentStatus === "PAID" && prev.paymentStatus !== "PAID") {
        const already = await prisma.bioStoreTransaction.findFirst({ where: { bioSiteId: id, orderId } });
        if (!already) {
          await prisma.bioStoreTransaction.create({
            data: {
              bioSiteId: id,
              type: "INCOME",
              category: "Vendas",
              description: `Pedido ${prev.orderNumber} — ${prev.customerName}`,
              amount: prev.total,
              orderId,
            },
          });
        }
      }
      return NextResponse.json({ success: true, order: updated });
    }

    if (action === "update_tracking") {
      const { orderId, trackingCode } = body;
      const updated = await prisma.bioStoreOrder.updateMany({
        where: { id: orderId, bioSiteId: id },
        data: {
          trackingCode: trackingCode ? String(trackingCode).trim().toUpperCase() : null,
          ...(trackingCode ? { status: "SHIPPED" } : {}),
        },
      });
      return NextResponse.json({ success: true, updated });
    }

    if (action === "create_coupon") {
      const code = String(body.code || "").trim().toUpperCase();
      if (!code) return NextResponse.json({ error: "Código obrigatório." }, { status: 400 });
      const coupon = await prisma.bioStoreCoupon.create({
        data: {
          bioSiteId: id,
          code,
          discountType: body.discountType === "FIXED" ? "FIXED" : "PERCENT",
          discountValue: Number(body.discountValue || 10),
          minOrderValue: Number(body.minOrderValue || 0),
          maxUses: body.maxUses ? Number(body.maxUses) : null,
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
          isActive: true,
        },
      });
      return NextResponse.json({ success: true, coupon });
    }

    if (action === "toggle_coupon") {
      const coupon = await prisma.bioStoreCoupon.update({
        where: { id: body.couponId },
        data: { isActive: Boolean(body.isActive) },
      });
      return NextResponse.json({ success: true, coupon });
    }

    if (action === "delete_coupon") {
      await prisma.bioStoreCoupon.deleteMany({ where: { id: body.couponId, bioSiteId: id } });
      return NextResponse.json({ success: true });
    }

    if (action === "create_supplier") {
      const supplier = await prisma.bioStoreSupplier.create({
        data: {
          bioSiteId: id,
          name: String(body.name || "").trim(),
          whatsapp: body.whatsapp ? String(body.whatsapp).replace(/\D/g, "") : null,
          category: body.category || null,
          deliveryDays: body.deliveryDays ? Number(body.deliveryDays) : null,
          paymentTerms: body.paymentTerms || null,
          notes: body.notes || null,
        },
      });
      return NextResponse.json({ success: true, supplier });
    }

    if (action === "delete_supplier") {
      await prisma.bioStoreSupplier.deleteMany({ where: { id: body.supplierId, bioSiteId: id } });
      return NextResponse.json({ success: true });
    }

    if (action === "create_transaction") {
      const tx = await prisma.bioStoreTransaction.create({
        data: {
          bioSiteId: id,
          type: body.type === "EXPENSE" ? "EXPENSE" : "INCOME",
          category: String(body.category || "Geral"),
          description: String(body.description || "Lançamento"),
          amount: Number(body.amount || 0),
          date: body.date ? new Date(body.date) : new Date(),
        },
      });
      return NextResponse.json({ success: true, transaction: tx });
    }

    if (action === "delete_transaction") {
      await prisma.bioStoreTransaction.deleteMany({ where: { id: body.transactionId, bioSiteId: id } });
      return NextResponse.json({ success: true });
    }

    if (action === "create_quote") {
      const quote = await prisma.bioStoreQuote.create({
        data: {
          bioSiteId: id,
          customerName: String(body.customerName || "").trim(),
          customerPhone: body.customerPhone ? String(body.customerPhone).replace(/\D/g, "") : null,
          items: JSON.stringify(Array.isArray(body.items) ? body.items : []),
          discount: Number(body.discount || 0),
          total: Number(body.total || 0),
          validUntil: body.validUntil ? new Date(body.validUntil) : null,
          status: "SENT",
          notes: body.notes || null,
        },
      });
      return NextResponse.json({ success: true, quote });
    }

    if (action === "update_quote_status") {
      await prisma.bioStoreQuote.updateMany({
        where: { id: body.quoteId, bioSiteId: id },
        data: { status: String(body.status || "APPROVED") },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "delete_quote") {
      await prisma.bioStoreQuote.deleteMany({ where: { id: body.quoteId, bioSiteId: id } });
      return NextResponse.json({ success: true });
    }

    if (action === "save_store_settings") {
      const current = parseStoreSettings(site.storeSettings);
      const merged = { ...current, ...(body.storeSettings || {}) };
      await prisma.bioSite.update({
        where: { id },
        data: { storeSettings: JSON.stringify(merged) },
      });
      return NextResponse.json({ success: true, storeSettings: merged });
    }

    if (action === "import_elo7") {
      const rawUrl = String(body.url || "").trim();
      const rawLines = String(body.lines || "").trim();
      const importedItems: CatalogItem[] = [];

      // 1. Importação direta via URL de loja/produto do Elo7 (scraping leve de metadados públicos)
      if (rawUrl && rawUrl.includes("elo7.com.br")) {
        try {
          const res = await fetch(rawUrl, {
            headers: { "User-Agent": "Mozilla/5.0 (compatible; AppLinckImporter/1.0)" },
            signal: AbortSignal.timeout(8000),
          });
          if (res.ok) {
            const html = await res.text();
            // Tenta extrair blocos JSON-LD ou cards de produto
            const ldMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi) || [];
            for (const block of ldMatches) {
              const jsonTxt = block.replace(/<script[^>]*>|<\/script>/gi, "").trim();
              try {
                const parsed = JSON.parse(jsonTxt);
                const list = Array.isArray(parsed) ? parsed : [parsed];
                for (const entry of list) {
                  if (entry["@type"] === "Product" && entry.name) {
                    const img = Array.isArray(entry.image) ? entry.image[0] : entry.image;
                    const priceNum = entry.offers?.price ? Number(entry.offers.price) : 0;
                    importedItems.push({
                      id: `elo7_${Date.now()}_${importedItems.length}`,
                      mediaType: "image",
                      mediaUrl: img || "",
                      gallery: Array.isArray(entry.image) ? entry.image : img ? [img] : [],
                      aspect: "square",
                      title: String(entry.name).slice(0, 90),
                      description: String(entry.description || "").slice(0, 200),
                      price: priceNum > 0 ? `R$ ${priceNum.toFixed(2).replace(".", ",")}` : "R$ 49,90",
                      category: "Importado Elo7",
                    });
                  }
                }
              } catch {}
            }
          }
        } catch {}
      }

      // 2. Importação em lote via texto/CSV ("Nome | Preço | URL da Foto | Descrição")
      if (rawLines) {
        const rows = rawLines.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
        rows.forEach((row, idx) => {
          const parts = row.split(/[|;\t]/).map((p) => p.trim());
          if (!parts[0]) return;
          const rawPrice = parts[1] || "49,90";
          const formattedPrice = rawPrice.includes("R$") ? rawPrice : `R$ ${rawPrice}`;
          importedItems.push({
            id: `elo7_csv_${Date.now()}_${idx}`,
            mediaType: "image",
            mediaUrl: parts[2] || "",
            gallery: parts[2] ? [parts[2]] : [],
            aspect: "square",
            title: parts[0],
            price: formattedPrice,
            description: parts[3] || "",
            category: "Importado Elo7",
          });
        });
      }

      if (importedItems.length === 0) {
        return NextResponse.json(
          { error: "Não foi possível extrair produtos dessa URL (o Elo7 pode bloquear leitura automática). Cole os produtos no campo de lista em lote: Nome | Preço | URL da Foto." },
          { status: 400 }
        );
      }

      let groups: CatalogGroup[] = [];
      try { groups = JSON.parse(site.catalogGroups || "[]"); } catch {}
      const storeGroupIdx = groups.findIndex((g) => g.storeMode);
      if (storeGroupIdx >= 0) {
        groups[storeGroupIdx].items = [...groups[storeGroupIdx].items, ...importedItems];
      } else {
        groups.push({
          id: `grp_elo7_${Date.now()}`,
          name: "Catálogo da Loja",
          items: importedItems,
          carouselSpeed: 5,
          displayLayout: "grid",
          storeMode: true,
          storeShowSearch: true,
          storeShowShare: true,
        });
      }

      await prisma.bioSite.update({
        where: { id },
        data: { catalogGroups: JSON.stringify(groups) },
      });

      return NextResponse.json({ success: true, importedCount: importedItems.length, catalogGroups: groups });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro na operação da loja." }, { status: 500 });
  }
}
