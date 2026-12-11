"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ── Utilitários ──────────────────────────────────────────────────────────────

function generateReferralCode(name: string): string {
  const clean = name.toLowerCase().replace(/[^a-z0-9]/g, "").substring(0, 6);
  const random = Math.random().toString(36).substring(2, 6);
  return `ref-${clean}-${random}`;
}

function calculateReward(rewardType: string, rewardValue: number, serviceValue: number): number {
  if (rewardType === "PERCENTAGE") {
    return parseFloat(((serviceValue * rewardValue) / 100).toFixed(2));
  }
  // CASHBACK ou DISCOUNT: valor fixo em R$
  return rewardValue;
}

// ── Configuração do Programa ─────────────────────────────────────────────────

export async function getReferralProgramAction(bioSiteId: string) {
  try {
    const site = await prisma.bioSite.findFirst({ where: { id: bioSiteId } });
    if (!site) throw new Error("BioSite não encontrado");

    let program = await (prisma as any).bioReferralProgram.findUnique({
      where: { bioSiteId },
      include: {
        referralLinks: {
          include: {
            wallet: true,
            transactions: { orderBy: { createdAt: "desc" }, take: 5 }
          },
          orderBy: { createdAt: "desc" }
        },
        transactions: { orderBy: { createdAt: "desc" }, take: 20 }
      }
    });

    if (!program) {
      program = await (prisma as any).bioReferralProgram.create({
        data: { bioSiteId },
        include: {
          referralLinks: { include: { wallet: true, transactions: true } },
          transactions: true
        }
      });
    }

    return { success: true, program };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function updateReferralProgramAction(bioSiteId: string, data: {
  isActive?: boolean;
  rewardType?: string;
  rewardValue?: number;
  minServiceValue?: number;
  requireConfirmation?: boolean;
  confirmationPin?: string;
  maxReferralsPerCustomer?: number;
  shareMessage?: string;
  landingTitle?: string;
  landingSubtitle?: string;
}) {
  try {
    const program = await (prisma as any).bioReferralProgram.upsert({
      where: { bioSiteId },
      create: { bioSiteId, ...data },
      update: data
    });
    revalidatePath(`/fidelidade`);
    return { success: true, program };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Geração e Recuperação de Links de Indicação ──────────────────────────────

export async function createReferralLinkAction(bioSiteId: string, referrerName: string, referrerPhone: string, referrerEmail?: string) {
  try {
    let program = await (prisma as any).bioReferralProgram.findUnique({ where: { bioSiteId } });
    if (!program) {
      program = await (prisma as any).bioReferralProgram.create({
        data: {
          bioSiteId,
          isActive: true
        }
      });
    } else if (!program.isActive) {
      // Ativa o programa automaticamente caso ainda estivesse inativo
      program = await (prisma as any).bioReferralProgram.update({
        where: { id: program.id },
        data: { isActive: true }
      });
    }

    // Verificar se já existe um link ativo para este telefone
    const existing = await (prisma as any).bioReferralLink.findFirst({
      where: { programId: program.id, referrerPhone, isActive: true },
      include: { wallet: true }
    });

    if (existing) {
      return { success: true, link: existing, isExisting: true };
    }

    const code = generateReferralCode(referrerName);

    const link = await (prisma as any).bioReferralLink.create({
      data: {
        programId: program.id,
        code,
        referrerName,
        referrerPhone,
        referrerEmail,
        wallet: {
          create: {
            pendingBalance: 0,
            availableBalance: 0,
            totalEarned: 0,
            totalWithdrawn: 0
          }
        }
      },
      include: { wallet: true }
    });

    return { success: true, link, isExisting: false };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function getReferralLinkByCodeAction(code: string) {
  try {
    const link = await (prisma as any).bioReferralLink.findUnique({
      where: { code },
      include: {
        program: {
          include: { bioSite: true }
        },
        wallet: true
      }
    });

    if (!link) throw new Error("Link de indicação não encontrado");
    if (!link.isActive) throw new Error("Link de indicação não está mais ativo");
    if (!link.program.isActive) throw new Error("Programa de indicação não está ativo");

    // Registrar clique
    await (prisma as any).bioReferralLink.update({
      where: { id: link.id },
      data: { clickCount: { increment: 1 } }
    });

    return { success: true, link };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Registro de Indicação ─────────────────────────────────────────────────────

export async function registerReferralLeadAction(
  referralCode: string,
  refereeName: string,
  refereePhone: string,
  refereeEmail?: string,
  serviceValue?: number
) {
  try {
    const link = await (prisma as any).bioReferralLink.findUnique({
      where: { code: referralCode },
      include: { program: true }
    });

    if (!link) throw new Error("Código de indicação inválido");
    if (!link.isActive) throw new Error("Este link de indicação não está ativo");
    if (!link.program.isActive) throw new Error("Programa de indicação não está ativo");

    const program = link.program;

    // Anti-fraude: verificar se o indicado não é o próprio indicador
    if (refereePhone === link.referrerPhone) {
      throw new Error("O indicador não pode se auto-indicar");
    }

    // Verificar se este telefone já foi indicado por este mesmo link
    const existingReferral = await (prisma as any).bioReferralTransaction.findFirst({
      where: {
        linkId: link.id,
        refereePhone
      }
    });

    if (existingReferral) {
      throw new Error("Este número já foi indicado por este link anteriormente");
    }

    // Anti-fraude: verificar limite de indicações
    if (program.maxReferralsPerCustomer > 0) {
      const referralCount = await (prisma as any).bioReferralTransaction.count({
        where: { linkId: link.id }
      });
      if (referralCount >= program.maxReferralsPerCustomer) {
        throw new Error("Este link atingiu o limite máximo de indicações");
      }
    }

    // Calcular recompensa (valor provisório, confirmado depois)
    const value = serviceValue || program.minServiceValue;
    const rewardAmount = calculateReward(program.rewardType, program.rewardValue, value);

    // Criar transação de indicação (status PENDING)
    const transaction = await (prisma as any).bioReferralTransaction.create({
      data: {
        programId: program.id,
        linkId: link.id,
        refereeName,
        refereePhone,
        refereeEmail,
        serviceValue: value,
        rewardAmount,
        status: "PENDING"
      }
    });

    // Adicionar ao saldo pendente da carteira (anti-fraude)
    await (prisma as any).bioReferralWallet.update({
      where: { linkId: link.id },
      data: { pendingBalance: { increment: rewardAmount } }
    });

    return { success: true, transaction, rewardAmount, requiresConfirmation: program.requireConfirmation };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Confirmação Anti-Fraude do Serviço ───────────────────────────────────────

export async function confirmReferralServiceAction(
  transactionId: string,
  pin: string,
  serviceValueActual?: number
) {
  try {
    const transaction = await (prisma as any).bioReferralTransaction.findUnique({
      where: { id: transactionId },
      include: {
        program: true,
        referralLink: { include: { wallet: true } }
      }
    });

    if (!transaction) throw new Error("Indicação não encontrada");
    if (transaction.status !== "PENDING") throw new Error("Esta indicação já foi processada");

    // Verificar PIN anti-fraude
    if (transaction.program.confirmationPin !== pin) {
      throw new Error("PIN incorreto. Apenas o autônomo pode confirmar a realização do serviço");
    }

    // Recalcular recompensa com valor real se fornecido
    const finalServiceValue = serviceValueActual || transaction.serviceValue;
    const finalReward = calculateReward(
      transaction.program.rewardType,
      transaction.program.rewardValue,
      finalServiceValue
    );

    const oldReward = transaction.rewardAmount;
    const diff = finalReward - oldReward;

    // Confirmar transação
    await (prisma as any).bioReferralTransaction.update({
      where: { id: transactionId },
      data: {
        status: "CONFIRMED",
        serviceValue: finalServiceValue,
        rewardAmount: finalReward,
        confirmedAt: new Date(),
        confirmedByPin: true
      }
    });

    // Mover da pendente → disponível na carteira
    const wallet = transaction.referralLink.wallet;
    await (prisma as any).bioReferralWallet.update({
      where: { id: wallet.id },
      data: {
        pendingBalance: { decrement: oldReward },
        availableBalance: { increment: finalReward },
        totalEarned: { increment: finalReward }
      }
    });

    // Incrementar contagem de conversões no link
    await (prisma as any).bioReferralLink.update({
      where: { id: transaction.linkId },
      data: { convertedCount: { increment: 1 } }
    });

    return { success: true, rewardAmount: finalReward, message: `Serviço confirmado! R$ ${finalReward.toFixed(2)} liberado na carteira de ${transaction.referralLink.referrerName}` };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Cancelamento Anti-Fraude ──────────────────────────────────────────────────

export async function cancelReferralTransactionAction(transactionId: string, pin: string, reason?: string) {
  try {
    const transaction = await (prisma as any).bioReferralTransaction.findUnique({
      where: { id: transactionId },
      include: {
        program: true,
        referralLink: { include: { wallet: true } }
      }
    });

    if (!transaction) throw new Error("Indicação não encontrada");
    if (transaction.status !== "PENDING") throw new Error("Apenas indicações pendentes podem ser canceladas");

    if (transaction.program.confirmationPin !== pin) {
      throw new Error("PIN incorreto");
    }

    await (prisma as any).bioReferralTransaction.update({
      where: { id: transactionId },
      data: { status: "CANCELLED", notes: reason || "Cancelado pelo autônomo" }
    });

    // Remover do saldo pendente
    await (prisma as any).bioReferralWallet.update({
      where: { id: transaction.referralLink.wallet.id },
      data: { pendingBalance: { decrement: transaction.rewardAmount } }
    });

    return { success: true, message: "Indicação cancelada e saldo removido da carteira" };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Carteira e Saques ────────────────────────────────────────────────────────

export async function getWalletByCodeAction(code: string) {
  try {
    const link = await (prisma as any).bioReferralLink.findUnique({
      where: { code },
      include: {
        wallet: {
          include: {
            withdrawals: { orderBy: { createdAt: "desc" }, take: 10 }
          }
        },
        transactions: { orderBy: { createdAt: "desc" }, take: 20 },
        program: { include: { bioSite: true } }
      }
    });

    if (!link) throw new Error("Link não encontrado");

    return { success: true, link };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function requestWithdrawalAction(code: string, pixKey: string, amount: number) {
  try {
    const link = await (prisma as any).bioReferralLink.findUnique({
      where: { code },
      include: { wallet: true }
    });

    if (!link) throw new Error("Link não encontrado");
    const wallet = link.wallet;
    if (!wallet) throw new Error("Carteira não encontrada");

    if (amount > wallet.availableBalance) {
      throw new Error(`Saldo insuficiente. Disponível: R$ ${wallet.availableBalance.toFixed(2)}`);
    }

    if (amount < 10) {
      throw new Error("Valor mínimo de saque é R$ 10,00");
    }

    // Criar pedido de saque
    const withdrawal = await (prisma as any).bioReferralWithdrawal.create({
      data: {
        walletId: wallet.id,
        amount,
        pixKey,
        status: "PENDING"
      }
    });

    // Reservar o valor (debitar do saldo disponível)
    await (prisma as any).bioReferralWallet.update({
      where: { id: wallet.id },
      data: {
        availableBalance: { decrement: amount },
        totalWithdrawn: { increment: amount }
      }
    });

    return { success: true, withdrawal, message: `Solicitação de saque de R$ ${amount.toFixed(2)} enviada com sucesso! O autônomo irá processar em até 48h.` };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

// ── Dashboard do Autônomo (gerenciamento de todos os saques e indicações) ─────

export async function getReferralDashboardAction(bioSiteId: string) {
  try {
    const program = await (prisma as any).bioReferralProgram.findUnique({
      where: { bioSiteId },
      include: {
        referralLinks: {
          include: {
            wallet: {
              include: {
                withdrawals: { where: { status: "PENDING" }, orderBy: { createdAt: "desc" } }
              }
            },
            transactions: { orderBy: { createdAt: "desc" } }
          }
        },
        transactions: { orderBy: { createdAt: "desc" }, take: 50 }
      }
    });

    if (!program) return { success: true, program: null, stats: null };

    const totalPending = program.transactions.filter((t: any) => t.status === "PENDING").length;
    const totalConfirmed = program.transactions.filter((t: any) => t.status === "CONFIRMED").length;
    const totalRewardPaid = program.transactions
      .filter((t: any) => t.status === "CONFIRMED")
      .reduce((sum: number, t: any) => sum + t.rewardAmount, 0);

    const pendingWithdrawals = program.referralLinks
      .flatMap((l: any) => l.wallet?.withdrawals || [])
      .filter((w: any) => w.status === "PENDING");

    return {
      success: true,
      program,
      stats: {
        totalIndicators: program.referralLinks.length,
        totalPending,
        totalConfirmed,
        totalRewardPaid,
        pendingWithdrawalsCount: pendingWithdrawals.length,
        pendingWithdrawalsTotal: pendingWithdrawals.reduce((s: number, w: any) => s + w.amount, 0)
      }
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function processWithdrawalAction(withdrawalId: string, bioSiteId: string, action: "PAID" | "REJECTED", notes?: string) {
  try {
    const withdrawal = await (prisma as any).bioReferralWithdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: action,
        notes,
        paidAt: action === "PAID" ? new Date() : null
      }
    });

    // Se rejeitado, devolver o saldo
    if (action === "REJECTED") {
      await (prisma as any).bioReferralWallet.update({
        where: { id: withdrawal.walletId },
        data: {
          availableBalance: { increment: withdrawal.amount },
          totalWithdrawn: { decrement: withdrawal.amount }
        }
      });
    }

    revalidatePath(`/fidelidade`);
    return { success: true, withdrawal };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
