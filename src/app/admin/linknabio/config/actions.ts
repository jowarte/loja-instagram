"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getVendorId(): Promise<string> {
  try {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth-options");
    const session = await getServerSession(authOptions);
    const sessionVendorId = (session?.user as any)?.vendorId;
    if (sessionVendorId) return sessionVendorId;
  } catch (e) {
    console.warn("Could not get session vendorId:", e);
  }
  const vendor = await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } });
  if (!vendor) throw new Error("Nenhum vendor encontrado");
  return vendor.id;
}

export async function getGlobalWhatsAppConfigAction() {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({
      where: { vendorId },
      select: { whatsappEnabled: true },
    });
    // Default to true if not specified
    const enabled = site ? site.whatsappEnabled !== false : true;
    return { success: true, enabled };
  } catch (e: any) {
    return { success: false, enabled: true, error: e.message };
  }
}

export async function toggleGlobalWhatsAppConfigAction(enabled: boolean) {
  try {
    const vendorId = await getVendorId();
    await prisma.bioSite.updateMany({
      where: { vendorId },
      data: { whatsappEnabled: enabled },
    });
    revalidatePath("/admin/linknabio");
    revalidatePath("/admin/linknabio/config");
    return { success: true, enabled };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}


