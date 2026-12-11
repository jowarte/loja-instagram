"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Sparkles, Rocket, CheckCircle2, X, MessageSquare, ArrowRight, ShieldAlert, Timer } from "lucide-react";
import Link from "next/link";

export type UpgradeReason = "LOCKED" | "TRIAL_EXPIRED" | "SANDBOX_BLOCKED";

export interface ToolUpgradeEventDetail {
  toolId: string;
  toolName?: string;
  reason?: UpgradeReason;
  trialDays?: number;
  customMessage?: string;
}

export const TOOL_UPGRADE_INFO: Record<string, {
  name: string;
  badge: string;
  headline: string;
  description: string;
  benefits: string[];
}> = {
  noePage: {
    name: "Noé Page — Construtor Visual & Clonador IA",
    badge: "PÁGINAS & IA",
    headline: "Crie e Publique Landing Pages Que Vendem Milhões",
    description: "Crie páginas de alta conversão do zero, use templates validados ou clone páginas da internet com Inteligência Artificial.",
    benefits: [
      "Clonador inteligente que reescreve copy com IA (Gemini/OpenAI/Groq)",
      "Templates prontos validados de alta conversão",
      "Hospedagem ultra rápida com SSL e domínio próprio",
      "Editor visual arrasta-e-solta 100% responsivo"
    ]
  },
  gamifiedQuiz: {
    name: "Quiz Interativo Gamificado",
    badge: "QUIZ INTERATIVO",
    headline: "Multiplique Suas Vendas com Funis Gamificados",
    description: "Crie questionários interativos com pontuação, barra de progresso e ramificações que prendem a atenção e convertem 3x mais que páginas normais.",
    benefits: [
      "Perguntas condicionais e cálculo de pontuação instantâneo",
      "Coleta de leads qualificados antes de revelar o resultado",
      "Redirecionamento dinâmico para ofertas personalizadas",
      "Integração direta com o robô e CRM do WhatsApp"
    ]
  },
  webinars: {
    name: "Criador de Webinários Automáticos",
    badge: "WEBINÁRIO & AOV",
    headline: "Venda no Piloto Automático com Apresentações ao Vivo Simuladas",
    description: "Apresente aulas, palestras e lançamentos em vídeo com chat simulado, contadores e botões de compra sincronizados com o pitch de vendas.",
    benefits: [
      "Chat interativo simulando centenas de espectadores comentando",
      "Aparecimento de botões de oferta sincronizados no minuto exato do pitch",
      "Transmissão ao vivo simulada sem travamentos",
      "Aumente o ticket médio vendendo infoprodutos e consultorias"
    ]
  },
  wpFake: {
    name: "WhatsApp Fake (Simulador WPP)",
    badge: "PROVA SOCIAL WPP",
    headline: "A Prova Social Mais Forte do Mercado Direto na Sua Página",
    description: "Incorpore conversas de WhatsApp simuladas com áudio tocando, mensagens digitando e comprovantes de PIX nas suas páginas de vendas.",
    benefits: [
      "Simula prints reais com áudios humanizados e fotos de perfil",
      "Gera confiança imediata quebrando as objeções dos visitantes",
      "Animações fluidas de 'digitando...' e mensagens recebidas",
      "Aumenta a conversão de checkout em até 42%"
    ]
  },
  salesFunnelPipelines: {
    name: "Funil de Vendas & Pipelines",
    badge: "FUNIL DE VENDAS",
    headline: "Modelos Validados de Funis de Alta Conversão no WhatsApp",
    description: "Crie funis completos para qualquer nicho com páginas prontas, esteira de conversão e automações de agendamento e fechamento.",
    benefits: [
      "Modelos validados para múltiplos nichos e produtos de alta conversão",
      "Esteira completa de atração até o agendamento e fechamento no WhatsApp",
      "Integração instantânea com suas páginas e robô de atendimento",
      "Gestão de etapas de conversão e acompanhamento de leads"
    ]
  },
  crm: {
    name: "CRM Inteligente Completo",
    badge: "GESTÃO DE CLIENTES",
    headline: "Centralize Todos os Seus Clientes e Negócios",
    description: "Histórico completo de conversas do WhatsApp, tags automáticas, anotações e segmentação precisa para remarketing.",
    benefits: [
      "Ficha cadastral completa com dados de compras e contatos",
      "Etiquetas inteligentes para segmentação instantânea",
      "Filtros avançados por data de contato e status da negociação",
      "Histórico integrado entre atendimento humano e robô"
    ]
  },
  onboardingMachine: {
    name: "Máquina de Vendas & Onboarding",
    badge: "EXPANSÃO & ONBOARDING",
    headline: "Escale Sua Operação com Onboarding Automatizado",
    description: "Capte parceiros, afiliados e clientes com funis de boas-vindas guiados e mini-sites de apresentação de alta conversão.",
    benefits: [
      "Páginas de captura e apresentação conectadas ao seu link",
      "Onboarding passo a passo guiado para novos usuários",
      "Dashboard de conversão e comissões para parceiros",
      "Escale seu faturamento sem aumentar o trabalho manual"
    ]
  },
  noeFlow: {
    name: "Fluxos do Robô (Noé Flow)",
    badge: "AUTOMAÇÃO WHATSAPP",
    headline: "Atendimento e Vendas Automáticas 24h por Dia",
    description: "Crie fluxos visuais completos com envio de áudios como se fossem gravados na hora, imagens, vídeos, PDFs e menus de botões.",
    benefits: [
      "Áudios humanizados que tocam como se gravados na hora",
      "Fluxograma visual arrasta-e-solta sem necessidade de código",
      "Disparo de links de pagamento e comprovantes PIX instantâneo",
      "Funciona 24 horas por dia atendendo centenas de pessoas ao mesmo tempo"
    ]
  },
  massCampaigns: {
    name: "Campanhas e Disparo em Massa",
    badge: "DISPARO EM MASSA",
    headline: "Alcance Milhares de Clientes no WhatsApp com 1 Clique",
    description: "Dispare campanhas promocionais, avisos e ofertas exclusivas para suas listas de contatos com inteligência anti-bloqueio.",
    benefits: [
      "Disparo programado com intervalos configuráveis entre envios",
      "Variáveis dinâmicas para chamar cada contato pelo primeiro nome",
      "Relatórios de entrega, leitura e taxa de resposta",
      "Segmentação por tags e histórico de compras anteriores"
    ]
  },
  antiBlock: {
    name: "Sistema Anti-Bloqueio WhatsApp (Maturador)",
    badge: "PROTEÇÃO DE CHIPS",
    headline: "Proteja Seus Números e Nunca Mais Perca um Chip",
    description: "Tecnologia de aquecimento e rotação automática de chips com delays humanizados que simulam a digitação de uma pessoa real.",
    benefits: [
      "Aquecedor inteligente com conversas automáticas entre chips",
      "Delays humanizados variáveis para driblar filtros do WhatsApp",
      "Rotação automática de números quando atingir limite seguro",
      "Reduz o risco de bloqueios em até 95%"
    ]
  },
  aiChat: {
    name: "Chat com IA Híbrida",
    badge: "IA ATIVA DE VENDAS",
    headline: "Seu Melhor Vendedor Atendendo no WhatsApp 24/7",
    description: "Inteligência Artificial treinada no seu produto que tira dúvidas, contorna objeções e envia o link de pagamento na hora certa.",
    benefits: [
      "Responde perguntas complexas como um especialista humano",
      "Transbordo automático para atendente humano quando solicitado",
      "Aprende com a sua base de conhecimento e catálogo de produtos",
      "Compatível com OpenAI, Gemini e Groq/Llama"
    ]
  },
  webhooks: {
    name: "Integração Webhook & Plataformas de Pagamento",
    badge: "AUTOMAÇÃO DE COMPRAS",
    headline: "Conecte Suas Vendas da Kiwify, Hotmart, Cakto e PerfectPay",
    description: "Dispare mensagens e fluxos de boas-vindas no WhatsApp assim que o cliente comprar ou abandonar o carrinho.",
    benefits: [
      "Recuperação automática de boleto e PIX não pagos no WhatsApp",
      "Envio de dados de acesso e boas-vindas imediato pós-compra",
      "Compatível com Kiwify, Cakto, Hotmart, PerfectPay e Eduzz",
      "Aumente a recuperação de vendas em mais de 35%"
    ]
  }
};

/**
 * Dispara a abertura do modal de Upgrade para qualquer ferramenta
 */
export function triggerToolUpgrade(detail: ToolUpgradeEventDetail) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-tool-upgrade-modal", { detail }));
  }
}

export function ToolUpgradeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalData, setModalData] = useState<ToolUpgradeEventDetail | null>(null);

  useEffect(() => {
    const handleOpen = (e: any) => {
      const detail = e.detail as ToolUpgradeEventDetail;
      if (detail && detail.toolId) {
        setModalData(detail);
        setIsOpen(true);
      }
    };

    window.addEventListener("open-tool-upgrade-modal", handleOpen);
    return () => window.removeEventListener("open-tool-upgrade-modal", handleOpen);
  }, []);

  if (!isOpen || !modalData) return null;

  const toolMeta = TOOL_UPGRADE_INFO[modalData.toolId] || {
    name: modalData.toolName || "Recurso Exclusivo",
    badge: "PREMIUM",
    headline: "Desbloqueie Esta Ferramenta com um Upgrade",
    description: "Leve sua operação para o próximo nível com ferramentas avançadas de automação, páginas e conversão.",
    benefits: [
      "Acesso completo sem restrições ou limites ocultos",
      "Aumento imediato da taxa de conversão e faturamento",
      "Suporte prioritário e atualizações contínuas",
      "Ativação instantânea após a confirmação"
    ]
  };

  const reason = modalData.reason || "LOCKED";

  const getReasonConfig = () => {
    switch (reason) {
      case "TRIAL_EXPIRED":
        return {
          icon: Timer,
          iconBg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
          tagText: `TESTE DE ${modalData.trialDays || 7} DIAS EXPIRADO`,
          tagColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
          title: "Seu Período de Teste Terminou",
          sub: modalData.customMessage || `Você experimentou o poder de ${toolMeta.name}. Para continuar usando sem interrupções e manter seus resultados, faça o upgrade para um plano ativo.`
        };
      case "SANDBOX_BLOCKED":
        return {
          icon: ShieldAlert,
          iconBg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
          tagText: "MODO DEMONSTRAÇÃO (SANDBOX)",
          tagColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
          title: "Seu Projeto Está Pronto para Vender!",
          sub: modalData.customMessage || `Você pode criar e editar livremente no modo de demonstração. Para publicar sua página na internet, disparar sua campanha ou colocar o robô no ar, ative seu plano!`
        };
      case "LOCKED":
      default:
        return {
          icon: Lock,
          iconBg: "bg-blue-500/10 text-blue-400 border-blue-500/20",
          tagText: toolMeta.badge,
          tagColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
          title: toolMeta.headline,
          sub: modalData.customMessage || toolMeta.description
        };
    }
  };

  const reasonConfig = getReasonConfig();
  const ReasonIcon = reasonConfig.icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/30 overflow-hidden"
        >
          {/* Luz de fundo decorativa */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Botão Fechar */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white transition border border-zinc-800 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Cabeçalho */}
          <div className="flex items-start gap-4 mb-6">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border flex-shrink-0 ${reasonConfig.iconBg}`}>
              <ReasonIcon className="w-7 h-7" />
            </div>
            <div className="pr-8">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border mb-2 ${reasonConfig.tagColor}`}>
                <Sparkles className="w-3 h-3" />
                {reasonConfig.tagText}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {reasonConfig.title}
              </h3>
            </div>
          </div>

          <p className="text-zinc-300 text-sm leading-relaxed mb-6">
            {reasonConfig.sub}
          </p>

          {/* Caixa de Benefícios */}
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 sm:p-5 mb-6 space-y-3">
            <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              O que você ganha com o Upgrade:
            </div>
            <div className="space-y-2.5">
              {toolMeta.benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="space-y-3">
            <Link
              href="/planos"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2.5 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 transition active:scale-[0.98]"
            >
              <Rocket className="w-5 h-5" />
              <span>Ver Planos e Fazer Upgrade</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-between gap-3 pt-1">
              <a
                href="https://wa.me/5511999999999?text=Ol%C3%A1!%20Gostaria%20de%20fazer%20upgrade%20do%20meu%20plano%20para%20desbloquear%20ferramentas"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 flex-1 py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold border border-zinc-800 transition"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Falar com Suporte no WhatsApp
              </a>

              <button
                onClick={() => setIsOpen(false)}
                className="py-3 px-5 rounded-xl text-zinc-400 hover:text-zinc-200 text-xs font-medium transition"
              >
                Agora não
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

