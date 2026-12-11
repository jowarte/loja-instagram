"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Plus, X, Smartphone, Video, Code, Layout, Sparkles,
  Gift, ShoppingBag, BarChart3, HelpCircle, Zap, Type,
  Layers, GripVertical, Image as ImageIcon, Move,
  Star, Timer, ClipboardList, MessageCircle, Columns3,
  ArrowLeftRight, Building2, TrendingUp, ListOrdered, Table2, ShieldCheck
} from "lucide-react";
import { LandingBlockType } from "@/lib/bioflow/landingPageTypes";

interface FloatingEditorDockProps {
  isEditMode: boolean;
  onInsertBlockAtIndex: (index: number, type: LandingBlockType, customData?: any) => void;
  blockRefs: React.RefObject<(HTMLDivElement | null)[]>;
  totalBlocks: number;
}

export interface DockItem {
  type: LandingBlockType;
  label: string;
  icon: any;
  bgColor: string;
  presetData?: any;
}

export const DOCK_ITEMS: DockItem[] = [
  {
    type: "video",
    label: "Vídeo Celular",
    icon: Smartphone,
    bgColor: "bg-fuchsia-600",
    presetData: {
      badge: "Demonstração Rápida",
      title: "Veja como funciona na tela do celular",
      subtitle: "Uma experiência interativa com layout moderno.",
      videoType: "url",
      videoUrl: "",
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
    label: "Vídeo Cinema",
    icon: Video,
    bgColor: "bg-violet-600",
    presetData: {
      badge: "Vídeo Completo",
      title: "Conheça todos os recursos",
      subtitle: "Apresentação detalhada.",
      videoType: "url",
      videoUrl: "",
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
    label: "HTML / Embed",
    icon: Code,
    bgColor: "bg-amber-600",
    presetData: {
      title: "Integração Personalizada",
      htmlCode: '<div style="padding:40px;text-align:center"><h3>Cole seu código HTML aqui</h3></div>',
      containerWidth: "default",
    },
  },
  {
    type: "customText",
    label: "Texto Livre",
    icon: Type,
    bgColor: "bg-emerald-600",
    presetData: {
      title: "Título Personalizado",
      content: "Digite seu texto personalizado aqui.",
      align: "center",
      buttonText: "Saiba Mais",
      buttonUrl: "/register",
    },
  },
  {
    type: "image",
    label: "Imagem / Quadro",
    icon: ImageIcon,
    bgColor: "bg-teal-600",
    presetData: {
      badge: "Destaque Visual",
      title: "Seu Texto Aqui",
      subtitle: "Adicione uma descrição ou texto explicativo para a sua oferta.",
      imageUrl: "",
      mediaWidth: 800,
      align: "center",
    },
  },
  {
    type: "gallery",
    label: "Galeria de Fotos",
    icon: ImageIcon,
    bgColor: "bg-fuchsia-600",
    presetData: {
      badge: "Múltiplas Fotos",
      title: "Nossa Galeria",
      subtitle: "Adicione quantas fotos desejar nesse bloco.",
      images: [],
      columns: 3,
    },
  },
  {
    type: "hero",
    label: "Hero",
    icon: Layout,
    bgColor: "bg-blue-600",
  },
  {
    type: "impact",
    label: "Impacto",
    icon: Sparkles,
    bgColor: "bg-pink-600",
  },
  {
    type: "features",
    label: "Recursos",
    icon: Layers,
    bgColor: "bg-teal-600",
  },
  {
    type: "plans",
    label: "Planos",
    icon: ShoppingBag,
    bgColor: "bg-indigo-600",
  },
  {
    type: "faq",
    label: "FAQ",
    icon: HelpCircle,
    bgColor: "bg-purple-600",
  },
  {
    type: "cta",
    label: "CTA Final",
    icon: Zap,
    bgColor: "bg-yellow-600",
  },
  {
    type: "testimonials",
    label: "Depoimentos",
    icon: Star,
    bgColor: "bg-amber-500",
    presetData: {
      badge: "Prova Social",
      title: "O que nossos clientes dizem",
      description: "Resultados reais de quem já usa e aprova.",
      theme: "light",
      items: [
        { name: "Mariana Souza", role: "Cliente", text: "Atendimento incrível! Já indiquei para todas as minhas amigas.", rating: 5 },
        { name: "Carlos Lima", role: "Empreendedor", text: "Em poucos dias já vi a diferença nas minhas vendas. Recomendo demais!", rating: 5 },
        { name: "Fernanda Alves", role: "Cliente", text: "Prático, bonito e muito fácil de usar. Valeu cada centavo.", rating: 5 },
      ],
    },
  },
  {
    type: "countdown",
    label: "Contador",
    icon: Timer,
    bgColor: "bg-red-600",
    presetData: {
      badge: "Oferta por tempo limitado",
      title: "Aproveite antes que acabe!",
      description: "Condição especial válida apenas até o fim do contador.",
      theme: "dark",
      mode: "evergreen",
      evergreenMinutes: 15,
      targetDate: "",
      expiredText: "Oferta encerrada. Fale com a gente para saber das próximas condições.",
      buttonText: "QUERO APROVEITAR AGORA",
      buttonUrl: "#planos",
    },
  },
  {
    type: "leadForm",
    label: "Formulário",
    icon: ClipboardList,
    bgColor: "bg-cyan-600",
    presetData: {
      badge: "Fale com a gente",
      title: "Receba uma proposta personalizada",
      description: "Preencha os dados abaixo e entraremos em contato rapidinho.",
      theme: "light",
      buttonText: "ENVIAR MEUS DADOS",
      submitMode: "whatsapp",
      whatsappNumber: "",
      webhookUrl: "",
      successMessage: "Recebemos seus dados! Em breve entraremos em contato. 🚀",
      showEmail: true,
      showMessage: false,
    },
  },
  {
    type: "whatsappFloat",
    label: "WhatsApp Flutuante",
    icon: MessageCircle,
    bgColor: "bg-green-600",
    presetData: {
      phone: "",
      message: "Olá! Vim pela página e gostaria de mais informações.",
      label: "Fale conosco",
      position: "right",
      color: "#25D366",
      showLabel: true,
      pulse: true,
      appendRef: true,
    },
  },
  {
    type: "columns",
    label: "Colunas",
    icon: Columns3,
    bgColor: "bg-slate-600",
    presetData: {
      badge: "",
      title: "Por que escolher a gente",
      description: "",
      theme: "light",
      columns: 3,
      items: [
        { icon: "⚡", title: "Rápido", text: "Resultados em poucos minutos, sem complicação." },
        { icon: "🔒", title: "Seguro", text: "Seus dados protegidos com as melhores práticas." },
        { icon: "🚀", title: "Eficiente", text: "Automação que trabalha por você 24 horas por dia." },
      ],
    },
  },
  {
    type: "beforeAfter",
    label: "Antes × Depois",
    icon: ArrowLeftRight,
    bgColor: "bg-rose-600",
    presetData: {
      badge: "Transformação Real",
      title: "Veja a diferença no seu negócio",
      description: "Compare como era antes e como fica depois de ativar sua estrutura profissional.",
      theme: "light",
      beforeLabel: "ANTES (Sem Automação)",
      afterLabel: "DEPOIS (Com Nosso Sistema)",
      beforeTitle: "Rotina cansativa e vendas perdidas",
      afterTitle: "Agenda cheia e clientes fidelizados",
    },
  },
  {
    type: "logos",
    label: "Logos Clientes",
    icon: Building2,
    bgColor: "bg-sky-600",
    presetData: {
      badge: "Empresas que confiam",
      title: "Negócios que já crescem com a gente",
      theme: "light",
    },
  },
  {
    type: "statsCounter",
    label: "Números",
    icon: TrendingUp,
    bgColor: "bg-violet-600",
    presetData: {
      badge: "Resultados Comprovados",
      title: "Números que falam por si",
      theme: "dark",
    },
  },
  {
    type: "timeline",
    label: "Passo a Passo",
    icon: ListOrdered,
    bgColor: "bg-fuchsia-600",
    presetData: {
      badge: "Como Funciona",
      title: "Simples, rápido e passo a passo",
      description: "Veja como colocar tudo no ar em poucos minutos:",
      theme: "light",
    },
  },
  {
    type: "comparisonTable",
    label: "Comparativo",
    icon: Table2,
    bgColor: "bg-indigo-600",
    presetData: {
      badge: "Comparativo Honesto",
      title: "Por que somos a melhor escolha?",
      description: "Compare tudo o que você recebe em um único lugar:",
      theme: "light",
      usLabel: "Nosso Sistema",
      themLabel: "Outras Ferramentas",
    },
  },
  {
    type: "guarantee",
    label: "Garantia",
    icon: ShieldCheck,
    bgColor: "bg-emerald-600",
    presetData: {
      badge: "Risco Zero para Você",
      days: 7,
      title: "Garantia Incondicional de Satisfação",
      description: "Teste sem compromisso! Se dentro do prazo você sentir que não é para o seu negócio, devolvemos 100% do seu investimento.",
      theme: "dark",
      buttonText: "QUERO TESTAR COM GARANTIA TOTAL",
      buttonUrl: "#planos",
    },
  },
];

export function FloatingEditorDock({
  isEditMode,
  onInsertBlockAtIndex,
  blockRefs,
  totalBlocks,
}: FloatingEditorDockProps) {
  // ── Estado do FAB (posição, aberto/fechado) ──
  const [isOpen, setIsOpen] = useState(false);
  const [fabPos, setFabPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingFab, setIsDraggingFab] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  // ── Estado do Arraste de Elemento ──
  const [draggingItem, setDraggingItem] = useState<DockItem | null>(null);
  const [ghostPos, setGhostPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Inicializar posição do FAB no canto inferior direito
  useEffect(() => {
    if (typeof window !== "undefined") {
      setFabPos({
        x: window.innerWidth - 90,
        y: window.innerHeight - 200,
      });
    }
  }, []);

  // ── ARRASTAR O FAB PELA TELA ──
  const handleFabDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    document.body.style.userSelect = "none";

    const cx0 = "touches" in e ? e.touches[0].clientX : e.clientX;
    const cy0 = "touches" in e ? e.touches[0].clientY : e.clientY;
    const offX = cx0 - fabPos.x;
    const offY = cy0 - fabPos.y;
    let didMove = false;

    const onMove = (me: MouseEvent | TouchEvent) => {
      me.preventDefault();
      const cx = "touches" in me ? me.touches[0].clientX : me.clientX;
      const cy = "touches" in me ? me.touches[0].clientY : me.clientY;
      if (!didMove && Math.sqrt((cx - cx0) ** 2 + (cy - cy0) ** 2) < 5) return;
      didMove = true;
      setIsDraggingFab(true);
      setFabPos({
        x: Math.max(30, Math.min(window.innerWidth - 30, cx - offX)),
        y: Math.max(30, Math.min(window.innerHeight - 30, cy - offY)),
      });
    };

    const onUp = () => {
      setIsDraggingFab(false);
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onUp);
      if (!didMove) setIsOpen((p) => !p);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onUp);
  }, [fabPos.x, fabPos.y]);

  // ── ARRASTAR OU CLICAR UM ELEMENTO DO MENU PARA A PÁGINA ──
  const handleItemDragStart = useCallback((e: React.MouseEvent, item: DockItem) => {
    e.preventDefault();
    e.stopPropagation();
    document.body.style.userSelect = "none";

    const cx0 = e.clientX;
    const cy0 = e.clientY;
    let started = false;
    let currentDropIdx: number | null = null;

    const calculateDropIndex = (cy: number): number => {
      const refs = blockRefs.current;
      if (!refs || totalBlocks === 0) return 0;

      for (let i = 0; i < totalBlocks; i++) {
        const el = refs[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        
        // Se o mouse estiver acima deste bloco (pode acontecer no primeiro bloco se scrolled down um pouco)
        if (i === 0 && cy < rect.top) return 0;
        
        // Se o mouse estiver dentro dos limites verticais deste bloco
        if (cy >= rect.top && cy <= rect.bottom) {
          const midPoint = rect.top + rect.height / 2;
          return cy < midPoint ? i : i + 1;
        }
      }
      
      // Se estiver abaixo de todos
      return totalBlocks;
    };

    const onMove = (me: MouseEvent) => {
      me.preventDefault();
      const cx = me.clientX;
      const cy = me.clientY;

      if (!started && Math.sqrt((cx - cx0) ** 2 + (cy - cy0) ** 2) < 5) return;

      if (!started) {
        started = true;
        setDraggingItem(item);
        setIsOpen(false);
        document.body.style.cursor = "grabbing";
      }

      setGhostPos({ x: cx, y: cy });

      const idx = calculateDropIndex(cy);
      currentDropIdx = idx;
      setDropIndex(idx);
    };

    const onUp = () => {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);

      if (started) {
        // FOI UM ARRASTE: Inserir no índice onde soltou
        const finalIdx = currentDropIdx !== null ? currentDropIdx : totalBlocks;
        onInsertBlockAtIndex(finalIdx, item.type, item.presetData);
      } else {
        // FOI UM CLIQUE SIMPLES: Inserir no final da página
        onInsertBlockAtIndex(totalBlocks, item.type, item.presetData);
        setIsOpen(false);
      }

      setDraggingItem(null);
      setDropIndex(null);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [blockRefs, totalBlocks, onInsertBlockAtIndex]);

  // Fechar menu ao clicar fora
  useEffect(() => {
    if (!isOpen) return;
    const onClick = (e: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    // Delay para não fechar imediatamente ao abrir
    const timer = setTimeout(() => document.addEventListener("mousedown", onClick), 50);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", onClick);
    };
  }, [isOpen]);

  if (!isEditMode) return null;

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          GHOST ELEMENT — Segue o cursor enquanto arrasta um elemento
         ═══════════════════════════════════════════════════════════════ */}
      {draggingItem && (
        <div
          style={{
            position: "fixed",
            left: ghostPos.x,
            top: ghostPos.y,
            transform: "translate(-50%, -50%)",
            zIndex: 9999999,
            pointerEvents: "none",
          }}
        >
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-950/95 border-2 border-violet-500 shadow-[0_15px_50px_rgba(168,85,247,0.5)] backdrop-blur-xl animate-in zoom-in-90 duration-100">
            <div className={`w-8 h-8 rounded-lg ${draggingItem.bgColor} flex items-center justify-center shadow-md`}>
              <draggingItem.icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-black text-white whitespace-nowrap">
              {draggingItem.label}
            </span>
            <Move className="w-3.5 h-3.5 text-violet-400 ml-1" />
          </div>
          <div className="text-center mt-1">
            <span className="text-[9px] font-bold text-violet-300 bg-zinc-950/80 px-2 py-0.5 rounded-full">
              Solte entre os blocos ↕
            </span>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          DROP ZONES — Linhas de inserção entre blocos
         ═══════════════════════════════════════════════════════════════ */}
      {draggingItem && (
        <DropZoneOverlay
          blockRefs={blockRefs}
          totalBlocks={totalBlocks}
          activeIndex={dropIndex}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════
          FAB PRINCIPAL + MENU
         ═══════════════════════════════════════════════════════════════ */}
      <div
        ref={fabRef}
        style={{
          position: "fixed",
          left: `${fabPos.x}px`,
          top: `${fabPos.y}px`,
          transform: "translate(-50%, -50%)",
          zIndex: 999998,
        }}
        className={isDraggingFab ? "select-none" : ""}
      >
        {/* ── MENU EXPANDIDO ── */}
        {isOpen && (
          <div
            className="absolute bottom-16 left-1/2 -translate-x-1/2 animate-in zoom-in-75 fade-in slide-in-from-bottom-4 duration-200"
            style={{ width: "320px" }}
          >
            <div className="bg-zinc-950/98 backdrop-blur-2xl border border-zinc-700/80 rounded-3xl p-3 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_40px_rgba(168,85,247,0.15)]">
              {/* Header */}
              <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-fuchsia-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Adicionar Seção / Bloco
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Instrução */}
              <div className="text-center mb-2 px-2 space-y-0.5">
                <p className="text-[10px] text-violet-300 font-semibold">
                  Arraste para posicionar um novo bloco na página
                </p>
                <p className="text-[9px] text-zinc-400 leading-tight">
                  💡 Para editar textos e imagens num bloco já existente, use <strong>Configurar</strong> nele
                </p>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-5 gap-1.5 max-h-[55vh] overflow-y-auto pr-0.5">
                {DOCK_ITEMS.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={`${item.type}-${index}`}
                      onMouseDown={(e) => handleItemDragStart(e, item)}
                      className="group/item flex flex-col items-center gap-1 p-2 rounded-2xl hover:bg-zinc-800/80 transition-all duration-150 cursor-grab active:cursor-grabbing select-none"
                      title={`Arraste "${item.label}" para a página`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl ${item.bgColor} flex items-center justify-center shadow-lg group-hover/item:scale-110 group-hover/item:shadow-xl transition-all duration-150`}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[9px] font-bold text-zinc-400 group-hover/item:text-white text-center leading-tight transition-colors line-clamp-2">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── BOTÃO FAB ── */}
        <div
          onMouseDown={handleFabDragStart}
          onTouchStart={handleFabDragStart}
          className={`relative w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(168,85,247,0.5),0_0_15px_rgba(168,85,247,0.3)] cursor-pointer active:cursor-grabbing transition-all duration-200 ${
            isOpen
              ? "bg-zinc-900 border-2 border-violet-500 scale-110 rotate-45 shadow-[0_8px_30px_rgba(168,85,247,0.7)]"
              : "bg-gradient-to-br from-fuchsia-600 via-violet-600 to-indigo-600 border-2 border-violet-400/50 hover:scale-110 hover:shadow-[0_12px_40px_rgba(168,85,247,0.6)]"
          } ${isDraggingFab ? "scale-125 shadow-[0_15px_50px_rgba(168,85,247,0.7)] transition-none" : ""}`}
        >
          <Plus className="w-7 h-7 text-white" />
          {!isOpen && !isDraggingFab && (
            <>
              <span className="absolute inset-0 rounded-full bg-violet-500/30 animate-ping" />
              <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-fuchsia-500/20 to-violet-500/20 animate-pulse" />
            </>
          )}
        </div>

        {/* Label */}
        {!isOpen && !isDraggingFab && (
          <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="text-[9px] font-black uppercase tracking-widest text-violet-400 bg-zinc-950/90 px-2 py-0.5 rounded-full border border-zinc-800 shadow-lg">
              + Bloco
            </span>
          </div>
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// DROP ZONE OVERLAY — Exibe linhas visuais entre blocos durante arraste
// ═══════════════════════════════════════════════════════════════════
function DropZoneOverlay({
  blockRefs,
  totalBlocks,
  activeIndex,
}: {
  blockRefs: React.RefObject<(HTMLDivElement | null)[]>;
  totalBlocks: number;
  activeIndex: number | null;
}) {
  const [zones, setZones] = useState<{ top: number; left: number; width: number }[]>([]);

  useEffect(() => {
    const updateZones = () => {
      const refs = blockRefs.current;
      if (!refs) return;
      const newZones: { top: number; left: number; width: number }[] = [];
      for (let i = 0; i <= totalBlocks; i++) {
        let y: number;
        let rect: DOMRect | undefined;
        if (i === 0 && refs[0]) {
          rect = refs[0].getBoundingClientRect();
          y = rect.top;
        } else if (i < totalBlocks && refs[i]) {
          rect = refs[i]!.getBoundingClientRect();
          y = rect.top;
        } else if (i === totalBlocks && refs[totalBlocks - 1]) {
          rect = refs[totalBlocks - 1]!.getBoundingClientRect();
          y = rect.bottom;
        } else {
          continue;
        }
        newZones.push({
          top: y + window.scrollY,
          left: rect ? rect.left : 0,
          width: rect ? rect.width : window.innerWidth,
        });
      }
      setZones(newZones);
    };

    updateZones();
    const interval = setInterval(updateZones, 200);
    window.addEventListener("scroll", updateZones);
    return () => {
      clearInterval(interval);
      window.removeEventListener("scroll", updateZones);
    };
  }, [blockRefs, totalBlocks]);

  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", pointerEvents: "none", zIndex: 999997 }}>
      {zones.map((zone, i) => {
        const isActive = activeIndex === i;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: `${zone.top - 3}px`,
              left: `${zone.left}px`,
              width: `${zone.width}px`,
              height: "6px",
            }}
            className={`transition-all duration-150 rounded-full ${
              isActive
                ? "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-fuchsia-500 shadow-[0_0_20px_rgba(168,85,247,0.7)] scale-y-[3]"
                : "bg-violet-500/20"
            }`}
          >
            {isActive && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[10px] font-black text-white bg-violet-600 px-2.5 py-1 rounded-full shadow-xl animate-in zoom-in-50 duration-100">
                  ↓ Soltar Aqui
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
