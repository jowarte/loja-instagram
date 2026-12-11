import { NextResponse } from "next/server";
import { createInstantBioSiteAction, CreateInstantSiteInput } from "@/app/linknabio/criar/actions";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body: CreateInstantSiteInput = await req.json();
    const result = await createInstantBioSiteAction(body);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Erro na API /api/linknabio/criar:", err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Erro interno do servidor ao gerar mini-site.",
      },
      { status: 500 }
    );
  }
}
