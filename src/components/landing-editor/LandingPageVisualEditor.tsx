"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Sparkles, Plus, Save, RotateCcw, Eye, Edit3, Check, Loader2,
  AlertCircle, ShieldCheck, Link2, Smartphone, Monitor, Tablet,
  Undo2, Redo2, ExternalLink, Layout, Image as ImageIcon,
  Settings, Menu, X, Palette, Trash2, GripVertical, RefreshCw
} from "lucide-react";
import {
  LandingBlock, LandingBlockType, DEFAULT_LANDING_BLOCKS,
  NavbarConfig, NavLinkItem, DEFAULT_NAVBAR_CONFIG
} from "@/lib/bioflow/landingPageTypes";
import { saveLandingPageConfigAction, resetLandingPageConfigAction } from "@/app/linknabio/pg/actions";
import { BlockRenderer } from "./BlockRenderer";
import { AddBlockModal } from "./AddBlockModal";
import { BlockEditDrawer } from "./BlockEditDrawer";
import { NavbarEditDrawer } from "./NavbarEditDrawer";
import { InlineText } from "./InlineEdit";
import { FloatingEditorDock } from "./FloatingEditorDock";

interface LandingPageVisualEditorProps {
  pageId?: string;
  pageTitle?: string;
  initialBlocks: LandingBlock[];
  initialNavbarConfig?: NavbarConfig;
  initialFacebookPixelId?: string;
  isAdmin: boolean;
  plans: any[];
}

export function LandingPageVisualEditor({
  pageId = "default",
  pageTitle,
  initialBlocks,
  initialNavbarConfig,
  initialFacebookPixelId = "",
  isAdmin,
  plans = [],
}: LandingPageVisualEditorProps) {
  const [blocks, setBlocks] = useState<LandingBlock[]>(initialBlocks || DEFAULT_LANDING_BLOCKS);
  const [navbarConfig, setNavbarConfig] = useState<NavbarConfig>(() => ({
    ...DEFAULT_NAVBAR_CONFIG,
    ...(initialNavbarConfig || {}),
    links: Array.isArray(initialNavbarConfig?.links) ? initialNavbarConfig.links : DEFAULT_NAVBAR_CONFIG.links,
    primaryCta: {
      ...DEFAULT_NAVBAR_CONFIG.primaryCta,
      ...(initialNavbarConfig?.primaryCta || {}),
    },
    secondaryCta: {
      ...DEFAULT_NAVBAR_CONFIG.secondaryCta,
      ...(initialNavbarConfig?.secondaryCta || {}),
    },
  }));
  const [facebookPixelId, setFacebookPixelId] = useState<string>(initialFacebookPixelId || "");
  const [isPixelModalOpen, setIsPixelModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Histórico de Desfazer / Refazer (Undo / Redo)
  const [history, setHistory] = useState<LandingBlock[][]>([initialBlocks || DEFAULT_LANDING_BLOCKS]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Modais e Drawers de Edição
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [insertIndex, setInsertIndex] = useState<number | null>(null);
  const [editingBlock, setEditingBlock] = useState<LandingBlock | null>(null);
  const [isNavbarDrawerOpen, setIsNavbarDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Popover de Edição Inline de Links e CTAs do Menu
  const [activeMenuLinkId, setActiveMenuLinkId] = useState<string | null>(null);
  const [activeCtaType, setActiveCtaType] = useState<"primary" | "secondary" | null>(null);
  // Drag & Drop de Blocos
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Posicionamento e Arraste do Painel Flutuante do Editor (Dock)
  const [dockPosition, setDockPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingDock, setIsDraggingDock] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  // Refs para cada bloco wrapper (usado pelo FloatingEditorDock para detectar drop zones)
  const blockRefsArray = useRef<(HTMLDivElement | null)[]>([]);

  // Arraste livre do Dock por qualquer ponto da barra (com limites de tela)
  const handleDockDragStart = (e: React.MouseEvent) => {
    // Não iniciar drag se clicou em um botão, link, input ou área clicável
    if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingDock(true);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";

    const startX = e.clientX - dockPosition.x;
    const startY = e.clientY - dockPosition.y;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      moveEvent.preventDefault();
      const dockWidth = dockRef.current?.offsetWidth || 700;
      // Garante que o dock nunca ultrapasse as bordas da tela nem fique cortado
      const maxOffset = Math.max(0, (window.innerWidth - dockWidth) / 2 - 16);
      const newX = Math.max(-maxOffset, Math.min(maxOffset, moveEvent.clientX - startX));
      const newY = Math.max(-window.innerHeight + 100, Math.min(20, moveEvent.clientY - startY));

      setDockPosition({
        x: newX,
        y: newY,
      });
    };

    const handleMouseUp = () => {
      setIsDraggingDock(false);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // Auto-ajustar posição do dock ao alternar o modo de edição ou redimensionar a tela
  useEffect(() => {
    const clampPosition = () => {
      if (!dockRef.current) return;
      const dockWidth = dockRef.current.offsetWidth;
      const maxOffset = Math.max(0, (window.innerWidth - dockWidth) / 2 - 16);
      setDockPosition((prev) => ({
        x: Math.max(-maxOffset, Math.min(maxOffset, prev.x)),
        y: Math.max(-window.innerHeight + 100, Math.min(20, prev.y)),
      }));
    };
    const timer = setTimeout(clampPosition, 60);
    window.addEventListener("resize", clampPosition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", clampPosition);
    };
  }, [isEditMode]);

  // Atualiza histórico ao alterar blocos
  const updateBlocksWithHistory = useCallback(
    (newBlocks: LandingBlock[] | ((prev: LandingBlock[]) => LandingBlock[])) => {
      setBlocks((current) => {
        const next = typeof newBlocks === "function" ? newBlocks(current) : newBlocks;
        setHistory((prevHistory) => {
          const trimmed = prevHistory.slice(0, historyIndex + 1);
          return [...trimmed, next];
        });
        setHistoryIndex((prevIndex) => prevIndex + 1);
        setHasUnsavedChanges(true);
        return next;
      });
    },
    [historyIndex]
  );

  // Inserir bloco em uma posição específica (usado pelo FloatingEditorDock ao soltar elemento)
  const handleInsertBlockAtIndex = useCallback((index: number, type: LandingBlockType, customData?: any) => {
    const newId = `block-${type}-${Date.now()}`;
    let initialData = customData || {};

    if (!customData) {
      if (type === "video") {
        initialData = {
          badge: "Demonstração em Vídeo",
          title: "Veja como funciona na prática",
          subtitle: "Uma experiência simples, rápida e interativa para seu cliente.",
          videoType: "url",
          videoUrl: "",
          format: "mobile",
          showPhoneFrame: true,
          phoneColor: "black",
          autoplay: false,
          loop: true,
          muted: true,
          controls: true,
        };
      } else if (type === "image") {
        initialData = {
          badge: "Destaque Visual",
          title: "Seu Texto Aqui",
          subtitle: "Adicione uma descrição ou texto explicativo para a sua oferta.",
          imageUrl: "",
          mediaWidth: 800,
          align: "center",
        };
      } else if (type === "html") {
        initialData = {
          title: "Bloco HTML Personalizado",
          htmlCode: "<div style='text-align:center; padding: 40px;'><h3>Código HTML customizado</h3></div>",
          containerWidth: "default",
        };
      } else if (type === "customText") {
        initialData = {
          title: "Título Personalizado",
          content: "Digite seu texto personalizado aqui para destacar suas ofertas e novidades.",
          align: "center",
          buttonText: "Saiba Mais",
          buttonUrl: "/register",
        };
      }
    }

    const newBlock: LandingBlock = {
      id: newId,
      type,
      visible: true,
      data: initialData,
    };

    updateBlocksWithHistory((prev) => {
      const next = [...prev];
      const clampedIndex = Math.max(0, Math.min(next.length, index));
      next.splice(clampedIndex, 0, newBlock);
      return next;
    });

    // Abrir drawer de configuração para o novo bloco
    setTimeout(() => {
      setEditingBlock(newBlock);
    }, 100);
  }, [updateBlocksWithHistory]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setBlocks(history[prevIndex]);
      setHasUnsavedChanges(true);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setBlocks(history[nextIndex]);
      setHasUnsavedChanges(true);
    }
  };

  // Inicializa o modo de edição ativo para admins se houver parâmetro na URL
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("edit") === "true" && isAdmin) {
        setIsEditMode(true);
      }
    }
  }, [isAdmin]);

  // Atalhos de Teclado (Ctrl+S para Salvar, Ctrl+Z para Desfazer, Ctrl+Y para Refazer)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (isAdmin && hasUnsavedChanges) {
          handleSave();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAdmin, hasUnsavedChanges, historyIndex, history, blocks, navbarConfig]);

  // Adicionar novo bloco
  const handleAddBlock = (type: LandingBlockType, customData?: any) => {
    const newId = `block-${type}-${Date.now()}`;
    let initialData = customData || {};

    if (!customData) {
      if (type === "video") {
        initialData = {
          badge: "Demonstração em Vídeo",
          title: "Veja como funciona na prática",
          subtitle: "Uma experiência simples, rápida e interativa para seu cliente.",
          videoType: "url",
          videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          format: "mobile",
          showPhoneFrame: true,
          phoneColor: "black",
          autoplay: false,
          loop: true,
          muted: true,
          controls: true,
          buttonText: "Começar Agora",
          buttonUrl: "/register",
          buttonColor: "#7c3aed",
          buttonTextColor: "#ffffff",
          buttonPulse: true,
        };
      } else if (type === "html") {
        initialData = {
          title: "Bloco HTML Personalizado",
          htmlCode: "<div style='text-align:center; padding: 40px;'><h3>Código HTML customizado</h3></div>",
          containerWidth: "default",
        };
      } else if (type === "customText") {
        initialData = {
          title: "Título Personalizado",
          content: "Digite seu texto personalizado aqui para destacar suas ofertas e novidades.",
          align: "center",
          buttonText: "Saiba Mais",
          buttonUrl: "/register",
        };
      }
    }

    const newBlock: LandingBlock = {
      id: newId,
      type,
      visible: true,
      data: initialData,
    };

    updateBlocksWithHistory((prev) => {
      const next = [...prev];
      if (insertIndex !== null && insertIndex >= 0 && insertIndex < next.length) {
        next.splice(insertIndex + 1, 0, newBlock);
      } else {
        next.push(newBlock);
      }
      return next;
    });

    setInsertIndex(null);

    // Abre o drawer de configuração automaticamente para o novo bloco
    setTimeout(() => {
      setEditingBlock(newBlock);
    }, 100);
  };



  // Atualizar dados de um bloco
  const handleUpdateBlock = (blockId: string, updatedData: any) => {
    updateBlocksWithHistory((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, data: updatedData } : b))
    );
    if (editingBlock && editingBlock.id === blockId) {
      setEditingBlock((prev) => (prev ? { ...prev, data: updatedData } : null));
    }
  };

  // Mover bloco para cima
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    updateBlocksWithHistory((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  // Mover bloco para baixo
  const handleMoveDown = (index: number) => {
    updateBlocksWithHistory((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  // Mover bloco para posição específica (drag & drop)
  const handleMoveToIndex = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    updateBlocksWithHistory((prev) => {
      const next = [...prev];
      const [removed] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, removed);
      return next;
    });
  };

  // Duplicar bloco
  const handleDuplicate = (blockId: string) => {
    updateBlocksWithHistory((prev) => {
      const index = prev.findIndex((b) => b.id === blockId);
      if (index === -1) return prev;
      const original = prev[index];
      const copy: LandingBlock = {
        ...original,
        id: `block-${original.type}-${Date.now()}`,
        data: JSON.parse(JSON.stringify(original.data)),
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  // Excluir bloco
  const handleDelete = (blockId: string) => {
    if (confirm("Deseja realmente excluir este bloco da página?")) {
      updateBlocksWithHistory((prev) => prev.filter((b) => b.id !== blockId));
      if (editingBlock?.id === blockId) {
        setEditingBlock(null);
      }
    }
  };

  // Alternar visibilidade do bloco
  const handleToggleVisibility = (blockId: string) => {
    updateBlocksWithHistory((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, visible: !b.visible } : b))
    );
  };

  // Salvar no Banco de Dados
  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    const res = await saveLandingPageConfigAction(blocks, undefined, undefined, navbarConfig, facebookPixelId, pageId, pageTitle);
    setSaving(false);
    if (res.success) {
      setHasUnsavedChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setSaveError(res.error || "Erro ao salvar alterações.");
    }
  };

  // Restaurar padrão
  const handleReset = async () => {
    if (confirm("Deseja restaurar a página e o menu para o template original de fábrica? Todas as customizações não salvas serão perdidas.")) {
      setSaving(true);
      const res = await resetLandingPageConfigAction(pageId);
      setSaving(false);
      if (res.success) {
        setBlocks(DEFAULT_LANDING_BLOCKS);
        setNavbarConfig(DEFAULT_NAVBAR_CONFIG);
        setHistory([DEFAULT_LANDING_BLOCKS]);
        setHistoryIndex(0);
        setHasUnsavedChanges(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    }
  };

  // Determinar classes do tema do cabeçalho
  const isDarkNav = navbarConfig.style.theme === "dark";
  const navThemeClasses =
    navbarConfig.style.theme === "glass"
      ? "bg-white/85 backdrop-blur-md text-zinc-900 border-zinc-200/70 shadow-sm"
      : navbarConfig.style.theme === "white"
      ? "bg-white text-zinc-900 border-zinc-200 shadow-sm"
      : navbarConfig.style.theme === "dark"
      ? "bg-zinc-950 text-white border-zinc-800/80 shadow-md"
      : "bg-transparent text-zinc-900 border-transparent";

  const isStickyNav = navbarConfig.style.sticky !== false;

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 font-sans selection:bg-fuchsia-500 selection:text-white relative">
      
      {/* ═══════════════════════════════════════════════════════════════════
          SUPER ADMIN FLOATING CONTROL BAR (PAINEL FLUTUANTE ARRASTÁVEL)
         ═══════════════════════════════════════════════════════════════════ */}
      {isAdmin && (
        <div
          ref={dockRef}
          onMouseDown={handleDockDragStart}
          onDoubleClick={() => setDockPosition({ x: 0, y: 0 })}
          style={{
            transform: `translate(calc(-50% + ${dockPosition.x}px), ${dockPosition.y}px)`,
          }}
          className={`fixed bottom-3 sm:bottom-5 left-1/2 z-[99999] flex items-center gap-1.5 sm:gap-2 bg-zinc-950/98 border border-zinc-700/90 p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-2xl animate-in slide-in-from-bottom-6 duration-200 max-w-[calc(100vw-20px)] cursor-grab active:cursor-grabbing select-none ${
            isDraggingDock ? "ring-2 ring-violet-500 shadow-violet-500/30 scale-[1.01]" : ""
          }`}
          title="Clique e arraste qualquer parte da barra para reposicionar. Dê duplo clique para centralizar."
        >
          {/* ⠿ Alça de Arraste */}
          <div
            className="flex items-center justify-center p-1.5 hover:bg-zinc-800 rounded-full text-violet-400 hover:text-white transition-colors shrink-0"
            title="Arraste para mover a barra"
          >
            <GripVertical className="w-4 h-4" />
          </div>

          {/* Badge Super Admin */}
          <div className="flex items-center gap-1.5 pr-2 border-r border-zinc-800 text-xs font-bold text-zinc-300 shrink-0">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span className="hidden lg:inline text-[11px]">Super Admin</span>
          </div>

          {/* Alternar Modo Edição */}
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
              isEditMode
                ? "bg-fuchsia-600 text-white shadow-lg shadow-fuchsia-600/40 scale-[1.02]"
                : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditMode ? "Modo Edição Ativo" : "Ativar Modo Edição"}</span>
          </button>

          {/* Botão Salvar Alterações (SEMPRE VISÍVEL NO CENTRO) */}
          {isAdmin && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black transition-all shrink-0 shadow-md ${
                hasUnsavedChanges
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/50 ring-2 ring-emerald-400/60 animate-pulse"
                  : "bg-emerald-700/80 hover:bg-emerald-600 text-white"
              }`}
              title="Salvar todas as alterações da página no banco de dados"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : saveSuccess ? (
                <Check className="w-3.5 h-3.5 text-emerald-200" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{saving ? "Salvando..." : saveSuccess ? "Salvo!" : "Salvar"}</span>
            </button>
          )}

          {/* Atalho para Configurar Menu */}
          {isEditMode && (
            <button
              type="button"
              onClick={() => setIsNavbarDrawerOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-zinc-900 hover:bg-violet-600 text-zinc-300 hover:text-white text-xs font-bold transition-all shrink-0"
              title="Personalizar Logo, Links e Botões do Menu"
            >
              <Layout className="w-3.5 h-3.5 text-fuchsia-400" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          )}

          {/* Simulador de Dispositivo (Responsividade) */}
          <div className="flex items-center bg-zinc-900 rounded-full p-0.5 border border-zinc-800 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewDevice("desktop")}
              className={`p-1.5 rounded-full transition-colors ${
                previewDevice === "desktop" ? "bg-violet-600 text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
              title="Visualização Desktop"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice("tablet")}
              className={`p-1.5 rounded-full transition-colors ${
                previewDevice === "tablet" ? "bg-violet-600 text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
              title="Visualização Tablet"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice("mobile")}
              className={`p-1.5 rounded-full transition-colors ${
                previewDevice === "mobile" ? "bg-violet-600 text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
              title="Visualização Mobile (Celular)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Desfazer / Refazer */}
          <div className="flex items-center bg-zinc-900 rounded-full p-0.5 border border-zinc-800 shrink-0">
            <button
              type="button"
              disabled={historyIndex === 0}
              onClick={handleUndo}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white disabled:opacity-20 transition-colors"
              title="Desfazer (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={historyIndex >= history.length - 1}
              onClick={handleRedo}
              className="p-1.5 rounded-full text-zinc-400 hover:text-white disabled:opacity-20 transition-colors"
              title="Refazer (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Botão Adicionar Bloco */}
          {isEditMode && (
            <button
              type="button"
              onClick={() => {
                setInsertIndex(null);
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold transition-all shrink-0"
              title="Adicionar Bloco à Página"
            >
              <Plus className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Bloco</span>
            </button>
          )}

          {/* Botão Adicionar Link no Menu */}
          {isEditMode && (
            <button
              type="button"
              onClick={() => {
                const newLink: NavLinkItem = {
                  id: `link-${Date.now()}`,
                  label: "Novo Link",
                  url: "#",
                };
                setNavbarConfig({ ...navbarConfig, links: [...navbarConfig.links, newLink] });
                setHasUnsavedChanges(true);
                setIsNavbarDrawerOpen(true);
              }}
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-zinc-900 hover:bg-violet-600 text-zinc-300 hover:text-white text-xs font-bold transition-all shrink-0"
              title="Adicionar novo link ao menu de navegação"
            >
              <Layout className="w-3.5 h-3.5 text-violet-400" />
              <span>+ Link</span>
            </button>
          )}



          {/* Botão Restaurar Template */}
          {isAdmin && isEditMode && (
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-full bg-zinc-900 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors shrink-0"
              title="Restaurar Template Original de Fábrica"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Botão Centralizar Barra */}
          {(dockPosition.x !== 0 || dockPosition.y !== 0) && (
            <button
              type="button"
              onClick={() => setDockPosition({ x: 0, y: 0 })}
              className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-violet-400 transition-colors shrink-0"
              title="Centralizar esta barra na tela"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Link para Painel Admin */}
          <Link
            href="/admin/linknabio/config"
            className="p-2 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors hidden md:block"
            title="Abrir Painel de Configurações"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Alerta de Erro ao Salvar */}
      {saveError && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[999999] bg-red-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-in slide-in-from-top duration-300">
          <AlertCircle className="w-4 h-4" />
          <span>{saveError}</span>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          CRIADOR & EDITOR DINÂMICO DE MENU / NAVBAR
         ═══════════════════════════════════════════════════════════════════ */}
      <header
        className={`w-full transition-all duration-200 ${
          isStickyNav ? "fixed top-0 left-0 right-0 z-50" : "relative z-50"
        } ${navThemeClasses} ${navbarConfig.style.borderBottom !== false ? "border-b" : ""}`}
      >
        {/* Barra de Controle de Edição do Menu (visível apenas em Modo Edição) */}
        {isEditMode && (
          <div className="bg-zinc-950 text-white px-4 py-1.5 border-b border-zinc-800 flex items-center justify-between text-xs font-bold animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
              <span className="text-zinc-300">Cabeçalho & Menu de Navegação</span>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className={`flex items-center gap-1.5 px-3.5 py-1 rounded-xl text-[11px] font-black transition-all shadow-md active:scale-95 ${
                    hasUnsavedChanges
                      ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/50 ring-2 ring-emerald-400/50 animate-pulse"
                      : "bg-emerald-700 hover:bg-emerald-600 text-white"
                  }`}
                  title="Salvar todas as alterações da página"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : saveSuccess ? (
                    <Check className="w-3.5 h-3.5 text-emerald-200" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{saving ? "Salvando..." : saveSuccess ? "Salvo!" : "Salvar Alterações"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsNavbarDrawerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold shadow-md transition-all active:scale-95"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Configurar Menu (Logo, Links & Botões)</span>
              </button>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo / Marca */}
          <div className="flex items-center gap-2.5 group">
            {navbarConfig.logoType === "image" && navbarConfig.logoUrl ? (
              <div className="relative group/logo">
                <img
                  src={navbarConfig.logoUrl}
                  alt={navbarConfig.logoText || "Logo"}
                  style={{ height: `${navbarConfig.logoHeight || 32}px` }}
                  className="object-contain"
                />
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => setIsNavbarDrawerOpen(true)}
                    className="absolute inset-0 bg-violet-600/80 text-white rounded-lg opacity-0 group-hover/logo:opacity-100 flex items-center justify-center text-[10px] font-bold transition-opacity"
                    title="Trocar Logo"
                  >
                    Trocar Logo
                  </button>
                )}
              </div>
            ) : navbarConfig.logoType === "text" ? (
              <InlineText
                value={navbarConfig.logoText || "Bio Flow"}
                onChange={(val) => {
                  setNavbarConfig({ ...navbarConfig, logoText: val });
                  setHasUnsavedChanges(true);
                }}
                isEditMode={isEditMode}
                className={`text-xl font-black tracking-tight ${isDarkNav ? "text-white" : "text-zinc-900"}`}
                placeholder="Nome da Marca"
              />
            ) : (
              <>
                <div
                  onClick={() => isEditMode && setIsNavbarDrawerOpen(true)}
                  className={`w-8 h-8 rounded-xl bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center shadow-md shadow-fuchsia-500/20 group-hover:scale-105 transition-transform ${
                    isEditMode ? "cursor-pointer" : ""
                  }`}
                  title={isEditMode ? "Clique para trocar o ícone/logo" : undefined}
                >
                  <Link2 className="w-4 h-4 text-white" />
                </div>
                <InlineText
                  value={navbarConfig.logoText || "Bio Flow"}
                  onChange={(val) => {
                    setNavbarConfig({ ...navbarConfig, logoText: val });
                    setHasUnsavedChanges(true);
                  }}
                  isEditMode={isEditMode}
                  className={`text-xl font-black tracking-tight ${isDarkNav ? "text-white" : "text-zinc-900"}`}
                  placeholder="Nome da Marca"
                />
              </>
            )}
          </div>

          {/* Links do Menu Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {(navbarConfig?.links || []).map((link) => (
              <div key={link.id} className="relative group/link flex items-center">
                {isEditMode ? (
                  <div className="relative flex items-center gap-1">
                    <span
                      onClick={() => setActiveMenuLinkId(activeMenuLinkId === link.id ? null : link.id)}
                      className={`cursor-pointer px-2 py-1 rounded-lg transition-all flex items-center gap-1.5 border ${
                        activeMenuLinkId === link.id
                          ? "bg-violet-600 text-white border-violet-400 font-black shadow-md"
                          : isDarkNav
                          ? "text-zinc-300 hover:text-white border-transparent hover:border-zinc-700 hover:bg-zinc-800"
                          : "text-zinc-700 hover:text-zinc-900 border-transparent hover:border-zinc-200 hover:bg-zinc-100"
                      }`}
                    >
                      <span className="text-sm font-bold">{link.label || "Link"}</span>
                      <Settings className="w-3 h-3 opacity-60 hover:opacity-100" />
                    </span>

                    {/* Popover Inline para Configurar este Link */}
                    {activeMenuLinkId === link.id && (
                      <div className="absolute top-full left-0 mt-2 w-72 bg-zinc-950 text-white rounded-2xl p-4 shadow-2xl border border-zinc-800 z-50 animate-in fade-in duration-150 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1">
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Configurar Link</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveMenuLinkId(null)}
                            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">Nome do Link (Texto)</label>
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) => {
                              const updated = navbarConfig.links.map((l) =>
                                l.id === link.id ? { ...l, label: e.target.value } : l
                              );
                              setNavbarConfig({ ...navbarConfig, links: updated });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none focus:border-violet-500"
                            placeholder="Ex: Planos"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">Destino (URL ou #seção)</label>
                          <input
                            type="text"
                            value={link.url}
                            onChange={(e) => {
                              const updated = navbarConfig.links.map((l) =>
                                l.id === link.id ? { ...l, url: e.target.value } : l
                              );
                              setNavbarConfig({ ...navbarConfig, links: updated });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-mono text-zinc-200 outline-none focus:border-violet-500"
                            placeholder="Ex: #planos ou https://..."
                          />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <label className="flex items-center gap-2 cursor-pointer text-[11px] text-zinc-300">
                            <input
                              type="checkbox"
                              checked={!!link.isExternal}
                              onChange={(e) => {
                                const updated = navbarConfig.links.map((l) =>
                                  l.id === link.id ? { ...l, isExternal: e.target.checked } : l
                                );
                                setNavbarConfig({ ...navbarConfig, links: updated });
                                setHasUnsavedChanges(true);
                              }}
                              className="rounded text-violet-600 focus:ring-violet-500"
                            />
                            <span>Nova aba</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setNavbarConfig({
                                ...navbarConfig,
                                links: navbarConfig.links.filter((l) => l.id !== link.id),
                              });
                              setActiveMenuLinkId(null);
                              setHasUnsavedChanges(true);
                            }}
                            className="px-2.5 py-1 bg-red-500/20 hover:bg-red-600 text-red-300 hover:text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <a
                    href={link.url}
                    target={link.isExternal ? "_blank" : undefined}
                    rel={link.isExternal ? "noopener noreferrer" : undefined}
                    className={`text-sm font-bold transition-colors ${
                      isDarkNav
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {link.label}
                  </a>
                )}
              </div>
            ))}

            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  const newId = `link-${Date.now()}`;
                  const newLink: NavLinkItem = {
                    id: newId,
                    label: "Novo Link",
                    url: "#",
                  };
                  setNavbarConfig({
                    ...navbarConfig,
                    links: [...navbarConfig.links, newLink],
                  });
                  setActiveMenuLinkId(newId);
                  setHasUnsavedChanges(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md transition-all active:scale-95"
                title="Adicionar Novo Link ao Menu"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Adicionar Link</span>
              </button>
            )}
          </nav>

          {/* Botões de Ação CTA (Desktop) */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Botão Secundário (ex: Entrar) */}
            {navbarConfig.secondaryCta?.visible && (
              <div className="relative flex items-center">
                {isEditMode ? (
                  <div>
                    <span
                      onClick={() => setActiveCtaType(activeCtaType === "secondary" ? null : "secondary")}
                      className={`cursor-pointer text-sm font-bold px-3 py-1 rounded-lg border transition-colors flex items-center gap-1 ${
                        isDarkNav ? "text-zinc-300 border-zinc-700" : "text-zinc-700 border-zinc-300"
                      }`}
                    >
                      <span>{navbarConfig.secondaryCta.text || "Entrar"}</span>
                      <Settings className="w-3 h-3 text-violet-400" />
                    </span>

                    {activeCtaType === "secondary" && (
                      <div className="absolute top-full right-0 mt-2 w-70 bg-zinc-950 text-white rounded-2xl p-4 shadow-2xl border border-zinc-800 z-50 animate-in fade-in duration-150 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider">Botão Secundário</span>
                          <button onClick={() => setActiveCtaType(null)} className="p-1 text-zinc-400 hover:text-white">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">Texto</label>
                          <input
                            type="text"
                            value={navbarConfig.secondaryCta.text}
                            onChange={(e) => {
                              setNavbarConfig({
                                ...navbarConfig,
                                secondaryCta: { ...navbarConfig.secondaryCta, text: e.target.value },
                              });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">URL de Destino</label>
                          <input
                            type="text"
                            value={navbarConfig.secondaryCta.url}
                            onChange={(e) => {
                              setNavbarConfig({
                                ...navbarConfig,
                                secondaryCta: { ...navbarConfig.secondaryCta, url: e.target.value },
                              });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-mono text-zinc-200 outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={navbarConfig.secondaryCta.url || "/login"}
                    className={`text-sm font-bold transition-colors ${
                      isDarkNav
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {navbarConfig.secondaryCta.text || "Entrar"}
                  </Link>
                )}
              </div>
            )}

            {/* Botão Primário (ex: Criar Conta) */}
            {navbarConfig.primaryCta?.visible && (
              <div className="relative">
                {isEditMode ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveCtaType(activeCtaType === "primary" ? null : "primary")}
                      style={{
                        background: navbarConfig.primaryCta.bgColor || "#18181b",
                        color: navbarConfig.primaryCta.textColor || "#ffffff",
                      }}
                      className="px-5 py-2.5 rounded-full text-sm font-bold shadow-sm flex items-center gap-1.5 hover:opacity-90"
                    >
                      <span>{navbarConfig.primaryCta.text || "Criar Conta"}</span>
                      <Settings className="w-3.5 h-3.5 opacity-70" />
                    </button>

                    {activeCtaType === "primary" && (
                      <div className="absolute top-full right-0 mt-2 w-72 bg-zinc-950 text-white rounded-2xl p-4 shadow-2xl border border-zinc-800 z-50 animate-in fade-in duration-150 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider">Botão Principal CTA</span>
                          <button onClick={() => setActiveCtaType(null)} className="p-1 text-zinc-400 hover:text-white">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">Texto do Botão</label>
                          <input
                            type="text"
                            value={navbarConfig.primaryCta.text}
                            onChange={(e) => {
                              setNavbarConfig({
                                ...navbarConfig,
                                primaryCta: { ...navbarConfig.primaryCta, text: e.target.value },
                              });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-400 mb-1">URL de Destino</label>
                          <input
                            type="text"
                            value={navbarConfig.primaryCta.url}
                            onChange={(e) => {
                              setNavbarConfig({
                                ...navbarConfig,
                                primaryCta: { ...navbarConfig.primaryCta, url: e.target.value },
                              });
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-mono text-zinc-200 outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={navbarConfig.primaryCta.url === "/register" || !navbarConfig.primaryCta.url ? "/biosite/criar" : navbarConfig.primaryCta.url}
                    style={{
                      background: navbarConfig.primaryCta.bgColor || "#ec4899",
                      color: navbarConfig.primaryCta.textColor || "#ffffff",
                    }}
                    className="px-5 py-2.5 rounded-full text-sm font-black hover:opacity-95 transition-all shadow-md shadow-fuchsia-500/20 hover:scale-105"
                  >
                    {navbarConfig.primaryCta.text === "Criar Conta" || !navbarConfig.primaryCta.text ? "CRIAR MEU MINI-SITE" : navbarConfig.primaryCta.text}
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Botão Hamburguer Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl border transition-colors ${
                isDarkNav
                  ? "bg-zinc-900 border-zinc-800 text-zinc-200"
                  : "bg-zinc-100 border-zinc-200 text-zinc-800"
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu Dropdown Mobile */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden border-t px-4 sm:px-6 py-5 space-y-4 max-h-[80vh] overflow-y-auto animate-in slide-in-from-top-4 duration-200 shadow-2xl ${
              isDarkNav
                ? "bg-zinc-950 border-zinc-800 text-white"
                : "bg-white border-zinc-200 text-zinc-900"
            }`}
          >
            <div className="flex flex-col space-y-3">
              {(navbarConfig?.links || []).map((link) => (
                <a
                  key={link.id}
                  href={isEditMode ? undefined : link.url}
                  target={link.isExternal ? "_blank" : undefined}
                  rel={link.isExternal ? "noopener noreferrer" : undefined}
                  onClick={(e) => {
                    if (isEditMode) e.preventDefault();
                    setMobileMenuOpen(false);
                  }}
                  className="text-base font-bold py-1 text-zinc-700 dark:text-zinc-200 hover:text-violet-600 cursor-pointer"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-2.5">
              {navbarConfig.secondaryCta?.visible && (
                isEditMode ? (
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-bold cursor-pointer select-none"
                  >
                    {navbarConfig.secondaryCta.text || "Entrar"}
                  </div>
                ) : (
                  <Link
                    href={navbarConfig.secondaryCta.url || "/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-bold"
                  >
                    {navbarConfig.secondaryCta.text || "Entrar"}
                  </Link>
                )
              )}

              {navbarConfig.primaryCta?.visible && (
                isEditMode ? (
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      background: navbarConfig.primaryCta.bgColor || "#ec4899",
                      color: navbarConfig.primaryCta.textColor || "#ffffff",
                    }}
                    className="w-full text-center py-3 rounded-xl text-sm font-black shadow-md shadow-fuchsia-500/20 cursor-pointer select-none"
                  >
                    {navbarConfig.primaryCta.text === "Criar Conta" || !navbarConfig.primaryCta.text ? "CRIAR MEU MINI-SITE" : navbarConfig.primaryCta.text}
                  </div>
                ) : (
                  <Link
                    href={navbarConfig.primaryCta.url === "/register" || !navbarConfig.primaryCta.url ? "/biosite/criar" : navbarConfig.primaryCta.url}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      background: navbarConfig.primaryCta.bgColor || "#ec4899",
                      color: navbarConfig.primaryCta.textColor || "#ffffff",
                    }}
                    className="w-full text-center py-3 rounded-xl text-sm font-black shadow-md shadow-fuchsia-500/20"
                  >
                    {navbarConfig.primaryCta.text === "Criar Conta" || !navbarConfig.primaryCta.text ? "CRIAR MEU MINI-SITE" : navbarConfig.primaryCta.text}
                  </Link>
                )
              )}
            </div>
          </div>
        )}
      </header>

      {/* Espaçador para Header Sticky */}
      {isStickyNav && <div className={isEditMode ? "h-28 sm:h-32" : "h-16 sm:h-20"} />}

      {/* ═══════════════════════════════════════════════════════════════════
          BLOCKS CONTAINER (COM RESPONSIVIDADE E PREVIEW DINÂMICO)
         ═══════════════════════════════════════════════════════════════════ */}
      <div
        className={`w-full max-w-full overflow-x-hidden transition-all duration-300 mx-auto ${isEditMode ? "pt-4" : ""} ${
          previewDevice === "mobile"
            ? "max-w-[420px] my-10 rounded-[50px] border-[10px] border-zinc-900 shadow-2xl overflow-hidden bg-white"
            : previewDevice === "tablet"
            ? "max-w-[800px] my-8 rounded-3xl border-4 border-zinc-300 shadow-2xl overflow-hidden bg-white"
            : "max-w-full"
        }`}
      >
        <main className="w-full max-w-full overflow-x-hidden">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              ref={(el) => {
                if (blockRefsArray.current) {
                  blockRefsArray.current[index] = el;
                }
              }}
            >
            <BlockRenderer
              block={block}
              index={index}
              totalBlocks={blocks.length}
              isEditMode={isEditMode}
              plans={plans}
              isDragOver={dragOverIndex === index}
              onEditBlock={(b) => setEditingBlock(b)}
              onUpdateBlock={handleUpdateBlock}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onToggleVisibility={handleToggleVisibility}
              onInsertBelow={(idx) => {
                setInsertIndex(idx);
                setIsAddModalOpen(true);
              }}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverIndex(index);
              }}
              onDragEnd={() => {
                if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
                  handleMoveToIndex(dragIndex, dragOverIndex);
                }
                setDragIndex(null);
                setDragOverIndex(null);
              }}
            />
            </div>
          ))}
        </main>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          FOOTER
         ═══════════════════════════════════════════════════════════════════ */}
      <footer className="bg-zinc-50 border-t border-zinc-200 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center">
              <Link2 className="w-3 h-3 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-zinc-900">
              {navbarConfig.logoText || "Bio Flow"}
            </span>
          </div>
          <p className="text-sm text-zinc-500 font-medium">© 2026 {navbarConfig.logoText || "Bio Flow"}. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════════
          BOTÃO FLUTUANTE ARRASTÁVEL DE ELEMENTOS (FAB)
         ═══════════════════════════════════════════════════════════════════ */}
      <FloatingEditorDock
        isEditMode={isEditMode}
        onInsertBlockAtIndex={handleInsertBlockAtIndex}
        blockRefs={blockRefsArray}
        totalBlocks={blocks.length}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          MODAL ADICIONAR BLOCO
         ═══════════════════════════════════════════════════════════════════ */}
      <AddBlockModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setInsertIndex(null);
        }}
        onAddBlock={handleAddBlock}
        insertIndex={insertIndex}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          DRAWER EDITAR BLOCO
         ═══════════════════════════════════════════════════════════════════ */}
      <BlockEditDrawer
        block={editingBlock}
        isOpen={!!editingBlock}
        onClose={() => setEditingBlock(null)}
        onUpdateBlock={handleUpdateBlock}
        onDeleteBlock={handleDelete}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          DRAWER EDITAR MENU & NAVBAR
         ═══════════════════════════════════════════════════════════════════ */}
      <NavbarEditDrawer
        config={navbarConfig}
        isOpen={isNavbarDrawerOpen}
        onClose={() => setIsNavbarDrawerOpen(false)}
        onUpdateConfig={(newConfig) => {
          setNavbarConfig(newConfig);
          setHasUnsavedChanges(true);
        }}
      />
    </div>
  );
}
