"use client";

import React from "react";
import {
  X, Smartphone, Video, Code, Layout, Sparkles,
  Gift, ShoppingBag, BarChart3, HelpCircle, Zap, Type, Layers, Image as ImageIcon,
  Star, Timer, ClipboardList, MessageCircle, Columns3,
  ArrowLeftRight, Building2, TrendingUp, ListOrdered, Table2, ShieldCheck
} from "lucide-react";
import { LandingBlockType, LandingBlock } from "@/lib/bioflow/landingPageTypes";
import { DOCK_ITEMS } from "./FloatingEditorDock";

const presetOf = (type: LandingBlockType) => DOCK_ITEMS.find((i) => i.type === type)?.presetData;

interface AddBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBlock: (type: LandingBlockType, customData?: any) => void;
  insertIndex?: number | null;
}

interface BlockOption {
  type: LandingBlockType;
  title: string;
  badge?: string;
  description: string;
  icon: any;
  color: string;
  bg: string;
  presetData?: any;
}

const BLOCK_OPTIONS: BlockOption[] = [
  {
    type: "referral",
    title: "Link de Indicação (Indique & Ganhe)",
    badge: "Novo",
    description: "Explica com ilustração interativa como o cliente indica amigos e ganha bônus quando o comerciante realiza o serviço.",
    icon: Gift,
    color: "text-fuchsia-600",
    bg: "bg-fuchsia-500/10 border-fuchsia-500/20",
  },
  {
    type: "image",
    title: "Imagem / Banner Ilustrativo",
    badge: "Novo",
    description: "Insira um banner, foto de produto, diagrama ou mockup redimensionável com títulos e botão.",
    icon: ImageIcon,
    color: "text-teal-600",
    bg: "bg-teal-500/10 border-teal-500/20",
    presetData: {
      badge: "Destaque Visual",
      title: "Seu Texto Aqui",
      subtitle: "Adicione uma descrição ou banner explicativo para a sua oferta.",
      imageUrl: "",
      mediaWidth: 800,
      align: "center",
    },
  },
  {
    type: "video",
    title: "Vídeo no Formato Celular",
    badge: "Mais Popular",
    description: "Vídeo vertical adaptado em moldura 3D de smartphone (iPhone/Android). Upload do PC, YouTube ou Embed.",
    icon: Smartphone,
    color: "text-fuchsia-600",
    bg: "bg-fuchsia-500/10 border-fuchsia-500/20",
    presetData: {
      badge: "Demonstração Rápida",
      title: "Veja como funciona na tela do celular",
      subtitle: "Uma experiência interativa com layout moderno que converte muito mais.",
      videoType: "url",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      format: "mobile",
      showPhoneFrame: true,
      phoneColor: "black",
      autoplay: false,
      loop: true,
      muted: true,
      controls: true,
      buttonText: "Quero Testar Agora",
      buttonUrl: "/register",
      buttonColor: "#7c3aed",
      buttonTextColor: "#ffffff",
      buttonPulse: true,
    },
  },
  {
    type: "video",
    title: "Vídeo Cinema / Widescreen",
    description: "Player horizontal (16:9) em alta definição para VSLs, tutoriais ou apresentações longas.",
    icon: Video,
    color: "text-violet-600",
    bg: "bg-violet-500/10 border-violet-500/20",
    presetData: {
      badge: "Vídeo Completo",
      title: "Conheça todos os recursos da plataforma",
      subtitle: "Apresentação detalhada com passo a passo das ferramentas.",
      videoType: "url",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      format: "landscape",
      showPhoneFrame: false,
      autoplay: false,
      loop: false,
      muted: false,
      controls: true,
    },
  },
  {
    type: "html",
    title: "Código HTML / Embed Customizado",
    badge: "Avançado",
    description: "Insira qualquer código HTML, CSS, scripts, widgets, formulários ou iframes (VTurb, PandaVideo, etc.).",
    icon: Code,
    color: "text-amber-600",
    bg: "bg-amber-500/10 border-amber-500/20",
    presetData: {
      title: "Integração Personalizada",
      htmlCode: '<div class="p-8 rounded-3xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-center font-bold shadow-xl">\n  <h3 class="text-2xl mb-2">🎉 Bloco Customizado em HTML</h3>\n  <p class="text-violet-100 text-sm">Cole aqui seus formulários, widgets externos ou códigos de checkout.</p>\n</div>',
      containerWidth: "default",
    },
  },
  {
    type: "hero",
    title: "Hero Section (Cabeçalho de Impacto)",
    description: "Seção inicial de alto impacto com títulos, subtítulo, botões de ação e mockup.",
    icon: Layout,
    color: "text-blue-600",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    type: "impact",
    title: "Problema & Solução (Impacto)",
    description: "Cartão de contraste com pergunta de gancho, estatística e pills de funcionalidades.",
    icon: Sparkles,
    color: "text-pink-600",
    bg: "bg-pink-500/10 border-pink-500/20",
  },
  {
    type: "features",
    title: "Recursos & Experiência UX",
    description: "Grid de recursos com ícones personalizáveis e imagem ilustrativa.",
    icon: Layers,
    color: "text-emerald-600",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    type: "examples",
    title: "Galeria de Exemplos & Nichos",
    description: "Mockups para diferentes segmentos (Barbearia, Pet Shop, Clínicas, etc.).",
    icon: Smartphone,
    color: "text-cyan-600",
    bg: "bg-cyan-500/10 border-cyan-500/20",
  },
  {
    type: "fidelity",
    title: "Clube de Fidelidade & CRM",
    description: "Destaque de benefícios do sistema de recompensas e CRM de clientes.",
    icon: Gift,
    color: "text-fuchsia-600",
    bg: "bg-fuchsia-500/10 border-fuchsia-500/20",
  },
  {
    type: "plans",
    title: "Tabela de Planos & Preços",
    description: "Exibe os planos ativos configurados no banco de dados com checkout.",
    icon: ShoppingBag,
    color: "text-indigo-600",
    bg: "bg-indigo-500/10 border-indigo-500/20",
  },
  {
    type: "analytics",
    title: "Métricas & Analytics",
    description: "Painel escuro de demonstração do dashboard de estatísticas.",
    icon: BarChart3,
    color: "text-teal-600",
    bg: "bg-teal-500/10 border-teal-500/20",
  },
  {
    type: "faq",
    title: "Perguntas Frequentes (FAQ)",
    description: "Acordeão de dúvidas frequentes com respostas expansíveis.",
    icon: HelpCircle,
    color: "text-purple-600",
    bg: "bg-purple-500/10 border-purple-500/20",
  },
  {
    type: "cta",
    title: "Chamada para Ação Final (CTA)",
    description: "Banner vibrante com botão de conversão direta para cadastro.",
    icon: Zap,
    color: "text-yellow-600",
    bg: "bg-yellow-500/10 border-yellow-500/20",
  },
  {
    type: "customText",
    title: "Texto & Conteúdo Livre",
    description: "Título, parágrafo formatado e botão de ação com alinhamento livre.",
    icon: Type,
    color: "text-zinc-600",
    bg: "bg-zinc-500/10 border-zinc-500/20",
  },
  {
    type: "testimonials",
    title: "Depoimentos / Prova Social",
    badge: "Novo",
    description: "Cards com nota em estrelas, foto, nome e depoimento dos clientes. Aumenta muito a confiança.",
    icon: Star,
    color: "text-amber-600",
    bg: "bg-amber-500/10 border-amber-500/20",
    presetData: presetOf("testimonials"),
  },
  {
    type: "countdown",
    title: "Contador Regressivo",
    badge: "Novo",
    description: "Timer de oferta com data fixa ou tempo individual por visitante. Cria urgência.",
    icon: Timer,
    color: "text-red-600",
    bg: "bg-red-500/10 border-red-500/20",
    presetData: presetOf("countdown"),
  },
  {
    type: "leadForm",
    title: "Formulário de Captura (Lead)",
    badge: "Novo",
    description: "Nome, WhatsApp e e-mail enviados para o seu WhatsApp e/ou Webhook (Zapier, Make, n8n).",
    icon: ClipboardList,
    color: "text-cyan-600",
    bg: "bg-cyan-500/10 border-cyan-500/20",
    presetData: presetOf("leadForm"),
  },
  {
    type: "whatsappFloat",
    title: "Botão WhatsApp Flutuante",
    badge: "Novo",
    description: "Botão fixo no canto da página com mensagem pré-pronta e o código de indicação (?ref=).",
    icon: MessageCircle,
    color: "text-green-600",
    bg: "bg-green-500/10 border-green-500/20",
    presetData: presetOf("whatsappFloat"),
  },
  {
    type: "columns",
    title: "Colunas (2, 3 ou 4)",
    badge: "Novo",
    description: "Cards lado a lado com emoji ou imagem, título, texto e botão opcional.",
    icon: Columns3,
    color: "text-slate-600",
    bg: "bg-slate-500/10 border-slate-500/20",
    presetData: presetOf("columns"),
  },
  {
    type: "beforeAfter",
    title: "Antes × Depois (Transformação)",
    badge: "Novo",
    description: "Compare o cenário antigo com o novo resultado — suporta lista de pontos e slider de fotos.",
    icon: ArrowLeftRight,
    color: "text-rose-600",
    bg: "bg-rose-500/10 border-rose-500/20",
    presetData: presetOf("beforeAfter"),
  },
  {
    type: "logos",
    title: "Logos de Clientes & Parceiros",
    badge: "Novo",
    description: "Vitrine de marcas e empresas atendidas para reforçar autoridade e confiança.",
    icon: Building2,
    color: "text-sky-600",
    bg: "bg-sky-500/10 border-sky-500/20",
    presetData: presetOf("logos"),
  },
  {
    type: "statsCounter",
    title: "Números & Resultados de Impacto",
    badge: "Novo",
    description: "Destaque métricas fortes (+10.000 clientes, 98% satisfação, 24h automático).",
    icon: TrendingUp,
    color: "text-violet-600",
    bg: "bg-violet-500/10 border-violet-500/20",
    presetData: presetOf("statsCounter"),
  },
  {
    type: "timeline",
    title: "Linha do Tempo (Passo a Passo)",
    badge: "Novo",
    description: "Mostre em etapas numeradas como seu produto ou serviço funciona do início ao fim.",
    icon: ListOrdered,
    color: "text-fuchsia-600",
    bg: "bg-fuchsia-500/10 border-fuchsia-500/20",
    presetData: presetOf("timeline"),
  },
  {
    type: "comparisonTable",
    title: "Tabela Comparativa (Nós × Outros)",
    badge: "Novo",
    description: "Tabela visual com ✓ e ✕ mostrando todas as vantagens da sua oferta frente aos concorrentes.",
    icon: Table2,
    color: "text-indigo-600",
    bg: "bg-indigo-500/10 border-indigo-500/20",
    presetData: presetOf("comparisonTable"),
  },
  {
    type: "guarantee",
    title: "Selo de Garantia Incondicional",
    badge: "Novo",
    description: "Bloco de segurança (7, 15 ou 30 dias de garantia) para eliminar objeções na hora da compra.",
    icon: ShieldCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-500/10 border-emerald-500/20",
    presetData: presetOf("guarantee"),
  },
];

export function AddBlockModal({ isOpen, onClose, onAddBlock, insertIndex }: AddBlockModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/80">
          <div>
            <h3 className="text-xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-fuchsia-600" />
              Adicionar Novo Bloco na Página
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {insertIndex !== null && insertIndex !== undefined
                ? `Inserindo na posição ${insertIndex + 1} da página`
                : "Escolha o tipo de bloco que deseja adicionar à página de vendas."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-200/60 hover:bg-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content List */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BLOCK_OPTIONS.map((opt, i) => {
            const Icon = opt.icon;
            return (
              <button
                key={i}
                onClick={() => {
                  onAddBlock(opt.type, opt.presetData);
                  onClose();
                }}
                className="text-left p-5 rounded-2xl border border-zinc-200/80 hover:border-violet-500/60 bg-white hover:bg-violet-50/30 transition-all group flex flex-col justify-between shadow-sm hover:shadow-md hover:scale-[1.01]"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${opt.bg}`}>
                      <Icon className={`w-5 h-5 ${opt.color}`} />
                    </div>
                    {opt.badge && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-fuchsia-500 text-white shadow-sm">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-zinc-900 group-hover:text-violet-600 transition-colors">
                    {opt.title}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-bold text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>+ Inserir este bloco</span>
                  <span>→</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
