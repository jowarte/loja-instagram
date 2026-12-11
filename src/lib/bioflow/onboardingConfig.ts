import prisma from "@/lib/prisma";

export type CheckoutButtonStyle = "annual_gold" | "primary" | "secondary" | "outline";

export interface PopupCheckoutButton {
  id: string;
  text: string;
  subtext?: string;
  url: string;
  isHighlighted?: boolean;
  badgeText?: string;
  styleType?: CheckoutButtonStyle;
}

export interface BioOnboardingConfig {
  salesPageButtonText: string;
  salesPageButtonSubtext: string;
  heroButtonUrl: string;

  // Página /biosite/criar
  pageTitle: string;
  pageSubtitle: string;
  badgeText: string;

  // Pop-up de Conclusão / Dopamina & Mini-Site
  enablePopup: boolean;
  popupTitle: string;
  popupDescription: string;
  checkoutButtonText: string;
  checkoutUrl: string;
  checkoutButtons?: PopupCheckoutButton[];

  // Suporte via WhatsApp no Pop-up
  enableWhatsappSupport: boolean;
  whatsappSupportNumber: string;
  whatsappSupportText: string;
  whatsappSupportMessage: string;

  // Botão Flutuante de Suporte na Página do Funil (/biosite/criar)
  enableFloatingSupport: boolean;

  // Gatilho de Escassez
  enableCountdown: boolean;
  countdownMinutes: number;

  // Automação de WhatsApp para Novos Cadastros (Leads do Funil / Construtor)
  enableLeadWhatsappAutomation?: boolean;
  leadWhatsappTriggerKeyword?: string;
  leadWhatsappFlowId?: string;

  // ─── CENTRAL DE ANÚNCIOS & POP-UPS DO BIO SITE ─────────────────
  // Redirecionamento e Auto-Login no Cadastro
  autoRedirectToAdminOnRegister?: boolean;

  // Locais de Exibição (Placements)
  showInSiteEditor?: boolean;       // Editor do Bio Site (/admin/linknabio/[id])
  showInSitesDashboard?: boolean;   // Painel Geral (/biosite / /admin/linknabio)
  showInPublicPreview?: boolean;    // Prévia Pública (/biosite/[slug])
  showInOnboardingStep5?: boolean;  // Etapa 5 do Gerador (/biosite/criar)
  triggerOnEditorTabs?: string[];   // Abas do editor que disparam o pop-up
  targetAudience?: "unpaid_leads" | "all_clients" | "everyone";

  // Regras de Tempo, Botão X (Fechar) e Recorrência
  initialDelaySeconds?: number;       // Delay para abrir ao carregar a tela (0 = imediato)
  closeButtonDelaySeconds?: number;   // Tempo obrigatório antes de liberar o "X" (ex: 5s)
  allowClosePopup?: boolean;          // Permitir fechar no "X" (false = trava total)
  reopenAfterCloseSeconds?: number;   // Tempo para reabrir automaticamente após fechar (0 = desativado)
  reopenOnTabChange?: boolean;        // Reabrir ao trocar de aba no editor

  // Criativo Extra e Barra Flutuante
  popupBadgeText?: string;
  popupMediaType?: "none" | "image" | "video";
  popupMediaUrl?: string;
  enableFloatingPromoBar?: boolean;
  floatingPromoButtonText?: string;

  // ─── CONTROLE DE ACESSO, BLOQUEIO & GATILHOS NO MINI-SITE ────────
  // Opção de deixar ou não deixar a pessoa logada após o cadastro
  autoLoginAfterRegister?: boolean;
  // Opção para a pessoa abrir o mini-site mas NÃO conseguir editar até pagar
  blockEditingUntilPaid?: boolean;
  // Redirecionar direto para a página do mini-site gerado (/biosite/[slug]) após cadastro
  redirectToPreviewAfterRegister?: boolean;

  // 1. Barra / Banner Superior no Mini-Site (Modo Lead / Demo)
  showFinishRegistrationBanner?: boolean;
  finishRegistrationBannerText?: string;
  finishRegistrationBannerBtnText?: string;

  // 2. Chamada Persuasiva da Agenda & Pop-up Direto para o Checkout
  showAgendaCallout?: boolean;
  agendaCalloutText?: string;
  agendaPopupTitle?: string;
  agendaPopupDescription?: string;
  agendaPopupBtnText?: string;

  // 3. Chamada Persuasiva do Clube de Fidelidade
  showLoyaltyCallout?: boolean;
  loyaltyCalloutText?: string;
  loyaltyPopupTitle?: string;
  loyaltyPopupDescription?: string;
  loyaltyPopupBtnText?: string;

  // 4. Barra Flutuante de Demonstração no Rodapé
  showFloatingLeadBar?: boolean;
  floatingLeadBarText?: string;
  floatingLeadBarBtnText?: string;
}

export const DEFAULT_ONBOARDING_CONFIG: BioOnboardingConfig = {
  salesPageButtonText: "CRIAR MEU MINI-SITE COM AGENDA E CLUBE",
  salesPageButtonSubtext: "Pronto em menos de 1 minuto • 100% Automático",
  heroButtonUrl: "/biosite/criar",

  pageTitle: "Crie seu Mini-Site com Agenda e Clube",
  pageSubtitle: "Sua máquina de vendas digital pronta para captar clientes e faturar mais todo mês.",
  badgeText: "🚀 Gerador Instantâneo com IA",

  enablePopup: true,
  popupTitle: "🎉 PARABÉNS! Sua máquina de vendas está pronta!",
  popupDescription: "Agora você pode captar clientes de forma automática e faturar mais todo mês, mesmo enquanto dorme.",
  checkoutButtonText: "Publicar meu Mini-Site",
  checkoutUrl: "/biosite/planos",
  checkoutButtons: [
    {
      id: "btn-1",
      text: "Publicar meu Mini-Site",
      subtext: "Acesso imediato à sua máquina de vendas",
      url: "/biosite/planos",
      isHighlighted: true,
      badgeText: "MAIS VENDIDO",
      styleType: "primary",
    },
  ],

  enableWhatsappSupport: true,
  whatsappSupportNumber: "5511999999999",
  whatsappSupportText: "Tirar dúvidas no WhatsApp",
  whatsappSupportMessage: "Olá! Criei meu mini-site no Bio Flow e gostaria de tirar uma dúvida para publicar meu site.",

  enableFloatingSupport: true,

  enableCountdown: true,
  countdownMinutes: 15,

  enableLeadWhatsappAutomation: true,
  leadWhatsappTriggerKeyword: "#biosite",
  leadWhatsappFlowId: "",

  // Padrões da Central de Anúncios & Pop-ups
  autoRedirectToAdminOnRegister: false,
  showInSiteEditor: true,
  showInSitesDashboard: true,
  showInPublicPreview: true,
  showInOnboardingStep5: true,
  triggerOnEditorTabs: ["appearance", "agenda", "loyalty", "catalog", "whatsapp", "domain"],
  targetAudience: "unpaid_leads",

  initialDelaySeconds: 0,
  closeButtonDelaySeconds: 5,
  allowClosePopup: true,
  reopenAfterCloseSeconds: 60,
  reopenOnTabChange: true,

  popupBadgeText: "⚡ OFERTA DE ATIVAÇÃO",
  popupMediaType: "none",
  popupMediaUrl: "",
  enableFloatingPromoBar: true,
  floatingPromoButtonText: "🔥 Finalizar Compra / Publicar Site",

  // Padrões de Controle de Acesso, Bloqueio & Gatilhos no Mini-Site
  autoLoginAfterRegister: false, // Por padrão, a pessoa NÃO fica logada após o cadastro
  blockEditingUntilPaid: true,    // Por padrão, consegue abrir o mini-site mas NÃO consegue editar
  redirectToPreviewAfterRegister: true,

  showFinishRegistrationBanner: true,
  finishRegistrationBannerText: "⚠️ Seu Mini-Site está pronto! Finalize seu cadastro para começar a receber pedidos e clientes.",
  finishRegistrationBannerBtnText: "Finalizar Compra / Ativar",

  showAgendaCallout: true,
  agendaCalloutText: "Marque seus horários na sua agenda e comece a lotar sua agenda...",
  agendaPopupTitle: "Finalize sua compra para começar a lotar a sua agenda",
  agendaPopupDescription: "Desbloqueie o sistema de agendamento automático 24h integrado ao seu WhatsApp e receba agendamentos mesmo enquanto dorme.",
  agendaPopupBtnText: "Quero Lotar Minha Agenda (Ir para o Checkout)",

  showLoyaltyCallout: true,
  loyaltyCalloutText: "🎁 Ative o Clube de Fidelidade para fidelizar clientes e multiplicar suas vendas!",
  loyaltyPopupTitle: "Desbloqueie o Clube de Fidelidade Digital",
  loyaltyPopupDescription: "Crie cartões de fidelidade digitais com selos automáticos e transforme clientes avulsos em clientes recorrentes.",
  loyaltyPopupBtnText: "Ativar Clube no Checkout",

  showFloatingLeadBar: true,
  floatingLeadBarText: "🔒 Mini-site em modo demonstração • Ative agora sua Máquina de Vendas",
  floatingLeadBarBtnText: "Ativar Agora",
};

const SETTING_KEY = "bio_onboarding_config";

export async function getBioOnboardingConfig(): Promise<BioOnboardingConfig> {
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: SETTING_KEY },
    });

    if (!setting || !setting.value) {
      return DEFAULT_ONBOARDING_CONFIG;
    }

    const parsed = JSON.parse(setting.value);
    let checkoutButtons: PopupCheckoutButton[] = [];
    if (Array.isArray(parsed.checkoutButtons) && parsed.checkoutButtons.length > 0) {
      checkoutButtons = parsed.checkoutButtons.slice(0, 4).map((b: any, idx: number) => {
        let detectedStyle: CheckoutButtonStyle = b.styleType || (b.isHighlighted ? "primary" : "secondary");
        const lowerText = (b.text || "").toLowerCase() + " " + (b.badgeText || "").toLowerCase();
        if (!b.styleType && (lowerText.includes("anual") || lowerText.includes("ano") || lowerText.includes("vitalício") || lowerText.includes("vitalicio"))) {
          detectedStyle = "annual_gold";
        }

        return {
          id: b.id || `btn-${idx + 1}`,
          text: b.text || "Publicar meu Mini-Site",
          subtext: b.subtext || "",
          url: b.url || "/biosite/planos",
          isHighlighted: Boolean(b.isHighlighted),
          badgeText: b.badgeText || (detectedStyle === "annual_gold" ? "MELHOR VALOR" : "MAIS VENDIDO"),
          styleType: detectedStyle,
        };
      });
    } else {
      checkoutButtons = [
        {
          id: "btn-1",
          text: parsed.checkoutButtonText || DEFAULT_ONBOARDING_CONFIG.checkoutButtonText,
          subtext: "",
          url: parsed.checkoutUrl || DEFAULT_ONBOARDING_CONFIG.checkoutUrl,
          isHighlighted: true,
          badgeText: "MAIS VENDIDO",
          styleType: "primary",
        },
      ];
    }

    return {
      ...DEFAULT_ONBOARDING_CONFIG,
      ...parsed,
      checkoutButtons,
      checkoutUrl: checkoutButtons[0]?.url || parsed.checkoutUrl || DEFAULT_ONBOARDING_CONFIG.checkoutUrl,
      checkoutButtonText: checkoutButtons[0]?.text || parsed.checkoutButtonText || DEFAULT_ONBOARDING_CONFIG.checkoutButtonText,
      enablePopup:
        parsed.enablePopup !== undefined
          ? Boolean(parsed.enablePopup)
          : true,
      enableWhatsappSupport:
        parsed.enableWhatsappSupport !== undefined
          ? Boolean(parsed.enableWhatsappSupport)
          : true,
      enableFloatingSupport:
        parsed.enableFloatingSupport !== undefined
          ? Boolean(parsed.enableFloatingSupport)
          : true,
    };
  } catch (error) {
    console.error("Erro ao buscar configuração de onboarding:", error);
    return DEFAULT_ONBOARDING_CONFIG;
  }
}

export async function saveBioOnboardingConfig(
  config: Partial<BioOnboardingConfig>
): Promise<{ success: boolean; error?: string }> {
  try {
    const current = await getBioOnboardingConfig();

    if (config.checkoutButtons && config.checkoutButtons.length > 0) {
      config.checkoutUrl = config.checkoutButtons[0].url;
      config.checkoutButtonText = config.checkoutButtons[0].text;
    }

    const updated = {
      ...current,
      ...config,
    };

    await prisma.globalSetting.upsert({
      where: { key: SETTING_KEY },
      create: {
        key: SETTING_KEY,
        value: JSON.stringify(updated),
      },
      update: {
        value: JSON.stringify(updated),
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Erro ao salvar configuração de onboarding:", error);
    return { success: false, error: error?.message || "Erro ao salvar configurações" };
  }
}
