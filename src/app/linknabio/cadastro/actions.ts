"use server";

import prisma from "@/lib/prisma";
import { processBioFlowSalesWebhook } from "@/lib/bioflow/processSalesWebhook";

export async function registerBioFlowAction(data: { name: string; email: string; password: string; whatsapp: string; planId?: string }) {
  try {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    const existingVendor = await prisma.vendor.findUnique({ where: { email: data.email } });

    if (existingUser || existingVendor) {
      return { success: false, error: "Este e-mail já está em uso." };
    }

    const result = await processBioFlowSalesWebhook({
      planId: data.planId,
      payload: {
        email: data.email,
        name: data.name,
        whatsapp: data.whatsapp,
        password: data.password,
        status: "approved",
        event: "user_registration"
      },
      source: "registration_form"
    });

    if (!result.success) {
      return { success: false, error: result.message || "Erro ao realizar o cadastro." };
    }

    return {
      success: true,
      siteId: (result as any).siteId || null,
      slug: (result as any).slug || null,
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { success: false, error: "Ocorreu um erro ao criar a conta." };
  }
}

