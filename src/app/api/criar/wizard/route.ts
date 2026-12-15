import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { STORE_TEMPLATES } from "@/lib/bioflow/bio-templates";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "minha-loja";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ownerName = String(body.ownerName || "").trim();
    const whatsapp = String(body.whatsapp || "").trim();
    const businessType = String(body.businessType || "Loja").trim();
    const businessName = String(body.businessName || "").trim();
    const templateId = String(body.templateId || "modern-store").trim();

    if (!ownerName || !whatsapp || !businessName) {
      return NextResponse.json(
        { error: "Preencha nome, WhatsApp e nome do negócio." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(businessName);
    const existing = await prisma.bioSite.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

    const cleanPhone = whatsapp.replace(/\D/g, "");
    const uniqueEmail = `${slug}-${Date.now()}@lojanabio.online`;
    const uniqueUid = `wizard-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const vendor = await prisma.vendor.create({
      data: {
        name: ownerName,
        email: uniqueEmail,
        uid: uniqueUid,
        status: 1,
      },
    });

    const chosenTemplate =
      STORE_TEMPLATES.find((t) => t.id === templateId) || STORE_TEMPLATES[0];

    const rawStoreSettings = chosenTemplate.storeSettings
      ? typeof chosenTemplate.storeSettings === "string"
        ? JSON.parse(chosenTemplate.storeSettings)
        : chosenTemplate.storeSettings
      : {};

    const mergedStoreSettings = {
      ...rawStoreSettings,
      storeEnabled: true,
      catalogMode: "store",
      whatsappNumber: cleanPhone,
      pixEnabled: true,
    };

    const nextCatalogGroups = (chosenTemplate.catalogGroups || []).map((g) => ({
      ...g,
      id: crypto.randomUUID(),
      items: (g.items || []).map((it) => ({ ...it, id: crypto.randomUUID() })),
    }));

    const bioSite = await prisma.bioSite.create({
      data: {
        vendorId: vendor.id,
        slug,
        name: businessName,
        businessName,
        description: chosenTemplate.slogan || chosenTemplate.description || `${businessType} • WhatsApp: ${cleanPhone}`,
        primaryColor: chosenTemplate.primaryColor || "#16a34a",
        bgColor: chosenTemplate.bgColor || "#f8fafc",
        textColor: chosenTemplate.textColor || "#0f172a",
        font: chosenTemplate.font || "Inter",
        logoShape: chosenTemplate.logoShape || "square",
        catalogGroups: JSON.stringify(nextCatalogGroups),
        storeSettings: JSON.stringify(mergedStoreSettings),
        agendaVisible: false,
        whatsappEnabled: false,
        published: false,
      },
    });

    // Cria todos os produtos reais do template escolhido
    const servicesToCreate = (chosenTemplate.defaultServices || []).map((svc: { name: string; description?: string; price?: number; duration?: number; imageUrl?: string; category?: string }) => ({
      bioSiteId: bioSite.id,
      name: svc.name,
      description: svc.description || "",
      price: Number(svc.price ?? 49.9),
      duration: Number(svc.duration ?? 30),
      imageUrl: svc.imageUrl || null,
      category: svc.category || "Geral",
      active: true,
    }));

    if (servicesToCreate.length > 0) {
      await prisma.bioService.createMany({ data: servicesToCreate }).catch(() => {});
    }

    // Dispara webhook de onboarding se configurado em GlobalSetting
    try {
      const webhookSetting = await prisma.globalSetting.findUnique({
        where: { key: "onboarding_webhook_url" },
      });
      if (webhookSetting?.value) {
        await fetch(webhookSetting.value, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "wizard_store_created",
            ownerName,
            whatsapp: cleanPhone,
            businessType,
            businessName,
            slug,
            bioSiteId: bioSite.id,
            url: `https://lojanabio.online/${slug}`,
          }),
        }).catch(() => {});
      }
    } catch {}

    return NextResponse.json({
      ok: true,
      bioSiteId: bioSite.id,
      slug: bioSite.slug,
    });
  } catch (err) {
    console.error("Erro no wizard /api/criar/wizard:", err);
    return NextResponse.json(
      { error: "Erro ao criar sua loja. Tente novamente." },
      { status: 500 }
    );
  }
}
