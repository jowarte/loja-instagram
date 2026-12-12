import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    const templateThemes: Record<string, { primaryColor: string; bgColor: string; textColor: string }> = {
      "modern-store": { primaryColor: "#16a34a", bgColor: "#f8fafc", textColor: "#0f172a" },
      "dark-luxury": { primaryColor: "#d97706", bgColor: "#09090b", textColor: "#fafafa" },
      "rose-boutique": { primaryColor: "#db2777", bgColor: "#fdf2f8", textColor: "#1f2937" },
      "vibrant-delivery": { primaryColor: "#ea580c", bgColor: "#fff7ed", textColor: "#18181b" },
    };
    const chosenTheme = templateThemes[templateId] || templateThemes["modern-store"];

    const bioSite = await prisma.bioSite.create({
      data: {
        vendorId: vendor.id,
        slug,
        name: businessName,
        businessName,
        description: `${businessType} • WhatsApp: ${cleanPhone}`,
        primaryColor: chosenTheme.primaryColor,
        bgColor: chosenTheme.bgColor,
        textColor: chosenTheme.textColor,
        storeSettings: JSON.stringify({
          storeEnabled: true,
          catalogMode: "store",
          templateId,
          whatsappNumber: cleanPhone,
          pixEnabled: true,
        }),
        published: false,
      },
    });

    // Cria produtos/serviços iniciais para a loja já abrir pronta no painel
    await prisma.bioService.createMany({
      data: [
        {
          bioSiteId: bioSite.id,
          name: `Produto Destaque - ${businessName}`,
          description: "Edite a foto, preço e descrição deste produto no painel.",
          price: 49.9,
          duration: 30,
          active: true,
        },
        {
          bioSiteId: bioSite.id,
          name: "Kit Mais Vendido",
          description: "Pronto para receber pedidos pelo WhatsApp e Pix.",
          price: 89.9,
          duration: 30,
          active: true,
        },
        {
          bioSiteId: bioSite.id,
          name: "Oferta Especial",
          description: "Personalize com suas fotos e valores.",
          price: 29.9,
          duration: 30,
          active: true,
        },
      ],
    }).catch(() => {});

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
