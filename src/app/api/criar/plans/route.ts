import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const plans = await prisma.bioPlan.findMany({
      orderBy: { priceYearly: "asc" },
      select: {
        id: true,
        name: true,
        priceMonthly: true,
        priceYearly: true,
        buttonUrl: true,
      },
    });
    return NextResponse.json({ plans });
  } catch (err) {
    console.error("Erro ao buscar planos /api/criar/plans:", err);
    return NextResponse.json({ plans: [] });
  }
}
