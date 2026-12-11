"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createLoyaltyWebhook(loyaltyProgramId: string, url: string, events: string[]) {
  try {
    const webhook = await prisma.bioLoyaltyWebhook.create({
      data: {
        loyaltyProgramId,
        url,
        events: JSON.stringify(events),
        isActive: true,
      }
    });

    revalidatePath("/admin/linknabio/config");
    return { success: true, webhook };
  } catch (error: any) {
    console.error("Error creating webhook:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteLoyaltyWebhook(id: string) {
  try {
    await prisma.bioLoyaltyWebhook.delete({
      where: { id }
    });

    revalidatePath("/admin/linknabio/config");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function toggleLoyaltyWebhook(id: string, isActive: boolean) {
  try {
    const webhook = await prisma.bioLoyaltyWebhook.update({
      where: { id },
      data: { isActive }
    });

    revalidatePath("/admin/linknabio/config");
    return { success: true, webhook };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Essa função será chamada dentro das actions de Fidelidade (ex: ao dar um selo)
export async function dispatchLoyaltyWebhook(loyaltyProgramId: string, event: string, payload: any) {
  try {
    // Busca webhooks ativos para esse programa
    const webhooks = await prisma.bioLoyaltyWebhook.findMany({
      where: {
        loyaltyProgramId,
        isActive: true,
      }
    });

    // Filtra webhooks que assinaram esse evento
    const targetWebhooks = webhooks.filter(wh => {
      try {
        const eventsArr = JSON.parse(wh.events);
        return eventsArr.includes(event);
      } catch (e) {
        return false;
      }
    });

    // Dispara requests
    targetWebhooks.forEach(async (wh) => {
      try {
        await fetch(wh.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event,
            timestamp: new Date().toISOString(),
            data: payload
          })
        });
      } catch (err) {
        console.error(`Falha ao disparar webhook para ${wh.url}`, err);
      }
    });

  } catch (error) {
    console.error("Erro no dispatchLoyaltyWebhook:", error);
  }
}
