"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { revalidatePath } from "next/cache";

export interface AppLinckModulesConfig {
  hideAgenda: boolean;
  hideWhatsApp: boolean;
  hideFidelity: boolean;
}

const DEFAULT_MODULES_CONFIG: AppLinckModulesConfig = {
  hideAgenda: false,
  hideWhatsApp: false,
  hideFidelity: false,
};

const MODULES_CONFIG_KEY = "app_linck_modules_config";

export async function getAppLinckModulesConfigAction(): Promise<AppLinckModulesConfig> {
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: MODULES_CONFIG_KEY },
    });
    if (setting?.value) {
      return { ...DEFAULT_MODULES_CONFIG, ...JSON.parse(setting.value) };
    }
  } catch (e) {
    console.error("Erro ao ler config de módulos:", e);
  }
  return DEFAULT_MODULES_CONFIG;
}

export async function saveAppLinckModulesConfigAction(
  config: AppLinckModulesConfig
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return { success: false, error: "Não autorizado." };
    }

    await prisma.globalSetting.upsert({
      where: { key: MODULES_CONFIG_KEY },
      update: { value: JSON.stringify(config) },
      create: { key: MODULES_CONFIG_KEY, value: JSON.stringify(config) },
    });

    revalidatePath("/admin");
    revalidatePath("/biosite");
    revalidatePath("/admin/linknabio");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || "Erro ao salvar configuração." };
  }
}

export async function getSuperAdminDashboardStatsAction() {
  try {
    const [totalSites, publishedSites, totalClients, totalPlans] = await Promise.all([
      prisma.bioSite.count().catch(() => 0),
      prisma.bioSite.count({ where: { isPublished: true } }).catch(() => 0),
      prisma.vendor.count().catch(() => 0),
      prisma.bioPlan.count({ where: { isVisible: true } }).catch(() => 0),
    ]);

    return {
      totalSites,
      publishedSites,
      totalClients,
      totalPlans,
    };
  } catch {
    return {
      totalSites: 0,
      publishedSites: 0,
      totalClients: 0,
      totalPlans: 0,
    };
  }
}
