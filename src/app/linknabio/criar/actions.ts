"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { fetchInstagramProfile, sanitizeInstagramHandle } from "@/lib/bioflow/instagramScraper";
import { NICHE_PRESETS, generateSampleCatalog } from "@/lib/bioflow/onboardingPresets";
import { getBioOnboardingConfig } from "@/lib/bioflow/onboardingConfig";
import { getTeamAffiliateProfiles } from "@/lib/teamAffiliateService";
import {
  ensurePartnerVendor,
  provisionPartnerBotFlow,
  getMasterBotFlow,
} from "@/lib/partnerFlowProvisioning";

export interface CreateInstantSiteInput {
  name: string;
  personalName?: string;
  whatsapp: string;
  businessName: string;
  niche: string;
  customNiche?: string;
  description: string;
  instagram: string;
  address?: string;
  email: string;
  password?: string;
  customAvatarUrl?: string;
  customBannerUrl?: string;
  partnerRef?: string;
}

/**
 * 1. Salva o lead imediatamente no primeiro passo (Funil Anti-Abandono)
 */
export async function saveOnboardingLeadStepAction(data: {
  name: string;
  whatsapp: string;
  niche: string;
}): Promise<{ success: boolean; leadId?: string }> {
  try {
    const cleanPhone = data.whatsapp.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false };
    }

    // Registra lead temporário ou contato do sistema
    // Procura se já existe um vendor principal da plataforma
    const mainVendor = await prisma.vendor.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (mainVendor) {
      let contact = await prisma.contact.findFirst({
        where: { vendorId: mainVendor.id, phoneNumber: cleanPhone },
      });

      if (!contact) {
        contact = await prisma.contact.create({
          data: {
            vendorId: mainVendor.id,
            phoneNumber: cleanPhone,
            waId: `${cleanPhone}@s.whatsapp.net`,
            firstName: data.name || "Lead Máquina de Vendas",
            cartStatus: "onboarding_step_1",
            leadScore: 70,
          },
        });
      } else {
        await prisma.contact.update({
          where: { id: contact.id },
          data: {
            firstName: data.name || contact.firstName,
            cartStatus: "onboarding_step_1",
          },
        });
      }
      return { success: true, leadId: contact.id };
    }

    return { success: true };
  } catch (error) {
    console.error("Erro ao salvar lead do onboarding:", error);
    return { success: false };
  }
}

/**
 * 2. Pré-visualiza os dados do Instagram antes de salvar
 */
export async function fetchInstagramPreviewAction(
  handle: string,
  niche: string,
  businessName: string
) {
  try {
    const profile = await fetchInstagramProfile(handle, niche, businessName);
    return profile;
  } catch (error) {
    const preset = NICHE_PRESETS[niche] || NICHE_PRESETS["outro"] || NICHE_PRESETS["beleza"];
    return {
      success: false,
      username: sanitizeInstagramHandle(handle),
      fullName: businessName,
      bio: preset.defaultBio,
      avatarUrl: "",
      bannerUrl: preset.coverImageUrl,
      source: "preset" as const,
    };
  }
}

/**
 * 3. Criação Instantânea do Mini-Site completo com Agenda e Clube de Fidelidade
 */
export async function createInstantBioSiteAction(input: CreateInstantSiteInput) {
  try {
    const {
      name,
      personalName,
      whatsapp,
      businessName,
      niche,
      description,
      instagram,
      address,
      email,
      password,
      customAvatarUrl,
      customBannerUrl,
    } = input;

    const person = (personalName || name || "").trim();
    const company = (businessName || "Meu Negócio").trim();

    const cleanPhone = whatsapp.replace(/\D/g, "");
    const cleanHandle = sanitizeInstagramHandle(instagram);
    const preset = NICHE_PRESETS[niche] || NICHE_PRESETS["outro"] || NICHE_PRESETS["beleza"];

    // 1. Extração do perfil do Instagram com fallback
    let avatarUrl = customAvatarUrl;
    let bannerUrl = customBannerUrl || preset.coverImageUrl;
    let finalBio = description?.trim() || preset.defaultBio;

    if (!avatarUrl && cleanHandle) {
      const ig = await fetchInstagramProfile(cleanHandle, niche, company);
      if (ig.source === "instagram" && ig.avatarUrl) avatarUrl = ig.avatarUrl;
      if (ig.source === "instagram" && ig.bio && !description?.trim()) finalBio = ig.bio;
      if (ig.bannerUrl && !customBannerUrl) bannerUrl = ig.bannerUrl;
    }

    if (!avatarUrl) {
      avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        company
      )}&background=7c3aed&color=ffffff&size=256&bold=true`;
    }

    // 2. Busca ou cria o Usuário e Vendor
    const cleanEmail = email.toLowerCase().trim();
    let existingUser = await prisma.user.findFirst({
      where: { email: { equals: cleanEmail, mode: "insensitive" } },
      include: { vendor: true },
    }).catch(() => null);

    let existingVendor = await prisma.vendor.findFirst({
      where: { email: { equals: cleanEmail, mode: "insensitive" } },
    }).catch(() => null);

    let vendorId = existingUser?.vendorId || existingVendor?.id;
    const generatedPassword = password || ("Bio@" + Math.floor(100000 + Math.random() * 900000));
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);
    const firstName = person.split(" ")[0] || "Cliente";
    const lastName = person.split(" ").slice(1).join(" ") || "";

    if (!vendorId) {
      const uid = Math.random().toString(36).substring(2, 10).toUpperCase();

      // Encontra um plano padrão se existir
      const defaultPlan = await prisma.bioPlan.findFirst({
        where: { isVisible: true },
        orderBy: { order: "asc" },
      }).catch(() => null);

      try {
        const newVendor = await prisma.vendor.create({
          data: {
            name: company,
            email: cleanEmail,
            uid,
            status: 1,
            bioPlanId: defaultPlan?.id || null,
            users: {
              create: {
                firstName,
                lastName,
                email: cleanEmail,
                password: hashedPassword,
                role: "admin",
              },
            },
          },
        });
        vendorId = newVendor.id;
      } catch (errVendor: any) {
        // Fallback: se o usuário ou vendor já existia (ex: conflito de email ou concorrência)
        const fbVendor = await prisma.vendor.findFirst({
          where: { email: { equals: cleanEmail, mode: "insensitive" } },
        }).catch(() => null);
        if (fbVendor) {
          vendorId = fbVendor.id;
        } else {
          const fbUser = await prisma.user.findFirst({
            where: { email: { equals: cleanEmail, mode: "insensitive" } },
          }).catch(() => null);
          if (fbUser) {
            vendorId = fbUser.vendorId;
          } else {
            throw new Error("Não foi possível criar a conta. Por favor, verifique se o e-mail informado já está em uso.");
          }
        }
      }

      if (vendorId) {
        if (cleanPhone) {
          await prisma.vendorSetting.upsert({
            where: { vendorId_key: { vendorId, key: "phone" } },
            update: { value: cleanPhone },
            create: { vendorId, key: "phone", value: cleanPhone },
          }).catch(() => {});
        }
        await prisma.vendorSetting.upsert({
          where: { vendorId_key: { vendorId, key: "onboarding_payment_status" } },
          update: { value: "pending_checkout" },
          create: { vendorId, key: "onboarding_payment_status", value: "pending_checkout" },
        }).catch(() => {});
      }
    } else if (password) {
      // Se o vendor já existia (ex: lead recorrente) e informou senha, garante que o User exista e tenha a senha sincronizada (exceto superadmin)
      const isMainOrSuper =
        existingVendor?.uid === "vendor_main_01" ||
        (existingUser as any)?.vendor?.uid === "vendor_main_01" ||
        existingUser?.role?.toLowerCase() === "superadmin";

      if (!isMainOrSuper) {
        if (existingUser) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { password: hashedPassword },
          }).catch(() => {});
        } else {
          await prisma.user.create({
            data: {
              vendorId,
              firstName,
              lastName,
              email: cleanEmail,
              password: hashedPassword,
              role: "admin",
            },
          }).catch(() => {});
        }
      }
    }

    // 3. Gerar Slug Único para o Mini-Site
    let baseSlug = (company || cleanHandle || person)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");

    if (baseSlug.length < 3) baseSlug = `bio-${Math.random().toString(36).substring(2, 7)}`;
    let slug = baseSlug;

    let existingSlug = await prisma.bioSite.findUnique({ where: { slug } }).catch(() => null);
    let attempts = 0;
    while (existingSlug && attempts < 5) {
      slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
      existingSlug = await prisma.bioSite.findUnique({ where: { slug } }).catch(() => null);
      attempts++;
    }

    // 4. Montar os Botões Iniciais (WhatsApp no próprio número + Facebook + Instagram)
    let formattedPhone = cleanPhone;
    if (formattedPhone && !formattedPhone.startsWith("55") && (formattedPhone.length === 10 || formattedPhone.length === 11)) {
      formattedPhone = `55${formattedPhone}`;
    }

    const waUrl = formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(`Olá! Vim pelo seu mini-site e gostaria de mais informações.`)}`
      : "https://wa.me/5511999999999";

    const initialButtons: any[] = [
      {
        id: "btn_wa_main",
        type: "whatsapp",
        label: "Falar no WhatsApp",
        url: waUrl,
        value: waUrl,
        icon: "whatsapp",
        bgColor: "#22c55e",
        textColor: "#ffffff",
        visible: true,
        display: "full",
        isFull: true,
        pulse: true,
        order: 0,
      },
      {
        id: "btn_fb_main",
        type: "facebook",
        label: "Acompanhe no Facebook",
        url: cleanHandle ? `https://facebook.com/${cleanHandle}` : "https://facebook.com",
        value: cleanHandle ? `https://facebook.com/${cleanHandle}` : "https://facebook.com",
        icon: "facebook",
        bgColor: "#1877f2",
        textColor: "#ffffff",
        visible: true,
        display: "full",
        isFull: true,
        pulse: false,
        order: 1,
      },
    ];

    if (cleanHandle) {
      initialButtons.push({
        id: "btn_ig_main",
        type: "instagram",
        label: `@${cleanHandle} no Instagram`,
        url: `https://instagram.com/${cleanHandle}`,
        value: `https://instagram.com/${cleanHandle}`,
        icon: "instagram",
        bgColor: "#e1306c",
        textColor: "#ffffff",
        visible: true,
        display: "full",
        isFull: true,
        pulse: false,
        order: 2,
      });
    }

    // Botão Google Meu Negócio (Rotas / Perfil / Avaliações no Google Maps)
    const cleanAddress = (address || "").trim();
    const googleQuery = cleanAddress ? `${company} ${cleanAddress}` : company;
    const googleBusinessUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(googleQuery)}`;

    initialButtons.push({
      id: "btn_google_business",
      type: "google_business",
      label: "Google Meu Negócio",
      url: googleBusinessUrl,
      value: googleBusinessUrl,
      icon: "google",
      bgColor: "#4285f4",
      textColor: "#ffffff",
      visible: true,
      display: "full",
      isFull: true,
      pulse: false,
      order: initialButtons.length,
    });

    // 5. Montar o Catálogo de Exemplo com pelo menos 3 imagens, preços e link direto para o WhatsApp do cliente
    const initialCatalog = generateSampleCatalog(niche, cleanPhone, company, input.customNiche);

    // 6. Criar o BioSite no Banco de Dados com Botões, Endereço e Catálogo Inicial
    const bioSite = await prisma.bioSite.create({
      data: {
        vendorId: vendorId as string,
        name: company,
        businessName: company,
        description: finalBio,
        address: cleanAddress || null,
        addressBtnText: "Como chegar",
        addressBgColor: "#ffffff",
        addressTextColor: "#000000",
        addressBtnColor: preset.primaryColor || "#4285f4",
        addressBtnTextColor: "#ffffff",
        slug,
        primaryColor: preset.primaryColor,
        bgColor: preset.bgColor,
        textColor: preset.textColor,
        logoUrl: avatarUrl,
        coverImageUrl: bannerUrl,
        published: true,
        agendaVisible: true,
        agendaTitle: "Agendamento Online",
        agendaBtnText: "Agendar Horário",
        buttons: JSON.stringify(initialButtons),
        catalogGroups: JSON.stringify(initialCatalog),
      },
    });

    // 6. Criar os Serviços Iniciais (Agenda)
    if (preset.sampleServices && preset.sampleServices.length > 0) {
      for (let i = 0; i < preset.sampleServices.length; i++) {
        const s = preset.sampleServices[i];
        await prisma.bioService.create({
          data: {
            bioSiteId: bioSite.id,
            name: s.name,
            duration: s.duration,
            price: s.price,
            order: i,
          },
        }).catch(() => {});
      }
    }

    // 7. Criar o Clube de Fidelidade
    await prisma.bioLoyaltyProgram.create({
      data: {
        bioSiteId: bioSite.id,
        isActive: true,
        type: preset.loyalty.type || "STAMPS",
        stampsRequired: preset.loyalty.stampsRequired || 5,
        rewardText: preset.loyalty.rewardText || "1 Serviço Grátis",
        btnText: preset.loyalty.btnText || "Clube Fidelidade",
      },
    }).catch(() => {});

    // 8. Salvar Lead Oficial
    await prisma.bioLead.create({
      data: {
        bioSiteId: bioSite.id,
        name: person || company,
        whatsapp: cleanPhone,
        origin: "Gerador Instantâneo",
      },
    }).catch(() => {});

    // 8.5. Atualizar Contato no CRM com Variáveis e Disparar Fluxo de WhatsApp (Com suporte a Parceiro de Expansão)
    try {
      const mainVendor =
        (await prisma.vendor.findFirst({ where: { uid: "vendor_main_01" } })) ||
        (await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } }));

      const currentConfig = await getBioOnboardingConfig();
      const baseUrl = process.env.NEXTAUTH_URL || "https://noeflow.com";
      const siteUrl = `${baseUrl.replace(/\/$/, "")}/biosite/${bioSite.slug}`;

      // ─── IDENTIFICAÇÃO DO PARCEIRO DE EXPANSÃO (SE VEIO DE ?ref=...) ───
      let partnerProfile: any = null;
      let partnerUser: any = null;
      let partnerVendorId: string | null = null;
      let partnerName = "";
      let partnerConn: any = null;
      let partnerFlow: any = null;

      const rawRef = (input.partnerRef || "").trim().toLowerCase();
      if (rawRef) {
        const allProfiles = await getTeamAffiliateProfiles();
        partnerProfile = Object.values(allProfiles).find(
          (p: any) => p.refCode?.trim().toLowerCase() === rawRef
        );

        if (partnerProfile) {
          partnerUser = await prisma.user.findUnique({
            where: { id: partnerProfile.userId },
          });

          if (partnerUser) {
            partnerName =
              partnerProfile.name ||
              `${partnerUser.firstName || ""} ${partnerUser.lastName || ""}`.trim() ||
              rawRef;

            partnerVendorId = await ensurePartnerVendor(partnerUser);

            // Garante que o parceiro já tenha o Fluxo Mestre clonado
            try {
              const provRes = await provisionPartnerBotFlow(
                partnerUser.id,
                partnerProfile.refCode,
                partnerName
              );
              partnerFlow = provRes.flow;
            } catch (e) {
              console.error("[BioFlow Onboarding] Erro ao provisionar fluxo para parceiro:", e);
            }

            // Verifica se o parceiro possui conexão de WhatsApp ativa
            if (partnerVendorId) {
              partnerConn = await prisma.whatsAppConnection.findFirst({
                where: {
                  vendorId: partnerVendorId,
                  status: { in: ["connected", "open"] },
                },
              });

              if (!partnerFlow) {
                partnerFlow = await prisma.botFlow.findFirst({
                  where: {
                    vendorId: partnerVendorId,
                    status: 1,
                    OR: [
                      { triggerKeywords: { contains: "#biosite" } },
                      { title: { contains: "Máquina de Vendas Bio Site" } },
                    ],
                  },
                });
              }
            }
          }
        }
      }

      // Link de checkout com comissão do parceiro rastreada
      let baseCheckout = currentConfig.checkoutUrl || "/biosite/planos";
      let checkoutUrlWithRef = baseCheckout;
      if (rawRef) {
        checkoutUrlWithRef = baseCheckout.includes("?")
          ? `${baseCheckout}&ref=${encodeURIComponent(rawRef)}`
          : `${baseCheckout}?ref=${encodeURIComponent(rawRef)}`;
      }

      // ─── SALVAMENTO DE CONTATO E CUSTOM VALUES NOS VENDORS ───
      const customValuesToSave = [
        { fieldKey: "empresa", value: company },
        { fieldKey: "link_site", value: siteUrl },
        { fieldKey: "lead_site_url", value: siteUrl },
        { fieldKey: "slug", value: bioSite.slug },
        { fieldKey: "link_checkout", value: checkoutUrlWithRef },
        { fieldKey: "checkout_url", value: checkoutUrlWithRef },
        { fieldKey: "parceiro_nome", value: partnerName || "Consultor Noé Flow" },
        { fieldKey: "lead_nome", value: person || company },
        { fieldKey: "lead_whatsapp", value: cleanPhone },
        { fieldKey: "nicho", value: input.customNiche || niche },
        {
          fieldKey: "origem",
          value: rawRef ? `Parceiro: ${partnerName || rawRef} (?ref=${rawRef})` : "Funil Construtor (/biosite/criar)",
        },
        { fieldKey: "email", value: cleanEmail },
      ];

      // Salva contato no vendor principal da plataforma (para relatórios do admin)
      if (mainVendor && cleanPhone) {
        let mainContact = await prisma.contact.findFirst({
          where: { vendorId: mainVendor.id, phoneNumber: cleanPhone },
        });

        if (!mainContact) {
          mainContact = await prisma.contact.create({
            data: {
              vendorId: mainVendor.id,
              phoneNumber: cleanPhone,
              waId: `${cleanPhone}@s.whatsapp.net`,
              firstName: person || company,
              email: cleanEmail,
              cartStatus: "onboarding_completed",
              leadScore: 85,
            },
          });
        } else {
          await prisma.contact.update({
            where: { id: mainContact.id },
            data: {
              firstName: person || mainContact.firstName,
              email: cleanEmail || mainContact.email,
              cartStatus: "onboarding_completed",
            },
          });
        }

        for (const cv of customValuesToSave) {
          await prisma.contactCustomValue.upsert({
            where: { contactId_fieldKey: { contactId: mainContact.id, fieldKey: cv.fieldKey } },
            update: { value: cv.value },
            create: { contactId: mainContact.id, fieldKey: cv.fieldKey, value: cv.value },
          }).catch(() => {});
        }
      }

      // Se temos parceiro, salva também no CRM do parceiro
      let partnerContact: any = null;
      if (partnerVendorId && cleanPhone) {
        partnerContact = await prisma.contact.findFirst({
          where: { vendorId: partnerVendorId, phoneNumber: cleanPhone },
        });

        if (!partnerContact) {
          partnerContact = await prisma.contact.create({
            data: {
              vendorId: partnerVendorId,
              phoneNumber: cleanPhone,
              waId: `${cleanPhone}@s.whatsapp.net`,
              firstName: person || company,
              email: cleanEmail,
              cartStatus: "onboarding_completed",
              leadScore: 85,
            },
          });
        } else {
          await prisma.contact.update({
            where: { id: partnerContact.id },
            data: {
              firstName: person || partnerContact.firstName,
              email: cleanEmail || partnerContact.email,
              cartStatus: "onboarding_completed",
            },
          });
        }

        for (const cv of customValuesToSave) {
          await prisma.contactCustomValue.upsert({
            where: { contactId_fieldKey: { contactId: partnerContact.id, fieldKey: cv.fieldKey } },
            update: { value: cv.value },
            create: { contactId: partnerContact.id, fieldKey: cv.fieldKey, value: cv.value },
          }).catch(() => {});
        }
      }

      // ─── EXECUÇÃO DO FLUXO DE WHATSAPP COM ROTEAMENTO INTELIGENTE ───
      if (currentConfig.enableLeadWhatsappAutomation !== false && cleanPhone) {
        const { FlowEngineService } = await import("@/services/FlowEngineService");
        const { WhatsAppGateway } = await import("@/services/WhatsAppGateway");

        // CENÁRIO A: Parceiro possui WhatsApp conectado E fluxo disponível
        if (partnerVendorId && partnerConn && partnerFlow && partnerContact) {
          console.log(
            `[BioFlow Onboarding] 🚀 Disparando fluxo pelo WHATSAPP DO PARCEIRO (${partnerName} - ${partnerConn.number}) para o lead ${cleanPhone}`
          );

          if (partnerFlow.status === 0) {
            await prisma.botFlow.update({
              where: { id: partnerFlow.id },
              data: { status: 1 },
            }).catch(() => {});
            partnerFlow.status = 1;
          }

          const engine = new FlowEngineService(partnerVendorId);
          engine
            .startFlowForContact(partnerContact, partnerFlow, partnerConn.id)
            .catch((err) => {
              console.error("[BioFlow Onboarding] Erro ao executar fluxo no WhatsApp do parceiro:", err);
            });
        } else {
          // CENÁRIO B: Fallback no WhatsApp Oficial da Plataforma (Mantendo todas as tags e comissão do parceiro)
          console.log(
            `[BioFlow Onboarding] ⚡ Disparando pelo WhatsApp da Plataforma (Fallback/Geral) para o lead ${cleanPhone} ${
              partnerName ? `(Parceiro: ${partnerName})` : ""
            }`
          );

          let flowToTrigger: any = null;

          // 1. Pelo ID no config
          if (currentConfig.leadWhatsappFlowId) {
            flowToTrigger = await prisma.botFlow.findUnique({
              where: { id: currentConfig.leadWhatsappFlowId },
            });
            if (flowToTrigger && flowToTrigger.status === 0) {
              await prisma.botFlow.update({
                where: { id: flowToTrigger.id },
                data: { status: 1 },
              }).catch(() => {});
              flowToTrigger.status = 1;
            }
          }

          // 2. Pela palavra-chave #biosite
          if (!flowToTrigger && currentConfig.leadWhatsappTriggerKeyword) {
            const kw = currentConfig.leadWhatsappTriggerKeyword.trim().toLowerCase();
            const allActiveFlows = await prisma.botFlow.findMany({
              where: {
                status: 1,
                ...(mainVendor ? { vendorId: mainVendor.id } : {}),
              },
            });
            flowToTrigger = allActiveFlows.find((f) => {
              if (!f.triggerKeywords) return false;
              const keywords = f.triggerKeywords.split(",").map((k) => k.trim().toLowerCase());
              return keywords.some((k) => k === kw || kw.includes(k) || k.includes(kw));
            });
          }

          // 3. Pelo Modelo Oficial Mestre
          if (!flowToTrigger) {
            flowToTrigger = await getMasterBotFlow();
          }

          const targetVendorId = flowToTrigger?.vendorId || mainVendor?.id;

          if (flowToTrigger && targetVendorId && mainVendor) {
            const targetContact = await prisma.contact.findFirst({
              where: { vendorId: targetVendorId, phoneNumber: cleanPhone },
            }) || (await prisma.contact.create({
              data: {
                vendorId: targetVendorId,
                phoneNumber: cleanPhone,
                waId: `${cleanPhone}@s.whatsapp.net`,
                firstName: person || company,
                email: cleanEmail,
                cartStatus: "onboarding_completed",
                leadScore: 85,
              },
            }));

            for (const cv of customValuesToSave) {
              await prisma.contactCustomValue.upsert({
                where: { contactId_fieldKey: { contactId: targetContact.id, fieldKey: cv.fieldKey } },
                update: { value: cv.value },
                create: { contactId: targetContact.id, fieldKey: cv.fieldKey, value: cv.value },
              }).catch(() => {});
            }

            const engine = new FlowEngineService(targetVendorId);
            engine.startFlowForContact(targetContact, flowToTrigger).catch((err) => {
              console.error("[BioFlow Onboarding] Erro ao executar fluxo em fallback:", err);
            });
          } else if (mainVendor) {
            // Mensagem de contingência direta
            const waGateway = new WhatsAppGateway(mainVendor.id);
            const defaultMsg = `🎉 *Parabéns, ${person.split(" ")[0]}!*\n\nSua máquina de vendas da empresa *${company}* já está pronta!\n\n🔗 *Acesse seu mini-site agora:*\n${siteUrl}\n\nPara ativar sua agenda e desbloquear pedidos no WhatsApp:\n👉 ${checkoutUrlWithRef}\n\n${
              partnerName ? `Eu sou o *${partnerName}* e estou à disposição para te ajudar!` : "Qualquer dúvida, estamos aqui para te ajudar."
            }`;
            waGateway.sendText(cleanPhone, defaultMsg).catch((err) => {
              console.warn("[BioFlow Onboarding] Aviso ao enviar mensagem de contingência:", err?.message || err);
            });
          }
        }
      }
    } catch (automationErr) {
      console.error("[BioFlow Onboarding] Erro ao processar automação de WhatsApp:", automationErr);
    }

    // 9. Configurações Globais de Onboarding para a resposta
    const config = await getBioOnboardingConfig();

    return {
      success: true,
      siteId: bioSite.id,
      slug: bioSite.slug,
      vendorId,
      autoRedirectToAdminOnRegister: config.autoRedirectToAdminOnRegister !== false,
      enablePopup: config.enablePopup !== false,
      checkoutUrl: config.checkoutUrl || "/biosite/planos",
      popupTitle: config.popupTitle,
      popupDescription: config.popupDescription,
      checkoutButtonText: config.checkoutButtonText,
      checkoutButtons: config.checkoutButtons || [],
      enableWhatsappSupport: config.enableWhatsappSupport !== false,
      whatsappSupportNumber: config.whatsappSupportNumber,
      whatsappSupportText: config.whatsappSupportText,
      whatsappSupportMessage: config.whatsappSupportMessage,
      enableCountdown: config.enableCountdown,
      countdownMinutes: config.countdownMinutes,
      config,
    };
  } catch (error: any) {
    console.error("Erro ao criar mini-site instantâneo:", error);
    return {
      success: false,
      error: error?.message || "Ocorreu um erro ao gerar sua máquina de vendas. Tente novamente.",
    };
  }
}

/**
 * 4. Carrega a configuração pública do funil de criação
 */
export async function getOnboardingPublicConfigAction() {
  const config = await getBioOnboardingConfig();
  return config;
}
