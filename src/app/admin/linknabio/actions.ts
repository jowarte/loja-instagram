"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import type { BioButton, CatalogGroup } from "@/lib/bioflow/types";
import { STORE_TEMPLATES } from "@/lib/bioflow/bio-templates";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

import { checkBioSitePublishPermissionAction } from "./plans/actions";

// For admin-only routes — uses a simple guard using session from next-auth
// The admin layout already protects these routes via middleware
async function getVendorId(): Promise<string> {
  try {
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

// ─── Listar todos os BioSites ─────────────────────────────────
export async function getBioSitesAction() {
  try {
    const vendorId = await getVendorId();
    const sites = await prisma.bioSite.findMany({
      where: { vendorId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { views: true, bookings: true } },
      },
    });
    return { success: true, sites };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Criar novo BioSite ───────────────────────────────────────
export async function createBioSiteAction(data: { name: string; slug: string }) {
  try {
    const vendorId = await getVendorId();
    const slug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, "-");

    const existing = await prisma.bioSite.findUnique({ where: { slug } });
    if (existing) return { success: false, error: "Este endereço já está em uso." };

    const defaultTpl = STORE_TEMPLATES[0];
    const seededGroups = (defaultTpl.catalogGroups || []).map((g, gi) => ({
      ...g,
      id: `grp_seed_${Date.now()}_${gi}`,
      items: g.items.map((it, ii) => ({ ...it, id: `itm_seed_${Date.now()}_${ii}` })),
    }));

    const site = await prisma.bioSite.create({
      data: {
        vendorId,
        name: data.name,
        slug,
        businessName: data.name,
        description: defaultTpl.slogan || "Compre fácil, economize mais!",
        primaryColor: defaultTpl.primaryColor,
        textColor: defaultTpl.textColor,
        bgColor: defaultTpl.bgColor,
        font: defaultTpl.font,
        logoShape: defaultTpl.logoShape,
        agendaVisible: false,
        buttons: "[]",
        catalogGroups: JSON.stringify(seededGroups),
        storeSettings: JSON.stringify(defaultTpl.storeSettings || {}),
      },
    });
    revalidatePath("/admin/linknabio");
    return { success: true, site };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Buscar BioSite por ID ────────────────────────────────────
export async function getBioSiteAction(id: string) {
  try {
    const vendorId = await getVendorId();
    let site = await prisma.bioSite.findFirst({
      where: { id, vendorId },
      include: { services: { orderBy: { order: "asc" } }, professionals: true, loyaltyProgram: true },
    });

    let isSupportMode = false;

    // Se não encontrou pelo vendorId (ex: Super Admin visualizando/editando site de cliente):
    if (!site) {
      try {
        const { getServerSession } = await import("next-auth");
        const { authOptions } = await import("@/lib/auth-options");
        const session = await getServerSession(authOptions);
        const role = (session?.user as any)?.role;
        const email = (session?.user as any)?.email;
        const isAdmin = role === "ADMIN" || role === "SUPERADMIN" || email === "contato@botvende.com" || !!(session?.user as any)?.vendorId;
        
        if (isAdmin) {
          site = await prisma.bioSite.findUnique({
            where: { id },
            include: { services: { orderBy: { order: "asc" } }, professionals: true, loyaltyProgram: true },
          });
          if (site && site.vendorId !== vendorId) {
            isSupportMode = true;
          }
        }
      } catch (e) {
        console.error("Erro ao verificar sessão admin em getBioSiteAction:", e);
      }
    }

    if (!site) return { success: false, error: "Site não encontrado" };

    const { getBioOnboardingConfig } = await import("@/lib/bioflow/onboardingConfig");
    const [onboardingConfig, globalWaSetting] = await Promise.all([
      getBioOnboardingConfig(),
      prisma.globalSetting.findUnique({ where: { key: "global_whatsapp_enabled" } }).catch(() => null),
    ]);
    let globalWhatsappEnabled = globalWaSetting ? globalWaSetting.value !== "false" : true;
    if (!globalWaSetting) {
      const mainSite = await prisma.bioSite.findFirst({
        where: { vendor: { uid: "vendor_main_01" } },
        select: { whatsappEnabled: true },
      }).catch(() => null);
      if (mainSite && mainSite.whatsappEnabled === false) {
        globalWhatsappEnabled = false;
      }
    }
    let isEditingBlocked = false;

    // Se a opção blockEditingUntilPaid estiver ativa e não for superadmin/master:
    if (onboardingConfig.blockEditingUntilPaid !== false && !isSupportMode) {
      const vendor = await prisma.vendor.findUnique({
        where: { id: site.vendorId },
        select: { uid: true, status: true, bioPlanId: true },
      });
      const isMasterVendor = vendor?.uid === "vendor_main_01";
      if (!isMasterVendor) {
        const [sub, paymentSetting] = await Promise.all([
          prisma.subscription.findUnique({
            where: { vendorId: site.vendorId },
            select: { status: true },
          }),
          prisma.vendorSetting.findUnique({
            where: { vendorId_key: { vendorId: site.vendorId, key: "onboarding_payment_status" } },
          }).catch(() => null),
        ]);
        const isPaidSub = sub?.status === "active" || sub?.status === "active_subscriber";
        const isPaidByWebhook = paymentSetting?.value === "paid";
        let isPaidPlan = false;
        if (vendor?.bioPlanId) {
          const bp = await prisma.bioPlan.findUnique({
            where: { id: vendor.bioPlanId },
            select: { priceMonthly: true, hasTrial: true },
          });
          if (bp && !bp.hasTrial) isPaidPlan = true;
        }

        if (!isPaidSub && !isPaidByWebhook && !isPaidPlan) {
          isEditingBlocked = true;
        }
      }
    }

    return {
      success: true,
      isSupportMode,
      isEditingBlocked,
      checkoutUrl: onboardingConfig.checkoutUrl || "/biosite/planos",
      site: {
        ...site,
        whatsappEnabled: globalWhatsappEnabled ? (site as any).whatsappEnabled : false,
        buttons: JSON.parse(site.buttons || "[]") as BioButton[],
        catalogGroups: JSON.parse(site.catalogGroups || "[]") as CatalogGroup[],
        storeSettings: (() => {
          try {
            return typeof (site as any).storeSettings === "string"
              ? JSON.parse((site as any).storeSettings || "{}")
              : (site as any).storeSettings || {};
          } catch {
            return {};
          }
        })(),
      },
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Atualizar aparência / configurações ──────────────────────
export async function updateBioSiteAction(
  id: string,
  data: Partial<{
    name: string;
    customDomain: string | null;
    published: boolean;
    primaryColor: string;
    textColor: string;
    bgColor: string;
    font: string;
    fontSize: string;
    logoUrl: string | null;
    logoShape: string;
    coverImageUrl: string | null;
    coverVideoUrl: string | null;
    businessName: string | null;
    description: string | null;
    address: string | null;
    addressBtnText: string | null;
    addressBgColor: string | null;
    addressTextColor: string | null;
    addressBtnColor: string | null;
    addressBtnTextColor: string | null;
    pixBtnColor: string | null;
    pixBtnTextColor: string | null;
    wifiBtnColor: string | null;
    wifiBtnTextColor: string | null;
    loyaltyBtnColor: string | null;
    loyaltyBtnTextColor: string | null;
    agendaBtnColor: string | null;
    agendaBtnTextColor: string | null;
    agendaVisible: boolean;
    agendaTitleVisible: boolean;
    agendaTitle: string | null;
    agendaBtnText: string | null;
    pixType: string | null;
    pixKey: string | null;
    pixVisible: boolean;
    wifiName: string | null;
    wifiPassword: string | null;
    wifiVisible: boolean;
    agencyName: string;
    agencyLogo: string;
    agencyLink: string;
    whatsappTriggerMessage: string;
    whatsappInstanceName: string | null;
    whatsappInstanceStatus: string | null;
    whatsappAutomationEnabled: boolean;
    whatsappEnabled: boolean;
    whatsappConfirmationMsg: string | null;
    buttons: BioButton[];
    catalogGroups: CatalogGroup[];
  }>
) {
  try {
    const {
      buttons,
      catalogGroups,
      storeSettings,
      services: _s,
      professionals: _p,
      loyaltyProgram: _lp,
      referralProgram: _rp,
      defaultServices: _ds,
      id: _id,
      vendorId: _vid,
      createdAt: _ca,
      updatedAt: _ua,
      ...rest
    } = data as any;

    // Se o bloqueio de edição para clientes não pagantes estiver ativo:
    const { getBioOnboardingConfig } = await import("@/lib/bioflow/onboardingConfig");
    const [onboardingConfig, globalWaSetting] = await Promise.all([
      getBioOnboardingConfig(),
      prisma.globalSetting.findUnique({ where: { key: "global_whatsapp_enabled" } }).catch(() => null),
    ]);
    let globalWhatsappEnabled = globalWaSetting ? globalWaSetting.value !== "false" : true;
    if (!globalWaSetting) {
      const mainSite = await prisma.bioSite.findFirst({
        where: { vendor: { uid: "vendor_main_01" } },
        select: { whatsappEnabled: true },
      }).catch(() => null);
      if (mainSite && mainSite.whatsappEnabled === false) {
        globalWhatsappEnabled = false;
      }
    }

    let isSupportAdmin = false;
    try {
      const session = await getServerSession(authOptions);
      const role = (session?.user as any)?.role;
      const vendorUid = (session?.user as any)?.vendorUid;
      if (role === "superadmin" || role === "admin" || vendorUid === "vendor_main_01") {
        isSupportAdmin = true;
      }
    } catch {}

    if (onboardingConfig.blockEditingUntilPaid !== false && !isSupportAdmin) {
      const targetSite = await prisma.bioSite.findUnique({
        where: { id },
        select: { vendorId: true },
      });
      if (targetSite) {
        const vendor = await prisma.vendor.findUnique({
          where: { id: targetSite.vendorId },
          select: { uid: true, bioPlanId: true },
        });
        if (vendor && vendor.uid !== "vendor_main_01") {
          const [sub, paymentSetting] = await Promise.all([
            prisma.subscription.findUnique({
              where: { vendorId: targetSite.vendorId },
              select: { status: true },
            }),
            prisma.vendorSetting.findUnique({
              where: { vendorId_key: { vendorId: targetSite.vendorId, key: "onboarding_payment_status" } },
            }).catch(() => null),
          ]);
          const isPaidSub = sub?.status === "active" || sub?.status === "active_subscriber";
          const isPaidByWebhook = paymentSetting?.value === "paid";
          let isPaidPlan = false;
          if (vendor.bioPlanId) {
            const bp = await prisma.bioPlan.findUnique({
              where: { id: vendor.bioPlanId },
              select: { priceMonthly: true, hasTrial: true },
            });
            if (bp && !bp.hasTrial) isPaidPlan = true;
          }
          if (!isPaidSub && !isPaidByWebhook && !isPaidPlan) {
            return {
              success: false,
              error: "Modo de edição bloqueado. Finalize a assinatura do plano para salvar alterações.",
            };
          }
        }
      }
    }

    if (data.published === true) {
      const perm = await checkBioSitePublishPermissionAction(id);
      if (perm && !perm.canPublish) {
        return {
          success: false,
          error: perm.message || "Seu plano atual não permite publicar o mini-site.",
        };
      }
    }

    await prisma.bioSite.update({
      where: { id },
      data: {
        ...rest,
        ...(buttons !== undefined ? { buttons: JSON.stringify(buttons) } : {}),
        ...(catalogGroups !== undefined ? { catalogGroups: JSON.stringify(catalogGroups) } : {}),
        ...(storeSettings !== undefined
          ? { storeSettings: typeof storeSettings === "string" ? storeSettings : JSON.stringify(storeSettings) }
          : {}),
      },
    });
    revalidatePath(`/admin/linknabio/${id}`);
    revalidatePath(`/linknabio`);
    revalidatePath(`/biosite`);
    return { success: true };
  } catch (e: any) {
    console.error("Error in updateBioSiteAction:", e);
    return { success: false, error: e.message };
  }
}

// ─── Deletar BioSite ──────────────────────────────────────────
export async function deleteBioSiteAction(id: string) {
  try {
    const vendorId = await getVendorId();
    await prisma.bioSite.deleteMany({ where: { id, vendorId } });
    revalidatePath("/admin/linknabio");
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Serviços da Agenda ───────────────────────────────────────
export async function createServiceAction(bioSiteId: string, data: { name: string; duration: number; price: number }) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Site não encontrado");

    const count = await prisma.bioService.count({ where: { bioSiteId } });
    const service = await prisma.bioService.create({
      data: { bioSiteId, name: data.name, duration: data.duration, price: data.price, order: count },
    });
    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true, service };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteServiceAction(id: string) {
  try {
    await prisma.bioService.delete({ where: { id } });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Profissionais ────────────────────────────────────────────
export async function createProfessionalAction(bioSiteId: string, data: { name: string }) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Site não encontrado");

    const prof = await prisma.bioProfessional.create({
      data: { bioSiteId, name: data.name },
    });
    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true, professional: prof };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateProfessionalScheduleAction(id: string, schedule: any) {
  try {
    await prisma.bioProfessional.update({
      where: { id },
      data: { schedule: JSON.stringify(schedule) },
    });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteProfessionalAction(id: string) {
  try {
    await prisma.bioProfessional.delete({ where: { id } });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Estatísticas ────────────────────────────────────────────
export async function getBioSiteStatsAction(bioSiteId: string) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Sem acesso");

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [total, last30, mobile, desktop, bookings] = await Promise.all([
      prisma.bioSiteView.count({ where: { bioSiteId } }),
      prisma.bioSiteView.count({ where: { bioSiteId, createdAt: { gte: thirtyDaysAgo } } }),
      prisma.bioSiteView.count({ where: { bioSiteId, device: "mobile" } }),
      prisma.bioSiteView.count({ where: { bioSiteId, device: "desktop" } }),
      prisma.bioBooking.count({ where: { bioSiteId, status: { not: "CANCELLED" } } }),
    ]);

    return { success: true, stats: { total, last30, mobile, desktop, bookings } };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Acesso do Cliente ────────────────────────────────────────
export async function grantAccessAction(bioSiteId: string, email: string, permissions: Record<string, boolean>) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Site não encontrado");

    await prisma.bioSiteAccess.upsert({
      where: { bioSiteId_email: { bioSiteId, email } },
      create: { bioSiteId, email, permissions: JSON.stringify(permissions) },
      update: { permissions: JSON.stringify(permissions) },
    });
    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Fidelidade (Loyalty) ──────────────────────────────────────
export async function getLoyaltyProgramAction(bioSiteId: string) {
  try {
    const vendorId = await getVendorId();
    // Validate access
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Acesso negado");

    let program = await prisma.bioLoyaltyProgram.findUnique({
      where: { bioSiteId },
      include: {
        customers: {
          orderBy: { updatedAt: "desc" }
        }
      }
    });

    if (!program) {
      program = await prisma.bioLoyaltyProgram.create({
        data: { bioSiteId },
        include: { customers: true }
      });
    }
    
    return { success: true, program };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateLoyaltyProgramAction(bioSiteId: string, data: { isActive: boolean; stampsRequired: number; rewardText: string; validationPin: string; }) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Acesso negado");

    const program = await prisma.bioLoyaltyProgram.upsert({
      where: { bioSiteId },
      create: { bioSiteId, ...data },
      update: data,
    });
    
    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true, program };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Fidelidade Publica (Para o Cliente) ───────────────────────
export async function getLoyaltyProgramPublicAction(slug: string) {
  try {
    const site = await prisma.bioSite.findUnique({ where: { slug }, include: { loyaltyProgram: true } });
    if (!site || !site.loyaltyProgram || !site.loyaltyProgram.isActive) return { success: false, error: "Programa de fidelidade indisponível." };
    
    return { 
      success: true, 
      program: {
        id: site.loyaltyProgram.id,
        stampsRequired: site.loyaltyProgram.stampsRequired,
        rewardText: site.loyaltyProgram.rewardText,
        siteName: site.name,
        primaryColor: site.primaryColor,
        bgColor: site.bgColor,
        textColor: site.textColor
      } 
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function registerLoyaltyCustomerAction(programId: string, name: string, whatsapp: string) {
  try {
    // Formata whatsapp para apenas numeros
    const formattedPhone = whatsapp.replace(/\D/g, '');
    
    let customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { loyaltyProgramId_whatsapp: { loyaltyProgramId: programId, whatsapp: formattedPhone } }
    });

    if (!customer) {
      customer = await prisma.bioLoyaltyCustomer.create({
        data: {
          loyaltyProgramId: programId,
          name,
          whatsapp: formattedPhone,
        }
      });
    }

    return { success: true, customer };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function getLoyaltyCustomerAction(customerId: string) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({ where: { id: customerId } });
    if (!customer) throw new Error("Cliente não encontrado.");
    return { success: true, customer };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function addLoyaltyStampAction(customerId: string, pin: string) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({ 
      where: { id: customerId }, 
      include: { program: true }
    });
    
    if (!customer) throw new Error("Cliente não encontrado.");
    if (customer.program.validationPin !== pin) throw new Error("PIN incorreto.");
    if (customer.stampsCount >= customer.program.stampsRequired) throw new Error("Cartela já está cheia!");

    // Adiciona o selo
    await prisma.$transaction([
      prisma.bioLoyaltyStamp.create({ data: { customerId } }),
      prisma.bioLoyaltyCustomer.update({
        where: { id: customerId },
        data: { 
          stampsCount: customer.stampsCount + 1,
          lastStampAt: new Date()
        }
      })
    ]);

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function redeemLoyaltyRewardAction(customerId: string) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({ 
      where: { id: customerId }, 
      include: { program: true }
    });
    
    if (!customer) throw new Error("Cliente não encontrado.");
    if (customer.stampsCount < customer.program.stampsRequired) throw new Error("Selos insuficientes para o resgate.");

    // Reseta selos e aumenta total de resgates
    await prisma.bioLoyaltyCustomer.update({
      where: { id: customerId },
      data: {
        stampsCount: 0,
        totalRedeemed: customer.totalRedeemed + 1
      }
    });

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function applyDefaultServicesAction(bioSiteId: string, services: { name: string; duration: number; price: number }[]) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Site não encontrado");

    // Deleta os serviços antigos
    await prisma.bioService.deleteMany({ where: { bioSiteId } });

    // Cria os novos em lote
    for (let i = 0; i < services.length; i++) {
      const s = services[i];
      await prisma.bioService.create({
        data: {
          bioSiteId,
          name: s.name,
          duration: s.duration,
          price: s.price,
          order: i,
        },
      });
    }

    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Perfil do Cliente & Fatura ───────────────────────────────
export async function getClientProfileAndBillingAction() {
  try {
    // Usa sessão do usuário logado para pegar o vendorId correto
    let vendorId: string;
    try {
      const { getServerSession } = await import("next-auth");
      const { authOptions } = await import("@/lib/auth-options");
      const session = await getServerSession(authOptions);
      const sessionVendorId = (session?.user as any)?.vendorId;
      vendorId = sessionVendorId || await getVendorId();
    } catch {
      vendorId = await getVendorId();
    }

    const [vendor, siteCount] = await Promise.all([
      prisma.vendor.findUnique({
        where: { id: vendorId },
        include: {
          users: { select: { id: true, firstName: true, lastName: true, email: true } },
          subscription: true,
        },
      }),
      prisma.bioSite.count({ where: { vendorId } }),
    ]);

    if (!vendor) return { success: false, error: "Vendor não encontrado" };

    const user = vendor.users[0];
    const clientName = user ? `${user.firstName} ${user.lastName}`.trim() || vendor.name : vendor.name;
    const clientEmail = user ? user.email : vendor.email;

    // Busca o plano associado ou fallback
    let plan = null;
    if (vendor.bioPlanId) {
      plan = await prisma.bioPlan.findUnique({ where: { id: vendor.bioPlanId } });
    }
    if (!plan) {
      plan = await prisma.bioPlan.findFirst({ orderBy: { order: "asc" } });
    }

    const planName = plan ? plan.name : "Plano Padrão";
    const priceMonthly = plan ? plan.priceMonthly : 0;
    const maxBioSites = plan ? plan.maxBioSites : 1;
    const paymentUrl = plan ? plan.paymentUrl || plan.buttonUrl || "/biosite/pg" : "/biosite/pg";

    // Auto-heal: Se o vendedor possui status ativo (1), mas a degustação expirou ou não há assinatura, renova automaticamente por 30 dias
    const now = new Date();
    if (vendor.status === 1 && (!vendor.subscription || vendor.subscription.status !== "active" || !vendor.trialExpiresAt || new Date(vendor.trialExpiresAt).getTime() < now.getTime())) {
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
        console.warn("Auto-heal subscription warning:", e);
      }
    }

    // Cálculo da data de vencimento da fatura
    let dueDate: Date;
    let isTrial = false;

    if (vendor.trialExpiresAt) {
      dueDate = new Date(vendor.trialExpiresAt);
      isTrial = true;
    } else {
      // Ciclo mensal: 30 dias a partir da data de criação (expira às 23:59:59 do dia)
      const baseDate = new Date(vendor.createdAt);
      const nextDue = new Date(now.getFullYear(), now.getMonth(), baseDate.getDate(), 23, 59, 59);
      if (nextDue.getTime() < now.getTime()) {
        nextDue.setMonth(nextDue.getMonth() + 1);
      }
      dueDate = nextDue;
    }

    const nowTime = Date.now();
    const dueTime = dueDate.getTime();
    const diffMs = dueTime - nowTime;
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    // Se o vendedor tem status = 1 e subscription ativa/trial, nunca mostra como expirado
    const hasActiveSubscription = vendor.subscription?.status === "active" || vendor.subscription?.status === "trial" || (vendor.status === 1 && dueTime > nowTime);
    const isExpired = vendor.status === 0 ? true : (hasActiveSubscription ? false : daysRemaining < 0);
    const isExpiringSoon = hasActiveSubscription ? false : (daysRemaining <= 7 && daysRemaining >= 0);

    const formattedDueDate = dueDate.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const features: string[] = [];
    if (plan?.hasCatalog) features.push("Catálogo Digital de Produtos");
    if (plan?.hasAgenda) features.push("Agendamento Online Integrado");
    if (plan?.hasFidelidade) features.push("Clube de Fidelidade com Selos");
    if (plan?.hasCustomDomain) features.push("Domínio Próprio Personalizado");
    if ((plan as any)?.removeWatermark) features.push("Sem Marca d'água");
    if (features.length === 0) features.push("Mini Site com Links e Botões", "Editor Visual Completo", "QR Code Integrado");

    return {
      success: true,
      profile: {
        name: clientName,
        email: clientEmail,
        phone: null,
      },
      billing: {
        planName,
        priceMonthly,
        maxBioSites,
        usedBioSitesCount: siteCount,
        isTrial,
        dueDate: dueDate.toISOString(),
        formattedDueDate,
        daysRemaining,
        isExpired,
        isExpiringSoon,
        paymentUrl,
        features,
      },
    };
  } catch (error: any) {
    console.error("Erro ao carregar perfil e fatura:", error);
    return { success: false, error: error.message };
  }
}

export async function updateClientProfileDetailsAction(data: {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}) {
  try {
    const vendorId = await getVendorId();
    const updateData: any = {};
    if (data.name) updateData.name = data.name.trim();
    if (data.email) updateData.email = data.email.toLowerCase().trim();

    await prisma.vendor.update({
      where: { id: vendorId },
      data: updateData,
    });

    const user = await prisma.user.findFirst({ where: { vendorId } });
    if (user) {
      const userUpdate: any = {};
      if (data.name) {
        userUpdate.firstName = data.name.split(" ")[0] || "Cliente";
        userUpdate.lastName = data.name.split(" ").slice(1).join(" ") || "";
      }
      if (data.email) userUpdate.email = data.email.toLowerCase().trim();
      if (data.password && data.password.trim().length > 0) {
        userUpdate.password = await bcrypt.hash(data.password.trim(), 10);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: userUpdate,
      });
    }

    revalidatePath("/admin/linknabio");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Leads ────────────────────────────────────────────────────
export async function getBioSiteLeadsAction(bioSiteId: string) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Acesso negado");

    const leads = await prisma.bioLead.findMany({
      where: { bioSiteId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, leads };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function createBioLeadAction(bioSiteId: string, name: string, whatsapp: string) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Acesso negado");

    const cleanPhone = whatsapp.replace(/\D/g, "");
    if (!name.trim()) throw new Error("Nome é obrigatório");
    if (!cleanPhone || cleanPhone.length < 10) throw new Error("WhatsApp inválido");

    const existingLead = await prisma.bioLead.findFirst({
      where: { bioSiteId, whatsapp: cleanPhone }
    });

    if (existingLead) {
      await prisma.bioLead.update({
        where: { id: existingLead.id },
        data: { name: name.trim() }
      });
      return { success: true, lead: existingLead, isNew: false };
    }

    const lead = await prisma.bioLead.create({
      data: {
        bioSiteId,
        name: name.trim(),
        whatsapp: cleanPhone,
        origin: "Cadastro Manual"
      }
    });

    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true, lead, isNew: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Bookings / Agendamentos ──────────────────────────────────
export async function getBioSiteBookingsAction(bioSiteId: string, dateFilter?: string) {
  try {
    const vendorId = await getVendorId();
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId, vendorId } });
    if (!site) throw new Error("Acesso negado");

    const whereClause: any = { bioSiteId };
    if (dateFilter && dateFilter !== "all") {
      whereClause.date = dateFilter;
    }

    const bookings = await prisma.bioBooking.findMany({
      where: whereClause,
      include: {
        professional: true,
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    const services = await prisma.bioService.findMany({ where: { bioSiteId } });
    const serviceMap = services.reduce((acc, s) => { acc[s.id] = s; return acc; }, {} as any);

    const formattedBookings = bookings.map(b => ({
      ...b,
      service: b.serviceId ? serviceMap[b.serviceId] : null
    }));

    return { success: true, bookings: formattedBookings };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateBioBookingStatusAction(bookingId: string, status: string) {
  try {
    const booking = await prisma.bioBooking.update({
      where: { id: bookingId },
      data: { status }
    });
    revalidatePath(`/admin/linknabio/${booking.bioSiteId}`);
    return { success: true, booking };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateBioBookingAction(bookingId: string, data: {
  serviceId?: string;
  professionalId?: string;
  date?: string;
  time?: string;
  clientName?: string;
  clientPhone?: string;
  observations?: string;
  status?: string;
}) {
  try {
    const booking = await prisma.bioBooking.update({
      where: { id: bookingId },
      data
    });
    revalidatePath(`/admin/linknabio/${booking.bioSiteId}`);
    return { success: true, booking };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteBioBookingAction(bookingId: string) {
  try {
    const booking = await prisma.bioBooking.delete({
      where: { id: bookingId }
    });
    revalidatePath(`/admin/linknabio/${booking.bioSiteId}`);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ─── Facebook Pixel do BioSite / Painel (/biosite) ───────────

export async function getBioSitePixelAction(): Promise<{
  success: boolean;
  pixelId: string;
  error?: string;
}> {
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: "biosite_facebook_pixel_id" },
    });

    if (setting !== null) {
      return { success: true, pixelId: (setting.value || "").trim() };
    }

    // Se ainda não configurado para /biosite, tenta usar como sugestão o pixel da Landing Page ou Sales Page
    let fallback = "";
    try {
      const landingPage = await prisma.bioLandingPage.findUnique({ where: { id: "default" } });
      if (landingPage?.blocks) {
        const parsed = JSON.parse(landingPage.blocks);
        if (parsed?.facebookPixelId && typeof parsed.facebookPixelId === "string") {
          fallback = parsed.facebookPixelId.trim();
        }
      }
    } catch (e) {}

    if (!fallback) {
      try {
        const spSetting = await prisma.globalSetting.findUnique({ where: { key: "sales_page_config" } });
        if (spSetting?.value) {
          const parsed = JSON.parse(spSetting.value);
          const digits = (parsed.headScripts || "").match(/fbq\('init',\s*'([0-9]+)'\)/);
          if (digits && digits[1]) {
            fallback = digits[1];
          }
        }
      } catch (e) {}
    }

    if (!fallback) {
      fallback = "1116856220833635";
    }

    return { success: true, pixelId: fallback };
  } catch (e: any) {
    return { success: false, pixelId: "1116856220833635", error: e.message };
  }
}

export async function saveBioSitePixelAction(pixelId: string): Promise<{
  success: boolean;
  pixelId: string;
  error?: string;
}> {
  try {
    const cleanId = (pixelId || "").trim();
    await prisma.globalSetting.upsert({
      where: { key: "biosite_facebook_pixel_id" },
      create: {
        key: "biosite_facebook_pixel_id",
        value: cleanId,
      },
      update: {
        value: cleanId,
      },
    });

    revalidatePath("/admin/linknabio");
    revalidatePath("/admin/linknabio/config");
    revalidatePath("/biosite");
    revalidatePath("/biosite/config");

    return { success: true, pixelId: cleanId };
  } catch (e: any) {
    console.error("Erro ao salvar Pixel do BioSite:", e);
    return { success: false, pixelId: "", error: e.message || "Erro ao salvar Pixel" };
  }
}

// ─── Buscar dados para disparar fluxo (Lista de BotFlows e WhatsApp) ─────
export async function getBioSiteFlowTriggerDataAction(bioSiteId: string) {
  try {
    let sessionVendorId: string | null = null;
    let isPlatformAdmin = false;
    let userEmail: string | null = null;
    let userId: string | null = null;

    try {
      const session = await getServerSession(authOptions);
      sessionVendorId = (session?.user as any)?.vendorId || null;
      const role = (session?.user as any)?.role;
      userEmail = (session?.user as any)?.email || null;
      userId = (session?.user as any)?.id || null;

      isPlatformAdmin =
        role === "ADMIN" ||
        role === "SUPERADMIN" ||
        role === "admin" ||
        role === "superadmin" ||
        userEmail === "contato@botvende.com";
    } catch (e) {
      console.warn("Could not check session in getBioSiteFlowTriggerDataAction:", e);
    }

    // Se tiver usuário logado na sessão, busca no banco para garantir papel e vendorId
    if (userId || userEmail) {
      try {
        const dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              ...(userId ? [{ id: userId }] : []),
              ...(userEmail ? [{ email: userEmail }] : []),
            ],
          },
          select: { vendorId: true, role: true },
        });
        if (dbUser) {
          if (!sessionVendorId && dbUser.vendorId) {
            sessionVendorId = dbUser.vendorId;
          }
          if (
            dbUser.role === "ADMIN" ||
            dbUser.role === "SUPERADMIN" ||
            dbUser.role === "admin" ||
            dbUser.role === "superadmin"
          ) {
            isPlatformAdmin = true;
          }
        }
      } catch (err) {
        console.warn("Error checking dbUser in getBioSiteFlowTriggerDataAction:", err);
      }
    }

    const site = await prisma.bioSite.findUnique({
      where: { id: bioSiteId },
      select: { vendorId: true, whatsappInstanceName: true },
    });

    const candidateVendorIds = new Set<string>();
    if (sessionVendorId) candidateVendorIds.add(sessionVendorId);
    if (site?.vendorId) candidateVendorIds.add(site.vendorId);

    try {
      const defaultVendorId = await getVendorId();
      if (defaultVendorId) candidateVendorIds.add(defaultVendorId);
    } catch {}

    try {
      const mainVendor = await prisma.vendor.findFirst({
        orderBy: { createdAt: "asc" },
      });
      if (mainVendor) candidateVendorIds.add(mainVendor.id);

      const vendorMain01 = await prisma.vendor.findFirst({
        where: { uid: "vendor_main_01" },
      });
      if (vendorMain01) candidateVendorIds.add(vendorMain01.id);
    } catch {}

    let flows: Array<{
      id: string;
      title: string;
      status: number;
      triggerType: string | null;
      triggerKeywords: string | null;
    }> = [];

    try {
      // Busca todos os fluxos disponíveis no banco de dados para listar todas as opções criadas
      flows = await prisma.botFlow.findMany({
        select: {
          id: true,
          title: true,
          status: true,
          triggerType: true,
          triggerKeywords: true,
          vendorId: true,
          updatedAt: true,
        },
        orderBy: {
          updatedAt: "desc",
        },
      });

      // Se houver vendors candidatos (do usuário/site), coloca os fluxos dele no topo
      if (candidateVendorIds.size > 0 && flows.length > 0) {
        flows.sort((a: any, b: any) => {
          const aIsCandidate = candidateVendorIds.has(a.vendorId) ? 1 : 0;
          const bIsCandidate = candidateVendorIds.has(b.vendorId) ? 1 : 0;
          if (aIsCandidate !== bIsCandidate) {
            return bIsCandidate - aIsCandidate;
          }
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        });
      }

      // 3. Se ainda assim a lista estiver completamente vazia (banco novo ou sem fluxos criados),
      // cria automaticamente o fluxo modelo oficial de Música IA para já deixar pronto para uso
      if (flows.length === 0) {
        try {
          const targetVendorId =
            sessionVendorId ||
            site?.vendorId ||
            (await getVendorId().catch(() => null));

          if (targetVendorId) {
            const { MUSICA_IA_TEMPLATE } = await import("@/app/bot-flows/templates/musica-ia");
            const flowData = MUSICA_IA_TEMPLATE.generate();
            const autoCreated = await prisma.botFlow.create({
              data: {
                vendorId: targetVendorId,
                title: "🎵 Criar Música Personalizada (IA)",
                data: flowData,
                triggerType: "keywords",
                triggerKeywords: "quero uma música por favor, quero criar minha música, pedir música, criar música, quero uma música",
                status: 1,
              },
              select: {
                id: true,
                title: true,
                status: true,
                triggerType: true,
                triggerKeywords: true,
              },
            });
            if (autoCreated) {
              flows.push(autoCreated);
            }
          }
        } catch (autoErr) {
          console.warn("Nao foi possivel auto-criar fluxo padrao:", autoErr);
        }
      }
    } catch (queryErr) {
      console.error("Erro na consulta de fluxos botFlow:", queryErr);
    }

    // Deduplica os fluxos pelo id para não repetir
    const seenIds = new Set<string>();
    flows = flows.filter((f) => {
      if (seenIds.has(f.id)) return false;
      seenIds.add(f.id);
      return true;
    });

    // Buscar conexão WhatsApp do vendor
    let waConnection = null;
    try {
      waConnection =
        (await prisma.whatsAppConnection.findFirst({
          where: {
            vendorId: { in: Array.from(candidateVendorIds) },
            status: "connected",
          },
          select: {
            number: true,
            instanceName: true,
          },
        })) ||
        (await prisma.whatsAppConnection.findFirst({
          where: { vendorId: { in: Array.from(candidateVendorIds) } },
          select: {
            number: true,
            instanceName: true,
          },
        })) ||
        (await prisma.whatsAppConnection.findFirst({
          where: { status: "connected" },
          select: {
            number: true,
            instanceName: true,
          },
        }));
    } catch (waErr) {
      console.warn("Could not query whatsAppConnection:", waErr);
    }

    let defaultPhone = waConnection?.number || "";
    defaultPhone = defaultPhone.replace(/\D/g, "");

    return {
      success: true,
      flows,
      defaultPhone,
      instanceName: waConnection?.instanceName || site?.whatsappInstanceName || null,
    };
  } catch (e: any) {
    console.error("Erro ao buscar dados de disparo de fluxo para BioSite:", e);
    return { success: false, flows: [], defaultPhone: "", error: e.message };
  }
}

// ─── Criar Fluxo Rápido a partir de Modelo para BioSite ──────────────────
export async function createQuickTemplateFlowAction(bioSiteId: string, templateType: string = "musica") {
  try {
    let sessionVendorId: string | null = null;
    try {
      const session = await getServerSession(authOptions);
      sessionVendorId = (session?.user as any)?.vendorId || null;
    } catch {}

    const site = await prisma.bioSite.findUnique({
      where: { id: bioSiteId },
      select: { vendorId: true, name: true },
    });

    const targetVendorId = sessionVendorId || site?.vendorId || (await getVendorId());

    const { MUSICA_IA_TEMPLATE } = await import("@/app/bot-flows/templates/musica-ia");
    const flowData = MUSICA_IA_TEMPLATE.generate();

    const title = "🎵 Funil Premium: Música Personalizada IA";
    const triggerKeywords = "quero uma música por favor, quero uma música para uma pessoa especial, quero uma música, criar música, pedir música, quero criar minha música";

    const newFlow = await prisma.botFlow.create({
      data: {
        vendorId: targetVendorId,
        title,
        data: flowData,
        triggerType: "keywords",
        triggerKeywords,
        status: 1, // Ativo
      },
      select: {
        id: true,
        title: true,
        status: true,
        triggerType: true,
        triggerKeywords: true,
      },
    });

    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    revalidatePath("/bot-flows");

    return {
      success: true,
      flow: newFlow,
    };
  } catch (e: any) {
    console.error("Erro ao criar fluxo de modelo para BioSite:", e);
    return { success: false, error: e.message || "Erro ao criar fluxo" };
  }
}

// ─── Central de Anúncios & Pop-ups do BioSite: Estado de Exibição ─────────
export async function getBioSiteAdPopupStateAction(bioSiteId?: string) {
  try {
    const { getBioOnboardingConfig } = await import("@/lib/bioflow/onboardingConfig");
    const config = await getBioOnboardingConfig();

    let session: any = null;
    try {
      session = await getServerSession(authOptions);
    } catch {}

    const userEmail = (session?.user?.email || "").toLowerCase().trim();
    const role = String((session?.user as any)?.role || "").toLowerCase();
    const vendorUid = String((session?.user as any)?.vendorUid || "");
    const sessionVendorId = (session?.user as any)?.vendorId || null;

    let site: { id: string; slug: string; name: string; businessName: string | null; vendorId: string } | null = null;
    if (bioSiteId) {
      site = await prisma.bioSite.findUnique({
        where: { id: bioSiteId },
        select: { id: true, slug: true, name: true, businessName: true, vendorId: true },
      });
    } else if (sessionVendorId) {
      site = await prisma.bioSite.findFirst({
        where: { vendorId: sessionVendorId },
        orderBy: { createdAt: "desc" },
        select: { id: true, slug: true, name: true, businessName: true, vendorId: true },
      });
    }

    const targetVendorId = sessionVendorId || site?.vendorId || null;

    let isSuperadmin =
      role === "superadmin" ||
      vendorUid === "vendor_main_01" ||
      userEmail === "contato@botvende.com";

    let isUnpaidOrTrial = true;

    if (targetVendorId) {
      const [vendor, paymentSetting, sub] = await Promise.all([
        prisma.vendor.findUnique({
          where: { id: targetVendorId },
          select: { id: true, uid: true, status: true, bioPlanId: true },
        }),
        prisma.vendorSetting.findUnique({
          where: { vendorId_key: { vendorId: targetVendorId, key: "onboarding_payment_status" } },
        }).catch(() => null),
        prisma.subscription.findUnique({
          where: { vendorId: targetVendorId },
          select: { status: true },
        }).catch(() => null),
      ]);

      if (vendor?.uid === "vendor_main_01") {
        isSuperadmin = true;
      }

      const hasPaidSub = sub?.status === "active" || sub?.status === "active_subscriber";
      let hasNonTrialPlan = false;
      if (vendor?.bioPlanId) {
        const bp = await prisma.bioPlan.findUnique({
          where: { id: vendor.bioPlanId },
          select: { hasTrial: true },
        }).catch(() => null);
        if (bp && !bp.hasTrial) hasNonTrialPlan = true;
      }

      if (paymentSetting?.value === "paid" || hasPaidSub || hasNonTrialPlan) {
        isUnpaidOrTrial = false;
      } else if (paymentSetting?.value === "pending_checkout") {
        isUnpaidOrTrial = true;
      } else {
        // Verifica se existe log de venda aprovada (diferente de cadastro de formulário)
        const saleLogs = await prisma.webhookLog.findMany({
          where: { vendorId: targetVendorId, event: "bioflow:sale", status: "processed" },
          take: 5,
          orderBy: { createdAt: "desc" },
        }).catch(() => []);

        const hasRealPurchase = saleLogs.some((l) => {
          try {
            const p: any = typeof l.payload === "string" ? JSON.parse(l.payload || "{}") : (l.payload || {});
            return p?.event !== "user_registration";
          } catch {
            return false;
          }
        });

        isUnpaidOrTrial = !hasRealPurchase;
      }
    }

    const audience = config.targetAudience || "unpaid_leads";
    let eligibleByAudience = false;
    if (audience === "everyone") {
      eligibleByAudience = true;
    } else if (audience === "all_clients") {
      eligibleByAudience = !isSuperadmin;
    } else {
      eligibleByAudience = !isSuperadmin && isUnpaidOrTrial;
    }

    return {
      success: true,
      config,
      eligibleByAudience,
      isSuperadmin,
      isUnpaidOrTrial,
      userEmail,
      slug: site?.slug || "",
      siteName: site?.businessName || site?.name || "Meu Mini-Site",
    };
  } catch (e: any) {
    console.error("Erro em getBioSiteAdPopupStateAction:", e);
    return {
      success: false,
      eligibleByAudience: false,
      error: e.message,
    };
  }
}

