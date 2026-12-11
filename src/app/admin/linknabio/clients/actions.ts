"use server";

import prisma, { getOrCreateDefaultVendor } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export interface BioClientItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  status: number;
  bioPlanId?: string | null;
  trialExpiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  plan?: {
    id: string;
    name: string;
    priceMonthly: number;
    color: string;
    hasTrial: boolean;
    trialDays: number;
    canPublish: boolean;
    maxBioSites: number;
  } | null;
  bioSitesCount: number;
  bioSites: {
    id: string;
    name: string;
    slug: string;
    published: boolean;
    viewsCount: number;
  }[];
  users: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  }[];
  isRegisteredInBioSites: boolean;
  origin: "biosites" | "noeflow";
}

// ─── 1. Listar Clientes e Métricas ─────────────────────────────
export async function getBioClientsAction() {
  try {
    // Garante inicialização
    await getOrCreateDefaultVendor();

    const [vendors, plans] = await Promise.all([
      prisma.vendor.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          users: {
            select: { id: true, firstName: true, lastName: true, email: true, role: true },
          },
          bioSites: {
            select: {
              id: true,
              name: true,
              slug: true,
              published: true,
              _count: { select: { views: true } },
            },
          },
        },
      }),
      prisma.bioPlan.findMany(),
    ]);

    const planMap = new Map(plans.map((p) => [p.id, p]));

    const clients: BioClientItem[] = vendors.map((v) => {
      const plan = v.bioPlanId ? planMap.get(v.bioPlanId) || null : null;
      const bioSitesCount = v.bioSites.length;
      // Determina se o cliente realmente fez cadastro/criou sites no Construtor de Mini Sites
      const isRegisteredInBioSites = bioSitesCount > 0 || (v.bioPlanId !== null && v.users.some(u => u.role === "client"));
      const origin: "biosites" | "noeflow" = isRegisteredInBioSites ? "biosites" : "noeflow";

      return {
        id: v.id,
        name: v.name,
        email: v.email,
        phone: null,
        status: v.status,
        bioPlanId: v.bioPlanId,
        trialExpiresAt: v.trialExpiresAt,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt,
        plan: plan
          ? {
              id: plan.id,
              name: plan.name,
              priceMonthly: plan.priceMonthly,
              color: plan.color,
              hasTrial: plan.hasTrial,
              trialDays: plan.trialDays,
              canPublish: plan.canPublish,
              maxBioSites: plan.maxBioSites,
            }
          : null,
        bioSitesCount,
        bioSites: v.bioSites.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          published: s.published,
          viewsCount: (s as any)._count?.views || 0,
        })),
        users: v.users,
        isRegisteredInBioSites,
        origin,
      };
    });

    // Métricas
    const totalClients = clients.length;
    const registeredBioClients = clients.filter((c) => c.isRegisteredInBioSites).length;
    const noeflowClients = clients.filter((c) => !c.isRegisteredInBioSites).length;
    const trialClients = clients.filter((c) => {
      if (!c.trialExpiresAt) return false;
      return new Date(c.trialExpiresAt) > new Date();
    }).length;
    const activeClients = clients.filter((c) => c.status === 1).length;
    const estimatedMRR = clients.reduce((acc, c) => {
      if (c.status === 1 && c.plan?.priceMonthly && (!c.trialExpiresAt || new Date(c.trialExpiresAt) <= new Date())) {
        return acc + c.plan.priceMonthly;
      }
      return acc;
    }, 0);

    return {
      success: true,
      clients,
      stats: {
        totalClients,
        registeredBioClients,
        noeflowClients,
        trialClients,
        activeClients,
        estimatedMRR,
      },
    };
  } catch (error: any) {
    console.error("Erro ao buscar clientes do BioSites:", error);
    return {
      success: false,
      error: error.message,
      clients: [],
      stats: {
        totalClients: 0,
        registeredBioClients: 0,
        noeflowClients: 0,
        trialClients: 0,
        activeClients: 0,
        estimatedMRR: 0,
      },
    };
  }
}

// ─── 2. Listar Planos Disponíveis ──────────────────────────────
export async function getBioPlansListAction() {
  try {
    const plans = await prisma.bioPlan.findMany({
      orderBy: { order: "asc" },
    });
    return { success: true, plans };
  } catch (error: any) {
    return { success: false, plans: [], error: error.message };
  }
}

// ─── 3. Criar Novo Cliente Manualmente ─────────────────────────
export async function createBioClientAction(data: {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  bioPlanId?: string;
  isTrial?: boolean;
  trialDays?: number;
}) {
  try {
    const email = data.email.toLowerCase().trim();
    if (!email || !data.name.trim()) {
      return { success: false, error: "Nome e e-mail são obrigatórios." };
    }

    const existingVendor = await prisma.vendor.findUnique({ where: { email } });
    if (existingVendor) {
      return { success: false, error: "Já existe um cliente cadastrado com este e-mail." };
    }

    const uid = Math.random().toString(36).substring(2, 10).toUpperCase();
    const password = data.password || "Bio@" + Math.floor(100000 + Math.random() * 900000);

    let trialExpiresAt: Date | null = null;
    if (data.isTrial && data.trialDays) {
      const exp = new Date();
      exp.setDate(exp.getDate() + data.trialDays);
      trialExpiresAt = exp;
    }

    const firstName = data.name.split(" ")[0] || "Cliente";
    const lastName = data.name.split(" ").slice(1).join(" ") || "";

    const newVendor = await prisma.vendor.create({
      data: {
        name: data.name.trim(),
        email,
        uid,
        status: 1,
        bioPlanId: data.bioPlanId || null,
        trialExpiresAt,
        users: {
          create: {
            firstName,
            lastName,
            email,
            password,
            role: "admin",
          },
        },
      },
    });

    // Cria mini site inicial automático
    const rawSlug = data.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    let slug = rawSlug.length >= 3 ? rawSlug : `bio-${Math.random().toString(36).substring(2, 7)}`;
    const slugExists = await prisma.bioSite.findUnique({ where: { slug } });
    if (slugExists) slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;

    await prisma.bioSite.create({
      data: {
        vendorId: newVendor.id,
        name: data.name,
        businessName: data.name,
        slug,
        primaryColor: "#7c3aed",
        published: true,
        buttons: JSON.stringify([
          {
            id: "btn_wa",
            type: "whatsapp",
            label: "Falar no WhatsApp",
            url: data.phone ? `https://wa.me/55${data.phone.replace(/\D/g, "")}` : "https://wa.me/",
            display: "full",
            pulse: true,
            visible: true,
            order: 0,
          },
        ]),
      },
    });

    revalidatePath("/admin/linknabio/clients");
    return {
      success: true,
      vendorId: newVendor.id,
      generatedPassword: password,
      slug,
    };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao criar cliente" };
  }
}

// ─── 4. Mudar Plano e Liberar Acesso do Cliente ───────────────
export async function changeClientPlanAction(
  vendorId: string, 
  bioPlanId: string | null, 
  isTrial: boolean = false, 
  trialDays: number = 30,
  status: number = 1,
  billingCycle: "monthly" | "yearly" = "monthly"
) {
  try {
    const days = isTrial ? (trialDays || 7) : (billingCycle === "yearly" ? 365 : (trialDays || 30));
    const exp = new Date();
    exp.setDate(exp.getDate() + days);
    exp.setHours(23, 59, 59, 999);

    const subscriptionStatus = status === 1 ? "active" : "expired";

    await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        bioPlanId: bioPlanId || null,
        trialExpiresAt: status === 1 ? exp : null,
        status,
      },
    });

    await prisma.subscription.upsert({
      where: { vendorId },
      update: {
        status: subscriptionStatus,
        planId: bioPlanId || "plano-ultimate",
        expiresAt: status === 1 ? exp : null,
      },
      create: {
        vendorId,
        planId: bioPlanId || "plano-ultimate",
        status: subscriptionStatus,
        expiresAt: status === 1 ? exp : null,
      },
    }).catch((err) => console.warn("Aviso ao atualizar subscription:", err));

    revalidatePath("/admin/linknabio/clients");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao trocar plano" };
  }
}

// ─── 5. Atualizar Dados do Cliente & Senha ─────────────────────
export async function updateBioClientAction(vendorId: string, data: {
  name?: string;
  email?: string;
  status?: number;
  password?: string;
  bioPlanId?: string | null;
  trialDays?: number;
}) {
  try {
    const updateData: any = {};
    if (data.name) updateData.name = data.name.trim();
    if (data.email) updateData.email = data.email.toLowerCase().trim();
    if (typeof data.status === "number") updateData.status = data.status;
    if (data.bioPlanId !== undefined) updateData.bioPlanId = data.bioPlanId;

    if (data.status === 1) {
      const exp = new Date();
      exp.setDate(exp.getDate() + (data.trialDays || 30));
      exp.setHours(23, 59, 59, 999);
      updateData.trialExpiresAt = exp;

      await prisma.subscription.upsert({
        where: { vendorId },
        update: {
          status: "active",
          planId: data.bioPlanId || "plano-ultimate",
          expiresAt: exp,
        },
        create: {
          vendorId,
          planId: data.bioPlanId || "plano-ultimate",
          status: "active",
          expiresAt: exp,
        },
      }).catch(() => {});
    } else if (data.status === 0) {
      updateData.trialExpiresAt = new Date(0);
      await prisma.subscription.updateMany({
        where: { vendorId },
        data: { status: "expired" },
      }).catch(() => {});
    }

    await prisma.vendor.update({
      where: { id: vendorId },
      data: updateData,
    });

    if (data.password || data.name || data.email) {
      const user = await prisma.user.findFirst({ where: { vendorId } });
      if (user) {
        const userUpdate: any = {};
        if (data.password && data.password.trim().length > 0) {
          userUpdate.password = await bcrypt.hash(data.password.trim(), 10);
        }
        if (data.email && data.email.toLowerCase().trim() !== user.email) {
          userUpdate.email = data.email.toLowerCase().trim();
        }
        if (data.name) {
          userUpdate.firstName = data.name.split(" ")[0] || "Cliente";
          userUpdate.lastName = data.name.split(" ").slice(1).join(" ") || "";
        }
        if (Object.keys(userUpdate).length > 0) {
          await prisma.user.update({
            where: { id: user.id },
            data: userUpdate,
          });
        }
      }
    }

    revalidatePath("/admin/linknabio/clients");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao atualizar cliente" };
  }
}

// ─── 6. Excluir Cliente ───────────────────────────────────────
export async function deleteBioClientAction(vendorId: string) {
  try {
    await prisma.vendor.delete({
      where: { id: vendorId },
    });

    revalidatePath("/admin/linknabio/clients");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao excluir cliente" };
  }
}

// ─── 7. Buscar Mini Sites do Cliente (Olho de Visualização) ───
export async function getClientBioSitesAction(vendorId: string) {
  try {
    const sites = await prisma.bioSite.findMany({
      where: { vendorId },
      include: {
        _count: { select: { views: true, bookings: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, sites };
  } catch (error: any) {
    return { success: false, sites: [], error: error.message };
  }
}
