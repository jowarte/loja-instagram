"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import {
  BioOnboardingConfig,
  getBioOnboardingConfig,
  saveBioOnboardingConfig,
} from "@/lib/bioflow/onboardingConfig";

async function verifyAdmin(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return false;
    const role = (session.user as any).role;
    return role === "ADMIN" || role === "SUPERADMIN" || !!(session.user as any).vendorId;
  } catch (e) {
    return false;
  }
}

export async function getOnboardingAdminConfigAction(): Promise<{
  success: boolean;
  config?: BioOnboardingConfig;
  error?: string;
}> {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return { success: false, error: "Acesso não autorizado." };
  }

  const config = await getBioOnboardingConfig();
  return { success: true, config };
}

export async function saveOnboardingAdminConfigAction(
  config: Partial<BioOnboardingConfig>
): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await verifyAdmin();
  if (!isAdmin) {
    return { success: false, error: "Acesso não autorizado." };
  }

  const result = await saveBioOnboardingConfig(config);
  return result;
}

export async function getAvailableBotFlowsAction(): Promise<{
  success: boolean;
  flows?: { id: string; title: string; triggerKeywords: string | null; status?: number }[];
}> {
  try {
    const session = await getServerSession(authOptions);
    const sessionVendorId = (session?.user as any)?.vendorId;
    const sessionRole = (session?.user as any)?.role;

    const { default: prisma } = await import("@/lib/prisma");

    const candidateVendorIds = new Set<string>();
    if (sessionVendorId) {
      candidateVendorIds.add(sessionVendorId);
    }

    const mainVendor = await prisma.vendor.findFirst({
      orderBy: { createdAt: "asc" },
    });
    if (mainVendor) {
      candidateVendorIds.add(mainVendor.id);
    }

    const vendorMain01 = await prisma.vendor.findFirst({
      where: { uid: "vendor_main_01" },
    });
    if (vendorMain01) {
      candidateVendorIds.add(vendorMain01.id);
    }

    const isPlatformAdmin =
      sessionRole === "superadmin" ||
      sessionRole === "ADMIN" ||
      sessionRole === "SUPERADMIN" ||
      sessionRole === "admin";

    let flows: { id: string; title: string; triggerKeywords: string | null; status: number }[] = [];

    if (isPlatformAdmin) {
      flows = await prisma.botFlow.findMany({
        select: { id: true, title: true, triggerKeywords: true, status: true },
        orderBy: { updatedAt: "desc" },
      });
    } else if (candidateVendorIds.size > 0) {
      flows = await prisma.botFlow.findMany({
        where: {
          vendorId: { in: Array.from(candidateVendorIds) },
        },
        select: { id: true, title: true, triggerKeywords: true, status: true },
        orderBy: { updatedAt: "desc" },
      });
    } else {
      flows = await prisma.botFlow.findMany({
        select: { id: true, title: true, triggerKeywords: true, status: true },
        orderBy: { updatedAt: "desc" },
      });
    }

    return { success: true, flows };
  } catch (e: any) {
    console.error("Erro ao buscar fluxos:", e);
    return { success: false, flows: [] };
  }
}

