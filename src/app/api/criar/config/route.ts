import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SETTING_KEY = "criar_page_config";

export async function GET() {
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: SETTING_KEY },
    });
    const data = setting?.value ? JSON.parse(setting.value) : {};
    return NextResponse.json({
      checkoutUrl: data.checkoutUrl || "",
      buttonText: data.buttonText || "",
      pixelId: data.pixelId || "",
      fbToken: data.fbToken || "",
      fbEvent: data.fbEvent || "InitiateCheckout",
      videoUrl: data.videoUrl || "",
      videoCaption: data.videoCaption || "",
      heroTitle: data.heroTitle || "",
      heroSubtitle: data.heroSubtitle || "",
      hideVideoControls: data.hideVideoControls === true,
      showCreatePayLater: data.showCreatePayLater !== false,
    });
  } catch (err) {
    console.error("Erro ao buscar config /criar:", err);
    return NextResponse.json({ checkoutUrl: "", buttonText: "", pixelId: "", fbToken: "" });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const payload = JSON.stringify({
      checkoutUrl: String(body.checkoutUrl || "").trim(),
      buttonText: String(body.buttonText || "").trim(),
      pixelId: String(body.pixelId || "").trim(),
      fbToken: String(body.fbToken || "").trim(),
      fbEvent: String(body.fbEvent || "InitiateCheckout").trim(),
      videoUrl: String(body.videoUrl || "").trim(),
      videoCaption: String(body.videoCaption || "").trim(),
      heroTitle: String(body.heroTitle || "").trim(),
      heroSubtitle: String(body.heroSubtitle || "").trim(),
      hideVideoControls: body.hideVideoControls === true,
      showCreatePayLater: body.showCreatePayLater !== false,
    });

    await prisma.globalSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: payload },
      create: { key: SETTING_KEY, value: payload },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao salvar config /criar:", err);
    return NextResponse.json({ error: "Erro ao salvar configurações" }, { status: 500 });
  }
}
