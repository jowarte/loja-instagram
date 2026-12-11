"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { BioLoyaltyProgram } from "./types";

async function getFirstVendorId(): Promise<string> {
  const vendor = await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } });
  if (!vendor) throw new Error("Nenhum vendor encontrado");
  return vendor.id;
}

import { checkBioSitePublishPermissionAction } from "@/app/admin/linknabio/plans/actions";

export async function getFidelityProgramAction(bioSiteId: string) {
  try {
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId } });
    if (!site) throw new Error("BioSite não encontrado");

    const permission = await checkBioSitePublishPermissionAction(bioSiteId);

    let program = await prisma.bioLoyaltyProgram.findUnique({
      where: { bioSiteId },
      include: {
        bioSite: true,
        customers: {
          orderBy: { updatedAt: "desc" },
          include: { transactions: { orderBy: { createdAt: "desc" } } }
        }
      }
    });

    if (!program) {
      program = await prisma.bioLoyaltyProgram.create({
        data: { bioSiteId },
        include: { 
          bioSite: true,
          customers: {
            include: { transactions: { orderBy: { createdAt: "desc" } } }
          }
        }
      });
    }
    
    return { success: true, program, permission };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateFidelityProgramAction(bioSiteId: string, data: Partial<BioLoyaltyProgram>) {
  try {
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId } });
    if (!site) throw new Error("BioSite não encontrado");

    const { id, bioSiteId: _, createdAt, updatedAt, ...cleanData } = data as any;

    if (cleanData.isActive === true) {
      const permission = await checkBioSitePublishPermissionAction(bioSiteId);
      if (!permission.canPublish) {
        return {
          success: false,
          error: permission.message || "Seu plano está suspenso ou não permite publicar o Clube de Fidelidade. Faça a renovação ou upgrade da sua assinatura."
        };
      }
    }

    const program = await prisma.bioLoyaltyProgram.upsert({
      where: { bioSiteId },
      create: { bioSiteId, ...cleanData },
      update: cleanData,
      include: {
        bioSite: true,
        customers: {
          orderBy: { updatedAt: "desc" }
        }
      }
    });
    
    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true, program };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function getFidelityProgramPublicAction(slug: string) {
  try {
    const site = await prisma.bioSite.findFirst({
      where: {
        OR: [
          { slug },
          { id: slug }
        ]
      },
      include: {
        loyaltyProgram: true,
        vendor: {
          include: {
            subscription: true,
          }
        }
      }
    });
    if (!site || !site.loyaltyProgram) {
      return { success: false, error: "Programa de fidelidade não encontrado." };
    }

    // Verificar se o plano do vendedor permite publicação pública / mensalidade ativa
    if (site.vendor) {
      const vendor = site.vendor as any;
      const isMainVendor = vendor.uid === "vendor_main_01";
      const sub = vendor.subscription;
      const now = new Date();
      const trialValid = vendor.trialExpiresAt ? new Date(vendor.trialExpiresAt).getTime() > now.getTime() : false;
      const subActive = sub?.status === "active" || sub?.status === "trial";
      const hasActiveSub = vendor.status === 1 && (subActive || trialValid || !sub);
      const isExpired = vendor.status === 0 || (!subActive && !trialValid && !!sub);

      if (!isMainVendor) {
        let bioPlan = null;
        if (vendor.bioPlanId) {
          bioPlan = await prisma.bioPlan.findUnique({ where: { id: vendor.bioPlanId } });
        } else if (!hasActiveSub || isExpired) {
          bioPlan = await prisma.bioPlan.findFirst({
            where: { hasTrial: true },
            orderBy: { order: "asc" },
          });
        }

        if (isExpired || (bioPlan && bioPlan.canPublish === false && !hasActiveSub)) {
          return {
            success: false,
            isExpired: true,
            upgradeUrl: bioPlan?.paymentUrl || bioPlan?.buttonUrl || "/linknabio/pg",
            error: isExpired
              ? "Clube de Fidelidade Suspenso / Fatura Vencida"
              : "Clube de Fidelidade em Modo de Teste"
          };
        }
      }
    }

    if (!site.loyaltyProgram.isActive) {
      return { success: false, error: "Programa de fidelidade desativado." };
    }
    
    return { 
      success: true, 
      program: {
        id: site.loyaltyProgram.id,
        type: site.loyaltyProgram.type,
        stampsRequired: site.loyaltyProgram.stampsRequired,
        rewardText: site.loyaltyProgram.rewardText,
        btnText: site.loyaltyProgram.btnText,
        cashbackPercent: site.loyaltyProgram.cashbackPercent,
        minRedeemAmount: site.loyaltyProgram.minRedeemAmount,
        pointsPerReal: site.loyaltyProgram.pointsPerReal,
        pointsRewardThreshold: site.loyaltyProgram.pointsRewardThreshold,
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

export async function registerFidelityCustomerAction(programId: string, name: string, whatsapp: string) {
  try {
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

export async function getFidelityCustomerAction(customerId: string) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { id: customerId },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" }
        }
      }
    });
    if (!customer) throw new Error("Cliente não encontrado.");
    return { success: true, customer };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function creditFidelityActivityAction(customerId: string, activity: { type: string; pricePaid?: number; pin?: string; description?: string }) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { id: customerId },
      include: { program: true }
    });
    if (!customer) throw new Error("Cliente não encontrado.");

    const program = customer.program;

    if (activity.type === "STAMPS") {
      if (activity.pin && program.validationPin !== activity.pin) {
        throw new Error("PIN incorreto.");
      }
      if (customer.stampsCount >= program.stampsRequired) {
        throw new Error("Cartela de carimbos já está cheia!");
      }

      await prisma.$transaction([
        prisma.bioLoyaltyStamp.create({ data: { customerId } }),
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            stampsCount: customer.stampsCount + 1,
            lastStampAt: new Date(),
            totalSpent: customer.totalSpent + (activity.pricePaid || 0)
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_STAMP",
            valueAmount: activity.pricePaid || 0.0,
            description: activity.description || "Carimbo recebido"
          }
        })
      ]);
    } else if (activity.type === "CASHBACK") {
      const price = activity.pricePaid || 0.0;
      if (price <= 0) throw new Error("Valor pago deve ser maior que zero.");
      const earned = Number((price * (program.cashbackPercent / 100)).toFixed(2));

      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            cashbackBalance: customer.cashbackBalance + earned,
            lastStampAt: new Date(),
            totalSpent: customer.totalSpent + (activity.pricePaid || 0)
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_CASHBACK",
            valueAmount: earned,
            description: activity.description || `Cashback de ${program.cashbackPercent}% sobre R$ ${price.toFixed(2)}`
          }
        })
      ]);
    } else if (activity.type === "POINTS") {
      const price = activity.pricePaid || 0.0;
      if (price <= 0) throw new Error("Valor pago deve ser maior que zero.");
      const earnedPoints = Math.floor(price * program.pointsPerReal);

      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            pointsBalance: customer.pointsBalance + earnedPoints,
            lastStampAt: new Date(),
            totalSpent: customer.totalSpent + (activity.pricePaid || 0)
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_POINTS",
            pointsAmount: earnedPoints,
            valueAmount: price,
            description: activity.description || `Pontos creditados: R$ ${price.toFixed(2)}`
          }
        })
      ]);
    } else {
      throw new Error("Modalidade de fidelidade desconhecida.");
    }

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function redeemFidelityRewardAction(customerId: string, activityType: string, redeemValue?: number) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { id: customerId },
      include: { program: true }
    });
    if (!customer) throw new Error("Cliente não encontrado.");

    const program = customer.program;

    if (activityType === "STAMPS") {
      if (customer.stampsCount < program.stampsRequired) {
        throw new Error("Selos insuficientes para resgate.");
      }

      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            stampsCount: 0,
            totalRedeemed: customer.totalRedeemed + 1
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "REDEEM_STAMP",
            description: `Prêmio resgatado: ${program.rewardText}`
          }
        })
      ]);
    } else if (activityType === "CASHBACK") {
      const toRedeem = redeemValue || customer.cashbackBalance;
      if (toRedeem <= 0) throw new Error("Saldo de cashback zerado.");
      if (customer.cashbackBalance < toRedeem) throw new Error("Saldo de cashback insuficiente.");
      if (customer.cashbackBalance < program.minRedeemAmount) {
        throw new Error(`Saldo mínimo necessário para resgate é R$ ${program.minRedeemAmount.toFixed(2)}`);
      }

      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            cashbackBalance: customer.cashbackBalance - toRedeem,
            totalRedeemed: customer.totalRedeemed + 1
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "DEBIT_CASHBACK",
            valueAmount: toRedeem,
            description: `Cashback utilizado como desconto: R$ ${toRedeem.toFixed(2)}`
          }
        })
      ]);
    } else if (activityType === "POINTS") {
      if (customer.pointsBalance < program.pointsRewardThreshold) {
        throw new Error(`Pontos insuficientes. São necessários ${program.pointsRewardThreshold} pontos.`);
      }

      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            pointsBalance: customer.pointsBalance - program.pointsRewardThreshold,
            totalRedeemed: customer.totalRedeemed + 1
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "REDEEM_POINTS",
            pointsAmount: program.pointsRewardThreshold,
            description: `Resgate de pontos: ${program.rewardText}`
          }
        })
      ]);
    } else {
      throw new Error("Modalidade de fidelidade inválida.");
    }

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function findCustomerByWhatsappAction(programId: string, whatsapp: string) {
  try {
    const formattedPhone = whatsapp.replace(/\D/g, '');
    const customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { loyaltyProgramId_whatsapp: { loyaltyProgramId: programId, whatsapp: formattedPhone } },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" }
        }
      }
    });
    return { success: true, customer };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// Find all loyalty programs/customers associated with a whatsapp number
export async function getFidelityCustomerDataAction(whatsapp: string) {
  try {
    const formattedWhatsapp = whatsapp.replace(/\D/g, "");
    if (!formattedWhatsapp) {
      return { success: false, error: "WhatsApp inválido." };
    }

    const customers = await prisma.bioLoyaltyCustomer.findMany({
      where: { whatsapp: formattedWhatsapp },
      include: {
        program: {
          include: {
            bioSite: {
              select: {
                id: true,
                businessName: true,
                slug: true,
                logoUrl: true,
                primaryColor: true,
                textColor: true,
                bgColor: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return { success: true, customers };
  } catch (error: any) {
    console.error("Error in getFidelityCustomerDataAction:", error);
    return { success: false, error: "Erro ao carregar dados do cliente." };
  }
}

// Search for active loyalty programs / sites to register at
export async function searchFidelityProgramsAction(query: string) {
  try {
    const activePrograms = await prisma.bioLoyaltyProgram.findMany({
      where: {
        isActive: true,
        bioSite: {
          OR: [
            { businessName: { contains: query } },
            { slug: { contains: query } },
          ]
        }
      },
      include: {
        bioSite: {
          select: {
            id: true,
            businessName: true,
            slug: true,
            logoUrl: true,
            primaryColor: true,
            textColor: true,
            bgColor: true,
          }
        }
      },
      take: 10
    });

    return { success: true, programs: activePrograms };
  } catch (error: any) {
    console.error("Error in searchFidelityProgramsAction:", error);
    return { success: false, error: "Erro ao buscar programas de fidelidade." };
  }
}

// List all active loyalty programs (no search filter needed)
export async function getAllActiveProgramsAction() {
  try {
    const activePrograms = await prisma.bioLoyaltyProgram.findMany({
      where: { isActive: true },
      include: {
        bioSite: {
          select: {
            id: true,
            businessName: true,
            slug: true,
            logoUrl: true,
            primaryColor: true,
            textColor: true,
            bgColor: true,
          }
        }
      },
      take: 20
    });

    return { success: true, programs: activePrograms };
  } catch (error: any) {
    console.error("Error in getAllActiveProgramsAction:", error);
    return { success: false, error: "Erro ao listar programas." };
  }
}

// Register customer to a program directly from the portal
export async function registerCustomerDirectAction(programId: string, name: string, whatsapp: string) {
  try {
    const formattedWhatsapp = whatsapp.replace(/\D/g, "");
    if (!formattedWhatsapp) {
      return { success: false, error: "WhatsApp inválido." };
    }
    if (!name.trim()) {
      return { success: false, error: "Nome é obrigatório." };
    }

    // Check if already registered
    const existing = await prisma.bioLoyaltyCustomer.findUnique({
      where: {
        loyaltyProgramId_whatsapp: {
          loyaltyProgramId: programId,
          whatsapp: formattedWhatsapp
        }
      }
    });

    if (existing) {
      return { success: true, customer: existing, message: "Você já está cadastrado neste programa." };
    }

    const customer = await prisma.bioLoyaltyCustomer.create({
      data: {
        loyaltyProgramId: programId,
        name,
        whatsapp: formattedWhatsapp
      }
    });

    return { success: true, customer };
  } catch (error: any) {
    console.error("Error in registerCustomerDirectAction:", error);
    return { success: false, error: "Erro ao realizar cadastro." };
  }
}

// Fetch transactions for a customer
export async function getTransactionsAction(customerId: string) {
  try {
    const transactions = await prisma.bioLoyaltyTransaction.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
      take: 20
    });
    return { success: true, transactions };
  } catch (error: any) {
    console.error("Error in getTransactionsAction:", error);
    return { success: false, error: "Erro ao carregar transações." };
  }
}

export async function updateCustomerCrmAction(customerId: string, data: { birthDate?: string; crmNotes?: string; isVip?: boolean }) {
  try {
    await prisma.bioLoyaltyCustomer.update({
      where: { id: customerId },
      data: {
        birthDate: data.birthDate,
        crmNotes: data.crmNotes,
        isVip: data.isVip
      }
    });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function deleteLoyaltyCustomerAction(customerId: string) {
  try {
    await prisma.bioLoyaltyCustomer.delete({
      where: { id: customerId }
    });
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function manualBonusAction(customerId: string, data: { type: string, amount: number, description: string }) {
  try {
    const customer = await prisma.bioLoyaltyCustomer.findUnique({
      where: { id: customerId },
      include: { program: true }
    });
    if (!customer) throw new Error("Cliente não encontrado.");

    const program = customer.program;

    if (data.type === "STAMPS") {
      if (customer.stampsCount + data.amount > program.stampsRequired) {
        throw new Error(`O limite do cartão é ${program.stampsRequired} selos.`);
      }
      
      const stampPromises = Array.from({ length: data.amount }).map(() => 
        prisma.bioLoyaltyStamp.create({ data: { customerId } })
      );

      await prisma.$transaction([
        ...stampPromises,
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            stampsCount: customer.stampsCount + data.amount,
            lastStampAt: new Date()
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_STAMP",
            description: data.description || `Bônus manual de ${data.amount} selo(s)`
          }
        })
      ]);
    } else if (data.type === "CASHBACK") {
      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            cashbackBalance: customer.cashbackBalance + data.amount,
            lastStampAt: new Date()
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_CASHBACK",
            valueAmount: data.amount,
            description: data.description || `Bônus manual de Cashback: R$ ${data.amount.toFixed(2)}`
          }
        })
      ]);
    } else if (data.type === "POINTS") {
      await prisma.$transaction([
        prisma.bioLoyaltyCustomer.update({
          where: { id: customerId },
          data: {
            pointsBalance: customer.pointsBalance + data.amount,
            lastStampAt: new Date()
          }
        }),
        prisma.bioLoyaltyTransaction.create({
          data: {
            customerId,
            type: "CREDIT_POINTS",
            pointsAmount: data.amount,
            description: data.description || `Bônus manual: +${data.amount} pts`
          }
        })
      ]);
    }

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
