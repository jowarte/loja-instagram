import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) return NextResponse.json({ error: "Informe o código do cupom." }, { status: 400 });

    const site = await prisma.bioSite.findUnique({ where: { slug }, select: { id: true } });
    if (!site) return NextResponse.json({ error: "Loja não encontrada." }, { status: 404 });

    const coupon = await prisma.bioStoreCoupon.findUnique({
      where: { bioSiteId_code: { bioSiteId: site.id, code } },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: "Cupom inválido ou inativo." }, { status: 404 });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: "Este cupom expirou." }, { status: 400 });
    }
    if (coupon.maxUses !== null && coupon.maxUses !== undefined && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "Este cupom atingiu o limite de usos." }, { status: 400 });
    }
    if (subtotal < (coupon.minOrderValue || 0)) {
      return NextResponse.json(
        { error: `Pedido mínimo de R$ ${coupon.minOrderValue.toFixed(2).replace(".", ",")} para usar este cupom.` },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discountType === "PERCENT"
        ? Number(((subtotal * coupon.discountValue) / 100).toFixed(2))
        : Math.min(subtotal, Number(coupon.discountValue));

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro ao validar cupom." }, { status: 500 });
  }
}
