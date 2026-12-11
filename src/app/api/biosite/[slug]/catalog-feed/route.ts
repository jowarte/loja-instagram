import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type { CatalogGroup } from "@/lib/bioflow/types";

function escapeCsv(val: string): string {
  const s = String(val || "").replace(/"/g, '""');
  return `"${s}"`;
}

// Feed CSV padrão Meta Commerce Manager (Sacolinha do Instagram / Facebook Catalog)
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const site = await prisma.bioSite.findUnique({ where: { slug } });
  if (!site) return new NextResponse("Not found", { status: 404 });

  let groups: CatalogGroup[] = [];
  try { groups = JSON.parse(site.catalogGroups || "[]"); } catch {}

  const origin = req.nextUrl.origin;
  const storeUrl = `${origin}/biosite/${slug}`;
  const brand = site.businessName || site.name || "Loja";

  const rows: string[] = [
    "id,title,description,availability,condition,price,link,image_link,brand",
  ];

  for (const grp of groups) {
    for (const item of grp.items || []) {
      const cleaned = (item.price || "0").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
      const num = parseFloat(cleaned);
      const priceStr = Number.isFinite(num) && num > 0 ? `${num.toFixed(2)} BRL` : "0.00 BRL";
      const imgUrl = item.mediaUrl?.startsWith("http") ? item.mediaUrl : item.mediaUrl ? `${origin}${item.mediaUrl}` : "";

      rows.push(
        [
          escapeCsv(item.id),
          escapeCsv(item.title),
          escapeCsv(item.description || item.title),
          "in stock",
          "new",
          escapeCsv(priceStr),
          escapeCsv(storeUrl),
          escapeCsv(imgUrl),
          escapeCsv(brand),
        ].join(",")
      );
    }
  }

  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `inline; filename="catalogo-${slug}.csv"`,
    },
  });
}
