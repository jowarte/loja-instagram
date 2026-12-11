import prisma from "@/lib/prisma";
import { getBioOnboardingConfig } from "@/lib/bioflow/onboardingConfig";

export type FunnelProductType = "BIOSITE" | "NOEPAGE" | "MINEAPP";
export type FunnelUsageMode = "DIRECT_LINK" | "EMBED_IN_PAGE";

export interface PartnerOnboardingFunnel {
  id: string;
  userId: string;
  refCode: string;
  productKey: FunnelProductType;
  productName: string;
  title: string;
  description: string;
  badgeText: string;
  salesPageUrl: string;       // Página de Vendas Completa (ex: /biosite/pg?ref=...)
  directOnboardingUrl: string; // Gerador Instantâneo Direto (ex: /biosite/criar?ref=...)
  checkoutUrl: string;        // Checkout oficial com comissão
  usageMode: FunnelUsageMode;
  noePageSlug?: string;       // Página vinculada no Noé Page (se EMBED_IN_PAGE)
  status: "active" | "paused";
  isDefault?: boolean;
  settings?: {
    customHeadline?: string;
    customSubtitle?: string;
    agendaCalloutText?: string;
    bannerText?: string;
    showAgendaCallout?: boolean;
    blockEditingUntilPaid?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

const PARTNER_FUNNELS_KEY = "partner_onboarding_funnels_v1";

/**
 * Retorna todos os funis de todos os parceiros salvos em globalSetting
 */
export async function getAllPartnerFunnels(): Promise<Record<string, PartnerOnboardingFunnel[]>> {
  try {
    const row = await prisma.globalSetting.findUnique({
      where: { key: PARTNER_FUNNELS_KEY },
    });
    if (row?.value) {
      return JSON.parse(row.value);
    }
  } catch (e) {
    console.error("Erro ao carregar partner funnels:", e);
  }
  return {};
}

/**
 * Salva o mapa de funis de parceiros
 */
export async function saveAllPartnerFunnels(
  funnelsMap: Record<string, PartnerOnboardingFunnel[]>
) {
  await prisma.globalSetting.upsert({
    where: { key: PARTNER_FUNNELS_KEY },
    create: {
      key: PARTNER_FUNNELS_KEY,
      value: JSON.stringify(funnelsMap),
    },
    update: {
      value: JSON.stringify(funnelsMap),
    },
  });
}

/**
 * Retorna os funis de um parceiro específico. Se não existir nenhum,
 * provisiona automaticamente a Máquina de Vendas padrão do Bio Site.
 */
export async function getPartnerFunnels(
  userId: string,
  refCode: string
): Promise<PartnerOnboardingFunnel[]> {
  const all = await getAllPartnerFunnels();
  const cleanRef = (refCode || "parceiro").trim().toLowerCase();
  let userFunnels = all[userId] || [];
  let updated = false;

  // Se o parceiro ainda não tiver nenhum funil, provisiona a Máquina de Vendas padrão do Bio Site
  if (userFunnels.length === 0) {
    const bioConfig = await getBioOnboardingConfig();
    const defaultBioFunnel: PartnerOnboardingFunnel = {
      id: `funnel_biosite_${cleanRef}`,
      userId,
      refCode: cleanRef,
      productKey: "BIOSITE",
      productName: "Bio Site (Mini-Site com Agenda & Fidelidade)",
      title: "Máquina de Vendas Bio Site & Agenda Online",
      description:
        "O lead digita o nicho, WhatsApp e dados da empresa, o sistema gera o mini-site dele ao vivo em 2 minutos e o convida para assinar.",
      badgeText: "🔥 ALTA CONVERSÃO",
      salesPageUrl: `/biosite/pg?ref=${encodeURIComponent(cleanRef)}`,
      directOnboardingUrl: `/biosite/criar?ref=${encodeURIComponent(cleanRef)}`,
      checkoutUrl: bioConfig.checkoutUrl
        ? `${bioConfig.checkoutUrl}${bioConfig.checkoutUrl.includes("?") ? "&" : "?"}ref=${encodeURIComponent(cleanRef)}`
        : `/biosite/planos?ref=${encodeURIComponent(cleanRef)}`,
      usageMode: "DIRECT_LINK",
      status: "active",
      isDefault: true,
      settings: {
        customHeadline: "Sua agenda lota sozinha 2h da manhã com Clube de Fidelidade",
        agendaCalloutText: bioConfig.agendaCalloutText || "Marque seus horários na sua agenda e comece a lotar sua agenda...",
        showAgendaCallout: true,
        blockEditingUntilPaid: true,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    userFunnels = [defaultBioFunnel];
    updated = true;
  }

  // Garante que o parceiro também tenha a Máquina de Vendas Mine-App Oficial
  const hasMineApp = userFunnels.some((f) => f.productKey === "MINEAPP" || f.id.includes("mineapp"));
  if (!hasMineApp) {
    const defaultMineAppFunnel: PartnerOnboardingFunnel = {
      id: `funnel_mineapp_${cleanRef}`,
      userId,
      refCode: cleanRef,
      productKey: "MINEAPP",
      productName: "Mine-App: Como Transformar Seu Link Na Bio Em Uma Máquina de Vendas",
      title: "Máquina de Vendas: Mine-App Link na Bio (App + Guia Passo a Passo)",
      description:
        "App interativo anti-cópia com acesso direto por WhatsApp que ensina o lead a criar um funil de agendamentos no link da bio e vende sua solução.",
      badgeText: "🚀 NOVO • MINE-APP",
      salesPageUrl: `/mine-app/vendas?ref=${encodeURIComponent(cleanRef)}`,
      directOnboardingUrl: `/mine-app?ref=${encodeURIComponent(cleanRef)}`,
      checkoutUrl: `/mine-app/vendas?ref=${encodeURIComponent(cleanRef)}#checkout`,
      usageMode: "DIRECT_LINK",
      status: "active",
      isDefault: true,
      settings: {
        customHeadline: "Como Transformar Seu Link Na Bio Em Uma Máquina de Vendas Que Agenda Sozinha",
        agendaCalloutText: "Guia interativo em 9 passos + PWA no celular e PC",
        showAgendaCallout: true,
        blockEditingUntilPaid: false,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    userFunnels.push(defaultMineAppFunnel);
    updated = true;
  }

  if (updated) {
    all[userId] = userFunnels;
    await saveAllPartnerFunnels(all);
  }

  return userFunnels;
}

/**
 * Cria um novo funil para o parceiro (Bio Site ou Noé Page)
 */
export async function createPartnerFunnel(input: {
  userId: string;
  refCode: string;
  productKey: FunnelProductType;
  usageMode: FunnelUsageMode;
  noePageSlug?: string;
  customTitle?: string;
  customDescription?: string;
}): Promise<PartnerOnboardingFunnel> {
  const all = await getAllPartnerFunnels();
  const cleanRef = (input.refCode || "parceiro").trim().toLowerCase();
  const userFunnels = all[input.userId] || (await getPartnerFunnels(input.userId, cleanRef));

  const isBioSite = input.productKey === "BIOSITE";
  const bioConfig = await getBioOnboardingConfig();
  const uniqueId = `funnel_${input.productKey.toLowerCase()}_${cleanRef}_${Date.now().toString(36)}`;

  let salesPageUrl = "";
  let directOnboardingUrl = "";
  let checkoutUrl = "";
  let title = input.customTitle || "";
  let description = input.customDescription || "";
  let badgeText = "NOVO FUNIL";
  let productName = "";

  if (isBioSite) {
    productName = "Bio Site (Mini-Site com Agenda & Fidelidade)";
    title = title || "Máquina de Vendas Bio Site & Agenda Online";
    description =
      description ||
      "O lead digita o nicho, WhatsApp e dados da empresa, o sistema gera o mini-site dele ao vivo e o conduz até o checkout com sua comissão.";
    badgeText = "📱 MINI-SITE & AGENDAMENTO";
    salesPageUrl = `/biosite/pg?ref=${encodeURIComponent(cleanRef)}`;
    directOnboardingUrl = `/biosite/criar?ref=${encodeURIComponent(cleanRef)}`;
    checkoutUrl = bioConfig.checkoutUrl
      ? `${bioConfig.checkoutUrl}${bioConfig.checkoutUrl.includes("?") ? "&" : "?"}ref=${encodeURIComponent(cleanRef)}`
      : `/biosite/planos?ref=${encodeURIComponent(cleanRef)}`;
  } else {
    productName = "Noé Page (Construtor de Páginas & Landing Pages)";
    title = title || "Máquina de Vendas Noé Page — Páginas de Alta Conversão";
    description =
      description ||
      "O lead escolhe o objetivo da página, informa dados do produto e o Noé Page gera uma Landing Page pronta em demonstração para ele ativar.";
    badgeText = "💻 CONSTRUTOR DE PÁGINAS";
    salesPageUrl = `/noepage?ref=${encodeURIComponent(cleanRef)}`;
    directOnboardingUrl = `/noepage/criar?ref=${encodeURIComponent(cleanRef)}`;
    checkoutUrl = `/admin/plans?ref=${encodeURIComponent(cleanRef)}`;
  }

  // Se o parceiro escolheu embutir na página do Noé Page e informou slug
  const finalSlug = input.noePageSlug?.trim() || (isBioSite ? `site-${cleanRef}` : `lp-${cleanRef}`);

  const newFunnel: PartnerOnboardingFunnel = {
    id: uniqueId,
    userId: input.userId,
    refCode: cleanRef,
    productKey: input.productKey,
    productName,
    title,
    description,
    badgeText,
    salesPageUrl,
    directOnboardingUrl,
    checkoutUrl,
    usageMode: input.usageMode,
    noePageSlug: input.usageMode === "EMBED_IN_PAGE" ? finalSlug : undefined,
    status: "active",
    settings: {
      customHeadline: title,
      showAgendaCallout: true,
      blockEditingUntilPaid: true,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  userFunnels.push(newFunnel);
  all[input.userId] = userFunnels;
  await saveAllPartnerFunnels(all);

  return newFunnel;
}

/**
 * Atualiza um funil existente
 */
export async function updatePartnerFunnel(
  userId: string,
  funnelId: string,
  data: Partial<PartnerOnboardingFunnel>
): Promise<PartnerOnboardingFunnel | null> {
  const all = await getAllPartnerFunnels();
  const list = all[userId] || [];
  const idx = list.findIndex((f) => f.id === funnelId);
  if (idx === -1) return null;

  const current = list[idx];
  const updated: PartnerOnboardingFunnel = {
    ...current,
    ...data,
    settings: {
      ...current.settings,
      ...data.settings,
    },
    updatedAt: new Date().toISOString(),
  };

  list[idx] = updated;
  all[userId] = list;
  await saveAllPartnerFunnels(all);
  return updated;
}

/**
 * Remove um funil do parceiro
 */
export async function deletePartnerFunnel(userId: string, funnelId: string): Promise<boolean> {
  const all = await getAllPartnerFunnels();
  const list = all[userId] || [];
  const filtered = list.filter((f) => f.id !== funnelId);
  if (filtered.length === list.length) return false;

  all[userId] = filtered;
  await saveAllPartnerFunnels(all);
  return true;
}

