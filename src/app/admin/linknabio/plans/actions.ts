"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ─── Listar todos os BioPlan ──────────────────────────────────
export async function getBioPlansAction() {
  try {
    const plans = await prisma.bioPlan.findMany({
      orderBy: { order: "asc" },
    });
    return { success: true, plans };
  } catch (e: any) {
    return { success: false, error: e.message, plans: [] };
  }
}

// ─── Listar planos visíveis (para página de vendas) ───────────
export async function getVisibleBioPlansAction() {
  try {
    const plans = await prisma.bioPlan.findMany({
      where: { isVisible: true },
      orderBy: { order: "asc" },
    });
    return { success: true, plans };
  } catch (e: any) {
    return { success: false, error: e.message, plans: [] };
  }
}

// ─── Salvar (criar ou atualizar) BioPlan ──────────────────────
export async function saveBioPlanAction(data: any) {
  try {
    const { id, createdAt, updatedAt, ...rest } = data;

    if (id && id !== "new") {
      await prisma.bioPlan.update({
        where: { id },
        data: rest,
      });
    } else {
      // Get next order
      const count = await prisma.bioPlan.count();
      await prisma.bioPlan.create({
        data: {
          ...rest,
          order: count,
        },
      });
    }

    revalidatePath("/admin/linknabio/plans");
    revalidatePath("/linknabio/pg");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Deletar BioPlan ──────────────────────────────────────────
export async function deleteBioPlanAction(id: string) {
  try {
    await prisma.bioPlan.delete({ where: { id } });
    revalidatePath("/admin/linknabio/plans");
    revalidatePath("/linknabio/pg");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Buscar Logs Recentes de Vendas do Bio Flow ───────────────
export async function getBioFlowWebhookLogsAction() {
  try {
    const logs = await prisma.webhookLog.findMany({
      where: { event: { startsWith: "bioflow:" } },
      orderBy: { createdAt: "desc" },
      take: 15,
    });
    return { success: true, logs };
  } catch (e: any) {
    return { success: false, logs: [], error: e.message };
  }
}

// ─── Simular Disparo de Webhook de Venda ao Vivo ──────────────
export async function simulateBioFlowWebhookAction(data: {
  planId: string;
  name: string;
  email: string;
  phone?: string;
}) {
  try {
    const { processBioFlowSalesWebhook } = await import("@/lib/bioflow/processSalesWebhook");
    const result = await processBioFlowSalesWebhook({
      planId: data.planId,
      source: "simulation_ui",
      payload: {
        event: "order_approved",
        status: "approved",
        Customer: {
          full_name: data.name,
          email: data.email,
          mobile: data.phone || "5511999999999",
        },
        Product: {
          id: data.planId,
        }
      }
    });

    revalidatePath("/admin/linknabio/plans");
    revalidatePath("/admin/clients");
    return result;
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Verificar Permissão de Publicação do BioSite (Trava de Teste / Trial) ─
export async function checkBioSitePublishPermissionAction(bioSiteId?: string) {
  try {
    let session: any = null;
    try {
      const { getServerSession } = await import("next-auth");
      const { authOptions } = await import("@/lib/auth-options");
      session = await getServerSession(authOptions);
    } catch {}

    let siteVendorId: string | undefined = undefined;
    if (bioSiteId) {
      const site = await prisma.bioSite.findUnique({
        where: { id: bioSiteId },
        select: { vendorId: true },
      });
      if (site) {
        siteVendorId = site.vendorId;
      }
    }

    const role = (session?.user as any)?.role;
    const vendorUid = (session?.user as any)?.vendorUid;
    const sessionVendorId = (session?.user as any)?.vendorId;

    const isSuperadmin = role === "superadmin" || (role === "admin" && vendorUid === "vendor_main_01");

    if (isSuperadmin) {
      return { success: true, canPublish: true, isSuperadmin: true };
    }

    const targetVendorId = sessionVendorId || siteVendorId;

    if (!targetVendorId) {
      return { success: true, canPublish: false, error: "Nenhum vendedor associado" };
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: targetVendorId },
      include: { subscription: true },
    });

    if (!vendor) {
      return { success: true, canPublish: false, error: "Vendedor não encontrado" };
    }

    // Se o vendedor é o principal da plataforma ou tem status ativo (1), renova/garante autorização
    if (vendor.uid === "vendor_main_01") {
      return { success: true, canPublish: true, isSuperadmin: true };
    }

    // Auto-heal para vendedor ativo
    if (vendor.status === 1 && (!vendor.subscription || vendor.subscription.status !== "active" || !vendor.trialExpiresAt || new Date(vendor.trialExpiresAt).getTime() < Date.now())) {
      const autoExp = new Date();
      autoExp.setDate(autoExp.getDate() + 30);
      autoExp.setHours(23, 59, 59, 999);
      try {
        await prisma.vendor.update({
          where: { id: vendor.id },
          data: { status: 1, trialExpiresAt: autoExp }
        });
        await prisma.subscription.upsert({
          where: { vendorId: vendor.id },
          update: { status: "active", expiresAt: autoExp },
          create: { vendorId: vendor.id, planId: vendor.bioPlanId || "plano-ultimate", status: "active", expiresAt: autoExp }
        });
        vendor.trialExpiresAt = autoExp;
        (vendor as any).subscription = { status: "active", expiresAt: autoExp };
      } catch (e) {
        console.warn("Auto-heal publish permission warning:", e);
      }
    }

    // Se o vendedor está desativado manualmente (status === 0)
    if (vendor.status === 0 || vendor.subscription?.status === "expired" || vendor.subscription?.status === "past_due") {
      return {
        success: true,
        canPublish: false,
        isExpired: true,
        planName: "Mensalidade Vencida",
        upgradeUrl: "/biosite/pg",
        message: "Sua fatura/mensalidade está vencida. Efetue o pagamento agora para colocar seu Mini-Site no ar."
      };
    }

    // Busca o plano associado ou fallback para o plano de teste
    let bioPlan = null;
    if (vendor.bioPlanId) {
      bioPlan = await prisma.bioPlan.findUnique({ where: { id: vendor.bioPlanId } });
    } else {
      bioPlan = await prisma.bioPlan.findFirst({
        where: { hasTrial: true },
        orderBy: { order: "asc" }
      });
    }

    if (bioPlan && bioPlan.canPublish === false && vendor.subscription?.status !== "active") {
      return {
        success: true,
        canPublish: false,
        isTrial: bioPlan.hasTrial,
        trialDays: bioPlan.trialDays,
        planName: bioPlan.name,
        upgradeUrl: bioPlan.paymentUrl || bioPlan.buttonUrl || "/biosite/pg",
        message: "Seu plano de teste permite criar, editar, testar a Fidelidade e visualizar tudo em tempo real! Para colocar seu Mini-Site no ar (publicar na internet), faça o upgrade para o plano completo."
      };
    }

    return { success: true, canPublish: true };
  } catch (e: any) {
    console.error("Erro no checkBioSitePublishPermissionAction:", e);
    return { success: false, canPublish: false, error: e.message };
  }
}


