import prisma from "@/lib/prisma";

export interface TeamMemberAffiliateProfile {
  userId: string;
  name: string;
  email: string;
  refCode: string;
  pixKey?: string;
  memberCategory?: "EXPANSION_PARTNER" | "TEAM_MEMBER"; // Separação entre Parceiro de Expansão e Membro da Equipe
  defaultFrontPercent: number;
  defaultRecurringPercent: number;
  isActive: boolean;
}

export interface SharedPlanAffiliateConfig {
  id: string; // unique assignment id: `${planSource}_${planId}`
  planId: string;
  planSource: "BIOSITE" | "SAAS"; // BIOSITE = BioPlan (/biosite/plans), SAAS = Plan (/admin/plans - todas as ferramentas)
  planCategory: string; // ex: "BIOSITE", "NOE", "WPFAKE", "QUIZ", "WEBINAR", "TOPOMAP", "CORRETOR", "APP_NICHE"
  planName: string;
  priceMonthly: number;
  priceYearly?: number | null;
  frontCommissionPercent: number; // % que ganha na 1ª venda (Front)
  recurringCommissionPercent: number; // % que ganha todo mês na Recorrência
  assignedUserIds: string[]; // Lista de userIds da equipe que podem ver este plano no painel (ou ["ALL"] para todos os membros)
  customSalesPageUrl?: string; // Ex: /biosite/pg ou /biosite/pg/pg2
  customCheckoutUrl?: string;
  isVisibleInPanel: boolean;
  // Limites & Ferramentas liberadas
  maxNoePages?: number; // Quantas páginas pode criar no construtor NoePage (ex: 1, 3, 5, 999999 = Ilimitado)
  maxFunnels?: number; // Quantos funis pode criar
  maxQuizzes?: number; // Quantos quizzes pode criar
  maxWpFake?: number; // Quantos simuladores Wpp pode criar
  hasNoePageBuilder?: boolean; // Ferramenta Construtor de Páginas NoePage liberada
  updatedAt: string;
}

export interface TeamAffiliateConversion {
  id: string;
  refCode: string;
  userId: string;
  planId: string;
  planName: string;
  planSource: "BIOSITE" | "SAAS";
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  status: "lead" | "active_subscriber" | "cancelled";
  planPrice: number;
  frontAmount: number;
  recurringAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamAffiliateClickStat {
  refCode: string;
  planId: string;
  clicks: number;
  lastClickAt: string;
}

const PROFILES_KEY = "team_affiliate_profiles_v1";
const ASSIGNMENTS_KEY = "team_affiliate_assignments_v1";
const CONVERSIONS_KEY = "team_affiliate_conversions_v1";
const CLICKS_KEY = "team_affiliate_clicks_v1";

export async function getTeamAffiliateProfiles(): Promise<Record<string, TeamMemberAffiliateProfile>> {
  try {
    const row = await prisma.globalSetting.findUnique({ where: { key: PROFILES_KEY } });
    if (row?.value) return JSON.parse(row.value);
  } catch (e) {}
  return {};
}

export async function saveTeamAffiliateProfiles(profiles: Record<string, TeamMemberAffiliateProfile>) {
  await prisma.globalSetting.upsert({
    where: { key: PROFILES_KEY },
    create: { key: PROFILES_KEY, value: JSON.stringify(profiles) },
    update: { value: JSON.stringify(profiles) },
  });
}

export async function getSharedPlanAssignments(): Promise<Record<string, SharedPlanAffiliateConfig>> {
  try {
    const row = await prisma.globalSetting.findUnique({ where: { key: ASSIGNMENTS_KEY } });
    if (row?.value) return JSON.parse(row.value);
  } catch (e) {}
  return {};
}

export async function saveSharedPlanAssignments(assignments: Record<string, SharedPlanAffiliateConfig>) {
  await prisma.globalSetting.upsert({
    where: { key: ASSIGNMENTS_KEY },
    create: { key: ASSIGNMENTS_KEY, value: JSON.stringify(assignments) },
    update: { value: JSON.stringify(assignments) },
  });
}

export async function getTeamAffiliateConversions(): Promise<TeamAffiliateConversion[]> {
  try {
    const row = await prisma.globalSetting.findUnique({ where: { key: CONVERSIONS_KEY } });
    if (row?.value) {
      const parsed = JSON.parse(row.value);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

export async function saveTeamAffiliateConversions(conversions: TeamAffiliateConversion[]) {
  await prisma.globalSetting.upsert({
    where: { key: CONVERSIONS_KEY },
    create: { key: CONVERSIONS_KEY, value: JSON.stringify(conversions) },
    update: { value: JSON.stringify(conversions) },
  });
}

export async function getTeamAffiliateClicks(): Promise<Record<string, TeamAffiliateClickStat>> {
  try {
    const row = await prisma.globalSetting.findUnique({ where: { key: CLICKS_KEY } });
    if (row?.value) return JSON.parse(row.value);
  } catch (e) {}
  return {};
}

export async function recordTeamAffiliateClick(refCode: string, planId: string = "general") {
  try {
    const cleanRef = refCode.trim().toLowerCase();
    if (!cleanRef) return;
    const clicks = await getTeamAffiliateClicks();
    const key = `${cleanRef}__${planId}`;
    const existing = clicks[key] || { refCode: cleanRef, planId, clicks: 0, lastClickAt: "" };
    clicks[key] = {
      refCode: cleanRef,
      planId,
      clicks: existing.clicks + 1,
      lastClickAt: new Date().toISOString(),
    };
    await prisma.globalSetting.upsert({
      where: { key: CLICKS_KEY },
      create: { key: CLICKS_KEY, value: JSON.stringify(clicks) },
      update: { value: JSON.stringify(clicks) },
    });
  } catch (e) {}
}

export function buildCleanRefCode(firstName: string, email: string, userId: string): string {
  const base = (firstName || email.split("@")[0] || "membro")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
  return `${base || "eq"}-${userId.slice(-4).toLowerCase()}`;
}

