"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Settings,
  Eye,
  ExternalLink,
  Check,
  Loader2,
  X,
  Smartphone,
  Monitor,
  MessageCircle,
  CreditCard,
  Layers,
  Clock,
  RotateCcw,
  Headphones,
  Plus,
  Trash2,
  Star,
  Tag,
  Zap,
  RefreshCw,
  Lock,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import {
  BioOnboardingConfig,
  DEFAULT_ONBOARDING_CONFIG,
  PopupCheckoutButton,
} from "@/lib/bioflow/onboardingConfig";
import {
  getOnboardingAdminConfigAction,
  saveOnboardingAdminConfigAction,
  getAvailableBotFlowsAction,
} from "./onboardingActions";

export function OnboardingFunnelConfigCard() {
  const [config, setConfig] = useState<BioOnboardingConfig>(DEFAULT_ONBOARDING_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Modais
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("mobile");
  const [activeTab, setActiveTab] = useState<"button" | "page" | "popup" | "whatsapp" | "automation" | "siteLocks">("button");
  const [availableFlows, setAvailableFlows] = useState<
    { id: string; title: string; triggerKeywords: string | null; status?: number }[]
  >([]);
  const [refreshingFlows, setRefreshingFlows] = useState(false);

  const loadFlows = async () => {
    setRefreshingFlows(true);
    try {
      const res = await getAvailableBotFlowsAction();
      if (res.success && res.flows) {
        setAvailableFlows(res.flows);
      }
    } catch (err) {
      console.error("Erro ao carregar fluxos:", err);
    } finally {
      setRefreshingFlows(false);
    }
  };

  useEffect(() => {
    getOnboardingAdminConfigAction().then((res) => {
      if (res.success && res.config) {
        setConfig(res.config);
      }
      setLoading(false);
    });

    loadFlows();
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
        setError(res.error || "Erro ao salvar configurações.");
      }
    } catch (err: any) {
      setError(err?.message || "Erro inesperado.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (confirm("Deseja restaurar os textos e links padrão do funil?")) {
      setConfig(DEFAULT_ONBOARDING_CONFIG);
    }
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
    let newBtn: PopupCheckoutButton;

    if (newIdx === 2) {
      newBtn = {
        id: `btn-${Date.now()}`,
        text: "Prefiro Plano Anual (Economize 50%)",
        subtext: "12x de R$ 19,70 ou R$ 197/ano • 2 meses grátis",
        url: "/biosite/planos",
        isHighlighted: true,
        badgeText: "MELHOR VALOR",
        styleType: "annual_gold",
      };
    } else if (newIdx === 3) {
      newBtn = {
        id: `btn-${Date.now()}`,
        text: "Plano Semestral / Trimestral",
        subtext: "Sem fidelidade • Renovação automática",
        url: "/biosite/planos",
        isHighlighted: false,
        badgeText: "POPULAR",
        styleType: "secondary",
      };
    } else {
      newBtn = {
        id: `btn-${Date.now()}`,
        text: "Acesso Vitalício Especial",
        subtext: "Pague uma única vez e tenha acesso para sempre",
        url: "/biosite/planos",
        isHighlighted: false,
        badgeText: "VITALÍCIO",
        styleType: "outline",
      };
    }

    const updated = [...currentButtons, newBtn];
    setConfig({
      ...config,
      checkoutButtons: updated,
      checkoutUrl: updated[0].url,
      checkoutButtonText: updated[0].text,
    });
  };

  const handleRemoveButton = (indexToRemove: number) => {
    if (currentButtons.length <= 1) return;
    const updated = currentButtons.filter((_, idx) => idx !== indexToRemove);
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
    const updated = currentButtons.map((btn, idx) => {
      if (idx === index) {
        return { ...btn, [field]: val };
      }
      return btn;
    });
    setConfig({
      ...config,
      checkoutButtons: updated,
      checkoutUrl: updated[0].url,
      checkoutButtonText: updated[0].text,
    });
  };

  return (
    <>
      {/* ─── CARD PRINCIPAL NO PAINEL ─────────────────────────────── */}
      <div className="bg-zinc-900/50 border border-zinc-800 hover:border-pink-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-pink-500/10 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-fuchsia-600/20 to-pink-600/20 flex items-center justify-center border border-pink-500/30">
              <Sparkles className="w-6 h-6 text-pink-400" />
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-pink-500/15 text-pink-400 border border-pink-500/30 uppercase tracking-wider">
              Funil /biosite/criar
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mb-2">
            Máquina de Vendas & Onboarding
          </h2>

          <p className="text-sm text-zinc-400 mb-6">
            Configure o botão de alta conversão, textos da página de criação, o pop-up com confetes, o link do checkout e o suporte de WhatsApp.
          </p>

          <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 mb-6 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-zinc-400">
              <span>Botão da Landing Page:</span>
              <span className="text-fuchsia-400 font-bold truncate max-w-[180px]">
                {config.salesPageButtonText}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Botões de Checkout:</span>
              <span className="text-emerald-400 font-bold truncate max-w-[180px]">
                {currentButtons.length} {currentButtons.length === 1 ? "botão ativo" : "botões ativos"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Pop-up no Mini-Site:</span>
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                  config.enablePopup !== false
                    ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-400"
                    : "bg-zinc-800 border-zinc-700 text-zinc-400"
                }`}
              >
                {config.enablePopup !== false ? "Visível (com X)" : "Oculto"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>WhatsApp no Pop-up:</span>
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                  config.enableWhatsappSupport !== false
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-zinc-800 border-zinc-700 text-zinc-400"
                }`}
              >
                {config.enableWhatsappSupport !== false ? "Visível" : "Oculto"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Botão Flutuante de Suporte:</span>
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                  config.enableFloatingSupport !== false
                    ? "bg-purple-500/10 border-purple-500/30 text-purple-400"
                    : "bg-zinc-800 border-zinc-700 text-zinc-400"
                }`}
              >
                {config.enableFloatingSupport !== false ? "Visível" : "Oculto"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Acesso Pós-Cadastro:</span>
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                  config.autoLoginAfterRegister
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                }`}
              >
                {config.autoLoginAfterRegister ? "Logado no Painel" : "Mini-site Direto (Sem Login)"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-400">
              <span>Edição do Mini-Site:</span>
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                  config.blockEditingUntilPaid !== false
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                }`}
              >
                {config.blockEditingUntilPaid !== false ? "Bloqueada p/ Não Pagantes" : "Liberada"}
              </span>
            </div>
          </div>
        </div>

        {/* Botões do Card */}
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsConfigModalOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:opacity-95 text-white text-xs font-bold shadow-md transition-all"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configurar Tudo</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 transition-colors"
              title="Ver a página no olho (Preview Desktop/Mobile)"
            >
              <Eye className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden sm:inline">Ver no Olho</span>
            </button>
          </div>

          <a
            href="/biosite/criar"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-[11px] font-semibold transition-colors"
          >
            <span>Abrir Página Real (/biosite/criar)</span>
            <ExternalLink className="w-3 h-3 text-zinc-500" />
          </a>
        </div>
      </div>

      {/* ─── MODAL DE CONFIGURAÇÃO COMPLETA ────────────────────────── */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Header do Modal */}
            <div className="p-6 border-b border-zinc-800/80 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                  Configurar Máquina de Criação Rápida
                </h3>
                <p className="text-xs text-zinc-400">
                  Edite os botões, textos do formulário, mensagens do pop-up e links de pagamento.
                </p>
              </div>

              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Abas */}
            <div className="px-6 pt-3 border-b border-zinc-800 flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab("button")}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "button"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Botão da Página de Vendas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("page")}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "page"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Página do Funil (/criar)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("popup")}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "popup"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Pop-up 🎉 & Checkout</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("whatsapp")}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "whatsapp"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp de Suporte</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("automation");
                  loadFlows();
                }}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "automation"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Automação & Fluxo WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("siteLocks")}
                className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === "siteLocks"
                    ? "border-pink-500 text-pink-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Bloqueio & Gatilhos no Mini-Site</span>
              </button>
            </div>

            {/* Conteúdo das Abas */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* ABA 1: BOTÃO DA PÁGINA DE VENDAS */}
              {activeTab === "button" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Texto do Botão na Página de Vendas (/biosite/pg)
                    </label>
                    <input
                      type="text"
                      value={config.salesPageButtonText}
                      onChange={(e) =>
                        setConfig({ ...config, salesPageButtonText: e.target.value })
                      }
                      placeholder="CRIAR MEU MINI-SITE COM AGENDA E CLUBE"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-bold"
                    />
                    <p className="text-[10px] text-zinc-500">
                      Esse botão fica em destaque no Hero e no menu da página de vendas.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Subtexto do Botão
                    </label>
                    <input
                      type="text"
                      value={config.salesPageButtonSubtext}
                      onChange={(e) =>
                        setConfig({ ...config, salesPageButtonSubtext: e.target.value })
                      }
                      placeholder="Pronto em menos de 1 minuto • 100% Automático"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Link de Destino
                    </label>
                    <input
                      type="text"
                      value={config.heroButtonUrl}
                      onChange={(e) =>
                        setConfig({ ...config, heroButtonUrl: e.target.value })
                      }
                      placeholder="/biosite/criar"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              {/* ABA 2: PÁGINA DO FUNIL (/CRIAR) */}
              {activeTab === "page" && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Badge / Selo Superior
                    </label>
                    <input
                      type="text"
                      value={config.badgeText}
                      onChange={(e) => setConfig({ ...config, badgeText: e.target.value })}
                      placeholder="🚀 Gerador Instantâneo com IA"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Título da Página
                    </label>
                    <input
                      type="text"
                      value={config.pageTitle}
                      onChange={(e) => setConfig({ ...config, pageTitle: e.target.value })}
                      placeholder="Crie seu Mini-Site com Agenda e Clube"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Subtítulo da Página
                    </label>
                    <textarea
                      rows={2}
                      value={config.pageSubtitle}
                      onChange={(e) => setConfig({ ...config, pageSubtitle: e.target.value })}
                      placeholder="Sua máquina de vendas digital pronta para captar clientes..."
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none resize-none"
                    />
                  </div>
                </div>
              )}

              {/* ABA 3: POP-UP CELEBRATIVO & CHECKOUT */}
              {activeTab === "popup" && (
                <div className="space-y-4">
                  {/* Card Toggle: Auto-Login e Redirecionamento para o Admin do Bio Site */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      config.autoRedirectToAdminOnRegister !== false
                        ? "bg-emerald-950/20 border-emerald-500/30 shadow-lg shadow-emerald-500/5"
                        : "bg-zinc-900/60 border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                            config.autoRedirectToAdminOnRegister !== false
                              ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-500"
                          }`}
                        >
                          <Check className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Manter Logado no Admin do Bio Site após Cadastro (E-mail e Senha)
                          </span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">
                            {config.autoRedirectToAdminOnRegister !== false
                              ? "Ativado: Ao concluir o cadastro com e-mail e senha, o cliente entra autenticado direto no painel Admin do seu Bio Site com o pop-up de compra aberto."
                              : "Desativado: O cliente permanece na prévia após o cadastro."}
                          </span>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={config.autoRedirectToAdminOnRegister !== false}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              autoRedirectToAdminOnRegister: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>
                  </div>

                  {/* Card Toggle: Exibir ou Ocultar Pop-up no Admin e Mini-Site */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      config.enablePopup !== false
                        ? "bg-fuchsia-950/20 border-fuchsia-500/30 shadow-lg shadow-fuchsia-500/5"
                        : "bg-zinc-900/60 border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                            config.enablePopup !== false
                              ? "bg-fuchsia-500/20 border-fuchsia-500/30 text-fuchsia-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-500"
                          }`}
                        >
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Pop-up de Compra no Admin do Bio Site e no Mini-Site
                          </span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">
                            {config.enablePopup !== false
                              ? "Ativado: O pop-up aparece automaticamente no Admin do Bio Site (/admin/linknabio/[id]) e na prévia (/biosite/[slug])."
                              : "Oculto: O pop-up de compra está desativado."}
                          </span>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={config.enablePopup !== false}
                          onChange={(e) =>
                            setConfig({ ...config, enablePopup: e.target.checked })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-fuchsia-600"></div>
                      </label>
                    </div>

                    {/* Controles Rápidos de Tempo do X, Reabertura e Locais */}
                    {config.enablePopup !== false && (
                      <div className="mt-4 pt-3 border-t border-fuchsia-500/20 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
                          <label className="text-[10px] font-bold text-amber-300 uppercase block mb-1">
                            ⏳ Tempo p/ liberar o "X" (Seg)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={60}
                            value={config.closeButtonDelaySeconds ?? 5}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                closeButtonDelaySeconds: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                          />
                        </div>

                        <div className="p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
                          <label className="text-[10px] font-bold text-fuchsia-300 uppercase block mb-1">
                            🔄 Reabrir após fechar (Seg)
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
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                          />
                        </div>

                        <div className="p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 flex flex-col justify-center gap-1 text-[11px]">
                          <label className="flex items-center gap-1.5 text-zinc-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.showInSiteEditor !== false}
                              onChange={(e) =>
                                setConfig({ ...config, showInSiteEditor: e.target.checked })
                              }
                              className="accent-fuchsia-500"
                            />
                            <span>Exibir no Editor Admin</span>
                          </label>
                          <label className="flex items-center gap-1.5 text-zinc-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.showInPublicPreview !== false}
                              onChange={(e) =>
                                setConfig({ ...config, showInPublicPreview: e.target.checked })
                              }
                              className="accent-fuchsia-500"
                            />
                            <span>Exibir no Mini-Site</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Título do Pop-up Celebrativo
                    </label>
                    <input
                      type="text"
                      value={config.popupTitle}
                      onChange={(e) => setConfig({ ...config, popupTitle: e.target.value })}
                      placeholder="🎉 PARABÉNS! Sua máquina de vendas está pronta!"
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Mensagem do Pop-up
                    </label>
                    <textarea
                      rows={2}
                      value={config.popupDescription}
                      onChange={(e) =>
                        setConfig({ ...config, popupDescription: e.target.value })
                      }
                      placeholder="Agora você pode captar clientes de forma automática e faturar mais todo mês, mesmo enquanto dorme."
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl px-4 py-3 text-xs text-white outline-none resize-none"
                    />
                  </div>

                  {/* ─── GERENCIADOR DE ATÉ 4 BOTÕES DE CHECKOUT COM ESTILOS DIFERENCIADOS ─── */}
                  <div className="space-y-3 pt-3 border-t border-zinc-800">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <CreditCard className="w-4 h-4 text-emerald-400" />
                          Opções de Botões / Links de Pagamento ({currentButtons.length} de 4)
                        </label>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Adicione até 4 opções de botões com estilos diferentes (ex: Dourado para Plano Anual e Sóbrio para Mensal) para não confundir o cliente.
                        </p>
                      </div>

                      {currentButtons.length < 4 && (
                        <button
                          type="button"
                          onClick={handleAddButton}
                          className="px-3 py-1.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-400 text-xs font-bold border border-pink-500/30 flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar Botão ({currentButtons.length}/4)</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-4">
                      {currentButtons.map((btn, index) => {
                        const styleType = btn.styleType || (btn.isHighlighted ? "primary" : "secondary");

                        return (
                          <div
                            key={btn.id || index}
                            className={`p-4 rounded-2xl border transition-all ${
                              styleType === "annual_gold"
                                ? "bg-gradient-to-b from-amber-950/30 to-zinc-900/90 border-amber-500/50 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30"
                                : styleType === "primary"
                                ? "bg-gradient-to-b from-fuchsia-950/25 to-zinc-900/90 border-fuchsia-500/40 shadow-lg shadow-fuchsia-500/5 ring-1 ring-fuchsia-500/20"
                                : "bg-zinc-900/80 border-zinc-800"
                            }`}
                          >
                            {/* Cabeçalho do Card do Botão */}
                            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-zinc-800/80">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-md bg-zinc-800 text-zinc-300 text-[11px] font-black flex items-center justify-center border border-zinc-700">
                                  {index + 1}
                                </span>
                                <span className="text-xs font-bold text-white">
                                  Botão {index + 1}
                                </span>

                                {styleType === "annual_gold" && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-black uppercase tracking-wider shadow">
                                    <Star className="w-2.5 h-2.5 fill-black" />
                                    {btn.badgeText || "PLANO ANUAL (OURO)"}
                                  </span>
                                )}

                                {styleType === "primary" && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 text-[9px] font-black uppercase tracking-wider shadow">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    {btn.badgeText || "DESTAQUE ROSA"}
                                  </span>
                                )}

                                {styleType === "secondary" && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 text-[9px] font-bold uppercase tracking-wider border border-zinc-700">
                                    SÓBRIO / NEUTRO
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3">
                                {/* Toggle Destacar Selo */}
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <span className="text-[11px] font-bold text-amber-300">
                                    Ativar Selo
                                  </span>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(btn.isHighlighted)}
                                    onChange={(e) =>
                                      handleUpdateButton(
                                        index,
                                        "isHighlighted",
                                        e.target.checked
                                      )
                                    }
                                    className="sr-only peer"
                                  />
                                  <div className="w-8 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-400"></div>
                                </label>

                                {currentButtons.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveButton(index)}
                                    className="p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                    title="Remover este botão"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="space-y-3">
                              {/* Seletor de Estilo Visual do Botão */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                                  <span>Estilo Visual do Botão (Diferenciação)</span>
                                  <span className="text-[9px] text-zinc-500">
                                    Evita que 4 botões fiquem iguais e confundam o cliente
                                  </span>
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleUpdateButton(index, "styleType", "annual_gold");
                                      if (!btn.isHighlighted) handleUpdateButton(index, "isHighlighted", true);
                                      if (!btn.badgeText) handleUpdateButton(index, "badgeText", "MELHOR VALOR");
                                    }}
                                    className={`p-2 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                                      styleType === "annual_gold"
                                        ? "bg-amber-500/15 border-amber-400 text-amber-300 ring-1 ring-amber-400/30"
                                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-[11px]">
                                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                      <span>Anual (Ouro)</span>
                                    </div>
                                    <span className="text-[9px] text-zinc-500">
                                      Dourado chamativo
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateButton(index, "styleType", "primary")
                                    }
                                    className={`p-2 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                                      styleType === "primary"
                                        ? "bg-fuchsia-500/15 border-fuchsia-400 text-fuchsia-300 ring-1 ring-fuchsia-400/30"
                                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-[11px]">
                                      <Sparkles className="w-3 h-3 text-pink-400" />
                                      <span>Destaque (Rosa)</span>
                                    </div>
                                    <span className="text-[9px] text-zinc-500">
                                      Gradiente vibrante
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateButton(index, "styleType", "secondary")
                                    }
                                    className={`p-2 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                                      styleType === "secondary"
                                        ? "bg-zinc-800 border-zinc-500 text-white ring-1 ring-zinc-500/30"
                                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-[11px]">
                                      <span className="w-2 h-2 rounded-full bg-zinc-400" />
                                      <span>Sóbrio (Mensal)</span>
                                    </div>
                                    <span className="text-[9px] text-zinc-500">
                                      Fundo escuro discreto
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateButton(index, "styleType", "outline")
                                    }
                                    className={`p-2 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                                      styleType === "outline"
                                        ? "bg-zinc-900 border-zinc-500 text-zinc-200 ring-1 ring-zinc-500/30"
                                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 font-bold text-[11px]">
                                      <span className="w-2 h-2 border border-dashed border-zinc-400" />
                                      <span>Outline (Borda)</span>
                                    </div>
                                    <span className="text-[9px] text-zinc-500">
                                      Contorno minimalista
                                    </span>
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* Texto do Botão */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                    Texto Principal do Botão
                                  </label>
                                  <input
                                    type="text"
                                    value={btn.text}
                                    onChange={(e) =>
                                      handleUpdateButton(index, "text", e.target.value)
                                    }
                                    placeholder="Ex: Assinar Plano Anual - 12x R$ 19,70 ou Prefiro Plano Mensal"
                                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-bold"
                                  />
                                </div>

                                {/* Subtexto / Detalhe do Botão */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                                    <span>Subtexto / Benefício (Abaixo do Título)</span>
                                    <span className="text-[9px] text-zinc-500">Opcional</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={btn.subtext || ""}
                                    onChange={(e) =>
                                      handleUpdateButton(index, "subtext", e.target.value)
                                    }
                                    placeholder="Ex: Economize 50% • 2 meses grátis ou Acesso imediato"
                                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-medium"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {/* Texto do Selo / Destaque */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                                    <span>Texto do Selo</span>
                                    <span className="text-[9px] text-zinc-500">
                                      {btn.isHighlighted ? "Ativo" : "Ative o selo no topo"}
                                    </span>
                                  </label>
                                  <input
                                    type="text"
                                    value={btn.badgeText || ""}
                                    disabled={!btn.isHighlighted}
                                    onChange={(e) =>
                                      handleUpdateButton(index, "badgeText", e.target.value)
                                    }
                                    placeholder="Ex: MELHOR VALOR, ECONOMIZE 50%, MAIS VENDIDO"
                                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-400 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl px-3 py-2 text-xs text-white outline-none font-bold"
                                  />
                                </div>

                                {/* Link de Checkout */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                                    <span>Link / URL de Checkout (Destino)</span>
                                    <span className="text-[9px] text-zinc-500 font-mono">
                                      Auto-injeta ?slug=...
                                    </span>
                                  </label>
                                  <input
                                    type="text"
                                    value={btn.url}
                                    onChange={(e) =>
                                      handleUpdateButton(index, "url", e.target.value)
                                    }
                                    placeholder="https://cakto.com.br/checkout/... ou /biosite/planos"
                                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-[10px] text-zinc-400 pt-1">
                      💡 Quando o visitante clicar em qualquer um dos botões, o parâmetro <code>?slug=...</code> será anexado automaticamente ao link para vincular a compra ao mini-site.
                    </p>
                  </div>
                </div>
              )}

              {/* ABA 4: WHATSAPP DE SUPORTE & ESCASSEZ */}
              {activeTab === "whatsapp" && (
                <div className="space-y-4">
                  {/* Card Toggle: Exibir ou Ocultar Botão Flutuante de Suporte no Funil */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      config.enableFloatingSupport !== false
                        ? "bg-purple-950/20 border-purple-500/30 shadow-lg shadow-purple-500/5"
                        : "bg-zinc-900/60 border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                            config.enableFloatingSupport !== false
                              ? "bg-purple-500/20 border-purple-500/30 text-purple-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-500"
                          }`}
                        >
                          <Headphones className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Botão Flutuante de Suporte no Funil (/biosite/criar)
                          </span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">
                            {config.enableFloatingSupport !== false
                              ? "Ativado: O botão redondo com fone de ouvido é exibido flutuando na página do funil."
                              : "Oculto: O botão flutuante de suporte NÃO será exibido na página do funil (/biosite/criar)."}
                          </span>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={config.enableFloatingSupport !== false}
                          onChange={(e) =>
                            setConfig({ ...config, enableFloatingSupport: e.target.checked })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Card Toggle: Exibir ou Ocultar Botão do WhatsApp */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      config.enableWhatsappSupport !== false
                        ? "bg-emerald-950/20 border-emerald-500/30 shadow-lg shadow-emerald-500/5"
                        : "bg-zinc-900/60 border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                            config.enableWhatsappSupport !== false
                              ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-500"
                          }`}
                        >
                          <MessageCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Botão de WhatsApp no Pop-up de Conclusão
                          </span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">
                            {config.enableWhatsappSupport !== false
                              ? "Ativado: O botão 'Tirar dúvidas no WhatsApp' será exibido no pop-up de sucesso."
                              : "Oculto: O botão de WhatsApp NÃO aparecerá no pop-up do lead."}
                          </span>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={config.enableWhatsappSupport !== false}
                          onChange={(e) =>
                            setConfig({ ...config, enableWhatsappSupport: e.target.checked })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                    </div>
                  </div>

                  {config.enableWhatsappSupport !== false ? (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                          Número do WhatsApp para Tirar Dúvidas (com DDI e DDD)
                        </label>
                        <input
                          type="text"
                          value={config.whatsappSupportNumber}
                          onChange={(e) =>
                            setConfig({ ...config, whatsappSupportNumber: e.target.value })
                          }
                          placeholder="5511999999999"
                          className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                          Texto do Botão de WhatsApp
                        </label>
                        <input
                          type="text"
                          value={config.whatsappSupportText}
                          onChange={(e) =>
                            setConfig({ ...config, whatsappSupportText: e.target.value })
                          }
                          placeholder="Tirar dúvidas no WhatsApp"
                          className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                          Mensagem Pré-Definida ao Abrir WhatsApp
                        </label>
                        <textarea
                          rows={2}
                          value={config.whatsappSupportMessage}
                          onChange={(e) =>
                            setConfig({ ...config, whatsappSupportMessage: e.target.value })
                          }
                          placeholder="Olá! Criei meu mini-site no Bio Flow e gostaria de tirar uma dúvida para publicar meu site."
                          className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none resize-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 text-zinc-400 text-xs flex items-center gap-2">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>O botão de WhatsApp está ocultado. O pop-up exibirá somente o botão principal de publicação/checkout.</span>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-zinc-200">
                          Contador Regressivo de Escassez
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.enableCountdown}
                        onChange={(e) =>
                          setConfig({ ...config, enableCountdown: e.target.checked })
                        }
                        className="w-4 h-4 accent-fuchsia-600 rounded cursor-pointer"
                      />
                    </div>

                    {config.enableCountdown && (
                      <div className="space-y-1">
                        <label className="text-[11px] text-zinc-400">
                          Tempo em Minutos da Reserva Gratuita:
                        </label>
                        <input
                          type="number"
                          value={config.countdownMinutes}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              countdownMinutes: parseInt(e.target.value) || 15,
                            })
                          }
                          min={1}
                          max={120}
                          className="w-24 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ABA 5: AUTOMAÇÃO DE FLUXO DE WHATSAPP PARA NOVOS CADASTROS */}
              {activeTab === "automation" && (
                <div className="space-y-4">
                  {/* Card Toggle: Ativar Disparo do Fluxo ao Cadastrar */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      config.enableLeadWhatsappAutomation !== false
                        ? "bg-emerald-950/20 border-emerald-500/30 shadow-lg shadow-emerald-500/5"
                        : "bg-zinc-900/60 border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                            config.enableLeadWhatsappAutomation !== false
                              ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-500"
                          }`}
                        >
                          <Zap className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Disparar Fluxo no WhatsApp ao Concluir Cadastro
                          </span>
                          <span className="text-[10px] text-zinc-400 block mt-0.5">
                            {config.enableLeadWhatsappAutomation !== false
                              ? "Ativado: Assim que o cliente concluir o cadastro e criar o mini-site, o Noé Flow dispara o fluxo no WhatsApp dele."
                              : "Desativado: Nenhum fluxo automático será disparado no WhatsApp do visitante."}
                          </span>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={config.enableLeadWhatsappAutomation !== false}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              enableLeadWhatsappAutomation: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Campo: Palavra-Chave do Fluxo */}
                  <div className="space-y-1.5 p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                      <span>Palavra-Chave do Fluxo (Gatilho)</span>
                      <span className="text-[9px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Recomendado
                      </span>
                    </label>
                    <input
                      type="text"
                      value={config.leadWhatsappTriggerKeyword || ""}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          leadWhatsappTriggerKeyword: e.target.value,
                        })
                      }
                      placeholder="Ex: #biosite ou cadastro-biosite"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none font-mono"
                    />
                    <p className="text-[10px] text-zinc-400 leading-relaxed">
                      Digite a palavra-chave configurada como gatilho no seu Fluxo do Noé Flow (ex: <code>#biosite</code>). Assim que o site for gerado, o bot iniciará o fluxo associado a essa palavra.
                    </p>
                  </div>

                  {/* Campo: Selecionar Fluxo Específico (Opcional) */}
                  <div className="space-y-2 p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                        Ou Escolha o Fluxo Diretamente da Lista
                      </label>
                      <button
                        type="button"
                        onClick={loadFlows}
                        disabled={refreshingFlows}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 hover:text-emerald-300 text-[11px] font-bold transition-all border border-zinc-700 disabled:opacity-50"
                        title="Recarregar fluxos criados no Noé Flow"
                      >
                        <RefreshCw className={`w-3 h-3 ${refreshingFlows ? "animate-spin" : ""}`} />
                        <span>{refreshingFlows ? "Atualizando..." : "Recarregar Fluxos"}</span>
                      </button>
                    </div>

                    <select
                      value={config.leadWhatsappFlowId || ""}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          leadWhatsappFlowId: e.target.value,
                        })
                      }
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none"
                    >
                      <option value="">Disparar pela Palavra-Chave acima (Padrão)</option>
                      {availableFlows.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.title} {f.status === 0 ? "⚠️ (Inativo)" : ""} {f.triggerKeywords ? `(Gatilhos: ${f.triggerKeywords})` : ""}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <span>
                        Se selecionar um fluxo específico aqui, ele terá prioridade direta sobre a palavra-chave.
                      </span>
                      {availableFlows.length > 0 && (
                        <span className="text-emerald-400 font-mono shrink-0 ml-2">
                          {availableFlows.length} fluxo(s) disponível(is)
                        </span>
                      )}
                    </div>

                    {availableFlows.length === 0 && !refreshingFlows && (
                      <p className="text-[11px] text-amber-400/90 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                        Nenhum fluxo encontrado na sua conta. Crie um fluxo em <strong>/bot-flows</strong> e clique em "Recarregar Fluxos".
                      </p>
                    )}
                  </div>

                  {/* Caixa Informativa com Variáveis do Lead */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/20 via-pink-950/10 to-zinc-950 border border-purple-500/20 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span>Variáveis que o Fluxo recebe automaticamente do Lead:</span>
                    </div>
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                      Você pode usar as seguintes variáveis em qualquer bloco de mensagem ou texto do seu fluxo para personalizar a conversa:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-pink-400 font-bold">&#123;&#123;nome&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">Nome digitado no Passo 1</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-amber-400 font-bold">&#123;&#123;empresa&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">Nome do negócio / empresa</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-emerald-400 font-bold">&#123;&#123;link_site&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">Link do mini-site publicado</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-cyan-400 font-bold">&#123;&#123;nicho&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">Segmento (barbearia, festas...)</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-blue-400 font-bold">&#123;&#123;email&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">E-mail cadastrado</span>
                      </div>
                      <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                        <span className="text-violet-400 font-bold">&#123;&#123;origem&#125;&#125;</span>
                        <span className="text-zinc-400 ml-2 block text-[10px] font-sans">Funil Construtor (/biosite/criar)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 6: BLOQUEIO & GATILHOS NO MINI-SITE */}
              {activeTab === "siteLocks" && (
                <div className="space-y-6">
                  {/* SEÇÃO 1: CONTROLE DE ACESSO PÓS-CADASTRO */}
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-pink-400" />
                      <h4 className="text-xs font-black text-white uppercase tracking-wider">
                        Controle de Acesso Pós-Cadastro & Modo Edição
                      </h4>
                    </div>

                    {/* Switch: Manter logado após cadastro */}
                    <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Manter cliente logado após concluir o cadastro
                        </span>
                        <span className="text-[11px] text-zinc-400 block mt-0.5 leading-relaxed">
                          Se desativado (Recomendado): O lead <strong>NÃO fica logado</strong> no painel administrativo e é enviado para visualizar o mini-site pronto como cliente visitante.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.autoLoginAfterRegister === true}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            autoLoginAfterRegister: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-pink-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
                      />
                    </div>

                    {/* Switch: Bloquear modo de edição até pagar */}
                    <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Bloquear Modo Edição até que o cliente pague a assinatura
                        </span>
                        <span className="text-[11px] text-zinc-400 block mt-0.5 leading-relaxed">
                          O cliente consegue abrir e ver o mini-site pronto na internet, mas <strong>NÃO consegue editar nada</strong> até assinar o plano.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.blockEditingUntilPaid !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            blockEditingUntilPaid: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-pink-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
                      />
                    </div>

                    {/* Switch: Redirecionar direto para o mini-site ao cadastrar */}
                    <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Redirecionar diretamente para o Mini-Site (/biosite/[slug]) após o cadastro
                        </span>
                        <span className="text-[11px] text-zinc-400 block mt-0.5 leading-relaxed">
                          Ao concluir o passo 5 do gerador, abre imediatamente a URL pública do mini-site do cliente.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.redirectToPreviewAfterRegister !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            redirectToPreviewAfterRegister: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-pink-600 rounded cursor-pointer mt-0.5 flex-shrink-0"
                      />
                    </div>
                  </div>

                  {/* SEÇÃO 2: BARRA / BANNER SUPERIOR NO MINI-SITE */}
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Barra Superior de Alerta ("Finalize seu Cadastro")
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            Faixa fixa no topo do mini-site avisando que está pronto e convidando a assinar
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.showFinishRegistrationBanner !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            showFinishRegistrationBanner: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-amber-500 rounded cursor-pointer flex-shrink-0"
                      />
                    </div>

                    {config.showFinishRegistrationBanner !== false && (
                      <div className="space-y-3 pt-2 border-t border-zinc-800">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto da Mensagem na Barra:
                          </label>
                          <input
                            type="text"
                            value={config.finishRegistrationBannerText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                finishRegistrationBannerText: e.target.value,
                              })
                            }
                            placeholder="⚠️ Seu Mini-Site está pronto! Finalize seu cadastro para começar a receber pedidos e clientes."
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto do Botão de Ação:
                          </label>
                          <input
                            type="text"
                            value={config.finishRegistrationBannerBtnText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                finishRegistrationBannerBtnText: e.target.value,
                              })
                            }
                            placeholder="Finalizar Compra / Ativar"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SEÇÃO 3: GATILHO DA AGENDA & POP-UP (LOTAR SUA AGENDA) */}
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-fuchsia-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Gatilho da Agenda Inteligente ("Lotar sua Agenda")
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            Chamada persuasiva apontando para a agenda com pop-up direto para o checkout
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.showAgendaCallout !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            showAgendaCallout: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-fuchsia-600 rounded cursor-pointer flex-shrink-0"
                      />
                    </div>

                    {config.showAgendaCallout !== false && (
                      <div className="space-y-3 pt-2 border-t border-zinc-800">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto da Chamada no Mini-Site (Apontando para a Agenda):
                          </label>
                          <input
                            type="text"
                            value={config.agendaCalloutText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                agendaCalloutText: e.target.value,
                              })
                            }
                            placeholder="Marque seus horários na sua agenda e comece a lotar sua agenda..."
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-zinc-300">
                              Título do Pop-up (Abre ao Clicar):
                            </label>
                            <input
                              type="text"
                              value={config.agendaPopupTitle || ""}
                              onChange={(e) =>
                                setConfig({
                                  ...config,
                                  agendaPopupTitle: e.target.value,
                                })
                              }
                              placeholder="Finalize sua compra para começar a lotar a sua agenda"
                              className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-zinc-300">
                              Texto do Botão do Pop-up (Vai pro Checkout):
                            </label>
                            <input
                              type="text"
                              value={config.agendaPopupBtnText || ""}
                              onChange={(e) =>
                                setConfig({
                                  ...config,
                                  agendaPopupBtnText: e.target.value,
                                })
                              }
                              placeholder="Quero Lotar Minha Agenda (Ir para o Checkout)"
                              className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Descrição Detalhada do Pop-up:
                          </label>
                          <textarea
                            rows={2}
                            value={config.agendaPopupDescription || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                agendaPopupDescription: e.target.value,
                              })
                            }
                            placeholder="Desbloqueie o sistema de agendamento automático 24h integrado ao seu WhatsApp e receba agendamentos mesmo enquanto dorme."
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none resize-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SEÇÃO 4: GATILHO DO CLUBE DE FIDELIDADE */}
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Gatilho do Clube de Fidelidade Digital
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            Chamada de retenção de clientes com pop-up direto para o checkout
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.showLoyaltyCallout !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            showLoyaltyCallout: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-amber-500 rounded cursor-pointer flex-shrink-0"
                      />
                    </div>

                    {config.showLoyaltyCallout !== false && (
                      <div className="space-y-3 pt-2 border-t border-zinc-800">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto da Chamada no Mini-Site:
                          </label>
                          <input
                            type="text"
                            value={config.loyaltyCalloutText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                loyaltyCalloutText: e.target.value,
                              })
                            }
                            placeholder="🎁 Ative o Clube de Fidelidade para fidelizar clientes e multiplicar suas vendas!"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-zinc-300">
                              Título do Pop-up:
                            </label>
                            <input
                              type="text"
                              value={config.loyaltyPopupTitle || ""}
                              onChange={(e) =>
                                setConfig({
                                  ...config,
                                  loyaltyPopupTitle: e.target.value,
                                })
                              }
                              placeholder="Desbloqueie o Clube de Fidelidade Digital"
                              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-zinc-300">
                              Texto do Botão do Pop-up:
                            </label>
                            <input
                              type="text"
                              value={config.loyaltyPopupBtnText || ""}
                              onChange={(e) =>
                                setConfig({
                                  ...config,
                                  loyaltyPopupBtnText: e.target.value,
                                })
                              }
                              placeholder="Ativar Clube no Checkout"
                              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SEÇÃO 5: BARRA FLUTUANTE DE DEMONSTRAÇÃO NO RODAPÉ */}
                  <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-purple-400" />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            Barra Flutuante no Rodapé (Modo Demonstração)
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            Barra fixa na base do celular com botão chamativo de ativação
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.showFloatingLeadBar !== false}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            showFloatingLeadBar: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-purple-600 rounded cursor-pointer flex-shrink-0"
                      />
                    </div>

                    {config.showFloatingLeadBar !== false && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto da Barra Flutuante:
                          </label>
                          <input
                            type="text"
                            value={config.floatingLeadBarText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                floatingLeadBarText: e.target.value,
                              })
                            }
                            placeholder="🔒 Mini-site em modo demonstração • Ative agora sua Máquina de Vendas"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-zinc-300">
                            Texto do Botão:
                          </label>
                          <input
                            type="text"
                            value={config.floatingLeadBarBtnText || ""}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                floatingLeadBarBtnText: e.target.value,
                              })
                            }
                            placeholder="Ativar Agora"
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* BOX INFORMATIVO DE CHECKOUT */}
                  <div className="p-3.5 rounded-xl bg-pink-950/20 border border-pink-500/20 text-zinc-300 text-xs flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-pink-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-white block">Rastreamento Inteligente de Vendas:</span>
                      <span className="text-[11px] text-zinc-400">
                        Todos os botões e pop-ups acima direcionam automaticamente o visitante para a sua página de checkout oficial (<code>{config.checkoutUrl || "/biosite/planos"}</code>), preservando o código do parceiro ou afiliado (<code>?ref=...</code>) caso o site tenha sido gerado através de um link de indicação.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {error && <p className="text-xs text-red-400 font-bold">{error}</p>}
            </div>

            {/* Rodapé do Modal com Salvar */}
            <div className="p-5 border-t border-zinc-800/80 bg-zinc-950 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Padrões</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition-colors"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={() => handleSave()}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : saved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Salvo com Sucesso!</span>
                    </>
                  ) : (
                    <span>Salvar Alterações</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL "VER NO OLHO" (SIMULADOR DE VISUALIZAÇÃO) ─────────── */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl h-[92vh] bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Barra Superior do Simulador */}
            <div className="px-6 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-bold text-white">
                    Simulador "No Olho" — Página de Criação (/biosite/criar)
                  </h4>
                  <p className="text-[10px] text-zinc-400">
                    Veja exatamente como seu lead visualiza e interage com o funil.
                  </p>
                </div>
              </div>

              {/* Controles de Dispositivo */}
              <div className="flex items-center gap-2">
                <div className="bg-zinc-950 p-1 rounded-xl border border-zinc-800 flex items-center gap-1">
                  <button
                    onClick={() => setPreviewDevice("desktop")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      previewDevice === "desktop"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>

                  <button
                    onClick={() => setPreviewDevice("mobile")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      previewDevice === "mobile"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                <button
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Viewport do Simulador */}
            <div className="flex-1 bg-zinc-900/40 p-4 sm:p-6 flex items-center justify-center overflow-auto">
              <div
                className={`transition-all duration-300 h-full overflow-hidden ${
                  previewDevice === "mobile"
                    ? "w-[400px] rounded-[44px] border-[8px] border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-black"
                    : "w-full rounded-2xl border border-zinc-800 shadow-2xl bg-black"
                }`}
              >
                <iframe
                  src="/biosite/criar"
                  className="w-full h-full border-0"
                  title="Simulação No Olho"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
