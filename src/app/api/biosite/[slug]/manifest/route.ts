import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const site = await prisma.bioSite.findUnique({ where: { slug } });
  const name = site?.businessName || site?.name || "Minha Loja";
  const icon = site?.logoUrl || "/icon-192x192.png";

  return NextResponse.json(
    {
      name,
      short_name: name.slice(0, 12),
      description: site?.description || `Loja oficial ${name}`,
      start_url: `/biosite/${slug}`,
      display: "standalone",
      background_color: site?.bgColor || "#0f0f13",
      theme_color: site?.primaryColor || "#7c3aed",
      icons: [
        { src: icon, sizes: "192x192", type: "image/png" },
        { src: icon, sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  );
}
