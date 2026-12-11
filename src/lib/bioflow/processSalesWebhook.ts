import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sendWelcomeEmail } from "@/lib/email";

export interface ProcessWebhookOptions {
  planId?: string | null;
  payload: any;
  token?: string | null;
  source?: string;
}

export async function processBioFlowSalesWebhook(options: ProcessWebhookOptions) {
  const { planId: explicitPlanId, payload = {}, token, source = "generic" } = options;

  console.log(`[BioFlow Webhook] Recebendo payload (${source}):`, JSON.stringify(payload, null, 2));

  // 0. Detecção de Pings, Testes de Conexão ou Verificação de Webhook (ex: Cakto, Hotmart, Kiwify)
  const rawEvent = String(payload?.event || payload?.type || payload?.action || "").toLowerCase();
  const isExplicitTest =
    rawEvent === "test" ||
    rawEvent === "ping" ||
    rawEvent === "webhook_test" ||
    rawEvent === "test_webhook" ||
    rawEvent.includes("test") ||
    rawEvent.includes("ping") ||
    payload?.test === true ||
    payload?.is_test === true ||
    payload?.isTest === true ||
    payload?.data?.test === true ||
    payload?.data?.is_test === true ||
    payload?.data?.isTest === true;

  // 1. Extração universal e profunda de dados do comprador
  const email = (
    payload?.data?.customer?.email ||
    payload?.data?.buyer?.email ||
    payload?.data?.client?.email ||
    payload?.data?.payer?.email ||
    payload?.data?.user?.email ||
    payload?.data?.email ||
    payload?.Customer?.email ||
    payload?.customer?.email ||
    payload?.buyer?.email ||
    payload?.client?.email ||
    payload?.payer?.email ||
    payload?.user?.email ||
    payload?.Comprador?.email ||
    payload?.comprador?.email ||
    payload?.email ||
    ""
  ).toLowerCase().trim();

  const name = (
    payload?.data?.customer?.name ||
    payload?.data?.customer?.full_name ||
    payload?.data?.buyer?.name ||
    payload?.data?.client?.name ||
    payload?.data?.payer?.name ||
    payload?.data?.user?.name ||
    payload?.data?.name ||
    payload?.Customer?.full_name ||
    payload?.Customer?.name ||
    payload?.customer?.name ||
    payload?.customer?.full_name ||
    payload?.buyer?.name ||
    payload?.client?.name ||
    payload?.payer?.name ||
    payload?.user?.name ||
    payload?.Comprador?.nome ||
    payload?.comprador?.nome ||
    payload?.name ||
    "Cliente Bio Flow"
  ).trim();

  const phone = (
    payload?.data?.customer?.phone ||
    payload?.data?.customer?.mobile ||
    payload?.data?.customer?.phoneNumber ||
    payload?.data?.buyer?.phone ||
    payload?.data?.buyer?.mobile ||
    payload?.data?.phone ||
    payload?.data?.mobile ||
    payload?.data?.cellphone ||
    payload?.data?.celular ||
    payload?.Customer?.mobile ||
    payload?.customer?.phone ||
    payload?.customer?.phoneNumber ||
    payload?.customer?.mobile ||
    payload?.buyer?.checkout_phone ||
    payload?.buyer?.phone ||
    payload?.phone ||
    payload?.telephone ||
    payload?.cellphone ||
    payload?.celular ||
    payload?.whatsapp ||
    ""
  ).replace(/\D/g, "");

  const status = (
    payload?.data?.status ||
    payload?.data?.order_status ||
    payload?.data?.payment_status ||
    payload?.data?.transaction_status ||
    payload?.order_status ||
    payload?.order?.status ||
    payload?.status ||
    payload?.payment_status ||
    payload?.transaction_status ||
    payload?.sale_status_enum_key ||
    payload?.event ||
    ""
  ).toLowerCase();

  const productId = String(
    payload?.data?.product?.id ||
    payload?.data?.product_id ||
    payload?.data?.productId ||
    payload?.data?.offer?.id ||
    payload?.Product?.id ||
    payload?.product?.id ||
    payload?.product_id ||
    payload?.id_produto ||
    payload?.product?.code ||
    payload?.productId ||
    payload?.offer?.id ||
    ""
  );

  // Se for teste explícito ou payload de teste/ping
  if (isExplicitTest) {
    console.log(`[BioFlow Webhook] Teste de conectividade/ping detectado.`);
    await logBioFlowWebhook(payload, "processed", null, null, "Teste de webhook/ping validado com sucesso");
    return {
      success: true,
      isTest: true,
      message: "Webhook de teste recebido com sucesso! O endpoint Bio Flow está online e pronto para receber vendas."
    };
  }

  // Se o e-mail não estiver presente (ex: probes vazios, eventos informativos sem lead)
  if (!email) {
    console.log(`[BioFlow Webhook] Nenhum e-mail de comprador encontrado no payload.`);
    await logBioFlowWebhook(payload, "ignored", "E-mail do comprador ausente no payload", null);
    return {
      success: true,
      ignored: true,
      message: "Webhook recebido com sucesso. Nenhum e-mail de comprador identificado para ativação."
    };
  }

  // 2. Status de Pagamento e Eventos (Venda Aprovada, Pix Gerado, Abandono de Carrinho)
  const approvedStatuses = [
    "paid", "approved", "completed", "concluido", "concluído", "pago", "aprovado",
    "order_approved", "purchase_approved", "invoice_paid", "charge_paid", "received", "confirmado"
  ];

  const pixStatuses = [
    "pix", "pix_generated", "waiting_payment", "pending", "billet_printed", "boleto", "aguardando"
  ];

  const abandonStatuses = [
    "abandoned", "checkout_abandoned", "abandonado", "canceled", "refused", "recusado", "cancelado"
  ];

  const isApproved = approvedStatuses.some((st) => status.includes(st));
  const isPixPending = pixStatuses.some((st) => status.includes(st));
  const isAbandoned = abandonStatuses.some((st) => status.includes(st));

  // Se o status for Pix Gerado ou Abandono de Carrinho, registramos o Lead e disparámos o fluxo específico de Recuperação/Pix
  if (!isApproved && (isPixPending || isAbandoned)) {
    console.log(`[BioFlow Webhook] Evento de Recuperação/Pix detectado: Status = ${status}`);
    
    // Tenta encontrar um Vendor Mestre ou o Vendor associado ao plano
    let targetVendorId: string | null = null;
    if (explicitPlanId) {
      const plan = await prisma.bioPlan.findUnique({ where: { id: explicitPlanId } });
      if (plan) {
        const firstVendor = await prisma.vendor.findFirst();
        targetVendorId = firstVendor?.id || null;
      }
    }

    if (!targetVendorId) {
      const firstVendor = await prisma.vendor.findFirst();
      targetVendorId = firstVendor?.id || null;
    }

    if (targetVendorId && phone) {
      let cleanPhone = phone.replace(/\D/g, "");
      if (cleanPhone.length >= 10 && cleanPhone.length <= 11 && !cleanPhone.startsWith("55")) {
        cleanPhone = `55${cleanPhone}`;
      }

      const cartStatus = isPixPending ? "pix_generated" : "abandoned";
      const tagName = isPixPending ? "Pix Gerado" : "Abandono";

      // Criar/atualizar Tag
      let tag = await prisma.tag.findFirst({ where: { vendorId: targetVendorId, name: tagName } });
      if (!tag) {
        tag = await prisma.tag.create({
          data: {
            name: tagName,
            vendorId: targetVendorId,
            color: isPixPending ? "#6366f1" : "#f43f5e"
          }
        });
      }

      // Criar/atualizar Contato
      let contact = await prisma.contact.findFirst({
        where: { vendorId: targetVendorId, phoneNumber: cleanPhone }
      });

      if (!contact) {
        contact = await prisma.contact.create({
          data: {
            phoneNumber: cleanPhone,
            waId: `${cleanPhone}@s.whatsapp.net`,
            firstName: name,
            email: email,
            vendorId: targetVendorId,
            cartStatus,
            leadScore: 50,
            tags: tag ? { connect: { id: tag.id } } : undefined
          }
        });
      } else {
        contact = await prisma.contact.update({
          where: { id: contact.id },
          data: {
            firstName: name || contact.firstName,
            email: email || contact.email,
            cartStatus,
            tags: tag ? { connect: { id: tag.id } } : undefined
          }
        });
      }

      // Buscar fluxo específico de Recuperação / Pix
      const triggerKeyword = isPixPending ? "pix" : "abandoned";
      const recoveryFlow = await prisma.botFlow.findFirst({
        where: {
          vendorId: targetVendorId,
          status: 1,
          OR: [
            { triggerKeywords: { contains: triggerKeyword } },
            { title: { contains: isPixPending ? "Pix" : "Recuperação" } },
            { title: { contains: isPixPending ? "pix" : "recuperacao" } },
            { title: { contains: isPixPending ? "PIX" : "Abandono" } },
            { title: { contains: isPixPending ? "Pix" : "abandono" } }
          ]
        },
        orderBy: { updatedAt: "desc" }
      });

      if (recoveryFlow) {
        const { FlowEngineService } = await import("@/services/FlowEngineService");
        const engine = new FlowEngineService(targetVendorId);
        engine.startFlowForContact(contact, recoveryFlow).catch(console.error);
        console.log(`[BioFlow Webhook] Fluxo de ${tagName} '${recoveryFlow.title}' disparado para ${cleanPhone}`);
      }
    }

    await logBioFlowWebhook(payload, "processed", null, targetVendorId, `Evento de ${isPixPending ? 'Pix Gerado' : 'Abandono'} processado | Comprador: ${email}`);
    return { success: true, isRecovery: true, message: `Evento de ${isPixPending ? 'Pix Gerado' : 'Abandono de Carrinho'} recebido e fluxo de recuperação disparado!` };
  }

  if (!isApproved && status) {
    console.log(`[BioFlow Webhook] Status ignorado (não aprovado): ${status}`);
    await logBioFlowWebhook(payload, "ignored", `Status de pagamento não aprovado: ${status}`, null);
    return { success: true, ignored: true, message: `Status de pagamento ignorado: ${status}` };
  }

  // 3. Identificar o Plano BioPlan correspondente
  let bioPlan = null;

  if (explicitPlanId) {
    bioPlan = await prisma.bioPlan.findUnique({ where: { id: explicitPlanId } });
  }

  if (!bioPlan && productId) {
    bioPlan = await prisma.bioPlan.findFirst({
      where: {
        OR: [
          { webhookProductId: productId },
          { webhookProductIdYearly: productId },
          { id: productId }
        ]
      }
    });
  }

  // Se ainda não encontrou, pega o primeiro plano ativo com visibilidade
  if (!bioPlan) {
    bioPlan = await prisma.bioPlan.findFirst({
      where: { isVisible: true },
      orderBy: { order: "asc" }
    });
  }

  // Fallback para qualquer plano se não houver visível
  if (!bioPlan) {
    bioPlan = await prisma.bioPlan.findFirst();
  }

  // 4. Verificar se o Usuário / Vendor já existe
  const existingUser = await prisma.user.findUnique({
    where: { email },
    include: { vendor: true }
  });

  const existingVendor = await prisma.vendor.findUnique({
    where: { email },
    include: { subscription: true }
  });

  let vendorId = existingUser?.vendorId || existingVendor?.id;
  let isNewAccount = false;
  let generatedPassword = "";

  if (vendorId) {
    // Usuário já cadastrado -> Atualiza / Ativa a conta e associa o plano
    await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        status: 1,
        ...(bioPlan?.id ? { bioPlanId: bioPlan.id } : {})
      }
    });

    console.log(`[BioFlow Webhook] Conta existente atualizada para ${email} (Vendor: ${vendorId})`);
  } else {
    // Criar nova conta completa (Vendor + User Admin)
    isNewAccount = true;
    generatedPassword = payload?.password || payload?.data?.password || ("Bio@" + Math.floor(100000 + Math.random() * 900000));
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);
    const uid = Math.random().toString(36).substring(2, 10).toUpperCase();

    const firstName = name.split(" ")[0] || "Cliente";
    const lastName = name.split(" ").slice(1).join(" ") || "";

    const newVendor = await prisma.vendor.create({
      data: {
        name,
        email,
        uid,
        status: 1, // Ativo
        bioPlanId: bioPlan?.id || null,
        users: {
          create: {
            firstName,
            lastName,
            email,
            password: hashedPassword,
            role: "admin",
          }
        }
      }
    });

    vendorId = newVendor.id;

    // Salvar configurações do Vendor
    if (phone) {
      await prisma.vendorSetting.create({
        data: {
          vendorId: newVendor.id,
          key: "phone",
          value: phone,
        }
      }).catch(() => {});
    }

    // Atribuição de Parceiro de Expansão (se houver refCode no payload)
    const rawRef = (payload?.ref || payload?.refCode || payload?.partnerRef || payload?.src || payload?.tracking?.ref || payload?.metadata?.ref || (options as any)?.ref || (options as any)?.partnerRef || "").toString().toLowerCase().trim();
    if (rawRef) {
      await prisma.vendorSetting.upsert({
        where: { vendorId_key: { vendorId: newVendor.id, key: "partnerRef" } },
        create: { vendorId: newVendor.id, key: "partnerRef", value: rawRef },
        update: { value: rawRef },
      }).catch(() => {});

      try {
        const { getTeamAffiliateProfiles, getTeamAffiliateConversions, saveTeamAffiliateConversions } = await import("@/lib/teamAffiliateService");
        const profiles = await getTeamAffiliateProfiles();
        const partnerProfile = Object.values(profiles).find(
          (p) => p.refCode && p.refCode.toLowerCase() === rawRef
        );
        if (partnerProfile) {
          await prisma.vendorSetting.upsert({
            where: { vendorId_key: { vendorId: newVendor.id, key: "partnerUserId" } },
            create: { vendorId: newVendor.id, key: "partnerUserId", value: partnerProfile.userId },
            update: { value: partnerProfile.userId },
          }).catch(() => {});

          const conversions = await getTeamAffiliateConversions();
          const price = Number(bioPlan?.priceMonthly || 37);
          const frontPct = partnerProfile.defaultFrontPercent ?? 30;
          const recPct = partnerProfile.defaultRecurringPercent ?? 10;
          const frontAmount = Number(((price * frontPct) / 100).toFixed(2));
          const recurringAmount = Number(((price * recPct) / 100).toFixed(2));

          conversions.unshift({
            id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            userId: partnerProfile.userId,
            refCode: partnerProfile.refCode,
            planId: bioPlan?.id || "biosite_plan",
            planName: bioPlan?.name || "Bio Site",
            planSource: "BIOSITE",
            customerName: name,
            customerEmail: email,
            customerPhone: phone || "",
            status: "active_subscriber",
            planPrice: price,
            frontAmount,
            recurringAmount,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          await saveTeamAffiliateConversions(conversions);
        }
      } catch (eRef) {
        console.warn("[BioFlow Webhook] Alerta ao salvar conversão de parceiro:", eRef);
      }
    }

    console.log(`[BioFlow Webhook] Nova conta criada com sucesso para ${email} (Senha: ${generatedPassword})`);
  }

  // 5. Criar ou inicializar um BioSite inicial para o cliente se ele não tiver
  let targetBioSite = await prisma.bioSite.findFirst({
    where: { vendorId: vendorId as string }
  });

  if (vendorId) {
    const paymentStatusVal = source === "registration_form" ? "pending_checkout" : "paid";
    await prisma.vendorSetting.upsert({
      where: { vendorId_key: { vendorId: vendorId as string, key: "onboarding_payment_status" } },
      update: { value: paymentStatusVal },
      create: { vendorId: vendorId as string, key: "onboarding_payment_status", value: paymentStatusVal },
    }).catch(() => {});
  }

  if (!targetBioSite) {
    const rawSlug = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    let slug = rawSlug.length >= 3 ? rawSlug : `bio-${Math.random().toString(36).substring(2, 7)}`;
    
    // Garantir slug único
    const slugCheck = await prisma.bioSite.findUnique({ where: { slug } });
    if (slugCheck) {
      slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    targetBioSite = await prisma.bioSite.create({
      data: {
        vendorId: vendorId as string,
        name: name || "Meu Link na Bio",
        businessName: name,
        slug,
        primaryColor: bioPlan?.color || "#8b5cf6",
        bgColor: "#0f0f13",
        textColor: "#ffffff",
        published: true,
        buttons: JSON.stringify([
          {
            id: "btn_wa",
            type: "whatsapp",
            label: "Falar no WhatsApp",
            value: phone ? `https://wa.me/55${phone}` : "https://wa.me/5500000000000",
            icon: "whatsapp",
            bgColor: "#22c55e",
            textColor: "#ffffff",
            visible: true,
            isFull: true,
            pulse: true
          }
        ])
      }
    });

    console.log(`[BioFlow Webhook] Mini-site inicial criado automaticamente: /biosite/${slug}`);
  }

  // 6. Enviar e-mail de acesso e confirmação (tanto para conta nova quanto para quem veio do funil)
  let emailSent = false;
  try {
    const passToSend = isNewAccount && generatedPassword 
      ? generatedPassword 
      : "A mesma senha cadastrada no criador";
    const emailRes = await sendWelcomeEmail(email, name, passToSend);
    emailSent = !!emailRes?.success;
    console.log(`[BioFlow Webhook] E-mail de acesso enviado para ${email} (Resultado: ${emailSent})`);
  } catch (err) {
    console.warn("[BioFlow Webhook] Alerta ao enviar e-mail:", err);
  }

  // 6.5. Automação de WhatsApp: Criar Contato e Disparar Fluxo de Mensagens
  let whatsappSent = false;
  let flowTriggered = false;

  if (phone) {
    let cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length >= 10 && cleanPhone.length <= 11 && !cleanPhone.startsWith("55")) {
      cleanPhone = `55${cleanPhone}`;
    }

    try {
      // 1. Criar ou atualizar Contato do Cliente no Banco de Dados
      let contact = await prisma.contact.findFirst({
        where: {
          vendorId: vendorId as string,
          phoneNumber: cleanPhone
        }
      });

      if (!contact) {
        contact = await prisma.contact.create({
          data: {
            phoneNumber: cleanPhone,
            waId: `${cleanPhone}@s.whatsapp.net`,
            firstName: name,
            email: email,
            vendorId: vendorId as string,
            cartStatus: "purchased",
            leadScore: 100
          }
        });
      } else {
        contact = await prisma.contact.update({
          where: { id: contact.id },
          data: {
            firstName: name || contact.firstName,
            email: email || contact.email,
            cartStatus: "purchased"
          }
        });
      }

      // 1.1. Anti-Spam / Anti-Bloqueio: Cancela imediatamente qualquer mensagem pendente de remarketing do lead
      await (prisma as any).scheduledFlowStep.deleteMany({
        where: {
          contactId: contact.id,
          status: "pending"
        }
      }).catch((e: any) => console.warn("[BioFlow Webhook] Alerta ao limpar agendamentos pendentes do comprador:", e));

      // 2. Salvar variáveis úteis (senha, e-mail, plano) para uso no Fluxo do Bot
      if (generatedPassword) {
        await prisma.contactCustomValue.upsert({
          where: { contactId_fieldKey: { contactId: contact.id, fieldKey: "senha" } },
          update: { value: generatedPassword },
          create: { contactId: contact.id, fieldKey: "senha", value: generatedPassword }
        }).catch(() => {});
      }

      if (bioPlan?.name) {
        await prisma.contactCustomValue.upsert({
          where: { contactId_fieldKey: { contactId: contact.id, fieldKey: "plano" } },
          update: { value: bioPlan.name },
          create: { contactId: contact.id, fieldKey: "plano", value: bioPlan.name }
        }).catch(() => {});
      }

      // 3. Importar dinamicamente FlowEngine e WhatsAppGateway para disparar a automação
      const { FlowEngineService } = await import("@/services/FlowEngineService");
      const { WhatsAppGateway } = await import("@/services/WhatsAppGateway");

      // Buscar se existe algum Fluxo Ativo de Boas-Vindas ou Padrão para este Vendor
      const activeFlow = await prisma.botFlow.findFirst({
        where: {
          vendorId: vendorId as string,
          status: 1,
          OR: [
            { triggerType: "welcome" },
            { triggerType: "always" },
            { title: { contains: "Boas" } },
            { title: { contains: "boas" } },
            { title: { contains: "Vindas" } },
            { title: { contains: "vindas" } }
          ]
        },
        orderBy: { updatedAt: "desc" }
      }) || await prisma.botFlow.findFirst({
        where: {
          vendorId: vendorId as string,
          status: 1
        },
        orderBy: { updatedAt: "desc" }
      });

      const engine = new FlowEngineService(vendorId as string);

      if (activeFlow) {
        console.log(`[BioFlow Webhook] Disparando Fluxo de Mensagens '${activeFlow.title}' para WhatsApp ${cleanPhone}`);
        engine.startFlowForContact(contact, activeFlow).catch((err) => {
          console.error("[BioFlow Webhook] Erro ao executar fluxo no background:", err);
        });
        flowTriggered = true;
      } else {
        // Se ainda não houver fluxo customizado criado, envia mensagem direta de boas-vindas
        const waGateway = new WhatsAppGateway(vendorId as string);
        const welcomeText = `🚀 *Seja bem-vindo(a) ao Noé Flow, ${name.split(" ")[0]}!*\n\nSua conta foi ativada com sucesso! Confira seus dados de acesso:\n\n📧 *E-mail:* ${email}\n${generatedPassword ? `🔑 *Senha:* ${generatedPassword}\n` : ""}📦 *Plano:* ${bioPlan?.name || "Bio Flow"}\n\nAcesse seu painel agora mesmo!`;
        
        waGateway.sendText(cleanPhone, welcomeText).then(() => {
          whatsappSent = true;
          console.log(`[BioFlow Webhook] Mensagem de boas-vindas enviada para WhatsApp ${cleanPhone}`);
        }).catch((err) => {
          console.warn("[BioFlow Webhook] Alerta ao enviar mensagem no WhatsApp (verifique se há conexão ativa):", err?.message || err);
        });
      }
    } catch (waErr) {
      console.error("[BioFlow Webhook] Erro ao processar envio de WhatsApp/Fluxo:", waErr);
    }
  }

  // 7. Salvar Log do Webhook
  await logBioFlowWebhook(
    payload,
    "processed",
    null,
    vendorId,
    `Venda/Cadastro aprovado - Plano: ${bioPlan?.name || "Padrão"} | Comprador: ${email} | Conta nova: ${isNewAccount} | Fluxo disparado: ${flowTriggered} | WA enviado: ${whatsappSent}`
  );

  return {
    success: true,
    message: isNewAccount ? "Nova conta criada, Bio Flow e fluxo de mensagens liberados com sucesso!" : "Conta existente atualizada e fluxo liberado!",
    isNewAccount,
    vendorId,
    siteId: targetBioSite?.id || null,
    slug: targetBioSite?.slug || null,
    email,
    planName: bioPlan?.name || "Bio Flow",
    emailSent,
    whatsappSent,
    flowTriggered,
    generatedPassword: isNewAccount ? generatedPassword : null,
  };
}

async function logBioFlowWebhook(
  payload: any,
  status: "processed" | "failed" | "ignored",
  error: string | null = null,
  vendorId: string | null = null,
  details: string | null = null
) {
  try {
    await prisma.webhookLog.create({
      data: {
        event: "bioflow:sale",
        payload: typeof payload === "string" ? payload : JSON.stringify(payload),
        status,
        error: error || details || null,
        vendorId: vendorId || null,
      }
    });
  } catch (err) {
    console.warn("[BioFlow Webhook] Falha ao registrar log:", err);
  }
}
