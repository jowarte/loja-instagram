import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SETTING_KEY = "user_panel_visibility";

const DEFAULTS = {
  showFidelityCard: true,
  showPwaBanner: true,
  showCreateButton: true,
  showStats: true,
  showDeleteButton: true,
  showBookingsTab: true,
  showFlowTriggerTab: true,
};

export async function GET() {
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: SETTING_KEY },
    });
    const parsed = setting?.value ? JSON.parse(setting.value) : {};
    return NextResponse.json({ ...DEFAULTS, ...parsed });
  } catch (err) {
    console.error("Erro ao buscar panel-visibility:", err);
    return NextResponse.json(DEFAULTS);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payload = JSON.stringify({
      showFidelityCard: body.showFidelityCard !== false,
      showPwaBanner: body.showPwaBanner !== false,
      showCreateButton: body.showCreateButton !== false,
      showStats: body.showStats !== false,
      showDeleteButton: body.showDeleteButton !== false,
      showBookingsTab: body.showBookingsTab !== false,
      showFlowTriggerTab: body.showFlowTriggerTab !== false,
    });

    await prisma.globalSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: payload },
      create: { key: SETTING_KEY, value: payload },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao salvar panel-visibility:", err);
    return NextResponse.json({ error: "Erro ao salvar" }, { status: 500 });
  }
}
