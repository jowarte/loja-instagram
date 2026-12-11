export type ToolAccessMode = "ENABLED" | "LOCKED_UPGRADE" | "TRIAL_DAYS" | "SANDBOX_NO_PUBLISH";

export interface ToolPolicyConfig {
  mode: ToolAccessMode;
  trialDays: number; // Quantidade de dias de teste (ex: 3, 7, 15)
}

export interface SystemToolDefinition {
  id: string;
  name: string;
  description: string;
  category: "Páginas & Clonagem" | "Funis & Conversão" | "Vendas & CRM" | "Automação WhatsApp" | "Inteligência Artificial" | "Integrações";
  defaultMode: ToolAccessMode;
  featureKey: string;
  routeHref: string;
  badge?: string;
}

export const SYSTEM_TOOLS_CATALOG: SystemToolDefinition[] = [
  {
    id: "noePage",
    name: "Noé Page — Construtor Visual & Clonador IA",
    description: "Crie páginas de alta conversão do zero, use templates prontos ou modele páginas com inteligência artificial.",
    category: "Páginas & Clonagem",
    defaultMode: "ENABLED",
    featureKey: "hasNoePageBuilder",
    routeHref: "/noepage",
    badge: "PÁGINAS & IA",
  },
  {
    id: "gamifiedQuiz",
    name: "Quiz Interativo Gamificado",
    description: "Funis gamificados com perguntas, pontuação e alta retenção para qualificar e converter leads.",
    category: "Funis & Conversão",
    defaultMode: "LOCKED_UPGRADE",
    featureKey: "hasGamifiedQuizzes",
    routeHref: "/quiz-funnel",
    badge: "QUIZ",
  },
  {
    id: "webinars",
    name: "Criador de Webinários",
    description: "Apresentações automáticas ao vivo e gravadas com chat simulado para vender infoprodutos e serviços.",
    category: "Funis & Conversão",
    defaultMode: "LOCKED_UPGRADE",
    featureKey: "hasWebinars",
    routeHref: "/webinars",
    badge: "AOV VENDAS",
  },
  {
    id: "wpFake",
    name: "WhatsApp Fake (Simulador WPP)",
    description: "Simule conversas reais no WhatsApp direto na página de vendas para gerar prova social animada.",
    category: "Funis & Conversão",
    defaultMode: "LOCKED_UPGRADE",
    featureKey: "hasWpFake",
    routeHref: "/wpfak",
    badge: "PROVA SOCIAL",
  },
  {
    id: "salesFunnelPipelines",
    name: "Funil de Vendas & Pipelines",
    description: "Modelos validados de funis de alta conversão, captação e esteiras de vendas automáticas.",
    category: "Funis & Conversão",
    defaultMode: "ENABLED",
    featureKey: "hasFunnelAndCRM",
    routeHref: "/funil-vendas",
    badge: "FUNIL",
  },
  {
    id: "crm",
    name: "CRM Inteligente Completo",
    description: "Gestão completa de contatos, histórico de conversas, etiquetas e notas de clientes.",
    category: "Vendas & CRM",
    defaultMode: "ENABLED",
    featureKey: "hasCRM",
    routeHref: "/crm",
    badge: "CLIENTES",
  },
  {
    id: "onboardingMachine",
    name: "Máquina de Vendas & Onboarding",
    description: "Funis de onboarding interativo, mini-sites conectados ao link do parceiro e captação de clientes.",
    category: "Funis & Conversão",
    defaultMode: "ENABLED",
    featureKey: "hasOnboardingFunnel",
    routeHref: "/parceiro/dashboard",
    badge: "EXPANSÃO",
  },
  {
    id: "noeFlow",
    name: "Fluxos do Robô (Noé Flow)",
    description: "Automação visual em fluxograma com áudios humanizados como se fossem gravados na hora e menus.",
    category: "Automação WhatsApp",
    defaultMode: "ENABLED",
    featureKey: "hasNoeFlow",
    routeHref: "/bot-flows",
    badge: "AUTOMAÇÃO",
  },
  {
    id: "massCampaigns",
    name: "Campanhas e Disparo em Massa",
    description: "Disparo programado para listas de contatos com intervalos e tags automáticas.",
    category: "Automação WhatsApp",
    defaultMode: "LOCKED_UPGRADE",
    featureKey: "hasMassCampaigns",
    routeHref: "/campaigns",
    badge: "DISPARO",
  },
  {
    id: "antiBlock",
    name: "Sistema Anti-Bloqueio WhatsApp",
    description: "Proteção de chips com delays humanizados, rotação de mensagens e aquecedor de números.",
    category: "Automação WhatsApp",
    defaultMode: "ENABLED",
    featureKey: "hasAntiBlock",
    routeHref: "/maturador",
    badge: "SEGURANÇA",
  },
  {
    id: "aiChat",
    name: "Chat com IA Híbrida",
    description: "Atendimento inteligente que responde dúvidas e vende produtos usando IA e base de conhecimento.",
    category: "Inteligência Artificial",
    defaultMode: "ENABLED",
    featureKey: "hasAIChat",
    routeHref: "/iahibrida",
    badge: "IA ATIVA",
  },
  {
    id: "webhooks",
    name: "Integração Webhook",
    description: "Conexão com Kiwify, Hotmart, PerfectPay e Cakto para disparar robôs após compras.",
    category: "Integrações",
    defaultMode: "ENABLED",
    featureKey: "hasWebhooks",
    routeHref: "/settings/webhooks",
    badge: "PAGAMENTOS",
  },
];

export interface NoePagePlanFeatures {
  // Limites Numéricos
  maxNoePages: number; // Quantidade de páginas permitidas (ex: 1, 5, 20, 999999 para ilimitado)
  maxTemplates: number; // Quantidade de templates liberados (ex: 3, 7, 999999)
  maxAiClonesPerMonth: number; // Clones com IA por mês (ex: 5, 20, 999999)
  
  // Toggles de Módulos no Painel do Noé Page
  hasAiCloner: boolean; // Clonador de Páginas ativo no menu
  hasAiCloneCopy: boolean; // Pode usar IA (Gemini/Groq/OpenAI) para reescrever copy
  hasFacebookPixel: boolean; // Pixel do Facebook liberado
  hasCustomDomain: boolean; // Domínio Próprio liberado
  hasCustomCssJs: boolean; // CSS e JS Customizado liberado
  hasAnalytics: boolean; // Analytics e Métricas detalhadas
  hasNoeFlowIntegration: boolean; // Integração com fluxos do Noé Flow
  hasExportHtml: boolean; // Opção de exportar código HTML da página
}

export const DEFAULT_NOEPAGE_PLAN_FEATURES: NoePagePlanFeatures = {
  maxNoePages: 5,
  maxTemplates: 7,
  maxAiClonesPerMonth: 10,
  hasAiCloner: true,
  hasAiCloneCopy: true,
  hasFacebookPixel: true,
  hasCustomDomain: true,
  hasCustomCssJs: false,
  hasAnalytics: true,
  hasNoeFlowIntegration: false,
  hasExportHtml: true,
};

export interface NoePageClientOverrides {
  extraPages?: number; // Páginas adicionais manuais (+X)
  extraTemplates?: number;
  extraAiClones?: number;
  hasAiCloner?: boolean | null;
  hasAiCloneCopy?: boolean | null;
  hasFacebookPixel?: boolean | null;
  hasCustomDomain?: boolean | null;
  hasCustomCssJs?: boolean | null;
  hasAnalytics?: boolean | null;
  hasNoeFlowIntegration?: boolean | null;
  hasExportHtml?: boolean | null;
  customNotes?: string;
  toolsPolicyOverrides?: Record<string, { mode: ToolAccessMode; trialDays?: number }>;
}

export function parseNoePageClientOverrides(raw?: string | null): NoePageClientOverrides {
  if (!raw) return {};
  try {
    if (raw.trim().startsWith("{")) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return {};
}

/**
 * Extrai a política de acesso das 12 ferramentas do campo description do Plano
 */
export function parsePlanToolsPolicy(
  rawDescription?: string | null,
  planObject?: any
): Record<string, ToolPolicyConfig> {
  const result: Record<string, ToolPolicyConfig> = {};

  for (const tool of SYSTEM_TOOLS_CATALOG) {
    result[tool.id] = {
      mode: tool.defaultMode,
      trialDays: 7,
    };
  }

  if (rawDescription && rawDescription.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(rawDescription);
      if (parsed.toolsPolicy && typeof parsed.toolsPolicy === "object") {
        for (const [key, val] of Object.entries(parsed.toolsPolicy)) {
          if (val && typeof val === "object") {
            result[key] = {
              mode: (val as any).mode || result[key]?.mode || "ENABLED",
              trialDays: Number((val as any).trialDays) || 7,
            };
          }
        }
        return result;
      }
    } catch (e) {}
  }

  // Fallback baseado nos booleanos do Prisma caso toolsPolicy ainda não exista
  if (planObject) {
    if (planObject.hasGamifiedQuizzes !== undefined) {
      result.gamifiedQuiz.mode = planObject.hasGamifiedQuizzes ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasWebinars !== undefined) {
      result.webinars.mode = planObject.hasWebinars ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasWpFake !== undefined) {
      result.wpFake.mode = planObject.hasWpFake ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasCRM !== undefined) {
      result.crm.mode = planObject.hasCRM ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasFunnelAndCRM !== undefined) {
      result.salesFunnelPipelines.mode = planObject.hasFunnelAndCRM ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasNoeFlow !== undefined) {
      result.noeFlow.mode = planObject.hasNoeFlow ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasMassCampaigns !== undefined) {
      result.massCampaigns.mode = planObject.hasMassCampaigns ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasAntiBlock !== undefined) {
      result.antiBlock.mode = planObject.hasAntiBlock ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasAIChat !== undefined) {
      result.aiChat.mode = planObject.hasAIChat ? "ENABLED" : "LOCKED_UPGRADE";
    }
    if (planObject.hasWebhooks !== undefined) {
      result.webhooks.mode = planObject.hasWebhooks ? "ENABLED" : "LOCKED_UPGRADE";
    }
  }

  return result;
}

/**
 * Extrai as configurações específicas do Noé Page do campo description (JSON) do Plan
 */
export function parseNoePagePlanFeatures(rawDescription?: string | null): NoePagePlanFeatures {
  if (!rawDescription) return { ...DEFAULT_NOEPAGE_PLAN_FEATURES };
  try {
    if (rawDescription.trim().startsWith("{")) {
      const parsed = JSON.parse(rawDescription);
      return {
        maxNoePages: typeof parsed.maxNoePages === "number" ? parsed.maxNoePages : DEFAULT_NOEPAGE_PLAN_FEATURES.maxNoePages,
        maxTemplates: typeof parsed.maxTemplates === "number" ? parsed.maxTemplates : DEFAULT_NOEPAGE_PLAN_FEATURES.maxTemplates,
        maxAiClonesPerMonth: typeof parsed.maxAiClonesPerMonth === "number" ? parsed.maxAiClonesPerMonth : DEFAULT_NOEPAGE_PLAN_FEATURES.maxAiClonesPerMonth,
        hasAiCloner: parsed.hasAiCloner !== undefined ? Boolean(parsed.hasAiCloner) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasAiCloner,
        hasAiCloneCopy: parsed.hasAiCloneCopy !== undefined ? Boolean(parsed.hasAiCloneCopy) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasAiCloneCopy,
        hasFacebookPixel: parsed.hasFacebookPixel !== undefined ? Boolean(parsed.hasFacebookPixel) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasFacebookPixel,
        hasCustomDomain: parsed.hasCustomDomain !== undefined ? Boolean(parsed.hasCustomDomain) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasCustomDomain,
        hasCustomCssJs: parsed.hasCustomCssJs !== undefined ? Boolean(parsed.hasCustomCssJs) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasCustomCssJs,
        hasAnalytics: parsed.hasAnalytics !== undefined ? Boolean(parsed.hasAnalytics) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasAnalytics,
        hasNoeFlowIntegration: parsed.hasNoeFlowIntegration !== undefined ? Boolean(parsed.hasNoeFlowIntegration) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasNoeFlowIntegration,
        hasExportHtml: parsed.hasExportHtml !== undefined ? Boolean(parsed.hasExportHtml) : DEFAULT_NOEPAGE_PLAN_FEATURES.hasExportHtml,
      };
    }
  } catch (e) {}

  return { ...DEFAULT_NOEPAGE_PLAN_FEATURES };
}

/**
 * Mescla o plano base com os overrides manuais do cliente
 */
export function resolveEffectiveClientFeatures(
  baseFeatures: NoePagePlanFeatures,
  overrides?: NoePageClientOverrides
): NoePagePlanFeatures {
  if (!overrides) return baseFeatures;
  return {
    maxNoePages: Math.max(0, baseFeatures.maxNoePages + (Number(overrides.extraPages) || 0)),
    maxTemplates: Math.max(0, baseFeatures.maxTemplates + (Number(overrides.extraTemplates) || 0)),
    maxAiClonesPerMonth: Math.max(0, baseFeatures.maxAiClonesPerMonth + (Number(overrides.extraAiClones) || 0)),
    hasAiCloner: overrides.hasAiCloner !== undefined && overrides.hasAiCloner !== null ? Boolean(overrides.hasAiCloner) : baseFeatures.hasAiCloner,
    hasAiCloneCopy: overrides.hasAiCloneCopy !== undefined && overrides.hasAiCloneCopy !== null ? Boolean(overrides.hasAiCloneCopy) : baseFeatures.hasAiCloneCopy,
    hasFacebookPixel: overrides.hasFacebookPixel !== undefined && overrides.hasFacebookPixel !== null ? Boolean(overrides.hasFacebookPixel) : baseFeatures.hasFacebookPixel,
    hasCustomDomain: overrides.hasCustomDomain !== undefined && overrides.hasCustomDomain !== null ? Boolean(overrides.hasCustomDomain) : baseFeatures.hasCustomDomain,
    hasCustomCssJs: overrides.hasCustomCssJs !== undefined && overrides.hasCustomCssJs !== null ? Boolean(overrides.hasCustomCssJs) : baseFeatures.hasCustomCssJs,
    hasAnalytics: overrides.hasAnalytics !== undefined && overrides.hasAnalytics !== null ? Boolean(overrides.hasAnalytics) : baseFeatures.hasAnalytics,
    hasNoeFlowIntegration: overrides.hasNoeFlowIntegration !== undefined && overrides.hasNoeFlowIntegration !== null ? Boolean(overrides.hasNoeFlowIntegration) : baseFeatures.hasNoeFlowIntegration,
    hasExportHtml: overrides.hasExportHtml !== undefined && overrides.hasExportHtml !== null ? Boolean(overrides.hasExportHtml) : baseFeatures.hasExportHtml,
  };
}

/**
 * Serializa os recursos de Noé Page e políticas de ferramentas mantendo metadados existentes intactos
 */
export function serializeNoePagePlanFeatures(
  features: Partial<NoePagePlanFeatures>,
  existingRawDescription?: string | null,
  toolsPolicy?: Record<string, ToolPolicyConfig>
): string {
  let baseObj: any = {};
  if (existingRawDescription && existingRawDescription.trim().startsWith("{")) {
    try {
      baseObj = JSON.parse(existingRawDescription);
    } catch (e) {}
  }

  const merged = {
    ...baseObj,
    ...features,
    hasNoePageBuilder: true,
    ...(toolsPolicy ? { toolsPolicy } : {}),
  };

  return JSON.stringify(merged);
}
