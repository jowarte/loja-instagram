"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { DEFAULT_LANDING_BLOCKS, DEFAULT_NAVBAR_CONFIG, LandingBlock, NavbarConfig } from "@/lib/bioflow/landingPageTypes";
import { DEFAULT_PARTNER_LANDING_BLOCKS, DEFAULT_PARTNER_NAVBAR_CONFIG } from "@/lib/bioflow/partnerLandingTemplate";

export interface SalesPageSummary {
  id: string;
  title: string;
  slug: string;
  url: string;
  editUrl: string;
  facebookPixelId: string;
  isDefault: boolean;
  updatedAt: string;
}

/**
 * Verifica se a sessão atual pertence a um Administrador ou Superadmin
 */
export async function checkIsAdminAction(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return false;
    const role = (session.user as any).role;
    // Permite qualquer usuário com role ADMIN, SUPERADMIN ou autenticado com vendor
    return role === "ADMIN" || role === "SUPERADMIN" || !!(session.user as any).vendorId;
  } catch (e) {
    return false;
  }
}

/**
 * Normaliza um slug de página de vendas (ex: "Campanha 02" -> "campanha-02")
 */
function sanitizePageSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Obtém a configuração dos blocos, navbar e pixel da Landing Page
 */
export async function getLandingPageConfigAction(pageId: string = "default"): Promise<{
  success: boolean;
  pageId: string;
  title: string;
  blocks: LandingBlock[];
  navbarConfig: NavbarConfig;
  facebookPixelId?: string;
  customCss?: string;
  customJs?: string;
}> {
  try {
    const targetId = pageId?.trim() || "default";
    const isPartnerPage = targetId.startsWith("parceiro-");
    const fallbackBlocks = isPartnerPage ? DEFAULT_PARTNER_LANDING_BLOCKS : DEFAULT_LANDING_BLOCKS;
    const fallbackNavbar = isPartnerPage ? DEFAULT_PARTNER_NAVBAR_CONFIG : DEFAULT_NAVBAR_CONFIG;

    const page = await prisma.bioLandingPage.findUnique({
      where: { id: targetId },
    });

    if (!page || !page.blocks) {
      return {
        success: true,
        pageId: targetId,
        title:
          targetId === "default"
            ? "Página Principal (/biosite/pg)"
            : targetId === "parceiro-convite"
            ? "Página Oficial de Captação de Parceiros"
            : `Página (${targetId})`,
        blocks: fallbackBlocks,
        navbarConfig: fallbackNavbar,
        facebookPixelId: "",
        customCss: "",
        customJs: "",
      };
    }

    const parsed = JSON.parse(page.blocks);
    let blocks = fallbackBlocks;
    let navbarConfig = fallbackNavbar;
    let facebookPixelId = "";

    if (Array.isArray(parsed) && parsed.length > 0) {
      blocks = parsed;
    } else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.blocks) && parsed.blocks.length > 0) {
        blocks = parsed.blocks;
      }
      if (parsed.navbarConfig) {
        navbarConfig = parsed.navbarConfig;
      }
      if (parsed.facebookPixelId) {
        facebookPixelId = parsed.facebookPixelId;
      }
    }

    return {
      success: true,
      pageId: targetId,
      title: page.title || (targetId === "default" ? "Página Principal (/biosite/pg)" : `Página (${targetId})`),
      blocks,
      navbarConfig,
      facebookPixelId,
      customCss: page.customCss || "",
      customJs: page.customJs || "",
    };
  } catch (error: any) {
    console.error("Erro ao buscar configuração da landing page:", error);
    return {
      success: false,
      pageId: pageId || "default",
      title: "Página de Vendas",
      blocks: DEFAULT_LANDING_BLOCKS,
      navbarConfig: DEFAULT_NAVBAR_CONFIG,
      facebookPixelId: "",
      customCss: "",
      customJs: "",
    };
  }
}

/**
 * Lista todas as Páginas de Vendas (a principal 'default' + todas as duplicadas) com seus respectivos Pixels
 */
export async function listSalesPagesAction(): Promise<{
  success: boolean;
  pages: SalesPageSummary[];
}> {
  try {
    const allRecords = await prisma.bioLandingPage.findMany({
      orderBy: { createdAt: "asc" },
    });

    let globalFallbackPixel = "";
    try {
      const setting = await prisma.globalSetting.findUnique({
        where: { key: "sales_page_config" },
      });
      if (setting) {
        const cfg = JSON.parse(setting.value);
        if (cfg.facebookPixelId) globalFallbackPixel = cfg.facebookPixelId.trim();
      }
    } catch (e) {}

    const summaries: SalesPageSummary[] = [];
    const hasDefault = allRecords.some((r) => r.id === "default");

    if (!hasDefault) {
      summaries.push({
        id: "default",
        title: "Página de Vendas Principal",
        slug: "",
        url: "/biosite/pg",
        editUrl: "/biosite/pg?edit=true",
        facebookPixelId: globalFallbackPixel,
        isDefault: true,
        updatedAt: new Date().toISOString(),
      });
    }

    for (const rec of allRecords) {
      if (rec.id.startsWith("parceiro-")) continue;
      let pixel = "";
      try {
        const parsed = JSON.parse(rec.blocks);
        if (parsed && typeof parsed === "object" && parsed.facebookPixelId) {
          pixel = String(parsed.facebookPixelId).trim();
        }
      } catch (e) {}

      if (rec.id === "default" && !pixel && globalFallbackPixel) {
        pixel = globalFallbackPixel;
      }

      const isDef = rec.id === "default";
      summaries.push({
        id: rec.id,
        title: rec.title || (isDef ? "Página de Vendas Principal" : `Página ${rec.id}`),
        slug: isDef ? "" : rec.id,
        url: isDef ? "/biosite/pg" : `/biosite/pg/${rec.id}`,
        editUrl: isDef ? "/biosite/pg?edit=true" : `/biosite/pg/${rec.id}?edit=true`,
        facebookPixelId: pixel,
        isDefault: isDef,
        updatedAt: rec.updatedAt.toISOString(),
      });
    }

    // Garante que a principal fique sempre no topo da lista
    summaries.sort((a, b) => (a.isDefault ? -1 : b.isDefault ? 1 : 0));

    return { success: true, pages: summaries };
  } catch (error: any) {
    console.error("Erro ao listar páginas de vendas:", error);
    return {
      success: false,
      pages: [
        {
          id: "default",
          title: "Página de Vendas Principal",
          slug: "",
          url: "/biosite/pg",
          editUrl: "/biosite/pg?edit=true",
          facebookPixelId: "",
          isDefault: true,
          updatedAt: new Date().toISOString(),
        },
      ],
    };
  }
}

/**
 * Duplica uma Página de Vendas existente já atribuindo um novo ID de Facebook Pixel próprio
 */
export async function duplicateSalesPageAction(input: {
  sourcePageId?: string;
  newSlug: string;
  title: string;
  facebookPixelId?: string;
}): Promise<{ success: boolean; page?: SalesPageSummary; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado." };
    }

    const cleanSlug = sanitizePageSlug(input.newSlug || "");
    if (!cleanSlug || cleanSlug === "default") {
      return {
        success: false,
        error: "Informe um identificador (slug) válido para a nova página (ex: pg2, campanha-2).",
      };
    }

    const existingTarget = await prisma.bioLandingPage.findUnique({
      where: { id: cleanSlug },
    });
    if (existingTarget) {
      return {
        success: false,
        error: `Já existe uma página de vendas com o endereço /biosite/pg/${cleanSlug}. Escolha outro nome/slug.`,
      };
    }

    const sourceId = input.sourcePageId || "default";
    const sourceConfig = await getLandingPageConfigAction(sourceId);

    const cleanTitle = (input.title || "").trim() || `Página de Vendas (${cleanSlug})`;
    const cleanPixel = (input.facebookPixelId || "").trim();

    const payload = JSON.stringify({
      blocks: sourceConfig.blocks || DEFAULT_LANDING_BLOCKS,
      navbarConfig: sourceConfig.navbarConfig || DEFAULT_NAVBAR_CONFIG,
      facebookPixelId: cleanPixel,
    });

    const created = await prisma.bioLandingPage.create({
      data: {
        id: cleanSlug,
        title: cleanTitle,
        blocks: payload,
        customCss: sourceConfig.customCss || "",
        customJs: sourceConfig.customJs || "",
      },
    });

    revalidatePath("/linknabio/pg");
    revalidatePath(`/linknabio/pg/${cleanSlug}`);
    revalidatePath("/admin/linknabio/config");

    return {
      success: true,
      page: {
        id: created.id,
        title: created.title || cleanTitle,
        slug: created.id,
        url: `/biosite/pg/${created.id}`,
        editUrl: `/biosite/pg/${created.id}?edit=true`,
        facebookPixelId: cleanPixel,
        isDefault: false,
        updatedAt: created.updatedAt.toISOString(),
      },
    };
  } catch (error: any) {
    console.error("Erro ao duplicar página de vendas:", error);
    return { success: false, error: error.message || "Erro ao duplicar página de vendas." };
  }
}

/**
 * Exclui uma Página de Vendas duplicada (impede excluir a principal 'default')
 */
export async function deleteSalesPageAction(pageId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado." };
    }
    if (!pageId || pageId === "default" || pageId === "parceiro-convite") {
      return { success: false, error: "A página principal não pode ser excluída." };
    }

    await prisma.bioLandingPage.delete({
      where: { id: pageId },
    });

    revalidatePath("/linknabio/pg");
    revalidatePath(`/linknabio/pg/${pageId}`);
    revalidatePath("/admin/linknabio/config");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao excluir página de vendas:", error);
    return { success: false, error: error.message || "Erro ao excluir página." };
  }
}

/**
 * Salva a nova configuração dos blocos, menu e pixel da Landing Page (Super Admin)
 */
export async function saveLandingPageConfigAction(
  blocks: LandingBlock[],
  customCss?: string,
  customJs?: string,
  navbarConfig?: NavbarConfig,
  facebookPixelId?: string,
  pageId: string = "default",
  title?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado. Apenas administradores podem editar." };
    }

    const targetId = pageId?.trim() || "default";
    const existing = await prisma.bioLandingPage.findUnique({ where: { id: targetId } });
    let existingPixel = "";
    if (existing?.blocks) {
      try {
        const p = JSON.parse(existing.blocks);
        if (p?.facebookPixelId) existingPixel = p.facebookPixelId;
      } catch (e) {}
    }

    const payload = JSON.stringify({
      blocks,
      navbarConfig: navbarConfig || DEFAULT_NAVBAR_CONFIG,
      facebookPixelId: facebookPixelId !== undefined ? facebookPixelId : existingPixel,
    });

    await prisma.bioLandingPage.upsert({
      where: { id: targetId },
      create: {
        id: targetId,
        title: title || existing?.title || (targetId === "default" ? "Bio Flow — Sua Presença Digital" : `Página (${targetId})`),
        blocks: payload,
        customCss: customCss || "",
        customJs: customJs || "",
      },
      update: {
        ...(title ? { title } : {}),
        blocks: payload,
        customCss: customCss || "",
        customJs: customJs || "",
      },
    });

    revalidatePath("/linknabio/pg");
    if (targetId !== "default") {
      revalidatePath(`/linknabio/pg/${targetId}`);
    }
    revalidatePath("/admin/linknabio/config");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao salvar landing page:", error);
    return { success: false, error: error.message || "Erro ao salvar alterações" };
  }
}

/**
 * Salva apenas o ID do Facebook Pixel (e opcionalmente título) de uma Landing Page específica
 */
export async function saveLandingPagePixelAction(
  facebookPixelId: string,
  pageId: string = "default",
  title?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado. Apenas administradores podem editar." };
    }

    const targetId = pageId?.trim() || "default";
    const existing = await prisma.bioLandingPage.findUnique({ where: { id: targetId } });
    let blocks = DEFAULT_LANDING_BLOCKS;
    let navbarConfig = DEFAULT_NAVBAR_CONFIG;
    let customCss = "";
    let customJs = "";

    if (existing?.blocks) {
      try {
        const p = JSON.parse(existing.blocks);
        if (Array.isArray(p)) {
          blocks = p;
        } else if (p && typeof p === "object") {
          if (Array.isArray(p.blocks)) blocks = p.blocks;
          if (p.navbarConfig) navbarConfig = p.navbarConfig;
        }
      } catch (e) {}
    }
    if (existing?.customCss) customCss = existing.customCss;
    if (existing?.customJs) customJs = existing.customJs;

    const payload = JSON.stringify({
      blocks,
      navbarConfig,
      facebookPixelId: facebookPixelId.trim(),
    });

    await prisma.bioLandingPage.upsert({
      where: { id: targetId },
      create: {
        id: targetId,
        title: title || existing?.title || (targetId === "default" ? "Bio Flow — Sua Presença Digital" : `Página (${targetId})`),
        blocks: payload,
        customCss,
        customJs,
      },
      update: {
        ...(title ? { title } : {}),
        blocks: payload,
      },
    });

    revalidatePath("/linknabio/pg");
    if (targetId !== "default") {
      revalidatePath(`/linknabio/pg/${targetId}`);
    }
    revalidatePath("/admin/linknabio/config");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao salvar Pixel do Facebook:", error);
    return { success: false, error: error.message || "Erro ao salvar Pixel do Facebook" };
  }
}

/**
 * Restaura o template original de fábrica para a página especificada
 */
export async function resetLandingPageConfigAction(pageId: string = "default"): Promise<{ success: boolean; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado." };
    }

    const targetId = pageId?.trim() || "default";
    const isPartnerPage = targetId.startsWith("parceiro-");
    const existing = await prisma.bioLandingPage.findUnique({ where: { id: targetId } });
    let existingPixel = "";
    if (existing?.blocks) {
      try {
        const p = JSON.parse(existing.blocks);
        if (p?.facebookPixelId) existingPixel = p.facebookPixelId;
      } catch (e) {}
    }

    const payload = JSON.stringify({
      blocks: isPartnerPage ? DEFAULT_PARTNER_LANDING_BLOCKS : DEFAULT_LANDING_BLOCKS,
      navbarConfig: isPartnerPage ? DEFAULT_PARTNER_NAVBAR_CONFIG : DEFAULT_NAVBAR_CONFIG,
      facebookPixelId: existingPixel,
    });

    await prisma.bioLandingPage.upsert({
      where: { id: targetId },
      create: {
        id: targetId,
        title:
          existing?.title ||
          (isPartnerPage ? "Página Oficial de Captação de Parceiros" : "Bio Flow — Sua Presença Digital"),
        blocks: payload,
      },
      update: {
        blocks: payload,
      },
    });

    revalidatePath("/linknabio/pg");
    revalidatePath("/parceiro/convite");
    if (targetId !== "default") {
      revalidatePath(`/linknabio/pg/${targetId}`);
      if (isPartnerPage && targetId !== "parceiro-convite") {
        revalidatePath(`/parceiro/convite/${targetId.replace(/^parceiro-/, "")}`);
      }
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Lista todas as Páginas de Captação de Parceiros (a principal 'parceiro-convite' + todas as duplicadas 'parceiro-*')
 */
export async function listPartnerSalesPagesAction(): Promise<{
  success: boolean;
  pages: SalesPageSummary[];
}> {
  try {
    const allRecords = await prisma.bioLandingPage.findMany({
      where: {
        id: { startsWith: "parceiro-" },
      },
      orderBy: { createdAt: "asc" },
    });

    const summaries: SalesPageSummary[] = [];
    const hasMain = allRecords.some((r) => r.id === "parceiro-convite");

    if (!hasMain) {
      summaries.push({
        id: "parceiro-convite",
        title: "Página Oficial de Captação de Parceiros",
        slug: "convite",
        url: "/parceiro/convite",
        editUrl: "/parceiro/convite?edit=true",
        facebookPixelId: "",
        isDefault: true,
        updatedAt: new Date().toISOString(),
      });
    }

    for (const rec of allRecords) {
      let pixel = "";
      try {
        const parsed = JSON.parse(rec.blocks);
        if (parsed && typeof parsed === "object" && parsed.facebookPixelId) {
          pixel = String(parsed.facebookPixelId).trim();
        }
      } catch (e) {}

      const isDef = rec.id === "parceiro-convite";
      const cleanSubSlug = rec.id.replace(/^parceiro-/, "");
      summaries.push({
        id: rec.id,
        title: rec.title || (isDef ? "Página Oficial de Captação de Parceiros" : `Página de Parceiros (${cleanSubSlug})`),
        slug: cleanSubSlug,
        url: isDef ? "/parceiro/convite" : `/parceiro/convite/${cleanSubSlug}`,
        editUrl: isDef ? "/parceiro/convite?edit=true" : `/parceiro/convite/${cleanSubSlug}?edit=true`,
        facebookPixelId: pixel,
        isDefault: isDef,
        updatedAt: rec.updatedAt.toISOString(),
      });
    }

    summaries.sort((a, b) => (a.isDefault ? -1 : b.isDefault ? 1 : 0));
    return { success: true, pages: summaries };
  } catch (error: any) {
    return {
      success: false,
      pages: [
        {
          id: "parceiro-convite",
          title: "Página Oficial de Captação de Parceiros",
          slug: "convite",
          url: "/parceiro/convite",
          editUrl: "/parceiro/convite?edit=true",
          facebookPixelId: "",
          isDefault: true,
          updatedAt: new Date().toISOString(),
        },
      ],
    };
  }
}

/**
 * Duplica uma Página de Captação de Parceiros com novo slug e Pixel próprio
 */
export async function duplicatePartnerSalesPageAction(input: {
  sourcePageId?: string;
  newSlug: string;
  title: string;
  facebookPixelId?: string;
}): Promise<{ success: boolean; page?: SalesPageSummary; error?: string }> {
  try {
    const isAdmin = await checkIsAdminAction();
    if (!isAdmin) {
      return { success: false, error: "Acesso não autorizado." };
    }

    const cleanSubSlug = sanitizePageSlug((input.newSlug || "").replace(/^parceiro-/, ""));
    if (!cleanSubSlug || cleanSubSlug === "convite") {
      return {
        success: false,
        error: "Informe um identificador (slug) válido para a nova página (ex: convite2, instagram, campanha-vip).",
      };
    }

    const fullId = `parceiro-${cleanSubSlug}`;
    const existingTarget = await prisma.bioLandingPage.findUnique({
      where: { id: fullId },
    });
    if (existingTarget) {
      return {
        success: false,
        error: `Já existe uma página com o endereço /parceiro/convite/${cleanSubSlug}. Escolha outro slug.`,
      };
    }

    const sourceId = input.sourcePageId || "parceiro-convite";
    const sourceConfig = await getLandingPageConfigAction(sourceId);

    const cleanTitle = (input.title || "").trim() || `Página de Parceiros (${cleanSubSlug})`;
    const cleanPixel = (input.facebookPixelId || "").trim();

    const payload = JSON.stringify({
      blocks: sourceConfig.blocks || DEFAULT_PARTNER_LANDING_BLOCKS,
      navbarConfig: sourceConfig.navbarConfig || DEFAULT_PARTNER_NAVBAR_CONFIG,
      facebookPixelId: cleanPixel,
    });

    const created = await prisma.bioLandingPage.create({
      data: {
        id: fullId,
        title: cleanTitle,
        blocks: payload,
        customCss: sourceConfig.customCss || "",
        customJs: sourceConfig.customJs || "",
      },
    });

    revalidatePath("/parceiro/convite");
    revalidatePath(`/parceiro/convite/${cleanSubSlug}`);
    revalidatePath("/admin/afiliados-equipe/config");

    return {
      success: true,
      page: {
        id: created.id,
        title: created.title || cleanTitle,
        slug: cleanSubSlug,
        url: `/parceiro/convite/${cleanSubSlug}`,
        editUrl: `/parceiro/convite/${cleanSubSlug}?edit=true`,
        facebookPixelId: cleanPixel,
        isDefault: false,
        updatedAt: created.updatedAt.toISOString(),
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao duplicar página de parceiros." };
  }
}
