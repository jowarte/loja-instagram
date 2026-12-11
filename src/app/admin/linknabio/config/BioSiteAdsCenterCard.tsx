"use client";

import React, { useState, useEffect } from "react";
import {
  Megaphone,
  Settings,
  Eye,
  Check,
  Loader2,
  X,
  Clock,
  Layers,
  Sparkles,
  Plus,
  Trash2,
  Star,
  MessageCircle,
  Lock,
  Unlock,
  RotateCcw,
  Upload,
  Video,
  Image as ImageIcon,
  ShieldAlert,
  MousePointerClick,
  LogIn,
} from "lucide-react";
import {
  BioOnboardingConfig,
  DEFAULT_ONBOARDING_CONFIG,
  PopupCheckoutButton,
} from "@/lib/bioflow/onboardingConfig";
import {
  getOnboardingAdminConfigAction,
  saveOnboardingAdminConfigAction,
} from "./onboardingActions";
import { ClientBioSitePopup } from "@/components/linknabio/ClientBioSitePopup";

const EDITOR_TABS_OPTIONS = [
  { id: "appearance", label: "Aparência" },
  { id: "buttons", label: "Botões" },
  { id: "catalog", label: "Catálogo" },
  { id: "agenda", label: "Agenda Online" },
  { id: "loyalty", label: "Clube Fidelidade" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "domain", label: "Domínio" },
  { id: "leads", label: "Clientes" },
];

export function BioSiteAdsCenterCard() {
  const [config, setConfig] = useState<BioOnboardingConfig>(DEFAULT_ONBOARDING_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLiveTestOpen, setIsLiveTestOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"placements" | "timing" | "creative">("placements");

  useEffect(() => {
    getOnboardingAdminConfigAction().then((res) => {
      if (res.success && res.config) {
        setConfig({ ...DEFAULT_ONBOARDING_CONFIG, ...res.config });
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await saveOnboardingAdminConfigAction(config);
      if (res.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(res.error || "Erro ao salvar configurações da Central de Anúncios.");
      }
    } catch (err: any) {
      setError(err?.message || "Erro inesperado ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const toggleEditorTabTrigger = (tabId: string) => {
    const current = config.triggerOnEditorTabs || [
      "appearance",
      "agenda",
      "loyalty",
      "catalog",
      "whatsapp",
      "domain",
    ];
    const next = current.includes(tabId)
      ? current.filter((t) => t !== tabId)
      : [...current, tabId];
    setConfig({ ...config, triggerOnEditorTabs: next });
  };

  const currentButtons: PopupCheckoutButton[] =
    config.checkoutButtons && config.checkoutButtons.length > 0
      ? config.checkoutButtons.slice(0, 4)
      : [
          {
            id: "btn-1",
            text: config.checkoutButtonText || "Publicar meu Mini-Site",
            subtext: "Acesso imediato à sua máquina de vendas",
            url: config.checkoutUrl || "/biosite/planos",
            isHighlighted: true,
            badgeText: "MAIS VENDIDO",
            styleType: "primary",
          },
        ];

  const handleAddButton = () => {
    if (currentButtons.length >= 4) return;
    const newIdx = currentButtons.length + 1;
    const newBtn: PopupCheckoutButton = {
      id: `btn-${Date.now()}`,
      text: newIdx === 2 ? "Plano Anual (Economize 50%)" : `Opção de Plano ${newIdx}`,
      subtext: newIdx === 2 ? "12x de R$ 19,70 • 2 meses grátis" : "Liberação imediata no painel",
      url: "/biosite/planos",
      isHighlighted: newIdx === 2,
      badgeText: newIdx === 2 ? "MELHOR VALOR" : "OFERTA",
      styleType: newIdx === 2 ? "annual_gold" : "secondary",
    };
    const updated = [...currentButtons, newBtn];
    setConfig({
      ...config,
      checkoutButtons: updated,
      checkoutUrl: updated[0].url,
      checkoutButtonText: updated[0].text,
    });
  };

  const handleRemoveButton = (idxToRemove: number) => {
    if (currentButtons.length <= 1) return;
    const updated = currentButtons.filter((_, idx) => idx !== idxToRemove);
    setConfig({
      ...config,
      checkoutButtons: updated,
      checkoutUrl: updated[0].url,
      checkoutButtonText: updated[0].text,
    });
  };

  const handleUpdateButton = (
    index: number,
    field: keyof PopupCheckoutButton,
    val: any
  ) => {
    const updated = currentButtons.map((btn, idx) =>
      idx === index ? { ...btn, [field]: val } : btn
    );
    setConfig({
      ...config,
      checkoutButtons: updated,
      checkoutUrl: updated[0].url,
      checkoutButtonText: updated[0].text,
    });
  };

  const handleMediaUpload = async (file: File) => {
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data?.url) {
        setConfig({
          ...config,
          popupMediaUrl: data.url,
          popupMediaType: file.type.startsWith("video/") ? "video" : "image",
        });
      }
    } catch (e) {
      console.error("Erro ao enviar mídia:", e);
    } finally {
      setUploadingMedia(false);
    }
  };

  return (
    <>
      {/* ─── CARD NO PAINEL DE INTEGRAÇÕES / CONFIGURAÇÕES ─── */}
      <div className="bg-zinc-900/50 border border-zinc-800 hover:border-amber-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-amber-500/10 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500/20 to-fuchsia-600/20 flex items-center justify-center border border-amber-500/30">
              <Megaphone className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
              Conversão & Pop-up
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mb-2">
            Central de Anúncios (Bio Site)
          </h2>

          <p className="text-sm text-zinc-400 mb-6">
            Configure o pop-up de compra dentro do Admin do Bio Site, onde ele aparece, tempo de permanência para liberar o botão "X", reabertura automática e auto-login.
          </p>

          <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 mb-6 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span>Auto-Login no Admin:</span>
              <span className="text-emerald-400 font-bold">
                {config.autoRedirectToAdminOnRegister !== false ? "Ativo (Direto ao Painel)" : "Desativado"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Liberar Botão "X":</span>
              <span className="text-amber-300 font-bold">
                {config.allowClosePopup === false
                  ? "Bloqueado (Sem X)"
                  : `${config.closeButtonDelaySeconds ?? 5}s de permanência`}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Reabertura Automática:</span>
              <span className="text-fuchsia-400 font-bold">
                {(config.reopenAfterCloseSeconds ?? 60) > 0
                  ? `A cada ${config.reopenAfterCloseSeconds ?? 60}s`
                  : "Apenas ao trocar aba"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Locais Ativos:</span>
              <span className="text-zinc-200 font-bold">
                {[
                  config.showInSiteEditor !== false && "Editor",
                  config.showInSitesDashboard !== false && "Painel",
                  config.showInPublicPreview !== false && "BioSite",
                ]
                  .filter(Boolean)
                  .join(" • ") || "Nenhum"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-fuchsia-600 hover:opacity-95 text-white text-xs font-bold shadow-md transition-all"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Gerenciar Anúncios</span>
            </button>

            <button
              type="button"
              onClick={() => setIsLiveTestOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 transition-colors"
              title="Testar o Pop-up com timer do X agora"
            >
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              <span>Testar Pop-up</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── MODAL DA CENTRAL DE ANÚNCIOS DO BIO SITE ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl my-8">
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Central de Anúncios & Pop-ups do Bio Site
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Controle onde o pop-up aparece, tempo para liberar o botão "X", reabertura e auto-login no painel.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navegação de Abas */}
            <div className="flex border-b border-zinc-800 bg-zinc-900/30 px-6 pt-3 gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab("placements")}
                className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === "placements"
                    ? "border-amber-400 text-amber-300"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>1. Onde Aparece & Auto-Login</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("timing")}
                className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === "timing"
                    ? "border-amber-400 text-amber-300"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>2. Tempo de Permanência & Botão "X"</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("creative")}
                className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === "creative"
                    ? "border-amber-400 text-amber-300"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>3. Criativo, Mídia & Botões de Compra</span>
              </button>
            </div>

            {/* Corpo do Formulário */}
            <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* ━━━ ABA 1: ONDE APARECE & AUTO-LOGIN ━━━ */}
              {activeTab === "placements" && (
                <div className="space-y-5">
                  {/* Auto-login após cadastro */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-zinc-900 border border-emerald-500/30 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <LogIn className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-bold text-white">
                          Manter Logado e Abrir Admin do Bio Site após Cadastro
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        Quando o cliente cadastrar e-mail e senha no gerador (/biosite/pg ou /biosite/criar), ele já entra autenticado direto no Editor Admin do Bio Site dele com o pop-up de compra aberto.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.autoRedirectToAdminOnRegister !== false}
                      onChange={(e) =>
                        setConfig({ ...config, autoRedirectToAdminOnRegister: e.target.checked })
                      }
                      className="w-5 h-5 accent-emerald-500 rounded cursor-pointer shrink-0"
                    />
                  </div>

                  {/* Locais onde o anúncio pop-up aparece */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                      Em quais telas do Bio Site o Pop-up deve aparecer?
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 cursor-pointer flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">Editor do Bio Site</span>
                          <input
                            type="checkbox"
                            checked={config.showInSiteEditor !== false}
                            onChange={(e) =>
                              setConfig({ ...config, showInSiteEditor: e.target.checked })
                            }
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          Aparece dentro de <code>/admin/linknabio/[id]</code> enquanto o cliente edita o site.
                        </p>
                      </label>

                      <label className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 cursor-pointer flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">Painel Geral (/biosite)</span>
                          <input
                            type="checkbox"
                            checked={config.showInSitesDashboard !== false}
                            onChange={(e) =>
                              setConfig({ ...config, showInSitesDashboard: e.target.checked })
                            }
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          Aparece na lista de mini-sites do cliente em <code>/biosite</code>.
                        </p>
                      </label>

                      <label className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 cursor-pointer flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">Página do Mini-Site</span>
                          <input
                            type="checkbox"
                            checked={config.showInPublicPreview !== false}
                            onChange={(e) =>
                              setConfig({ ...config, showInPublicPreview: e.target.checked })
                            }
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          Aparece quando o cliente abre <code>/biosite/[slug]</code> no modo teste.
                        </p>
                      </label>
                    </div>
                  </div>

                  {/* Abas do editor que disparam o pop-up */}
                  <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <MousePointerClick className="w-3.5 h-3.5 text-amber-400" />
                          <span>Disparar Pop-up ao clicar nas Abas do Editor</span>
                        </h4>
                        <p className="text-[11px] text-zinc-400">
                          Se o cliente fechar o pop-up, ele reabre ao tentar acessar estas ferramentas do editor:
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.reopenOnTabChange !== false}
                        onChange={(e) =>
                          setConfig({ ...config, reopenOnTabChange: e.target.checked })
                        }
                        className="w-4 h-4 accent-amber-500 rounded"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {EDITOR_TABS_OPTIONS.map((tab) => {
                        const selected = (
                          config.triggerOnEditorTabs || [
                            "appearance",
                            "agenda",
                            "loyalty",
                            "catalog",
                            "whatsapp",
                            "domain",
                          ]
                        ).includes(tab.id);
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => toggleEditorTabTrigger(tab.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              selected
                                ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                                : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            {selected ? "✓ " : "+ "}
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Público-Alvo */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                      Para quem o Pop-up de Compra deve aparecer?
                    </label>
                    <select
                      value={config.targetAudience || "unpaid_leads"}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          targetAudience: e.target.value as
                            | "unpaid_leads"
                            | "all_clients"
                            | "everyone",
                        })
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-amber-500"
                    >
                      <option value="unpaid_leads">
                        🎯 Apenas Cadastros Grátis / Leads que ainda NÃO finalizaram a compra (Recomendado)
                      </option>
                      <option value="all_clients">
                        👥 Todos os Clientes do Bio Site (Ocultar apenas para Super Admin)
                      </option>
                      <option value="everyone">
                        🌐 Todos os Usuários (Incluindo Super Admin para Testes)
                      </option>
                    </select>
                  </div>
                </div>
              )}

              {/* ━━━ ABA 2: TEMPO DE PERMANÊNCIA, BOTÃO X & RECORRÊNCIA ━━━ */}
              {activeTab === "timing" && (
                <div className="space-y-5">
                  {/* Permitir Fechar no X vs Hard Paywall */}
                  <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {config.allowClosePopup !== false ? (
                          <Unlock className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Lock className="w-4 h-4 text-rose-400" />
                        )}
                        <span className="text-sm font-bold text-white">
                          Permitir fechar o Pop-up pelo botão "X"
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        Se desmarcado, o pop-up funcionará como um bloqueio total (sem botão X), exigindo que o cliente escolha um plano para continuar.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.allowClosePopup !== false}
                      onChange={(e) =>
                        setConfig({ ...config, allowClosePopup: e.target.checked })
                      }
                      className="w-5 h-5 accent-amber-500 rounded cursor-pointer shrink-0"
                    />
                  </div>

                  {/* Tempo de permanência obrigatório para liberar o X */}
                  {config.allowClosePopup !== false && (
                    <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/25 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                          ⏳ Tempo de Permanência para Liberar o Botão "X" (Segundos)
                        </label>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black">
                          {config.closeButtonDelaySeconds ?? 5} segundos
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        step={1}
                        value={config.closeButtonDelaySeconds ?? 5}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            closeButtonDelaySeconds: Number(e.target.value),
                          })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                      <p className="text-[11px] text-zinc-400">
                        Durante esses segundos, o canto superior direito mostra um contador regressivo (ex: <code>5s... 4s...</code>) antes de exibir o botão <strong>X</strong> para fechar. Use <code>0</code> para liberar imediatamente.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Delay inicial */}
                    <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                      <label className="text-xs font-bold text-zinc-200 block">
                        Delay Inicial para Abrir o Pop-up (Segundos)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={config.initialDelaySeconds ?? 0}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            initialDelaySeconds: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-amber-500"
                      />
                      <p className="text-[11px] text-zinc-400">
                        <code>0</code> = Abre imediatamente assim que o cliente entra no painel.
                      </p>
                    </div>

                    {/* Tempo para reabrir automaticamente */}
                    <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                      <label className="text-xs font-bold text-zinc-200 block">
                        Reabrir Automaticamente após Fechar (Segundos)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={600}
                        value={config.reopenAfterCloseSeconds ?? 60}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            reopenAfterCloseSeconds: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-amber-500"
                      />
                      <p className="text-[11px] text-zinc-400">
                        Se o cliente fechar no X, o pop-up volta a aparecer sozinho após esse tempo (<code>0</code> para desativar).
                      </p>
                    </div>
                  </div>

                  {/* Cronômetro de Escassez & Botão Flutuante */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">Cronômetro de Escassez</span>
                        <input
                          type="checkbox"
                          checked={config.enableCountdown !== false}
                          onChange={(e) =>
                            setConfig({ ...config, enableCountdown: e.target.checked })
                          }
                          className="w-4 h-4 accent-amber-500 rounded"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400 block">
                          Minutos da Contagem Regressiva:
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={config.countdownMinutes || 15}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              countdownMinutes: Math.max(1, Number(e.target.value)),
                            })
                          }
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">
                          Botão Flutuante quando Fechado
                        </span>
                        <input
                          type="checkbox"
                          checked={config.enableFloatingPromoBar !== false}
                          onChange={(e) =>
                            setConfig({ ...config, enableFloatingPromoBar: e.target.checked })
                          }
                          className="w-4 h-4 accent-amber-500 rounded"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400 block">
                          Texto do Botão Flutuante:
                        </label>
                        <input
                          type="text"
                          value={
                            config.floatingPromoButtonText ||
                            "🔥 Finalizar Compra / Publicar Site"
                          }
                          onChange={(e) =>
                            setConfig({ ...config, floatingPromoButtonText: e.target.value })
                          }
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ━━━ ABA 3: CRIATIVO, MÍDIA & BOTÕES DE COMPRA ━━━ */}
              {activeTab === "creative" && (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold text-white block">
                        Pop-up de Anúncio Ativo
                      </span>
                      <span className="text-xs text-zinc-400">
                        Ative ou pause globalmente a exibição do pop-up.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.enablePopup !== false}
                      onChange={(e) =>
                        setConfig({ ...config, enablePopup: e.target.checked })
                      }
                      className="w-5 h-5 accent-fuchsia-500 rounded cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300">
                        Badge Superior do Pop-up
                      </label>
                      <input
                        type="text"
                        value={config.popupBadgeText ?? "⚡ OFERTA DE ATIVAÇÃO"}
                        onChange={(e) =>
                          setConfig({ ...config, popupBadgeText: e.target.value })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-300">
                        Título Principal do Pop-up
                      </label>
                      <input
                        type="text"
                        value={config.popupTitle}
                        onChange={(e) =>
                          setConfig({ ...config, popupTitle: e.target.value })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300">
                      Descrição / Subtítulo da Oferta
                    </label>
                    <textarea
                      rows={2}
                      value={config.popupDescription}
                      onChange={(e) =>
                        setConfig({ ...config, popupDescription: e.target.value })
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-white resize-none"
                    />
                  </div>

                  {/* Mídia Opcional no Topo do Pop-up */}
                  <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-fuchsia-400" />
                        <span>Mídia no Topo do Pop-up (Imagem, Banner ou Vídeo)</span>
                      </label>
                      <select
                        value={config.popupMediaType || "none"}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            popupMediaType: e.target.value as "none" | "image" | "video",
                          })
                        }
                        className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-white"
                      >
                        <option value="none">🎉 Ícone Padrão (Confete)</option>
                        <option value="image">🖼️ Imagem / Banner</option>
                        <option value="video">🎬 Vídeo (MP4 ou YouTube)</option>
                      </select>
                    </div>

                    {config.popupMediaType && config.popupMediaType !== "none" && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Cole a URL da imagem ou vídeo (ou envie ao lado)..."
                          value={config.popupMediaUrl || ""}
                          onChange={(e) =>
                            setConfig({ ...config, popupMediaUrl: e.target.value })
                          }
                          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white"
                        />
                        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white cursor-pointer shrink-0">
                          {uploadingMedia ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>Enviar Arquivo</span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleMediaUpload(f);
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Botões de Checkout */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                        Botões de Planos / Checkout ({currentButtons.length}/4)
                      </h4>
                      {currentButtons.length < 4 && (
                        <button
                          type="button"
                          onClick={handleAddButton}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-fuchsia-600/20 hover:bg-fuchsia-600/30 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar Botão</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {currentButtons.map((btn, idx) => (
                        <div
                          key={btn.id || idx}
                          className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-amber-400">
                              Botão #{idx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                value={btn.styleType || "primary"}
                                onChange={(e) =>
                                  handleUpdateButton(idx, "styleType", e.target.value)
                                }
                                className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-[11px] text-zinc-200"
                              >
                                <option value="primary">Rosa / Roxo (Destaque)</option>
                                <option value="annual_gold">Dourado Premium (Anual)</option>
                                <option value="secondary">Sóbrio Escuro</option>
                                <option value="outline">Borda Fina (Outline)</option>
                              </select>
                              {currentButtons.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveButton(idx)}
                                  className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              placeholder="Texto do botão"
                              value={btn.text}
                              onChange={(e) =>
                                handleUpdateButton(idx, "text", e.target.value)
                              }
                              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Subtexto (ex: 12x R$ 19,70)"
                              value={btn.subtext || ""}
                              onChange={(e) =>
                                handleUpdateButton(idx, "subtext", e.target.value)
                              }
                              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Badge (ex: MAIS VENDIDO)"
                              value={btn.badgeText || ""}
                              onChange={(e) =>
                                handleUpdateButton(idx, "badgeText", e.target.value)
                              }
                              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                            />
                          </div>

                          <input
                            type="text"
                            placeholder="Link de Checkout (ex: https://pay.cakto.com.br/... ou /biosite/planos)"
                            value={btn.url}
                            onChange={(e) =>
                              handleUpdateButton(idx, "url", e.target.value)
                            }
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Rodapé do Modal */}
              <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsLiveTestOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold"
                >
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>Pré-visualizar Pop-up ao Vivo</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 text-xs font-bold"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-fuchsia-600 text-white text-xs font-black shadow-lg flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : saved ? (
                      <Check className="w-4 h-4" />
                    ) : null}
                    <span>{saved ? "Configurações Salvas!" : "Salvar Central de Anúncios"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── PREVIEW AO VIVO DO POP-UP ─── */}
      {isLiveTestOpen && (
        <div className="relative z-[120]">
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[130] flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-950/95 border border-amber-500/50 text-xs font-bold text-amber-300 shadow-2xl">
            <span>👀 Modo Teste ao Vivo da Central de Anúncios</span>
            <button
              type="button"
              onClick={() => setIsLiveTestOpen(false)}
              className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-black hover:bg-rose-500"
            >
              Encerrar Teste
            </button>
          </div>
          <ClientBioSitePopup
            slug="meu-negocio-exemplo"
            siteName="Meu Negócio Exemplo"
            userEmail="cliente@exemplo.com"
            config={config}
            forceOpen={true}
            isWelcome={true}
          />
        </div>
      )}
    </>
  );
}

