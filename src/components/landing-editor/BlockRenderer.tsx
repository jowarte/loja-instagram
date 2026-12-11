"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowUp, ArrowDown, Settings, Copy, Trash2, Eye, EyeOff,
  Plus, Video, Code, Layout, Smartphone, Sparkles, Layers, Gift,
  ShoppingBag, BarChart3, HelpCircle, Zap, Type, Palette,
  GripHorizontal, GripVertical, ArrowUpDown, MoveVertical, Link2, MousePointer2, Image as ImageIcon
} from "lucide-react";
import { LandingBlock } from "@/lib/bioflow/landingPageTypes";
import { VideoBlock } from "./blocks/VideoBlock";
import { HtmlBlock } from "./blocks/HtmlBlock";
import { HeroBlock } from "./blocks/HeroBlock";
import { ImpactBlock } from "./blocks/ImpactBlock";
import { FeaturesBlock } from "./blocks/FeaturesBlock";
import { ExamplesBlock } from "./blocks/ExamplesBlock";
import { FidelityBlock } from "./blocks/FidelityBlock";
import { PlansBlock } from "./blocks/PlansBlock";
import { AnalyticsBlock } from "./blocks/AnalyticsBlock";
import { FaqBlock } from "./blocks/FaqBlock";
import { CtaBlock } from "./blocks/CtaBlock";
import { CustomTextBlock } from "./blocks/CustomTextBlock";
import { ImageBlock } from "./blocks/ImageBlock";
import { GalleryBlock } from "./blocks/GalleryBlock";
import { ReferralBlock } from "./blocks/ReferralBlock";
import { TestimonialsBlock } from "./blocks/TestimonialsBlock";
import { CountdownBlock } from "./blocks/CountdownBlock";
import { LeadFormBlock } from "./blocks/LeadFormBlock";
import { WhatsAppFloatBlock } from "./blocks/WhatsAppFloatBlock";
import { ColumnsBlock } from "./blocks/ColumnsBlock";
import {
  BeforeAfterBlock,
  LogosBlock,
  StatsCounterBlock,
  TimelineBlock,
  ComparisonTableBlock,
  GuaranteeBlock,
} from "./blocks/ConversionBlocks";

interface BlockRendererProps {
  block: LandingBlock;
  index: number;
  totalBlocks: number;
  isEditMode: boolean;
  plans?: any[];
  isDragOver?: boolean;
  onEditBlock?: (block: LandingBlock) => void;
  onUpdateBlock?: (blockId: string, updatedData: any) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  onDuplicate?: (blockId: string) => void;
  onDelete?: (blockId: string) => void;
  onToggleVisibility?: (blockId: string) => void;
  onInsertBelow?: (index: number) => void;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

const BLOCK_ICONS: Record<string, any> = {
  hero: Layout,
  video: Smartphone,
  html: Code,
  impact: Sparkles,
  features: Layers,
  examples: Smartphone,
  fidelity: Gift,
  plans: ShoppingBag,
  analytics: BarChart3,
  faq: HelpCircle,
  cta: Zap,
  customText: Type,
  image: ImageIcon,
  gallery: ImageIcon,
  referral: Link2,
  testimonials: Sparkles,
  countdown: Zap,
  leadForm: Type,
  whatsappFloat: Smartphone,
  columns: Layers,
  beforeAfter: ArrowUpDown,
  logos: Sparkles,
  statsCounter: BarChart3,
  timeline: Layers,
  comparisonTable: Layers,
  guarantee: Gift,
};

const BLOCK_NAMES: Record<string, string> = {
  hero: "Hero / Cabeçalho Principal",
  video: "Vídeo Mobile / Cinema",
  html: "Código HTML / Embed",
  impact: "Problema & Solução (Impacto)",
  features: "Recursos & UX",
  examples: "Galeria de Exemplos",
  fidelity: "Fidelidade & CRM",
  referral: "Link de Indicação (Indique & Ganhe)",
  plans: "Tabela de Planos",
  analytics: "Métricas & Analytics",
  faq: "Perguntas Frequentes",
  cta: "Chamada para Ação (CTA)",
  customText: "Texto & Conteúdo Livre",
  image: "Imagem & Mídia",
  gallery: "Galeria de Fotos",
  testimonials: "Depoimentos / Prova Social",
  countdown: "Contador Regressivo",
  leadForm: "Formulário de Captura",
  whatsappFloat: "Botão WhatsApp Flutuante",
  columns: "Colunas",
  beforeAfter: "Antes × Depois",
  logos: "Logos de Clientes",
  statsCounter: "Números & Resultados",
  timeline: "Linha do Tempo (Passo a Passo)",
  comparisonTable: "Tabela Comparativa",
  guarantee: "Selo de Garantia",
};

export function BlockRenderer({
  block,
  index,
  totalBlocks,
  isEditMode,
  plans = [],
  isDragOver = false,
  onEditBlock,
  onUpdateBlock,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onToggleVisibility,
  onInsertBelow,
  onDragStart,
  onDragOver,
  onDragEnd,
}: BlockRendererProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isDraggingBottom, setIsDraggingBottom] = useState(false);
  const [isDraggingTop, setIsDraggingTop] = useState(false);

  const [paddingBottom, setPaddingBottom] = useState<number>(
    typeof block.data?.paddingBottom === "number" ? block.data.paddingBottom : 0
  );
  const [paddingTop, setPaddingTop] = useState<number>(
    typeof block.data?.paddingTop === "number" ? block.data.paddingTop : 0
  );
  const [minHeight, setMinHeight] = useState<number>(
    typeof block.data?.minHeight === "number" ? block.data.minHeight : 0
  );

  useEffect(() => {
    if (typeof block.data?.paddingBottom === "number") {
      setPaddingBottom(block.data.paddingBottom);
    }
    if (typeof block.data?.paddingTop === "number") {
      setPaddingTop(block.data.paddingTop);
    }
    if (typeof block.data?.minHeight === "number") {
      setMinHeight(block.data.minHeight);
    }
  }, [block.data?.paddingBottom, block.data?.paddingTop, block.data?.minHeight]);

  // Se estiver oculto e não estiver em modo de edição, não renderiza nada
  if (!block.visible && !isEditMode) {
    return null;
  }

  const handleUpdate = (updatedData: any) => {
    onUpdateBlock?.(block.id, updatedData);
  };

  // ─── Arrastar Linha Inferior com Pointer Capture Isolado ───
  const handleBottomPointerDown = (e: React.PointerEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const startPadding = paddingBottom;
    setIsDraggingBottom(true);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "ns-resize";

    const onPointerMove = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      moveEvent.stopPropagation();
      const deltaY = moveEvent.clientY - startY;
      const newPadding = Math.max(0, Math.min(800, Math.round(startPadding + deltaY)));
      setPaddingBottom(newPadding);
    };

    const onPointerUp = (upEvent: PointerEvent) => {
      upEvent.preventDefault();
      upEvent.stopPropagation();
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      setIsDraggingBottom(false);

      const finalDeltaY = upEvent.clientY - startY;
      const finalPadding = Math.max(0, Math.min(800, Math.round(startPadding + finalDeltaY)));
      handleUpdate({ ...block.data, paddingBottom: finalPadding });
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  // ─── Arrastar Linha Superior com Pointer Capture Isolado ───
  const handleTopPointerDown = (e: React.PointerEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const startPadding = paddingTop;
    setIsDraggingTop(true);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "ns-resize";

    const onPointerMove = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      moveEvent.stopPropagation();
      const deltaY = startY - moveEvent.clientY;
      const newPadding = Math.max(0, Math.min(800, Math.round(startPadding + deltaY)));
      setPaddingTop(newPadding);
    };

    const onPointerUp = (upEvent: PointerEvent) => {
      upEvent.preventDefault();
      upEvent.stopPropagation();
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      setIsDraggingTop(false);

      const finalDeltaY = startY - upEvent.clientY;
      const finalPadding = Math.max(0, Math.min(800, Math.round(startPadding + finalDeltaY)));
      handleUpdate({ ...block.data, paddingTop: finalPadding });
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  // ─── Ajuste Rápido de Altura/Espaçamento por Botão ───
  const handleQuickPadding = (amount: number) => {
    setPaddingBottom(amount);
    handleUpdate({ ...block.data, paddingBottom: amount });
  };

  const handleStepPadding = (step: number) => {
    const current = paddingBottom || 0;
    const nextVal = Math.max(0, Math.min(800, current + step));
    setPaddingBottom(nextVal);
    handleUpdate({ ...block.data, paddingBottom: nextVal });
  };

  const containerWidth = block.data?.containerWidth || "default";
  const bgColor = block.data?.bgColor || undefined;

  const widthClass =
    containerWidth === "narrow"
      ? "max-w-4xl mx-auto"
      : containerWidth === "wide"
      ? "max-w-7xl mx-auto"
      : containerWidth === "full"
      ? "w-full max-w-none"
      : "max-w-6xl mx-auto";

  // Renderizador do Componente Concreto com dados ao vivo (Live Data)
  const renderComponent = () => {
    const liveData = {
      ...block.data,
      paddingBottom,
      paddingTop,
      minHeight,
    };

    switch (block.type) {
      case "video":
        return <VideoBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "html":
        return <HtmlBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "hero":
        return <HeroBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "impact":
        return <ImpactBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "features":
        return <FeaturesBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "examples":
        return <ExamplesBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "fidelity":
        return <FidelityBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "plans":
        return <PlansBlock data={liveData} plans={plans} />;
      case "analytics":
        return <AnalyticsBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "faq":
        return <FaqBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "cta":
        return <CtaBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "image":
        return <ImageBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "customText":
        return <CustomTextBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "gallery":
        return <GalleryBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "referral":
        return <ReferralBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "testimonials":
        return <TestimonialsBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "countdown":
        return <CountdownBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "leadForm":
        return <LeadFormBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "whatsappFloat":
        return <WhatsAppFloatBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "columns":
        return <ColumnsBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "beforeAfter":
        return <BeforeAfterBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "logos":
        return <LogosBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "statsCounter":
        return <StatsCounterBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "timeline":
        return <TimelineBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "comparisonTable":
        return <ComparisonTableBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      case "guarantee":
        return <GuaranteeBlock data={liveData} isEditMode={isEditMode} onUpdate={handleUpdate} />;
      default:
        return null;
    }
  };

  // Se não estiver em modo de edição, renderiza direto com estilos
  if (!isEditMode) {
    return (
      <div
        style={{
          backgroundColor: bgColor,
          paddingTop: paddingTop ? `${paddingTop}px` : undefined,
          paddingBottom: paddingBottom ? `${paddingBottom}px` : undefined,
          minHeight: minHeight ? `${minHeight}px` : undefined,
        }}
        className="w-full transition-all duration-150"
      >
        <div className={widthClass}>{renderComponent()}</div>
      </div>
    );
  }

  const Icon = BLOCK_ICONS[block.type] || Layout;
  const blockTitle = BLOCK_NAMES[block.type] || block.type;

  return (
    <div
      style={{ backgroundColor: bgColor }}
      draggable={isEditMode}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      className={`relative group/block transition-all my-4 ${!block.visible ? "opacity-50 grayscale" : ""} ${isDragOver ? "ring-2 ring-violet-500 ring-offset-2 scale-[1.01]" : ""}`}
    >
      {/* ── Indicador de Posição de Drop ── */}
      {isDragOver && (
        <div className="absolute -top-1 left-8 right-8 h-1 bg-violet-500 rounded-full z-50 shadow-[0_0_12px_rgba(139,92,246,0.9)] animate-pulse pointer-events-none" />
      )}

      {/* ── Alça de Drag para Reordenar Blocos ── */}
      {isEditMode && (
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-40 opacity-0 group-hover/block:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          title="Arrastar para reordenar blocos"
        >
          <div className="flex flex-col items-center gap-0.5 p-1.5 bg-zinc-900/90 rounded-lg border border-zinc-700/80 shadow-xl">
            <GripVertical className="w-4 h-4 text-violet-400" />
          </div>
        </div>
      )}

      {/* ── Borda de Seleção de Bloco em Modo de Edição ── */}
      <div
        className={`absolute inset-0 border-2 rounded-3xl pointer-events-none z-20 transition-all ${
          isDraggingBottom || isDraggingTop
            ? "border-violet-500 shadow-[0_0_25px_rgba(139,92,246,0.45)] ring-2 ring-violet-400/30"
            : "border-dashed border-violet-400/60 group-hover/block:border-violet-600"
        }`}
      />

      {/* ── ALÇA SUPERIOR PARA ARRASTAR ESPAÇO NO TOPO DO BLOCO ── */}
      <div
        onPointerDown={handleTopPointerDown}
        className="absolute -top-3.5 left-0 right-0 h-7 flex items-center justify-center cursor-ns-resize z-40 group/topdrag select-none"
        title="Clique e arraste para cima/baixo para aumentar o espaçamento superior deste bloco"
      >
        <div
          className={`px-3.5 py-1 rounded-full text-[10px] font-bold text-white shadow-xl transition-all flex items-center gap-1.5 ${
            isDraggingTop
              ? "bg-violet-600 scale-110 shadow-violet-600/50 ring-2 ring-white/50"
              : "bg-zinc-900/90 group-hover/topdrag:bg-violet-600 border border-zinc-700/80"
          }`}
        >
          <GripHorizontal className="w-3 h-3 text-fuchsia-400" />
          <span>{isDraggingTop ? `Espaço Superior: +${paddingTop}px` : "↕️ Espaço Superior"}</span>
        </div>
      </div>

      {/* ── BARRA DE CONTROLE SUPERIOR DO BLOCO ── */}
      <div className="sticky top-32 z-30 flex justify-center pointer-events-none my-2 px-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-zinc-950/95 text-white p-1.5 px-3 rounded-2xl shadow-2xl border border-zinc-700/80 backdrop-blur-xl">
          
          {/* Identificador do Bloco */}
          <div className="flex items-center gap-2 pr-2.5 border-r border-zinc-700 text-xs font-bold">
            <Icon className="w-4 h-4 text-fuchsia-400" />
            <span className="text-zinc-200 hidden md:inline">{blockTitle}</span>
            <span className="text-[10px] font-mono text-zinc-400">#{index + 1}</span>
            {!block.visible && (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold">
                Oculto
              </span>
            )}
          </div>

          {/* ⬆️ Mover para Cima */}
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMoveUp?.(index)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-violet-600 disabled:opacity-20 disabled:hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-bold transition-all shadow-sm"
            title="Mover bloco para cima"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Subir</span>
          </button>

          {/* ⬇️ Mover para Baixo */}
          <button
            type="button"
            disabled={index === totalBlocks - 1}
            onClick={() => onMoveDown?.(index)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-violet-600 disabled:opacity-20 disabled:hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-bold transition-all shadow-sm"
            title="Mover bloco para baixo"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Descer</span>
          </button>

          {/* ↕️ CONTROLE RÁPIDO DE ALTURA / ESPAÇO */}
          <div className="flex items-center bg-zinc-900 rounded-xl p-0.5 border border-zinc-800 text-[11px] font-bold" title="Altura / Espaçamento extra do bloco">
            <div className="flex items-center gap-1 px-1.5 text-zinc-400 text-[10px] border-r border-zinc-800 mr-0.5">
              <MoveVertical className="w-3 h-3 text-violet-400" />
              <span className="hidden xl:inline">Altura</span>
            </div>
            {[
              { label: "P", val: 0, tip: "Padrão (0px)" },
              { label: "M", val: 60, tip: "Médio (+60px)" },
              { label: "G", val: 140, tip: "Grande (+140px)" },
              { label: "GG", val: 240, tip: "Extra Grande (+240px)" },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => handleQuickPadding(p.val)}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  paddingBottom === p.val ? "bg-violet-600 text-white shadow-sm font-black" : "text-zinc-400 hover:text-white"
                }`}
                title={`Altura: ${p.tip}`}
              >
                {p.label}
              </button>
            ))}
            <div className="flex items-center border-l border-zinc-800 ml-0.5 pl-0.5">
              <button
                type="button"
                onClick={() => handleStepPadding(-20)}
                className="px-1.5 py-0.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded text-xs"
                title="Diminuir altura (-20px)"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => handleStepPadding(20)}
                className="px-1.5 py-0.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded text-xs"
                title="Aumentar altura (+20px)"
              >
                +
              </button>
            </div>
          </div>

          {/* ↔️ Largura do Bloco */}
          <div className="flex items-center bg-zinc-900 rounded-xl p-0.5 border border-zinc-800 text-[11px] font-bold">
            {[
              { id: "narrow", label: "Estreito", icon: "S" },
              { id: "default", label: "Padrão", icon: "M" },
              { id: "wide", label: "Amplo", icon: "L" },
              { id: "full", label: "100%", icon: "XL" },
            ].map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => handleUpdate({ ...block.data, containerWidth: w.id })}
                className={`px-2 py-0.5 rounded-lg transition-colors ${
                  containerWidth === w.id ? "bg-violet-600 text-white shadow-sm font-black" : "text-zinc-400 hover:text-white"
                }`}
                title={`Largura da Seção: ${w.label}`}
              >
                {w.icon}
              </button>
            ))}
          </div>

          {/* 🎨 Cor de Fundo da Seção */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 transition-colors"
              title="Cor de Fundo da Seção"
            >
              <Palette className="w-3.5 h-3.5 text-amber-400" />
            </button>
            {showColorPicker && (
              <div className="absolute top-9 left-1/2 -translate-x-1/2 w-48 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 shadow-2xl z-50 space-y-2 animate-in fade-in">
                <p className="text-[10px] font-bold text-zinc-400">Fundo da Seção</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    "transparent",
                    "#ffffff",
                    "#fafafa",
                    "#f4f4f5",
                    "#09090b",
                    "#0f172a",
                    "#581c87",
                    "#701a75",
                    "#064e3b",
                    "#1e1b4b",
                  ].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        handleUpdate({ ...block.data, bgColor: c === "transparent" ? undefined : c });
                        setShowColorPicker(false);
                      }}
                      className="w-5 h-5 rounded-full border border-zinc-700 hover:scale-110"
                      style={{ backgroundColor: c === "transparent" ? "#ffffff" : c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ⚙️ Configurar Bloco */}
          <button
            type="button"
            onClick={() => onEditBlock?.(block)}
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md transition-all active:scale-95"
            title="Abrir painel lateral com todas as opções deste bloco"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Configurar</span>
          </button>

          {/* 👁️ Ocultar/Exibir */}
          <button
            type="button"
            onClick={() => onToggleVisibility?.(block.id)}
            className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
            title={block.visible ? "Ocultar este bloco" : "Exibir este bloco"}
          >
            {block.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-400" />}
          </button>

          {/* 📋 Duplicar */}
          <button
            type="button"
            onClick={() => onDuplicate?.(block.id)}
            className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
            title="Duplicar este bloco"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          {/* 🗑️ Excluir */}
          <button
            type="button"
            onClick={() => onDelete?.(block.id)}
            className="p-1.5 rounded-xl hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors"
            title="Excluir este bloco"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Conteúdo Real do Bloco dentro da Largura Configurada ── */}
      {/* paddingTop/paddingBottom/minHeight aplicados AQUI para não engolir alça e botão de inserir */}
      <div
        style={{
          paddingTop: paddingTop ? `${paddingTop}px` : undefined,
          paddingBottom: paddingBottom ? `${paddingBottom}px` : undefined,
          minHeight: minHeight ? `${minHeight}px` : undefined,
        }}
        className={`relative ${widthClass} transition-all duration-150`}
      >
        {renderComponent()}
      </div>

      {/* ── ALÇA INFERIOR DESTACADA PARA ARRASTAR E ESTICAR A ALTURA DO BLOCO ── */}
      <div
        onPointerDown={handleBottomPointerDown}
        className={`relative w-full h-10 -mb-2 mt-2 flex items-center justify-center cursor-ns-resize z-40 group/bottomdrag select-none transition-all ${
          isDraggingBottom ? "scale-[1.02]" : ""
        }`}
        title="Clique nesta barra e arraste para baixo para aumentar a altura / espaçamento deste bloco"
      >
        {/* Linha Roxa Interativa com Efeito Glow */}
        <div
          className={`absolute inset-x-6 h-1 rounded-full transition-all ${
            isDraggingBottom
              ? "bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,1)] h-1.5"
              : "bg-violet-500/40 group-hover/bottomdrag:bg-violet-500 group-hover/bottomdrag:h-1"
          }`}
        />

        {/* Pílula Central de Arraste */}
        <div
          className={`relative px-5 py-1.5 rounded-full text-xs font-bold text-white shadow-2xl transition-all flex items-center gap-2 border ${
            isDraggingBottom
              ? "bg-violet-600 border-violet-300 scale-110 shadow-violet-600/60 ring-2 ring-white/50"
              : "bg-zinc-950/95 border-zinc-700/90 group-hover/bottomdrag:bg-violet-600 group-hover/bottomdrag:border-violet-400 group-hover/bottomdrag:scale-105"
          }`}
        >
          <GripHorizontal className="w-4 h-4 text-fuchsia-400" />
          <span>
            {isDraggingBottom
              ? `↕️ Altura Extra: +${paddingBottom}px`
              : paddingBottom > 0
              ? `↕️ Altura Extra (+${paddingBottom}px) • Puxe para Ajustar`
              : "↕️ Puxe para Esticar a Altura do Bloco"}
          </span>
        </div>

        {/* Alças nos Cantos Inferiores */}
        <div className="absolute right-6 w-3.5 h-3.5 border-r-2 border-b-2 border-violet-400/70 group-hover/bottomdrag:border-violet-300 rounded-br pointer-events-none" />
        <div className="absolute left-6 w-3.5 h-3.5 border-l-2 border-b-2 border-violet-400/70 group-hover/bottomdrag:border-violet-300 rounded-bl pointer-events-none" />
      </div>

      {/* ── DIVISOR CLARO E SEPARADO PARA INSERIR NOVO BLOCO ABAIXO ── */}
      <div className="relative w-full py-5 my-2 flex items-center justify-center z-20 group/divider">
        {/* Linha Divisória de Inserção */}
        <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 border-t border-dashed border-zinc-800 group-hover/divider:border-violet-500/50 transition-colors pointer-events-none" />
        
        {/* Botão de Inserir Novo Bloco */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInsertBelow?.(index);
          }}
          className="relative z-10 hover:scale-105 transition-all flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900 hover:bg-violet-600 text-zinc-300 hover:text-white text-xs font-bold shadow-lg border border-zinc-700 hover:border-violet-400 active:scale-95"
          title="Inserir um novo bloco abaixo deste"
        >
          <Plus className="w-3.5 h-3.5 text-fuchsia-400 group-hover/divider:text-white" />
          <span>+ Inserir Novo Bloco Abaixo</span>
        </button>
      </div>
    </div>
  );
}
