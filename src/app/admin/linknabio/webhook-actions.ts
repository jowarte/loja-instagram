"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createBioSiteWebhook(bioSiteId: string, url: string, events: string[]) {
  try {
    const webhook = await prisma.bioSiteWebhook.create({
      data: {
        bioSiteId,
        url,
        events: JSON.stringify(events),
        isActive: true,
      }
    });

    revalidatePath("/admin/linknabio/webhooks");
    return { success: true, webhook: JSON.parse(JSON.stringify(webhook)) };
  } catch (error: any) {
    console.error("Error creating webhook:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteBioSiteWebhook(id: string) {
  try {
    await prisma.bioSiteWebhook.delete({
      where: { id }
    });

    revalidatePath("/admin/linknabio/webhooks");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleBioSiteWebhook(id: string, isActive: boolean) {
  try {
    const webhook = await prisma.bioSiteWebhook.update({
      where: { id },
      data: { isActive }
    });

    revalidatePath("/admin/linknabio/webhooks");
    return { success: true, webhook: JSON.parse(JSON.stringify(webhook)) };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateBioSiteWebhook(id: string, url: string, events: string[]) {
  try {
    const webhook = await prisma.bioSiteWebhook.update({
      where: { id },
      data: {
        url,
        events: JSON.stringify(events),
      }
    });

    revalidatePath("/admin/linknabio/webhooks");
    return { success: true, webhook: JSON.parse(JSON.stringify(webhook)) };
  } catch (error: any) {
    console.error("Error updating webhook:", error);
    return { success: false, error: error.message };
  }
}
