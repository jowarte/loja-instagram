"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import {
  BarChart3, Palette, Type, Link2, Grid3X3, MapPin,
  CalendarDays, UserCog, Settings2, Eye, EyeOff, ArrowLeft,
  Loader2, Monitor, Smartphone, Save, ExternalLink, Plus,
  Trash2, GripVertical, ChevronDown, ChevronUp, Zap, Check,
  Star, Mail, Phone, Globe, Wifi, QrCode, User, X, AlertCircle, Copy,
  Music, Send, MessageCircle, LayoutTemplate, Upload, Image, Video, HelpCircle,
  Share2, Sparkles, Users, Undo2, Redo2, RefreshCw, Lock, ShoppingBag
} from "lucide-react";

import {
  getBioSiteAction, updateBioSiteAction, createServiceAction,
  deleteServiceAction, createProfessionalAction, deleteProfessionalAction,
  getBioSiteStatsAction, applyDefaultServicesAction,
  getBioSiteFlowTriggerDataAction, getBioSiteAdPopupStateAction
} from "../actions";
import { checkBioSitePublishPermissionAction } from "../plans/actions";
import type { BioButton, BioSiteData, EditorTab } from "@/lib/bioflow/types";
import { BioSitePreview } from "./BioSitePreview";
import { TemplatesTab } from "./TemplatesTab";
import { CatalogTab } from "./CatalogTab";
import { AvailabilityTab } from "./AvailabilityTab";
import { LoyaltyTab } from "./LoyaltyTab";
import LeadsTab from "./LeadsTab";
import BookingsTab from "./BookingsTab";
import { OnboardingTour } from "./OnboardingTour";
import { BioIcon } from "@/components/linknabio/BioIcon";
import { IconPickerModal } from "@/components/linknabio/IconPickerModal";
import { ShareBioModal } from "@/components/linknabio/ShareBioModal";
import { ClientBioSitePopup } from "@/components/linknabio/ClientBioSitePopup";
import { FlowTriggerTab } from "./FlowTriggerTab";
import { StoreManagementTab } from "./StoreManagementTab";


const TABS: { id: EditorTab | "leads" | "whatsapp"; icon: React.ElementType; label: string }[] = [
  { id: "stats", icon: BarChart3, label: "Estatísticas" },
  { id: "leads", icon: Users, label: "Clientes" },
  { id: "whatsapp", icon: MessageCircle, label: "WhatsApp" },
  { id: "templates", icon: LayoutTemplate, label: "Templates" },
  { id: "appearance", icon: Palette, label: "Aparência" },
  { id: "titles", icon: Type, label: "Títulos" },
  { id: "buttons", icon: Link2, label: "Botões" },
  { id: "catalog", icon: Grid3X3, label: "Catálogo" },
  { id: "store", icon: ShoppingBag, label: "Gestão Loja" },
  { id: "address", icon: MapPin, label: "Endereço" },
  { id: "agenda", icon: CalendarDays, label: "Agenda" },
  { id: "loyalty", icon: Star, label: "Fidelidade" },
  { id: "access", icon: UserCog, label: "Acesso" },
  { id: "domain", icon: Globe, label: "Domínio" },
  { id: "flow_trigger", icon: Zap, label: "Disparar Fluxo" },
  { id: "settings", icon: Settings2, label: "Config." },
];

const BUTTON_TEMPLATES = [
  { type: "instagram", label: "Instagram", icon: "Instagram", color: "#E1306C" },
  { type: "whatsapp", label: "WhatsApp", icon: "MessageCircle", color: "#25D366" },
  { type: "tiktok", label: "TikTok", icon: "Music", color: "#010101" },
  { type: "facebook", label: "Facebook", icon: "Facebook", color: "#1877F2" },
  { type: "youtube", label: "YouTube", icon: "Youtube", color: "#FF0000" },
  { type: "twitter", label: "X / Twitter", icon: "Twitter", color: "#000000" },
  { type: "linkedin", label: "LinkedIn", icon: "Linkedin", color: "#0A66C2" },
  { type: "telegram", label: "Telegram", icon: "Send", color: "#26A5E4" },
  { type: "google_business", label: "Google Meu Negócio", icon: "BrandGoogleIcon", color: "#4285F4" },
  { type: "google_review", label: "Avaliar no Google", icon: "Star", color: "#4285F4" },
  { type: "site", label: "Site", icon: "Globe", color: "#6366f1" },
  { type: "phone", label: "Ligar", icon: "Phone", color: "#10b981" },
  { type: "email", label: "Email", icon: "Mail", color: "#f59e0b" },
  { type: "schedule", label: "Agendar", icon: "CalendarDays", color: "#8b5cf6" },
  { type: "custom", label: "Personalizado", icon: "Zap", color: "#64748b" },
];

const FONTS = ["Inter", "Poppins", "Roboto", "Montserrat", "Playfair Display", "Space Grotesk"];

export default function BioSiteEditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [site, setSite] = useState<BioSiteData | null>(null);
  const [history, setHistory] = useState<BioSiteData[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [isSupportMode, setIsSupportMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTabState] = useState<EditorTab>("appearance");
  const [tabHistory, setTabHistory] = useState<EditorTab[]>(["appearance"]);

  const setActiveTab = (nextTab: EditorTab) => {
    if (nextTab === activeTab) return;
    setActiveTabState(nextTab);
    setTabHistory((prev) => [...prev, nextTab]);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      window.history.pushState({ editorTab: nextTab }, "", url.toString());
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const initialTab = params.get("tab") as EditorTab | null;
    if (initialTab) {
      setActiveTabState(initialTab);
      setTabHistory([initialTab]);
    }
    const onPopState = () => {
      const p = new URLSearchParams(window.location.search);
      const t = (p.get("tab") as EditorTab | null) || "appearance";
      setActiveTabState(t);
      setTabHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [t]));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const [panelVis, setPanelVis] = useState<Record<string, boolean>>({});
  useEffect(() => {
    fetch("/api/admin/panel-visibility").then((r) => r.json()).then((d) => setPanelVis(d || {})).catch(() => {});
  }, []);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [addingButton, setAddingButton] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState(60);
  const [newServicePrice, setNewServicePrice] = useState(0);
  const [newProfName, setNewProfName] = useState("");
  const [agendaTab, setAgendaTab] = useState<"bookings" | "services" | "professionals" | "availability">("bookings");
  const [uploading, setUploading] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iconPicker, setIconPicker] = useState<{
    isOpen: boolean;
    buttonId: string | null;
    currentIcon: string;
    buttonType: string;
  }>({
    isOpen: false,
    buttonId: null,
    currentIcon: "",
    buttonType: "custom",
  });
  const [trialBlockModal, setTrialBlockModal] = useState<{
    open: boolean;
    data?: {
      planName?: string;
      trialDays?: number;
      upgradeUrl?: string;
      message?: string;
    };
  }>({ open: false });

  // Fluxos do Noé Flow para vincular a botões
  const [botFlows, setBotFlows] = useState<
    Array<{ id: string; title: string; status: number; triggerKeywords: string | null }>
  >([]);
  const [defaultPhone, setDefaultPhone] = useState<string>("55");
  const [loadingFlows, setLoadingFlows] = useState<boolean>(false);

  // Estado da Central de Anúncios & Pop-ups no Editor
  const [adPopupState, setAdPopupState] = useState<any>(null);
  const [isWelcomeArrival, setIsWelcomeArrival] = useState(false);
  const [adExternalTrigger, setAdExternalTrigger] = useState(0);

  // Bloqueio do modo edição para clientes não pagantes (se configurado)
  const [isEditingBlocked, setIsEditingBlocked] = useState(false);
  const [blockedCheckoutUrl, setBlockedCheckoutUrl] = useState("/biosite/planos");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("welcome") === "1" || params.get("welcome") === "true") {
        setIsWelcomeArrival(true);
      }
    }
    if (id) {
      getBioSiteAdPopupStateAction(id).then((res) => {
        if (res?.success) {
          setAdPopupState(res);
        }
      });
    }
  }, [id]);

  // Gatilho de reabertura do pop-up ao trocar de aba no editor
  useEffect(() => {
    if (!adPopupState?.config) return;
    if (adPopupState.config.reopenOnTabChange === false) return;
    const triggerTabs: string[] = adPopupState.config.triggerOnEditorTabs || [
      "appearance",
      "agenda",
      "loyalty",
      "catalog",
      "whatsapp",
      "domain",
    ];
    if (triggerTabs.includes(activeTab)) {
      setAdExternalTrigger((prev) => prev + 1);
    }
  }, [activeTab]);

  const loadBotFlows = useCallback(async () => {
    if (!id) return;
    setLoadingFlows(true);
    try {
      const res = await getBioSiteFlowTriggerDataAction(id);
      if (res.success && res.flows) {
        setBotFlows(res.flows);
      }
      if (res.defaultPhone) {
        setDefaultPhone(res.defaultPhone);
      }
    } catch (err) {
      console.error("Erro ao carregar fluxos no editor de botões:", err);
    } finally {
      setLoadingFlows(false);
    }
  }, [id]);

  useEffect(() => {
    loadBotFlows();

    const handleFocus = () => {
      loadBotFlows();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadBotFlows]);

  const handleSelectFlowForButton = (buttonId: string, flowId: string) => {
    const selectedFlow = botFlows.find((f) => f.id === flowId);
    if (!selectedFlow) return;

    const btn = site?.buttons?.find((b) => b.id === buttonId);
    if (!btn) return;

    let phoneToUse = "";
    if (btn.url && btn.url.includes("wa.me/")) {
      const match = btn.url.match(/wa\.me\/(\d+)/);
      if (match && match[1] && match[1] !== "55") {
        phoneToUse = match[1];
      }
    }
    phoneToUse = phoneToUse || defaultPhone || "55";

    const keyword = selectedFlow.triggerKeywords
      ? selectedFlow.triggerKeywords.split(",")[0].trim()
      : selectedFlow.title || "Quero mais informações";

    const newUrl = `https://wa.me/${phoneToUse}?text=${encodeURIComponent(keyword)}`;

    updateButton(buttonId, {
      url: newUrl,
      flowId: selectedFlow.id,
      flowKeyword: keyword,
    });
  };

  const handleSelectKeywordForButton = (buttonId: string, keyword: string) => {
    const btn = site?.buttons?.find((b) => b.id === buttonId);
    if (!btn) return;

    let phoneToUse = defaultPhone || "55";
    if (btn.url && btn.url.includes("wa.me/")) {
      const match = btn.url.match(/wa\.me\/(\d+)/);
      if (match && match[1]) {
        phoneToUse = match[1];
      }
    }

    const newUrl = `https://wa.me/${phoneToUse}?text=${encodeURIComponent(keyword)}`;

    updateButton(buttonId, {
      url: newUrl,
      flowKeyword: keyword,
    });
  };

  const handleCopyLink = useCallback(async () => {
    if (!site) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";
    const previewQuery = !site.published ? "?preview=1" : "";
    const url = site.customDomain
      ? `https://${site.customDomain.replace(/^https?:\/\//, "")}${previewQuery}`
      : `${origin}/${site.slug}${previewQuery}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {
      console.error(e);
    }
  }, [site]);

  async function handleFileUpload(field: "logoUrl" | "coverImageUrl" | "coverVideoUrl", file: File) {
    setUploading(field);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        updateSite({ [field]: data.url } as any);
        try {
          await updateBioSiteAction(id, { [field]: data.url });
        } catch (saveErr: any) {
          if (saveErr?.message?.includes("Server Action") || saveErr?.message?.includes("not found")) {
            console.warn("Deploy detectado. Recarregando bundle para sincronizar...");
            window.location.reload();
            return;
          }
          throw saveErr;
        }
      } else if (data.error) {
        alert("Erro no upload da imagem: " + data.error);
      }
    } catch (e: any) {
      console.error("Erro no upload:", e);
      if (e?.message?.includes("Server Action") || e?.message?.includes("not found")) {
        alert("O sistema foi atualizado no servidor. Por favor, recarregue a página (pressione F5) para sincronizar.");
      } else {
        alert("Erro ao enviar arquivo: " + (e?.message || "Tente novamente"));
      }
    } finally {
      setUploading(null);
    }
  }

  useEffect(() => {
    loadSite();
  }, [id]);

  useEffect(() => {
    if (site) {
      const completed = localStorage.getItem(`onboarding_completed_${id}`);
      if (!completed) {
        setShowTour(true);
      }
    }
  }, [site, id]);

  async function loadSite() {
    setLoading(true);
    const res = await getBioSiteAction(id);
    if (res.success && res.site) {
      const siteData = res.site as BioSiteData;
      setSite(siteData);
      setHistory([siteData]);
      setHistoryIndex(0);
      setServices((res.site as any).services || []);
      setProfessionals((res.site as any).professionals || []);
      setIsSupportMode(res.isSupportMode || false);
      setIsEditingBlocked(Boolean((res as any).isEditingBlocked));
      if ((res as any).checkoutUrl) {
        setBlockedCheckoutUrl((res as any).checkoutUrl);
      }
    }
    const statsRes = await getBioSiteStatsAction(id);
    if (statsRes.success) setStats(statsRes.stats);
    setLoading(false);
  }

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const targetIndex = historyIndex - 1;
      setHistoryIndex(targetIndex);
      setSite(history[targetIndex]);
    }
  }, [historyIndex, history]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const targetIndex = historyIndex + 1;
      setHistoryIndex(targetIndex);
      setSite(history[targetIndex]);
    }
  }, [historyIndex, history]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isCtrl = e.ctrlKey || e.metaKey;
      if (isCtrl && e.key.toLowerCase() === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if (isCtrl && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleSave = useCallback(async () => {
    if (!site) return;
    setSaving(true);
    await updateBioSiteAction(id, {
      primaryColor: site.primaryColor,
      textColor: site.textColor,
      bgColor: site.bgColor,
      font: site.font,
      logoShape: site.logoShape,
      logoUrl: site.logoUrl || null,
      coverImageUrl: site.coverImageUrl || null,
      coverVideoUrl: site.coverVideoUrl || null,
      businessName: site.businessName || null,
      description: site.description || null,
      address: site.address || null,
      addressBtnText: site.addressBtnText || null,
      addressBgColor: site.addressBgColor || null,
      addressTextColor: site.addressTextColor || null,
      addressBtnColor: site.addressBtnColor || null,
      addressBtnTextColor: site.addressBtnTextColor || null,
      pixBtnColor: site.pixBtnColor || null,
      pixBtnTextColor: site.pixBtnTextColor || null,
      pixVisible: site.pixVisible !== false,
      wifiBtnColor: site.wifiBtnColor || null,
      wifiBtnTextColor: site.wifiBtnTextColor || null,
      wifiVisible: site.wifiVisible !== false,
      agendaBtnColor: site.agendaBtnColor || null,
      agendaBtnTextColor: site.agendaBtnTextColor || null,
      agendaVisible: site.agendaVisible !== false,
      agendaTitleVisible: site.agendaTitleVisible !== false,
      agendaTitle: site.agendaTitle || null,
      agendaBtnText: site.agendaBtnText || null,
      pixType: site.pixType || null,
      pixKey: site.pixKey || null,
      wifiName: site.wifiName || null,
      wifiPassword: site.wifiPassword || null,
      customDomain: site.customDomain || null,
      buttons: site.buttons,
      catalogGroups: site.catalogGroups,
      storeSettings: site.storeSettings as any,
    } as any);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }, [site, id]);

  async function handlePublishToggle() {
    if (!site) return;

    // Se estiver despublicado e o usuário quiser publicar (colocar no ar):
    if (!site.published) {
      const perm = await checkBioSitePublishPermissionAction(id);
      if (perm && !perm.canPublish) {
        if (typeof window !== "undefined") {
          window.open(`/${site.slug}?preview=1`, "_blank", "noopener,noreferrer");
        }
        setTrialBlockModal({
          open: true,
          data: {
            planName: perm.planName || "Modo Teste / Degustação",
            trialDays: perm.trialDays,
            upgradeUrl: perm.upgradeUrl || "/linknabio/pg",
            message: perm.message,
          },
        });
        return;
      }
    }

    const newPublished = !site.published;
    setSite((prev) => prev ? { ...prev, published: newPublished } : prev);
    const res = await updateBioSiteAction(id, { published: newPublished });
    if (res && !res.success) {
      setSite((prev) => prev ? { ...prev, published: site.published } : prev);
      alert(res.error || "Erro ao atualizar status de publicação.");
    }
  }

  function updateSite(partial: Partial<BioSiteData>) {
    setSite((prev) => {
      if (!prev) return prev;
      const nextSite = { ...prev, ...partial };

      setHistory((prevHistory) => {
        const sliced = prevHistory.slice(0, historyIndex + 1);
        if (sliced.length >= 40) sliced.shift();
        return [...sliced, nextSite];
      });
      setHistoryIndex((prevIdx) => Math.min(prevIdx + 1, 39));

      return nextSite;
    });
  }

  function moveButton(index: number, direction: "up" | "down") {
    if (!site || !site.buttons) return;
    const newButtons = [...site.buttons];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newButtons.length) return;

    const temp = newButtons[index];
    newButtons[index] = newButtons[targetIndex];
    newButtons[targetIndex] = temp;

    const reordered = newButtons.map((b, i) => ({ ...b, order: i }));
    updateSite({ buttons: reordered });
  }

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  function handleDragStart(e: React.DragEvent, index: number) {
    const target = e.target as HTMLElement;
    if (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable ||
      target.closest("input, textarea, select, button")
    ) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDrop(index: number) {
    if (draggedIndex === null || draggedIndex === index || !site || !site.buttons) return;
    const newButtons = [...site.buttons];
    const itemToMove = newButtons[draggedIndex];
    newButtons.splice(draggedIndex, 1);
    newButtons.splice(index, 0, itemToMove);

    const reordered = newButtons.map((b, i) => ({ ...b, order: i }));
    updateSite({ buttons: reordered });
    setDraggedIndex(null);
  }

  const handleApplyTemplate = async (templateData: Partial<BioSiteData> & { defaultServices?: any[] }) => {
    const { defaultServices, ...rest } = templateData;
    updateSite(rest);
    setSaving(true);
    
    // Combine current site with new template data to save immediately (including catalogs)
    await updateBioSiteAction(id, { ...site, ...rest } as any);
    
    // If the template has default agenda services, populate them in the database
    if (defaultServices && defaultServices.length > 0) {
      const res = await applyDefaultServicesAction(id, defaultServices);
      if (res.success) {
        // Refresh local services list
        const updated = await getBioSiteAction(id);
        if (updated.success && updated.site) {
          setServices((updated.site as any).services || []);
        }
      }
    }
    
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handlePreviewElementClick = useCallback((type: string, elementId?: string) => {
    setShowMobilePreview(false);
    if (type === "button") {
      setActiveTab("buttons");
      if (elementId) {
        setTimeout(() => {
          const el = document.getElementById(`btn-editor-${elementId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("ring-2", "ring-violet-500", "scale-[1.01]", "bg-violet-950/20");
            setTimeout(() => {
              el.classList.remove("ring-2", "ring-violet-500", "scale-[1.01]", "bg-violet-950/20");
            }, 2000);
          }
        }, 150);
      }
    } else if (type === "catalog") {
      setActiveTab("catalog");
      if (elementId) {
        setTimeout(() => {
          const el = document.getElementById(`catalog-editor-${elementId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("ring-2", "ring-violet-500", "scale-[1.01]", "bg-violet-950/20");
            setTimeout(() => {
              el.classList.remove("ring-2", "ring-violet-500", "scale-[1.01]", "bg-violet-950/20");
            }, 2000);
          }
        }, 150);
      }
    } else if (type === "appearance") {
      setActiveTab("appearance");
    } else if (type === "titles") {
      setActiveTab("titles");
    } else if (type === "agenda") {
      setActiveTab("agenda");
    } else if (type === "loyalty") {
      setActiveTab("loyalty");
    } else if (type === "address") {
      setActiveTab("address");
    } else if (type === "pix" || type === "wifi") {
      setActiveTab("buttons");
    }
  }, []);

  function addButton(template: typeof BUTTON_TEMPLATES[0]) {
    const newBtn: BioButton = {
      id: crypto.randomUUID(),
      type: template.type as any,
      label: template.label,
      icon: template.icon || "Zap",
      url: "",
      display: "full",
      pulse: false,
      visible: true,
      order: (site?.buttons?.length || 0),
    };
    updateSite({ buttons: [...(site?.buttons || []), newBtn] });
    setAddingButton(false);
  }

  function updateButton(btnId: string, partial: Partial<BioButton>) {
    updateSite({
      buttons: site!.buttons.map((b) => b.id === btnId ? { ...b, ...partial } : b),
    });
  }

  function removeButton(btnId: string) {
    updateSite({ buttons: site!.buttons.filter((b) => b.id !== btnId) });
  }

  async function handleAddService() {
    if (!newServiceName.trim()) return;
    const res = await createServiceAction(id, { name: newServiceName, duration: newServiceDuration, price: newServicePrice });
    if (res.success) {
      setServices((prev) => [...prev, res.service]);
      setNewServiceName("");
      setNewServiceDuration(60);
      setNewServicePrice(0);
    }
  }

  async function handleDeleteService(serviceId: string) {
    await deleteServiceAction(serviceId);
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
  }

  async function handleAddProfessional() {
    if (!newProfName.trim()) return;
    const res = await createProfessionalAction(id, { name: newProfName });
    if (res.success) {
      setProfessionals((prev) => [...prev, res.professional]);
      setNewProfName("");
    }
  }

  async function handleDeleteProfessional(profId: string) {
    await deleteProfessionalAction(profId);
    setProfessionals((prev) => prev.filter((p) => p.id !== profId));
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
          </div>
          <span className="text-zinc-500 text-sm">Carregando editor...</span>
        </div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-500">
        <div className="text-center">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 text-zinc-700" />
          <p>Mini-site não encontrado.</p>
          <button onClick={() => router.push("/admin/linknabio")} className="mt-4 text-violet-400 hover:underline text-sm">
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white text-zinc-900 relative">
      {/* ── EDITOR PANEL ─────────────────────────────── */}
      <div className={`flex flex-col lg:flex-row h-full w-full ${activeTab === "loyalty" || activeTab === "store" ? "lg:w-full lg:min-w-[100%]" : "lg:w-[580px] lg:min-w-[580px]"} flex-shrink-0 ${showMobilePreview ? "hidden lg:flex" : "flex"}`}>
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-20 bg-zinc-50 border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-row lg:flex-col items-center py-2 lg:py-4 px-4 lg:px-0 gap-2 lg:gap-1 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto flex-shrink-0">
          {/* Back */}
          <button
            onClick={() => {
              if (tabHistory.length > 1) {
                window.history.back();
              } else {
                window.location.href = "/biosite";
              }
            }}
            className="p-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors mb-0 lg:mb-4 flex-shrink-0"
            title={tabHistory.length > 1 ? "Voltar para aba anterior" : "Voltar para Meus Sites"}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {TABS.filter((tab) => !(tab.id === "whatsapp" && (site as any)?.whatsappEnabled === false) && !(tab.id === "agenda" && panelVis.showBookingsTab === false) && !(tab.id === "loyalty" && panelVis.showFidelityCard === false) && !(tab.id === "flow_trigger" && panelVis.showFlowTriggerTab === false)).map((tab) => {
            const isLoyalty = tab.id === "loyalty";
            const isWhatsApp = tab.id === "whatsapp";
            const isFlowTrigger = tab.id === "flow_trigger";
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => {
                  if (tab.id === "loyalty") {
                    router.push("/fidelidade?tour=1");
                  } else if (tab.id === "whatsapp") {
                    router.push(`/admin/linknabio/${site.id}/whatsapp`);
                  } else {
                    setActiveTab(tab.id);
                  }
                }}
                title={tab.label}
                className={`flex flex-col items-center gap-1 p-2 lg:p-2.5 rounded-2xl w-14 lg:w-16 flex-shrink-0 transition-all ${
                  isLoyalty
                    ? "relative text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-300 shadow-sm animate-pulse"
                    : isWhatsApp
                    ? "text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 shadow-sm"
                    : isFlowTrigger
                    ? activeTab === tab.id
                      ? "bg-fuchsia-50 text-fuchsia-600 border border-fuchsia-300/80 shadow-sm ring-1 ring-fuchsia-400/30"
                      : "text-fuchsia-600 hover:text-fuchsia-700 hover:bg-fuchsia-50/60"
                    : activeTab === tab.id
                    ? "bg-violet-50 text-violet-600 border border-violet-200/60 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100"
                }`}
              >
                <tab.icon className={`w-4 h-4 lg:w-5 lg:h-5 ${isLoyalty ? "text-amber-500" : isWhatsApp ? "text-emerald-500" : isFlowTrigger ? "text-fuchsia-500" : ""}`} />
                <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-wide leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Editor Content */}
        <div className="flex-1 bg-white overflow-y-auto flex flex-col">
          {/* Top Bar */}
          <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-zinc-200 px-4 py-3 flex items-center justify-between gap-2 z-10 min-w-0">
            <div className="min-w-0 shrink">
              <h2 className="text-sm font-bold text-zinc-900 truncate max-w-[110px] sm:max-w-[160px]" title={site.name}>{site.name}</h2>
              <div className="flex items-center gap-1 mt-0.5 min-w-0">
                <p className="text-[10px] sm:text-[11px] text-zinc-500 font-medium truncate max-w-[90px] sm:max-w-[130px]">/biosite/{site.slug}</p>
                <button
                  onClick={handleCopyLink}
                  className="p-1 rounded-md text-zinc-400 hover:text-violet-600 hover:bg-violet-50 transition-colors shrink-0"
                  title={copiedLink ? "Link copiado!" : "Copiar link"}
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <a
                  href={`/${site.slug}${!site.published ? "?preview=1" : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-md text-zinc-400 hover:text-violet-600 hover:bg-violet-50 transition-colors shrink-0"
                  title={!site.published ? "Visualizar prévia em rascunho em nova aba" : "Ver site publicado em nova aba"}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

              {/* Undo / Redo Buttons */}
              <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-xl border border-zinc-200 shrink-0">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                  title="Desfazer alteração (Ctrl+Z)"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                  title="Refazer alteração (Ctrl+Y)"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Share Button */}
              <button
                onClick={() => setShareModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border border-zinc-200 hover:border-violet-300 text-zinc-700 hover:text-violet-600 hover:bg-violet-50/50 transition-all shrink-0"
                title="Compartilhar Link"
              >
                <Share2 className="w-3.5 h-3.5 text-violet-600" />
                <span className="hidden xl:inline">Compartilhar</span>
              </button>

              {/* Tutorial Button */}
              <button
                onClick={() => setShowTour(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border border-zinc-200 hover:border-zinc-300 text-zinc-500 hover:text-zinc-800 transition-all hover:bg-zinc-50 shrink-0"
                title="Ver Tutorial"
              >
                <HelpCircle className="w-3.5 h-3.5 text-zinc-400" />
                <span className="hidden xl:inline">Tutorial</span>
              </button>

              {/* Publish Toggle */}
              <button
                onClick={handlePublishToggle}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  site.published
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/15"
                    : "bg-zinc-100 border border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/50"
                }`}
                title={site.published ? "Site no Ar (Clique para pausar)" : "Site em Rascunho (Clique para publicar)"}
              >
                {site.published ? <><Zap className="w-3 h-3 fill-emerald-600" /> <span className="hidden md:inline">Publicado</span><span className="md:hidden">No ar</span></> : <><EyeOff className="w-3 h-3" /> <span className="hidden md:inline">Rascunho</span><span className="md:hidden">Draft</span></>}
              </button>

              {/* Save Button */}
              <button
                onClick={handleSave}
                disabled={saving}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  saved
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-600"
                    : "bg-violet-600 hover:bg-violet-500 text-white shadow-sm"
                }`}
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>{saved ? "Salvo!" : saving ? "..." : "Salvar"}</span>
              </button>
            </div>

          {/* Tab Content */}
          <div className="flex-1 p-5 space-y-6">
            {isSupportMode && (
              <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-3.5 px-4 flex items-center gap-3 text-indigo-200 text-xs shadow-sm">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 shrink-0">
                  <UserCog className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-indigo-100">Modo Suporte Técnico Ativo</p>
                  <p className="text-[11px] text-indigo-300/80">Você está editando o mini-site deste cliente. Os dados pessoais e agendamentos dos clientes dele estão ocultos por privacidade.</p>
                </div>
              </div>
            )}
            {/* ─── ESTATÍSTICAS ─── */}
            {activeTab === "stats" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Estatísticas</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Total de visitas", value: stats?.total ?? 0, color: "text-cyan-600", bg: "bg-cyan-50 border-cyan-200/60" },
                    { label: "Últimos 30 dias", value: stats?.last30 ?? 0, color: "text-violet-600", bg: "bg-violet-50 border-violet-200/60" },
                    { label: "Mobile", value: stats?.mobile ?? 0, color: "text-amber-600", bg: "bg-amber-50 border-amber-200/60" },
                    { label: "Desktop", value: stats?.desktop ?? 0, color: "text-blue-600", bg: "bg-blue-50 border-blue-200/60" },
                    { label: "Agendamentos", value: stats?.bookings ?? 0, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200/60" },
                  ].map((s) => (
                    <div key={s.label} className={`border ${s.bg} rounded-2xl p-4 shadow-sm`}>
                      <p className="text-zinc-500 text-xs mb-1">{s.label}</p>
                      <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 text-center shadow-sm">
                  <p className="text-zinc-600 text-sm">Compartilhe o link para começar a receber dados.</p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/${site.slug}`);
                    }}
                    className="flex items-center gap-2 mx-auto mt-3 text-violet-600 hover:text-violet-700 text-sm font-bold"
                  >
                    <Copy className="w-4 h-4" />
                    {window.location.origin}/biosite/{site.slug}
                  </button>
                </div>
              </div>
            )}

            {/* ─── LEADS ─── */}
            {activeTab === "leads" && (
              <LeadsTab site={site} onUpdate={loadSite} isSupportMode={isSupportMode} />
            )}

            {/* ─── TEMPLATES ─── */}
            {activeTab === "templates" && (
              <TemplatesTab site={site} onApply={handleApplyTemplate} onNavigateTab={(t) => setActiveTab(t)} />
            )}

            {/* ─── APARÊNCIA ─── */}
            {activeTab === "appearance" && (
              <div className="space-y-6">
                <h3 className="text-base font-black text-zinc-900">Aparência</h3>

                {/* Logo Upload */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700">Logo</p>
                  <div className="flex items-center gap-4">
                    {site.logoUrl ? (
                      <div className={`w-16 h-16 overflow-hidden flex-shrink-0 border-2 border-zinc-200 ${site.logoShape === "square" ? "rounded-2xl" : "rounded-full"}`}>
                        <img src={site.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className={`w-16 h-16 flex items-center justify-center border-2 border-dashed border-zinc-300 flex-shrink-0 ${site.logoShape === "square" ? "rounded-2xl" : "rounded-full"}`}>
                        <Upload className="w-5 h-5 text-zinc-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <label className="flex items-center gap-2 cursor-pointer bg-white hover:bg-zinc-50 border border-zinc-300 hover:border-zinc-400 text-zinc-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm w-fit">
                        <Upload className="w-3.5 h-3.5" />
                        {uploading === "logoUrl" ? "Enviando..." : site.logoUrl ? "Trocar logo" : "Enviar logo"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload("logoUrl", f);
                          }}
                        />
                      </label>
                      {site.logoUrl && (
                        <button
                          onClick={() => updateSite({ logoUrl: null } as any)}
                          className="text-[10px] text-red-500 hover:text-red-600 mt-1.5 transition-colors block"
                        >
                          Remover logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Cover Image Upload */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700">Imagem de fundo/capa</p>
                  {site.coverImageUrl ? (
                    <div className="relative rounded-xl overflow-hidden">
                      <img src={site.coverImageUrl} alt="Capa" className="w-full h-24 object-cover rounded-xl" />
                      <button
                        onClick={() => updateSite({ coverImageUrl: null } as any)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  ) : null}
                  <label className="flex items-center gap-2 cursor-pointer bg-white hover:bg-zinc-50 border border-zinc-300 hover:border-zinc-400 text-zinc-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm w-fit">
                    <Image className="w-3.5 h-3.5" />
                    {uploading === "coverImageUrl" ? "Enviando..." : site.coverImageUrl ? "Trocar imagem" : "Enviar imagem"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload("coverImageUrl", f);
                      }}
                    />
                  </label>
                </div>

                {/* Cover Video Upload */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-3 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700">Vídeo de capa <span className="text-zinc-400 font-normal">(opcional — toca em loop, sem som)</span></p>
                  <p className="text-[10px] text-zinc-500">Se enviar um vídeo, ele substitui a imagem de capa e roda em loop automático (mudo). MP4, WebM ou MOV — até 60s.</p>
                  {site.coverVideoUrl ? (
                    <div className="relative rounded-xl overflow-hidden">
                      <video src={site.coverVideoUrl} className="w-full h-24 object-cover rounded-xl" muted autoPlay loop playsInline />
                      <button
                        onClick={() => updateSite({ coverVideoUrl: null } as any)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  ) : null}
                  <label className="flex items-center gap-2 cursor-pointer bg-white hover:bg-zinc-50 border border-zinc-300 hover:border-zinc-400 text-zinc-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm w-fit">
                    <Video className="w-3.5 h-3.5" />
                    {uploading === "coverVideoUrl" ? "Enviando..." : site.coverVideoUrl ? "Trocar vídeo" : "Enviar vídeo"}
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload("coverVideoUrl", f);
                      }}
                    />
                  </label>
                </div>

                {/* Cores */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700">Cores</p>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: "Cor primária", key: "primaryColor" as const },
                      { label: "Cor do texto", key: "textColor" as const },
                      { label: "Fundo", key: "bgColor" as const },
                    ].map(({ label, key }) => (
                      <div key={key}>
                        <p className="text-xs text-zinc-500 mb-2">{label}</p>
                        <div className="flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 shadow-sm">
                          <input
                            type="color"
                            value={(site as any)[key]}
                            onChange={(e) => updateSite({ [key]: e.target.value })}
                            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                          />
                          <span className="text-xs text-zinc-600 font-mono">{(site as any)[key]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fonte e Tamanho */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700 mb-3">Fonte</p>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {FONTS.map((font) => (
                      <button
                        key={font}
                        onClick={() => updateSite({ font })}
                        className={`py-2.5 px-3 rounded-xl text-sm transition-all border ${
                          site.font === font
                            ? "bg-violet-50 border-violet-300 text-violet-700 font-bold shadow-sm"
                            : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-800 hover:border-zinc-300 shadow-sm"
                        }`}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                  
                  <p className="text-sm font-bold text-zinc-700 mb-3">Tamanho da Fonte</p>
                  <div className="flex gap-2">
                    {[
                      { label: "Pequeno", value: "14px" },
                      { label: "Médio", value: "16px" },
                      { label: "Grande", value: "18px" }
                    ].map((sz) => (
                      <button
                        key={sz.value}
                        onClick={() => updateSite({ fontSize: sz.value })}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-sm transition-all border ${
                          (site.fontSize || "16px") === sz.value
                            ? "bg-violet-50 border-violet-300 text-violet-700 font-bold shadow-sm"
                            : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-800 hover:border-zinc-300 shadow-sm"
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Forma da Logo */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-bold text-zinc-700 mb-3">Formato da logo</p>
                  <div className="flex gap-3">
                    {["circle", "square"].map((shape) => (
                      <button
                        key={shape}
                        onClick={() => updateSite({ logoShape: shape as "circle" | "square" })}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all border ${
                          site.logoShape === shape
                            ? "bg-violet-50 border-violet-300 text-violet-700 shadow-sm"
                            : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-800 hover:border-zinc-300 shadow-sm"
                        }`}
                      >
                        {shape === "circle" ? "⬤  Redondo" : "⬛  Quadrado"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ─── TÍTULOS ─── */}
            {activeTab === "titles" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Títulos e Descrição</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-2">Nome do negócio</label>
                    <input
                      value={site.businessName || ""}
                      onChange={(e) => updateSite({ businessName: e.target.value })}
                      placeholder="Ex: Esmalteria Vip"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-2">Descrição / Bio</label>
                    <textarea
                      value={site.description || ""}
                      onChange={(e) => updateSite({ description: e.target.value })}
                      placeholder="Uma breve descrição do seu negócio..."
                      rows={4}
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 resize-none shadow-sm"
                    />
                  </div>

                  <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-zinc-800">Título do Agendamento</p>
                        <p className="text-[11px] text-zinc-500">Exibir o título acima do botão de agendamento ("Agendamento Online")</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ agendaTitleVisible: site.agendaTitleVisible === false ? true : false })}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${site.agendaTitleVisible !== false ? "bg-emerald-500" : "bg-zinc-300"}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${site.agendaTitleVisible !== false ? "translate-x-5" : "translate-x-0"}`} />
                      </button>
                    </div>

                    {site.agendaTitleVisible !== false && (
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-600 mb-1">Texto do Título</label>
                        <input
                          value={site.agendaTitle ?? "Agendamento Online"}
                          onChange={(e) => updateSite({ agendaTitle: e.target.value })}
                          placeholder="Agendamento Online"
                          className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ─── BOTÕES ─── */}
            {activeTab === "buttons" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-zinc-900">Botões & Links</h3>
                  <button
                    onClick={() => setAddingButton(true)}
                    className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2 px-3.5 rounded-xl transition-colors shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar
                  </button>
                </div>

                {/* Template picker */}
                <AnimatePresence>
                  {addingButton && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 overflow-hidden shadow-md"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-bold text-zinc-700">Escolha um modelo</p>
                        <button onClick={() => setAddingButton(false)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {BUTTON_TEMPLATES.map((t) => (
                          <button
                            key={t.type}
                            onClick={() => addButton(t)}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 hover:border-zinc-300 text-left transition-all group shadow-sm"
                          >
                            <div className="w-6 h-6 rounded-lg flex-shrink-0" style={{ backgroundColor: t.color + "33" }}>
                              <div className="w-full h-full flex items-center justify-center">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                              </div>
                            </div>
                            <span className="text-zinc-600 group-hover:text-zinc-900 text-xs font-bold transition-colors">{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Botões existentes */}
                {site.buttons.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400">
                    <Link2 className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Nenhum botão adicionado ainda.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {site.buttons.map((btn, index) => (
                      <div 
                        key={btn.id} 
                        id={`btn-editor-${btn.id}`} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(index)}
                        className={`bg-zinc-50 border rounded-2xl p-4 space-y-3.5 transition-all duration-300 shadow-sm hover:border-zinc-300 ${
                          draggedIndex === index
                            ? "border-dashed border-violet-500 bg-violet-50/40 opacity-50 scale-[0.98]"
                            : "border-zinc-200"
                        }`}
                      >
                        {/* Header do Card */}
                        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2.5">
                          <div className="flex items-center gap-2">
                            <div className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-zinc-200/80 text-zinc-400 hover:text-zinc-700 transition-colors" title="Clique e arraste para reordenar este botão">
                              <GripVertical className="w-4 h-4" />
                            </div>
                              <div className="w-7 h-7 rounded-xl bg-violet-100 flex items-center justify-center shadow-sm">
                                <BioIcon type={btn.type} icon={btn.icon} size={18} colored={true} />
                              </div>
                            <div>
                              <span className="text-xs font-bold text-zinc-800">
                                {btn.type === "custom" ? "Botão Personalizado" : BUTTON_TEMPLATES.find((t) => t.type === btn.type)?.label || btn.label}
                              </span>
                              <span className={`ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                btn.display === "icon" ? "bg-amber-100 text-amber-700" : "bg-zinc-200 text-zinc-600"
                              }`}>
                                {btn.display === "icon" ? "Só Ícone" : "Completo"}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveButton(index, "up")}
                              disabled={index === 0}
                              className={`p-1.5 rounded-lg transition-colors ${index === 0 ? "text-zinc-200" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60"}`}
                              title="Mover para cima"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveButton(index, "down")}
                              disabled={index === site.buttons.length - 1}
                              className={`p-1.5 rounded-lg transition-colors ${index === site.buttons.length - 1 ? "text-zinc-200" : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60"}`}
                              title="Mover para baixo"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateButton(btn.id, { visible: !btn.visible })}
                              className={`p-1.5 rounded-lg transition-colors ${btn.visible ? "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60" : "text-amber-500 hover:text-amber-600 bg-amber-50"}`}
                              title={btn.visible ? "Ocultar botão" : "Exibir botão"}
                            >
                              {btn.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                            <button 
                              type="button"
                              onClick={() => removeButton(btn.id)} 
                              className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Remover botão"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        
                        {/* Campos de Edição */}
                        <div className="space-y-3">
                          {/* 1. Nome do Botão */}
                          <div>
                            <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                              Nome / Texto do botão <span className="text-violet-600">*</span>
                            </label>
                            <input
                              value={btn.label}
                              onChange={(e) => updateButton(btn.id, { label: e.target.value })}
                              placeholder="Ex: Meu Site Oficial, Fale no WhatsApp, Ver Catálogo..."
                              className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-900 outline-none transition-colors shadow-sm placeholder:text-zinc-400"
                            />
                          </div>

                          {/* 2. Link / URL */}
                          <div>
                            <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                              Link ou URL de destino
                            </label>
                            <input
                              value={btn.url}
                              onChange={(e) => updateButton(btn.id, { url: e.target.value })}
                              placeholder={btn.type === "whatsapp" ? "DDD + Número (ex: 11999999999)" : "https://..."}
                              className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm font-mono"
                            />
                          </div>

                          {/* Seletor & Editor de Fluxo Noé Flow para o Botão de WhatsApp */}
                          {btn.type === "whatsapp" && (() => {
                            const currentFlow =
                              botFlows.find((f) => f.id === btn.flowId) ||
                              botFlows.find((f) => {
                                if (!btn.url || !f.triggerKeywords) return false;
                                const keywords = f.triggerKeywords.split(",").map((k) => k.trim().toLowerCase());
                                return keywords.some((k) => k && btn.url.toLowerCase().includes(encodeURIComponent(k).toLowerCase()));
                              });

                            return (
                              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-50/90 via-fuchsia-50/40 to-white border border-violet-200/90 space-y-2.5 shadow-xs">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-violet-950">
                                    <Zap className="w-3.5 h-3.5 text-violet-600" />
                                    <span>Conectar ao Robô (Noé Flow)</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={loadBotFlows}
                                      disabled={loadingFlows}
                                      className="text-[10px] font-bold text-violet-600 hover:text-violet-800 flex items-center gap-1 transition-colors px-2 py-0.5 rounded-md hover:bg-violet-100/60"
                                      title="Atualizar lista de robôs"
                                    >
                                      <RefreshCw className={`w-3 h-3 ${loadingFlows ? "animate-spin text-violet-600" : ""}`} />
                                      <span>Atualizar ({botFlows.length})</span>
                                    </button>

                                    {currentFlow && (
                                      <a
                                        href={`/bot-flows/${currentFlow.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] font-bold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 flex items-center gap-1 transition-all px-2.5 py-1 rounded-lg shadow-xs"
                                        title="Abrir este fluxo no editor para editar novamente"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>Editar Novamente</span>
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block">
                                    Selecione o fluxo do Noé Flow:
                                  </label>
                                  <select
                                    value={btn.flowId || (currentFlow ? currentFlow.id : "")}
                                    onChange={(e) => handleSelectFlowForButton(btn.id, e.target.value)}
                                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-medium text-zinc-900 outline-none transition-colors shadow-sm cursor-pointer"
                                  >
                                    <option value="">-- Selecione o fluxo desejado ({botFlows.length} disponíveis) --</option>
                                    {botFlows.map((flow) => (
                                      <option key={flow.id} value={flow.id}>
                                        {flow.title || "Fluxo sem nome"} {flow.status === 1 ? "(Ativo)" : "(Pausado)"}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {currentFlow && (
                                  <div className="space-y-2 pt-1">
                                    {currentFlow.triggerKeywords && (
                                      <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-zinc-500 block">
                                          Gatilhos deste robô (clique para escolher a mensagem enviada):
                                        </span>
                                        <div className="flex flex-wrap gap-1">
                                          {currentFlow.triggerKeywords
                                            .split(",")
                                            .map((kw) => kw.trim())
                                            .filter(Boolean)
                                            .map((kw, i) => {
                                              const isSelected =
                                                btn.flowKeyword?.toLowerCase() === kw.toLowerCase() ||
                                                (btn.url && btn.url.toLowerCase().includes(encodeURIComponent(kw.toLowerCase())));
                                              return (
                                                <button
                                                  key={i}
                                                  type="button"
                                                  onClick={() => handleSelectKeywordForButton(btn.id, kw)}
                                                  className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                                                    isSelected
                                                      ? "bg-violet-600 text-white border-violet-600 font-bold shadow-xs"
                                                      : "bg-white hover:bg-violet-50 text-zinc-700 border-zinc-200"
                                                  }`}
                                                  title={`Disparar com gatilho "${kw}"`}
                                                >
                                                  "{kw}"
                                                </button>
                                              );
                                            })}
                                        </div>
                                      </div>
                                    )}

                                    <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1.5 border-t border-violet-200/60">
                                      <div className="flex items-center gap-1.5">
                                        <span
                                          className={`w-2 h-2 rounded-full ${
                                            currentFlow.status === 1 ? "bg-emerald-500" : "bg-amber-400"
                                          }`}
                                        />
                                        <span>Status: <strong className={currentFlow.status === 1 ? "text-emerald-700" : "text-amber-700"}>{currentFlow.status === 1 ? "Ativo" : "Pausado"}</strong></span>
                                      </div>
                                      <a
                                        href={`/bot-flows/${currentFlow.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-violet-700 hover:text-violet-900 font-bold inline-flex items-center gap-1 hover:underline"
                                      >
                                        <span>Editar Novamente</span>
                                        <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* 3. Ícone e Cores */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* Seletor de Ícone */}
                            <div>
                              <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                                Ícone do botão
                              </label>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setIconPicker({
                                    isOpen: true,
                                    buttonId: btn.id,
                                    currentIcon: btn.icon || "",
                                    buttonType: btn.type,
                                  })}
                                  className="flex items-center gap-1.5 bg-white hover:bg-violet-50 border border-zinc-300 hover:border-violet-300 rounded-xl px-2.5 py-2 text-xs font-bold text-zinc-700 hover:text-violet-700 shadow-sm transition-all flex-shrink-0"
                                  title="Abrir seletor de ícones"
                                >
                                  <div className="w-4 h-4 flex items-center justify-center">
                                    <BioIcon type={btn.type} icon={btn.icon} size={16} colored={true} />
                                  </div>
                                  <span>Escolher</span>
                                </button>
                                <input
                                  value={btn.icon || ""}
                                  onChange={(e) => updateButton(btn.id, { icon: e.target.value })}
                                  placeholder="ex: ShoppingCart, Star, Phone..."
                                  className="flex-1 min-w-0 bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                                  title="Digite o nome do ícone ou use o botão Escolher"
                                />
                              </div>
                            </div>

                            {/* Cores (Fundo e Texto) */}
                            <div>
                              <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                                Cores personalizadas
                              </label>
                              <div className="flex gap-2">
                                <div className="flex-1 flex items-center gap-1.5 bg-white border border-zinc-300 rounded-xl p-1 px-2 shadow-sm">
                                  <input 
                                    type="color" 
                                    value={btn.bgColor && btn.bgColor !== "padrão" ? btn.bgColor : (site.primaryColor || "#000000")} 
                                    onChange={(e) => updateButton(btn.id, { bgColor: e.target.value })} 
                                    className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent flex-shrink-0" 
                                  />
                                  <span className="text-[10px] text-zinc-600 truncate flex-1">{btn.bgColor && btn.bgColor !== "padrão" ? btn.bgColor : "Padrão"}</span>
                                  {btn.bgColor && btn.bgColor !== "padrão" && (
                                    <button 
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); updateButton(btn.id, { bgColor: "padrão" }); }} 
                                      className="text-zinc-400 hover:text-red-500 p-0.5"
                                      title="Usar cor padrão do tema"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                                <div className="flex-1 flex items-center gap-1.5 bg-white border border-zinc-300 rounded-xl p-1 px-2 shadow-sm">
                                  <input 
                                    type="color" 
                                    value={btn.textColor && btn.textColor !== "padrão" ? btn.textColor : "#ffffff"} 
                                    onChange={(e) => updateButton(btn.id, { textColor: e.target.value })} 
                                    className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent flex-shrink-0" 
                                  />
                                  <span className="text-[10px] text-zinc-600 truncate flex-1">{btn.textColor && btn.textColor !== "padrão" ? btn.textColor : "Texto"}</span>
                                  {btn.textColor && btn.textColor !== "padrão" && (
                                    <button 
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); updateButton(btn.id, { textColor: "padrão" }); }} 
                                      className="text-zinc-400 hover:text-red-500 p-0.5"
                                      title="Usar cor padrão"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 4. Estilo do Ícone & Efeito Neon */}
                        <div className="space-y-2 pt-2 border-t border-zinc-200/80">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <label className="text-[11px] font-bold text-zinc-700">Estilo do Ícone:</label>
                            <div className="flex gap-1 bg-white border border-zinc-200 p-1 rounded-xl shadow-xs">
                              <button
                                type="button"
                                onClick={() => updateButton(btn.id, { iconColorMode: "colored" })}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                  (btn.iconColorMode || "colored") === "colored"
                                    ? "bg-violet-600 text-white shadow-xs"
                                    : "text-zinc-600 hover:text-zinc-900"
                                }`}
                              >
                                🎨 Colorido Marca
                              </button>
                              <button
                                type="button"
                                onClick={() => updateButton(btn.id, { iconColorMode: "badge" })}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                  btn.iconColorMode === "badge"
                                    ? "bg-violet-600 text-white shadow-xs"
                                    : "text-zinc-600 hover:text-zinc-900"
                                }`}
                              >
                                🛡️ Badge Destacado
                              </button>
                              <button
                                type="button"
                                onClick={() => updateButton(btn.id, { iconColorMode: "monochrome" })}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                  btn.iconColorMode === "monochrome"
                                    ? "bg-violet-600 text-white shadow-xs"
                                    : "text-zinc-600 hover:text-zinc-900"
                                }`}
                              >
                                ⚪ Monocromático
                              </button>
                            </div>
                          </div>

                          {/* 5. Controles de Efeito Neon & Animação */}
                          <div className="flex items-center justify-between bg-zinc-100/70 p-2 rounded-xl border border-zinc-200">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateButton(btn.id, { neon: !btn.neon })}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                                  btn.neon
                                    ? "bg-cyan-500 border-cyan-400 text-black shadow-md shadow-cyan-500/30 font-black animate-pulse"
                                    : "bg-white border-zinc-300 text-zinc-600 hover:text-zinc-900"
                                }`}
                              >
                                ⚡ Borda Neon
                              </button>
                              
                              {btn.neon && (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-zinc-500">Cor Neon:</span>
                                  <div className="flex items-center gap-1">
                                    {[
                                      "#22c55e", // verde
                                      "#a855f7", // roxo
                                      "#ec4899", // rosa
                                      "#06b6d4", // cyan
                                      "#eab308", // amarelo
                                      "#3b82f6", // azul
                                      "#f43f5e", // vermelho
                                    ].map((c) => (
                                      <button
                                        key={c}
                                        type="button"
                                        onClick={() => updateButton(btn.id, { neonColor: c })}
                                        className="w-4 h-4 rounded-full border border-black/20 transition-transform hover:scale-125"
                                        style={{ backgroundColor: c, boxShadow: (btn.neonColor || "#06b6d4") === c ? `0 0 6px ${c}` : undefined }}
                                      />
                                    ))}
                                    <input
                                      type="color"
                                      value={btn.neonColor || "#06b6d4"}
                                      onChange={(e) => updateButton(btn.id, { neonColor: e.target.value })}
                                      className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent"
                                      title="Cor customizada do Neon"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => updateButton(btn.id, { pulse: !btn.pulse })}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1 ${
                                btn.pulse
                                  ? "bg-amber-500 border-amber-500 text-white shadow-sm"
                                  : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900"
                              }`}
                            >
                              ✦ Pulsar
                            </button>
                          </div>
                        </div>

                        {/* 6. Modo de Exibição */}
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, { display: "full" })}
                            className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 ${btn.display === "full" ? "bg-violet-600 border-violet-600 text-white shadow-sm" : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 shadow-sm"}`}
                          >
                            <span className="text-[10px]">▰</span> Botão Completo
                          </button>
                          <button
                            type="button"
                            onClick={() => updateButton(btn.id, { display: "icon" })}
                            className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 ${btn.display === "icon" ? "bg-violet-600 border-violet-600 text-white shadow-sm" : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 shadow-sm"}`}
                          >
                            <span className="text-[10px]">◉</span> Só Ícone
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pix, WiFi e Agenda */}
                <div className="space-y-3 pt-2 border-t border-zinc-200">
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Especiais</p>

                  {/* AGENDA */}
                  <div className={`border rounded-2xl p-4 space-y-3 shadow-sm transition-all ${site.agendaVisible !== false ? "bg-zinc-50 border-zinc-200" : "bg-zinc-100/60 border-zinc-300 opacity-75"}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-violet-600" />
                        <span className="text-sm font-bold text-zinc-900">Agenda / Agendamento</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${site.agendaVisible !== false ? "bg-violet-100 text-violet-700" : "bg-zinc-200 text-zinc-600"}`}>
                          {site.agendaVisible !== false ? "Visível" : "Oculto"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ agendaVisible: site.agendaVisible === false ? true : false })}
                        className={`p-1.5 rounded-lg transition-colors ${site.agendaVisible !== false ? "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60" : "text-amber-500 hover:text-amber-600 bg-amber-50"}`}
                        title={site.agendaVisible !== false ? "Ocultar Agenda no site" : "Exibir Agenda no site"}
                      >
                        {site.agendaVisible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Toggle Exibir Título "Agendamento Online" */}
                    <div className="flex items-center justify-between pt-2 border-t border-zinc-200/60">
                      <div>
                        <p className="text-xs font-bold text-zinc-800">Título ("Agendamento Online")</p>
                        <p className="text-[11px] text-zinc-500">Exibir o título acima do botão</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ agendaTitleVisible: site.agendaTitleVisible === false ? true : false })}
                        className={`p-1.5 rounded-lg transition-colors ${site.agendaTitleVisible !== false ? "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60" : "text-amber-500 hover:text-amber-600 bg-amber-50"}`}
                        title={site.agendaTitleVisible !== false ? "Ocultar Título do Agendamento" : "Exibir Título do Agendamento"}
                      >
                        {site.agendaTitleVisible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>

                    {site.agendaTitleVisible !== false && (
                      <input
                        value={site.agendaTitle ?? "Agendamento Online"}
                        onChange={(e) => updateSite({ agendaTitle: e.target.value })}
                        placeholder="Texto do Título (ex: Agendamento Online)"
                        className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                      />
                    )}

                    <input
                      value={site.agendaBtnText ?? "Agendar Horário"}
                      onChange={(e) => updateSite({ agendaBtnText: e.target.value })}
                      placeholder="Texto do Botão (ex: Agendar Horário)"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />

                    <div className="pt-2">
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores do botão (Fundo / Texto)</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.agendaBtnColor || site.primaryColor || "#7c3aed"} onChange={(e) => updateSite({ agendaBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo Btn</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.agendaBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ agendaBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto Btn</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PIX */}
                  <div className={`border rounded-2xl p-4 space-y-3 shadow-sm transition-all ${site.pixVisible !== false ? "bg-zinc-50 border-zinc-200" : "bg-zinc-100/60 border-zinc-300 opacity-75"}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-bold text-zinc-900">Chave Pix</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${site.pixVisible !== false ? "bg-emerald-100 text-emerald-700" : "bg-zinc-200 text-zinc-600"}`}>
                          {site.pixVisible !== false ? "Visível" : "Oculto"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ pixVisible: site.pixVisible === false ? true : false })}
                        className={`p-1.5 rounded-lg transition-colors ${site.pixVisible !== false ? "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60" : "text-amber-500 hover:text-amber-600 bg-amber-50"}`}
                        title={site.pixVisible !== false ? "Ocultar Pix no site" : "Exibir Pix no site"}
                      >
                        {site.pixVisible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                    <select
                      value={site.pixType || ""}
                      onChange={(e) => updateSite({ pixType: e.target.value })}
                      className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none shadow-sm"
                    >
                      <option value="">Tipo de chave</option>
                      <option value="CPF">CPF</option>
                      <option value="CNPJ">CNPJ</option>
                      <option value="EMAIL">E-mail</option>
                      <option value="TELEFONE">Telefone</option>
                      <option value="ALEATORIA">Chave aleatória</option>
                    </select>
                    <input
                      value={site.pixKey || ""}
                      onChange={(e) => updateSite({ pixKey: e.target.value })}
                      placeholder="Sua chave Pix"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />
                    <div className="pt-2">
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores do botão (Fundo / Texto)</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.pixBtnColor || site.primaryColor || "#10b981"} onChange={(e) => updateSite({ pixBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo Btn</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.pixBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ pixBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto Btn</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WiFi */}
                  <div className={`border rounded-2xl p-4 space-y-3 shadow-sm transition-all ${site.wifiVisible !== false ? "bg-zinc-50 border-zinc-200" : "bg-zinc-100/60 border-zinc-300 opacity-75"}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Wifi className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-bold text-zinc-900">WiFi</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${site.wifiVisible !== false ? "bg-blue-100 text-blue-700" : "bg-zinc-200 text-zinc-600"}`}>
                          {site.wifiVisible !== false ? "Visível" : "Oculto"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ wifiVisible: site.wifiVisible === false ? true : false })}
                        className={`p-1.5 rounded-lg transition-colors ${site.wifiVisible !== false ? "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-200/60" : "text-amber-500 hover:text-amber-600 bg-amber-50"}`}
                        title={site.wifiVisible !== false ? "Ocultar WiFi no site" : "Exibir WiFi no site"}
                      >
                        {site.wifiVisible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>
                    <input
                      value={site.wifiName || ""}
                      onChange={(e) => updateSite({ wifiName: e.target.value })}
                      placeholder="Nome da rede"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />
                    <input
                      value={site.wifiPassword || ""}
                      onChange={(e) => updateSite({ wifiPassword: e.target.value })}
                      placeholder="Senha"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />
                    <div className="pt-2">
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores do botão (Fundo / Texto)</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.wifiBtnColor || site.primaryColor || "#3b82f6"} onChange={(e) => updateSite({ wifiBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo Btn</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.wifiBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ wifiBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto Btn</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* ─── CATÁLOGO ─── */}
            {activeTab === "catalog" && (
              <div className="space-y-4">
                <details open className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-4 text-xs">
                  <summary className="font-black text-emerald-900 cursor-pointer flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-emerald-600" /> Guia Passo a Passo: Como trocar os itens do modelo pelos seus</span>
                    <span className="text-[10px] font-bold text-emerald-700">ocultar/abrir</span>
                  </summary>
                  <div className="mt-3 space-y-2 text-zinc-700">
                    <p><b>1. Produtos abaixo:</b> clique em cada produto de exemplo para trocar a foto, o nome, a categoria e o preço (ou exclua e adicione novos).</p>
                    <p><b>2. Nome, Logo e Frase do topo:</b> <button type="button" onClick={() => setActiveTab("titles")} className="text-emerald-700 font-bold underline cursor-pointer">clique aqui para abrir Títulos</button> ou <button type="button" onClick={() => setActiveTab("appearance")} className="text-emerald-700 font-bold underline cursor-pointer">Aparência</button>.</p>
                    <p><b>3. Banner do Topo, PIX, Frete CEP e Pagamentos:</b> <button type="button" onClick={() => setActiveTab("store")} className="text-emerald-700 font-bold underline cursor-pointer">clique aqui para abrir Gestão Loja → Cupons & Regras</button> (lá você também pode ocultar o banner se preferir).</p>
                    <p><b>4. Finalizar:</b> clique no botão roxo <b>Salvar</b> no topo direito quando terminar!</p>
                  </div>
                </details>
                <CatalogTab site={site} onUpdate={updateSite} />
              </div>
            )}

            {activeTab === "store" && (
              <StoreManagementTab
                bioSiteId={site.id}
                siteName={site.businessName || site.name}
                onCatalogUpdated={(groups) => updateSite({ catalogGroups: groups })}
                onStoreSettingsSaved={(s) => updateSite({ storeSettings: s })}
              />
            )}

            {/* ─── ENDEREÇO ─── */}
            {activeTab === "address" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Endereço</h3>
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-2">Endereço completo</label>
                  <textarea
                    value={site.address || ""}
                    onChange={(e) => updateSite({ address: e.target.value })}
                    placeholder="Rua, número, bairro, cidade..."
                    rows={2}
                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 resize-none mb-4 shadow-sm"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Texto do botão</label>
                      <input
                        value={site.addressBtnText || ""}
                        onChange={(e) => updateSite({ addressBtnText: e.target.value })}
                        placeholder="Como chegar"
                        className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                      />
                    </div>
                    <div>
                      {/* Cor de fundo do bloco */}
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cor de fundo do bloco / Texto</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.addressBgColor || "#ffffff"} onChange={(e) => updateSite({ addressBgColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.addressTextColor || "#000000"} onChange={(e) => updateSite({ addressTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto</span>
                        </div>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores do botão (Fundo / Texto)</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.addressBtnColor || "#e11d48"} onChange={(e) => updateSite({ addressBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo Btn</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.addressBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ addressBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto Btn</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ─── AGENDA ─── */}
            {activeTab === "agenda" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-zinc-900">Agenda</h3>
                  <a
                    href={`/admin/linknabio/${site.id}/whatsapp`}
                    className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-bold border border-emerald-200 transition-colors shadow-sm"
                  >
                    Central do WhatsApp
                  </a>
                </div>

                {/* Link de compartilhamento da Agenda */}
                <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 border border-violet-200 rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-violet-600" />
                    <p className="text-sm font-bold text-zinc-800">Link de Agendamento</p>
                  </div>
                  <p className="text-[11px] text-zinc-500">Envie este link para o cliente agendar direto pelo celular.</p>
                  <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-3 py-2 shadow-sm">
                    <Globe className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                    <span className="text-[11px] text-zinc-600 font-mono flex-1 truncate select-all">
                      {typeof window !== "undefined" ? window.location.origin : ""}/biosite/{site.slug}?agendar=1
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";
                        const base = site.customDomain
                          ? `https://${site.customDomain.replace(/^https?:\/\//, "")}`
                          : `${origin}/${site.slug}`;
                        const url = `${base}?agendar=1`;
                        navigator.clipboard.writeText(url);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-bold rounded-xl shadow-sm transition-all ${
                        copiedLink
                          ? "bg-emerald-600 text-white"
                          : "bg-violet-600 hover:bg-violet-700 text-white"
                      }`}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLink ? "Copiado!" : "Copiar Link"}
                    </button>
                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `Olá! Agende seu horário aqui: ${typeof window !== "undefined" ? window.location.origin : ""}/${site.slug}?agendar=1`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Enviar via WhatsApp
                    </a>
                  </div>
                </div>

                {/* Opções de Exibição no BioSite */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-4 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-zinc-100 pb-3">
                    <Eye className="w-4 h-4 text-violet-600" />
                    <p className="text-xs font-bold text-zinc-900">Exibição da Agenda no BioSite</p>
                  </div>

                  <div className="space-y-3">
                    {/* Toggle Exibir Botão de Agenda */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-zinc-800">Exibir Botão de Agenda</p>
                        <p className="text-[11px] text-zinc-500">Mostra o botão de agendamento principal no mini site</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSite({ agendaVisible: site.agendaVisible === false ? true : false })}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${site.agendaVisible !== false ? "bg-emerald-500" : "bg-zinc-300"}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${site.agendaVisible !== false ? "translate-x-5" : "translate-x-0"}`} />
                      </button>
                    </div>

                    {/* Toggle Exibir Título "Agendamento Online" */}
                    {site.agendaVisible !== false && (
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                        <div>
                          <p className="text-xs font-bold text-zinc-800">Exibir Título ("Agendamento Online")</p>
                          <p className="text-[11px] text-zinc-500">Mostra o título acima do botão de agendamento</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateSite({ agendaTitleVisible: site.agendaTitleVisible === false ? true : false })}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${site.agendaTitleVisible !== false ? "bg-emerald-500" : "bg-zinc-300"}`}
                        >
                          <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${site.agendaTitleVisible !== false ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-1.5 flex-wrap">
                  <button
                    onClick={() => setAgendaTab("bookings")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${agendaTab === "bookings" ? "bg-violet-50 border-violet-200 text-violet-700 shadow-sm" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800 shadow-sm"}`}
                  >
                    Agendamentos
                  </button>
                  <button
                    onClick={() => setAgendaTab("services")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${agendaTab === "services" ? "bg-violet-50 border-violet-200 text-violet-700 shadow-sm" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800 shadow-sm"}`}
                  >
                    Serviços
                  </button>
                  <button
                    onClick={() => setAgendaTab("professionals")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${agendaTab === "professionals" ? "bg-violet-50 border-violet-200 text-violet-700 shadow-sm" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800 shadow-sm"}`}
                  >
                    Profissionais
                  </button>
                  <button
                    onClick={() => setAgendaTab("availability")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${agendaTab === "availability" ? "bg-violet-50 border-violet-200 text-violet-700 shadow-sm" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800 shadow-sm"}`}
                  >
                    Disponibilidade
                  </button>
                </div>

                {agendaTab === "bookings" && (
                  <BookingsTab site={site} onUpdate={loadSite} isSupportMode={isSupportMode} />
                )}

                {agendaTab === "availability" && (
                  <AvailabilityTab professionals={professionals} />
                )}

                {agendaTab === "services" && (
                  <div className="space-y-3">
                    {services.map((sv: any) => (
                      <div key={sv.id} className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                        <div>
                          <p className="text-sm font-bold text-zinc-900">{sv.name}</p>
                          <p className="text-xs text-zinc-500">{sv.duration} min — R$ {sv.price.toFixed(2)}</p>
                        </div>
                        <button onClick={() => handleDeleteService(sv.id)} className="text-zinc-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <div className="bg-zinc-50 border border-dashed border-zinc-300 rounded-2xl p-4 space-y-3">
                      <p className="text-xs font-bold text-zinc-500">Novo serviço</p>
                      <input
                        value={newServiceName}
                        onChange={(e) => setNewServiceName(e.target.value)}
                        placeholder="Nome do serviço"
                        className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-zinc-500 mb-1">Duração (min)</p>
                          <input
                            type="number"
                            value={newServiceDuration}
                            onChange={(e) => setNewServiceDuration(Number(e.target.value))}
                            className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                          />
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 mb-1">Preço (R$)</p>
                          <input
                            type="number"
                            value={newServicePrice}
                            onChange={(e) => setNewServicePrice(Number(e.target.value))}
                            step="0.01"
                            className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                          />
                        </div>
                      </div>
                      <button
                        onClick={handleAddService}
                        className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5 inline mr-1" />
                        Adicionar serviço
                      </button>
                    </div>
                    
                    <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-3 shadow-sm mt-4">
                      <h4 className="text-xs font-bold text-zinc-700">Aparência e Textos do Agendamento</h4>
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-500 mb-1">Texto do Botão</label>
                          <input
                            type="text"
                            value={site.agendaBtnText ?? "Agendar Horário"}
                            onChange={(e) => updateSite({ agendaBtnText: e.target.value })}
                            placeholder="Agendar Horário"
                            className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-800 outline-none shadow-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores (Fundo / Texto)</label>
                          <div className="flex gap-2">
                            <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                              <input type="color" value={site.agendaBtnColor || site.primaryColor || "#7c3aed"} onChange={(e) => updateSite({ agendaBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                              <span className="text-xs text-zinc-600">Fundo Btn</span>
                            </div>
                            <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                              <input type="color" value={site.agendaBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ agendaBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                              <span className="text-xs text-zinc-600">Texto Btn</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {agendaTab === "professionals" && (
                  <div className="space-y-3">
                    {professionals.map((pr: any) => (
                      <div key={pr.id} className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-700 font-black text-sm">
                            {pr.name[0]?.toUpperCase()}
                          </div>
                          <p className="text-sm font-bold text-zinc-900">{pr.name}</p>
                        </div>
                        <button onClick={() => handleDeleteProfessional(pr.id)} className="text-zinc-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <div className="bg-zinc-50 border border-dashed border-zinc-300 rounded-2xl p-4 space-y-3">
                      <p className="text-xs font-bold text-zinc-500">Novo profissional</p>
                      <div className="flex gap-2">
                        <input
                          value={newProfName}
                          onChange={(e) => setNewProfName(e.target.value)}
                          placeholder="Nome"
                          className="flex-1 bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                        />
                        <button
                          onClick={handleAddProfessional}
                          className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}



            {/* ─── FIDELIDADE ─── */}
            {activeTab === "loyalty" && (
              <div className="space-y-4">
                <LoyaltyTab bioSiteId={id} onUpdate={updateSite} />
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-3 shadow-sm">
                  <h4 className="text-sm font-bold text-zinc-700">Aparência do Botão</h4>
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-500 mb-1">Cores (Fundo / Texto)</label>
                      <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.loyaltyBtnColor || "#f59e0b"} onChange={(e) => updateSite({ loyaltyBtnColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Fundo Btn</span>
                        </div>
                        <div className="flex-1 flex items-center gap-2 bg-white border border-zinc-300 rounded-xl p-2 px-3 shadow-sm">
                          <input type="color" value={site.loyaltyBtnTextColor || "#ffffff"} onChange={(e) => updateSite({ loyaltyBtnTextColor: e.target.value })} className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent" />
                          <span className="text-xs text-zinc-600">Texto Btn</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ─── ACESSO ─── */}
            {activeTab === "access" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Acesso do Cliente</h3>
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-3 shadow-sm">
                  <p className="text-sm text-zinc-500">Conceda acesso ao painel para seu cliente gerenciar a agenda e ver estatísticas.</p>
                  <input
                    placeholder="email@cliente.com"
                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                  />
                  <button className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm">
                    Liberar acesso
                  </button>
                </div>
              </div>
            )}

            {/* ─── CONFIG ─── */}
            {activeTab === "settings" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Configurações</h3>
                
                {/* Link público & Compartilhamento */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-zinc-800">Link público</p>
                      <p className="text-xs text-zinc-500">Compartilhe e divulgue seu mini-site</p>
                    </div>
                    <span className="text-[11px] font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full border border-violet-200/60">
                      Online
                    </span>
                  </div>

                  {/* Campo de link com copiar e abrir */}
                  <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 shadow-sm focus-within:border-violet-500 transition-colors">
                    <Globe className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                    <span className="text-xs text-zinc-700 font-medium flex-1 truncate select-all">
                      {typeof window !== "undefined" ? window.location.origin : ""}/biosite/{site.slug}
                    </span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={handleCopyLink}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          copiedLink
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200/60"
                        }`}
                        title="Copiar link"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? "Copiado!" : "Copiar"}</span>
                      </button>
                      <a
                        href={`/${site.slug}`}
                        target="_blank"
                        className="p-1.5 text-zinc-400 hover:text-violet-600 hover:bg-zinc-100 rounded-lg transition-colors"
                        title="Abrir em nova aba"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Botões de Ação Direta */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      onClick={() => setShareModalOpen(true)}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      Compartilhar Link
                    </button>

                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `Olá! Acesse meu Link na Bio: ${typeof window !== "undefined" ? window.location.origin : ""}/${site.slug}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Enviar no WhatsApp
                    </a>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-bold text-red-500 mb-1">Zona de perigo</p>
                  <p className="text-xs text-zinc-500 mb-4">Esta ação não pode ser desfeita.</p>
                  <button
                    onClick={() => router.push("/admin/linknabio")}
                    className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-bold transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Deletar este mini-site
                  </button>
                </div>
              </div>
            )}

            {/* ─── DOMÍNIO ─── */}
            {activeTab === "domain" && (
              <div className="space-y-5">
                <h3 className="text-base font-black text-zinc-900">Domínio Próprio</h3>
                
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-2">Seu Domínio Personalizado</label>
                    <input
                      value={site.customDomain || ""}
                      onChange={(e) => updateSite({ customDomain: e.target.value } as any)}
                      placeholder="ex: meudominio.com.br"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 shadow-sm"
                    />
                    <p className="text-[11px] text-zinc-500 mt-2">
                      Use sem "https://" ou "www". Exemplo: <strong>seusite.com.br</strong>
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm space-y-3">
                  <h4 className="text-sm font-bold text-blue-700">Como configurar seu domínio:</h4>
                  <p className="text-xs text-blue-600/80 leading-relaxed">
                    Para que seu domínio próprio funcione, você precisa acessar o painel de configurações do seu provedor de domínio (Registro.br, GoDaddy, HostGator, etc) e adicionar os seguintes apontamentos DNS:
                  </p>
                  <div className="bg-white/60 border border-blue-100 rounded-xl p-3">
                    <p className="text-xs font-bold text-zinc-700 mb-1">Apontamento Tipo CNAME</p>
                    <div className="grid grid-cols-2 gap-2 text-xs text-zinc-600 font-mono">
                      <div><span className="font-bold">Nome/Host:</span> www</div>
                      <div><span className="font-bold">Valor/Destino:</span> cname.seuservidor.com.br</div>
                    </div>
                  </div>
                  <div className="bg-white/60 border border-blue-100 rounded-xl p-3">
                    <p className="text-xs font-bold text-zinc-700 mb-1">Apontamento Tipo A</p>
                    <div className="grid grid-cols-2 gap-2 text-xs text-zinc-600 font-mono">
                      <div><span className="font-bold">Nome/Host:</span> @ (ou vazio)</div>
                      <div><span className="font-bold">Valor/Destino:</span> 1.2.3.4 (IP)</div>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600/80 mt-2">
                    <AlertCircle className="w-3.5 h-3.5 inline mr-1" />
                    <strong>Atenção:</strong> A propagação do DNS pode levar até 24 horas para funcionar.
                  </p>
                </div>
              </div>
            )}

            {/* ─── DISPARAR FLUXO ─── */}
            {activeTab === "flow_trigger" && (
              <FlowTriggerTab site={site} updateSite={updateSite} onSave={handleSave} />
            )}
          </div>
        </div>
      </div>

      {/* ── PREVIEW PANEL ─────────────────────────── */}
      <div className={`flex-1 bg-zinc-50 border-l border-zinc-200 flex-col overflow-hidden ${activeTab === "loyalty" || activeTab === "store" ? "hidden" : showMobilePreview ? "flex" : "hidden lg:flex"}`}>
        {/* Preview Controls */}
        <div className="h-14 border-b border-zinc-200 flex items-center justify-between px-6 bg-white">
          <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Preview ao vivo</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-zinc-600 hover:text-violet-600 hover:bg-zinc-100 transition-all border border-zinc-200"
              title="Copiar link público"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="text-[11px] hidden sm:inline">{copiedLink ? "Copiado!" : "Copiar"}</span>
            </button>
            <button
              onClick={() => setShareModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-zinc-600 hover:text-violet-600 hover:bg-zinc-100 transition-all border border-zinc-200"
              title="Compartilhar link"
            >
              <Share2 className="w-3.5 h-3.5 text-violet-600" />
              <span className="text-[11px] hidden sm:inline">Compartilhar</span>
            </button>
            <div className="h-4 w-px bg-zinc-200 mx-0.5" />
            <button
              onClick={() => setPreviewDevice("mobile")}
              className={`p-2 rounded-xl transition-all ${previewDevice === "mobile" ? "bg-zinc-200 text-zinc-900 font-bold" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100"}`}
              title="Visualização Celular"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPreviewDevice("desktop")}
              className={`p-2 rounded-xl transition-all ${previewDevice === "desktop" ? "bg-zinc-200 text-zinc-900 font-bold" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100"}`}
              title="Visualização Desktop"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <a
              href={`/${site.slug}`}
              target="_blank"
              title="Abrir página em nova aba"
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-800 transition-all hover:bg-zinc-100"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Preview Frame */}
        <div className="flex-1 flex items-center justify-center overflow-auto p-8 bg-zinc-100/50">
          {previewDevice === "mobile" ? (
            <div className="relative" style={{ width: 375, height: "min(700px, calc(100vh - 120px))" }}>
              {/* Phone Shell */}
              <div className="absolute inset-0 rounded-[40px] border-[10px] border-zinc-800 shadow-2xl shadow-zinc-300 overflow-hidden bg-white">
                <div className="w-full h-full overflow-y-auto">
                  <BioSitePreview site={site} services={services} professionals={professionals} onElementClick={handlePreviewElementClick} />
                </div>
              </div>
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-zinc-800 rounded-b-2xl z-10" />
            </div>
          ) : (
            <div className="w-full max-w-2xl bg-white rounded-2xl border border-zinc-200 shadow-lg overflow-y-auto" style={{ maxHeight: "600px" }}>
              <BioSitePreview site={site} services={services} professionals={professionals} onElementClick={handlePreviewElementClick} />
            </div>
          )}
        </div>
      </div>

      {/* Floating Mobile Toggle Preview Button */}
      <button
        onClick={() => setShowMobilePreview(!showMobilePreview)}
        className={`lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold px-5 py-3 rounded-full shadow-2xl shadow-violet-950/50 transition-all border border-violet-500/30 active:scale-95 ${activeTab === "loyalty" || activeTab === "store" ? "hidden" : ""}`}
      >
        {showMobilePreview ? (
          <>
            <ChevronDown className="w-4 h-4 rotate-90" />
            Voltar ao Editor
          </>
        ) : (
          <>
            <Eye className="w-4 h-4" />
            Ver Preview
          </>
        )}
      </button>

      <OnboardingTour
        siteId={id}
        onChangeTab={setActiveTab}
        onChangeAgendaTab={setAgendaTab}
        isOpen={showTour}
        onClose={() => setShowTour(false)}
      />

      <ShareBioModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        siteName={site.businessName || site.name}
        slug={site.slug}
        customDomain={site.customDomain}
        logoUrl={site.logoUrl}
        isPublished={site.published}
      />

      {/* Modal de Escolha de Ícone */}
      <IconPickerModal
        isOpen={iconPicker.isOpen}
        onClose={() => setIconPicker((prev) => ({ ...prev, isOpen: false }))}
        currentIcon={iconPicker.currentIcon}
        buttonType={iconPicker.buttonType}
        onSelectIcon={(newIcon) => {
          if (iconPicker.buttonId) {
            updateButton(iconPicker.buttonId, { icon: newIcon, iconColorMode: "colored" });
          }
        }}
      />

      {/* ─── Modal de Bloqueio de Publicação / Modo Teste ─── */}
      <AnimatePresence>
        {trialBlockModal.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4"
            onClick={() => setTrialBlockModal({ open: false })}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-zinc-950 border border-amber-500/30 rounded-3xl p-6 shadow-2xl shadow-amber-500/10 text-center relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl" />

              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Sparkles className="w-7 h-7" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
                Modo Demonstração & Teste
              </span>

              <h3 className="text-xl font-black text-white mb-2">
                Publicação Bloqueada no Teste
              </h3>

              <p className="text-zinc-400 text-xs leading-relaxed mb-6">
                Você pode <strong>criar, editar, adicionar catálogo, testar o Clube de Fidelidade e pré-visualizar</strong> seu Mini-Site à vontade! Para <strong>publicar na internet e colocar seu link no ar</strong>, assine um plano ativo.
              </p>

              <div className="space-y-2.5">
                <a
                  href={trialBlockModal.data?.upgradeUrl || "/linknabio/pg"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-orange-500 to-violet-600 hover:from-amber-400 hover:to-violet-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02]"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  Assinar e Desbloquear Publicação
                </a>

                <button
                  onClick={() => setTrialBlockModal({ open: false })}
                  className="w-full py-3 text-xs font-bold text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Continuar Editando e Visualizando
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Central de Anúncios & Pop-up de Conversão / Checkout no Admin do BioSite ─── */}
      {adPopupState?.config &&
        adPopupState.eligibleByAudience &&
        adPopupState.config.showInSiteEditor !== false && (
          <ClientBioSitePopup
            slug={site?.slug || adPopupState.slug || ""}
            siteName={site?.businessName || site?.name || adPopupState.siteName || "Meu Mini-Site"}
            userEmail={adPopupState.userEmail || ""}
            config={adPopupState.config}
            isWelcome={isWelcomeArrival}
            externalOpenTrigger={adExternalTrigger}
          />
        )}

      {/* ─── BLOQUEIO DO MODO EDIÇÃO PARA CLIENTES NÃO PAGANTES ─── */}
      {isEditingBlocked && (
        <div className="fixed inset-0 z-[99999] bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-pink-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-fuchsia-600/20 to-pink-600/20 border border-pink-500/30 text-pink-400 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 text-[10px] font-black uppercase tracking-wider">
              🔒 MODO EDIÇÃO BLOQUEADO
            </span>
            <h3 className="text-xl font-black text-white">
              Conclua sua assinatura para editar
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">
              Seu mini-site já foi gerado e está pronto para visualização na internet! Para desbloquear o modo de edição, alterar fotos, adicionar novos produtos e ativar ferramentas exclusivas, conclua a ativação do seu plano.
            </p>
            <div className="pt-2 flex flex-col gap-2.5">
              <a
                href={blockedCheckoutUrl || "/biosite/planos"}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-pink-500/20 transition-transform active:scale-95 text-center"
              >
                Finalizar Compra / Desbloquear Edição
              </a>
              {site?.slug && (
                <a
                  href={`/${site.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs transition-colors text-center"
                >
                  Abrir Meu Mini-Site Pronto
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

