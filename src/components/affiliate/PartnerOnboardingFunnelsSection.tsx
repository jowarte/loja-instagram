"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Zap,
  Plus,
  Share2,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  LayoutTemplate,
  Smartphone,
  Monitor,
  Settings,
  Trash2,
  CheckCircle2,
  Loader2,
  X,
  Code2,
  Lock,
  ArrowRight,
  Flame,
  Globe,
  Pencil,
  Bot,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  PartnerOnboardingFunnel,
  FunnelProductType,
  FunnelUsageMode,
} from "@/lib/partnerFunnelsService";
import {
  getMyPartnerFunnelsAction,
  createPartnerFunnelAction,
  updatePartnerFunnelAction,
  deletePartnerFunnelAction,
  attachFunnelToNoePageAction,
  getPartnerBotFlowStatusAction,
  syncMyPartnerBotFlowAction,
} from "@/app/parceiro/funnelsActions";

interface Props {
  refCode: string;
  impersonateUserId?: string;
}

export function PartnerOnboardingFunnelsSection({ refCode, impersonateUserId }: Props) {
  const [funnels, setFunnels] = useState<PartnerOnboardingFunnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Modais
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Estados de criação
  const [selectedProduct, setSelectedProduct] = useState<FunnelProductType>("BIOSITE");
  const [selectedUsageMode, setSelectedUsageMode] = useState<FunnelUsageMode>("DIRECT_LINK");
  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [noePageSlug, setNoePageSlug] = useState("");
  const [creating, setCreating] = useState(false);

  // Estados de configuração / edição
  const [selectedFunnel, setSelectedFunnel] = useState<PartnerOnboardingFunnel | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAgendaCallout, setEditAgendaCallout] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  // Estados de embutir na página
  const [embedFunnel, setEmbedFunnel] = useState<PartnerOnboardingFunnel | null>(null);
  const [attachingToNoePage, setAttachingToNoePage] = useState(false);
  const [attachedResult, setAttachedResult] = useState<{
    slug: string;
    publicUrl: string;
    editUrl: string;
  } | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";

  // Estados do Robô de WhatsApp
  const [botStatus, setBotStatus] = useState<any>(null);
  const [syncingBot, setSyncingBot] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const loadFunnels = async () => {
    setLoading(true);
    try {
      const [res, botRes] = await Promise.all([
        getMyPartnerFunnelsAction(impersonateUserId),
        getPartnerBotFlowStatusAction(impersonateUserId),
      ]);
      if (res.success && res.funnels) {
        setFunnels(res.funnels);
      }
      if (botRes && botRes.success) {
        setBotStatus(botRes);
      }
    } catch (e) {
      console.error("Erro ao carregar funis e robô:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncMasterFlow = async () => {
    if (
      !confirm(
        "Deseja sincronizar seu Robô de WhatsApp com o Modelo Oficial Mestre do Super Admin? As mensagens e estratégias recomendadas serão atualizadas mantendo suas comissões ativas."
      )
    ) {
      return;
    }
    setSyncingBot(true);
    try {
      const res = await syncMyPartnerBotFlowAction(impersonateUserId);
      if (res.success) {
        setSyncToast("✅ Robô de WhatsApp sincronizado com sucesso com o modelo oficial do Super Admin!");
        setTimeout(() => setSyncToast(null), 5000);
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao sincronizar fluxo.");
      }
    } catch (e: any) {
      alert("Erro ao sincronizar fluxo: " + (e?.message || e));
    } finally {
      setSyncingBot(false);
    }
  };

  useEffect(() => {
    loadFunnels();
  }, [impersonateUserId]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCreateFunnel = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createPartnerFunnelAction({
        productKey: selectedProduct,
        usageMode: selectedUsageMode,
        noePageSlug: noePageSlug.trim() || undefined,
        customTitle: customTitle.trim() || undefined,
        customDescription: customDescription.trim() || undefined,
        targetUserId: impersonateUserId,
      });

      if (res.success && res.funnel) {
        setIsCreateModalOpen(false);
        setCustomTitle("");
        setCustomDescription("");
        setNoePageSlug("");
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao criar funil.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFunnel) return;
    setSavingConfig(true);
    try {
      const res = await updatePartnerFunnelAction(
        selectedFunnel.id,
        {
          title: editTitle,
          settings: {
            ...selectedFunnel.settings,
            agendaCalloutText: editAgendaCallout,
          },
        },
        impersonateUserId
      );
      if (res.success && res.funnel) {
        setIsConfigModalOpen(false);
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao salvar alterações.");
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleDeleteFunnel = async (funnelId: string) => {
    if (!confirm("Tem certeza que deseja remover esta Máquina de Vendas?")) return;
    const res = await deletePartnerFunnelAction(funnelId, impersonateUserId);
    if (res.success) {
      await loadFunnels();
    } else {
      alert(res.error || "Erro ao excluir.");
    }
  };

  const handleAttachToNoePage = async (funnel: PartnerOnboardingFunnel) => {
    setAttachingToNoePage(true);
    setAttachedResult(null);
    try {
      const res = await attachFunnelToNoePageAction(funnel.id, funnel.noePageSlug, impersonateUserId);
      if (res.success && res.slug) {
        setAttachedResult({
          slug: res.slug,
          publicUrl: res.publicUrl,
          editUrl: res.editUrl,
        });
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao conectar página no NoePage.");
      }
    } finally {
      setAttachingToNoePage(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-zinc-900 via-zinc-950 to-indigo-950/40 border-2 border-fuchsia-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
      {/* Top Header da Seção */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-fuchsia-600 via-pink-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-fuchsia-950/50">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                Máquina de Vendas & Onboarding
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Piloto Automático
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Seus Funis de Onboarding Interativos
            </h2>
            <p className="text-xs text-zinc-400">
              O cliente entra, responde perguntas rápidas, vê o mini-site ou a página dele gerada ao vivo e finaliza a compra com o seu rastreio (<strong className="text-fuchsia-400">?ref={refCode}</strong>).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedProduct("BIOSITE");
            setSelectedUsageMode("DIRECT_LINK");
            setIsCreateModalOpen(true);
          }}
          className="px-4 py-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 transition-all hover:scale-[1.02] active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Criar / Ativar Funil Onboarding</span>
        </button>
      </div>

      {/* ─── BANNER OFICIAL DE AUTOMAÇÃO WHATSAPP DO FUNIL ─── */}
      <div className="bg-zinc-950/80 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                <Bot className="w-3.5 h-3.5 text-emerald-400" />
                <span>Automação WhatsApp do Funil (#biosite)</span>
              </span>

              {botStatus?.hasPartnerWhatsApp ? (
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    WhatsApp Próprio Conectado{" "}
                    {botStatus.partnerWhatsAppNumber ? `(${botStatus.partnerWhatsAppNumber})` : ""}
                  </span>
                </span>
              ) : (
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Disparo via WhatsApp Central (Fallback Seguro Ativo)</span>
                </span>
              )}

              {botStatus?.hasFlow && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono">
                  Gatilho: #biosite
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>Máquina de Vendas no WhatsApp Conectada ao seu Link</span>
            </h3>

            <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
              Assim que o cliente criar o mini-site pelo seu link, o robô dispara a sequência automática no WhatsApp dele com o seu link de checkout (<code className="text-emerald-400">?ref={refCode}</code>) e seus dados de consultor. Você pode editar mensagens e áudios próprios no construtor ou sincronizar com o modelo oficial a qualquer momento.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <a
              href="/bot-flows"
              className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700 text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
              title="Abrir construtor de robô para personalizar textos ou áudios"
            >
              <Pencil className="w-3.5 h-3.5 text-emerald-400" />
              <span>Editar no Robô</span>
            </a>

            {!botStatus?.hasPartnerWhatsApp && (
              <a
                href="/conexoes"
                className="px-4 py-2.5 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-200 hover:text-white border border-indigo-800/80 text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
                title="Conectar meu WhatsApp próprio para disparar pelo meu número"
              >
                <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                <span>Conectar Meu WhatsApp</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleSyncMasterFlow}
              disabled={syncingBot}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs transition-all shadow-lg shadow-emerald-950/40 flex items-center gap-2 disabled:opacity-50"
              title="Puxar as melhorias e mensagens mais recentes do Modelo Mestre do Super Admin"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBot ? "animate-spin" : ""}`} />
              <span>{syncingBot ? "Sincronizando..." : "Sincronizar Modelo Oficial"}</span>
            </button>
          </div>
        </div>

        {syncToast && (
          <div className="mt-3 p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}
      </div>

      {/* Listagem de Funis do Parceiro */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-3 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin text-fuchsia-500" />
          <span className="text-xs font-bold">Carregando suas Máquinas de Vendas...</span>
        </div>
      ) : funnels.filter((f) => f.productKey !== "MINEAPP" && !f.id.includes("mineapp")).length === 0 ? (
        <div className="py-10 text-center text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl">
          Nenhum funil configurado. Clique no botão acima para ativar sua Máquina de Vendas do Bio Site!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {funnels
            .filter((f) => f.productKey !== "MINEAPP" && !f.id.includes("mineapp"))
            .map((funnel) => {
            const fullSalesUrl = `${origin}${funnel.salesPageUrl}`;
            const fullDirectUrl = `${origin}${funnel.directOnboardingUrl}`;
            const isBio = funnel.productKey === "BIOSITE";

            return (
              <div
                key={funnel.id}
                className="bg-zinc-900/70 border border-zinc-800 hover:border-fuchsia-500/40 rounded-3xl p-6 flex flex-col justify-between space-y-5 transition-all shadow-xl"
              >
                <div className="space-y-4">
                  {/* Badge & Status */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 ${
                        isBio
                          ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                          : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                      }`}
                    >
                      {isBio ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
                      <span>{funnel.badgeText}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Rastreando Ativo</span>
                    </span>
                  </div>

                  {/* Título & Descrição */}
                  <div>
                    <h3 className="text-lg font-black text-white">{funnel.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{funnel.description}</p>
                  </div>

                  {/* Modo de Uso */}
                  <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-bold">Modo de Funcionamento:</span>
                    {funnel.usageMode === "EMBED_IN_PAGE" ? (
                      <span className="font-bold text-[11px] text-fuchsia-300 bg-fuchsia-500/10 border border-fuchsia-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Globe className="w-3 h-3 text-fuchsia-400" />
                        <span>Embutido na Página: /noepage/{funnel.noePageSlug || "site"}</span>
                      </span>
                    ) : (
                      <span className="font-bold text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Share2 className="w-3 h-3 text-emerald-400" />
                        <span>Link Direto Rastreável</span>
                      </span>
                    )}
                  </div>

                  {/* Links Rastreáveis com Copiar */}
                  <div className="space-y-3 pt-2">
                    {/* Link 1: Página de Vendas Completa */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-400 mb-1">
                        <span>1. Página de Vendas com Demonstração:</span>
                        <a
                          href={fullSalesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-fuchsia-400 hover:underline flex items-center gap-1"
                        >
                          <span>Testar Página</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={fullSalesUrl}
                          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[11px] font-mono text-fuchsia-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy(fullSalesUrl, `sales_${funnel.id}`)}
                          className="px-3 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                        >
                          {copiedKey === `sales_${funnel.id}` ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === `sales_${funnel.id}` ? "Copiado" : "Copiar"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Link 2: Gerador Instantâneo Direto */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-400 mb-1">
                        <span>2. Gerador Instantâneo Direto:</span>
                        <a
                          href={fullDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:underline flex items-center gap-1"
                        >
                          <span>Abrir Gerador</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={fullDirectUrl}
                          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[11px] font-mono text-emerald-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy(fullDirectUrl, `direct_${funnel.id}`)}
                          className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1 shrink-0"
                        >
                          {copiedKey === `direct_${funnel.id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === `direct_${funnel.id}` ? "Copiado" : "Copiar"}</span>
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `Olá! Teste agora o gerador automático e veja o seu mini-site pronto em 2 minutos pelo meu link oficial: ${fullDirectUrl}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 shrink-0"
                          title="Compartilhar no WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Botões de Ação do Card */}
                <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmbedFunnel(funnel);
                      setIsEmbedModalOpen(true);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/30 text-indigo-300 text-xs font-black flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Globe className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Usar / Inserir na Minha Página</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFunnel(funnel);
                      setEditTitle(funnel.title);
                      setEditAgendaCallout(funnel.settings?.agendaCalloutText || "");
                      setIsConfigModalOpen(true);
                    }}
                    className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold flex items-center gap-1 transition-all"
                    title="Configurar Textos e Chamadas"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  {!funnel.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFunnel(funnel.id)}
                      className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-bold transition-all"
                      title="Excluir este funil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── MODAL 1: CRIAR / ATIVAR NOVO FUNIL ONBOARDING ─── */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-fuchsia-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-fuchsia-400" />
                <h3 className="text-base font-black text-white">
                  Criar Nova Máquina de Vendas & Onboarding
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFunnel} className="space-y-4">
              {/* 1. Escolha do Produto */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-300 mb-2">
                  1. Escolha o Produto que o Funil vai Vender:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct("BIOSITE")}
                    className={`p-4 rounded-2xl border text-left transition-all space-y-1 ${
                      selectedProduct === "BIOSITE"
                        ? "bg-pink-600/20 border-pink-500 text-white shadow-lg"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <Smartphone className="w-6 h-6 text-pink-400" />
                    <span className="font-black text-xs block text-white">Bio Site & Agenda</span>
                    <span className="text-[10px] text-zinc-400 block leading-tight">
                      Mini-site com agendamento online 24h e fidelidade
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedProduct("NOEPAGE")}
                    className={`p-4 rounded-2xl border text-left transition-all space-y-1 ${
                      selectedProduct === "NOEPAGE"
                        ? "bg-indigo-600/20 border-indigo-500 text-white shadow-lg"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <LayoutTemplate className="w-6 h-6 text-indigo-400" />
                    <span className="font-black text-xs block text-white">Noé Page (Sites)</span>
                    <span className="text-[10px] text-zinc-400 block leading-tight">
                      Construtor de Landing Pages e páginas de vendas
                    </span>
                  </button>
                </div>
              </div>

              {/* 2. Como usar o Funil */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-300 mb-2">
                  2. Onde você vai usar esta Máquina de Vendas?
                </label>
                <div className="space-y-2">
                  <label
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                      selectedUsageMode === "DIRECT_LINK"
                        ? "bg-emerald-600/10 border-emerald-500 text-white"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="usageMode"
                      checked={selectedUsageMode === "DIRECT_LINK"}
                      onChange={() => setSelectedUsageMode("DIRECT_LINK")}
                      className="mt-1 accent-emerald-500"
                    />
                    <div>
                      <span className="font-bold text-xs block text-white">
                        Usar Link Rastreável Separado (Direto)
                      </span>
                      <span className="text-[11px] text-zinc-400 block">
                        Link pronto para postar no WhatsApp, tráfego pago, direct e redes sociais.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                      selectedUsageMode === "EMBED_IN_PAGE"
                        ? "bg-fuchsia-600/10 border-fuchsia-500 text-white"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="usageMode"
                      checked={selectedUsageMode === "EMBED_IN_PAGE"}
                      onChange={() => setSelectedUsageMode("EMBED_IN_PAGE")}
                      className="mt-1 accent-fuchsia-500"
                    />
                    <div>
                      <span className="font-bold text-xs block text-white">
                        Adicionar / Embutir em uma Página do Noé Page
                      </span>
                      <span className="text-[11px] text-zinc-400 block">
                        Cria ou conecta sua página de vendas no Noé Page com a Máquina de Vendas embutida.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Nome Customizado */}
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 uppercase mb-1">
                  Título / Nome da sua Máquina de Vendas:
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={
                    selectedProduct === "BIOSITE"
                      ? "Ex: Minha Máquina de Vendas Bio Site"
                      : "Ex: Minha Máquina de Páginas de Alta Conversão"
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg"
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Criar Máquina de Vendas</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: USAR / EMBUTIR NA PÁGINA (NOÉ PAGE) ─── */}
      {isEmbedModalOpen && embedFunnel && (
        <div className="fixed inset-0 z-[9999] bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-indigo-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-black text-white">
                  Usar Funil Onboarding na Minha Página
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEmbedModalOpen(false);
                  setAttachedResult(null);
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-zinc-300">
              <p>
                Você pode utilizar este funil de duas formas na sua página de vendas:
              </p>

              {/* OPÇÃO 1: CONEXÃO AUTOMÁTICA NO NOÉ PAGE */}
              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-white font-black">
                  <LayoutTemplate className="w-4 h-4 text-indigo-400" />
                  <span>Opção 1: Conectar Direto no Construtor Noé Page</span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  O sistema cria ou atualiza sua página no Noé Page vinculando automaticamente os botões de ação e checkout ao seu link de parceiro (<strong className="text-fuchsia-400">?ref={refCode}</strong>).
                </p>

                {attachedResult ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2">
                    <span className="font-bold block">✅ Página Conectada com Sucesso!</span>
                    <div className="flex items-center gap-2">
                      <a
                        href={attachedResult.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-black text-[11px] uppercase"
                      >
                        Ver Página no Ar
                      </a>
                      <a
                        href={attachedResult.editUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-[11px]"
                      >
                        Abrir no Construtor NoePage
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={attachingToNoePage}
                    onClick={() => handleAttachToNoePage(embedFunnel)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    {attachingToNoePage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>Conectar / Criar Minha Página no Noé Page</span>
                  </button>
                )}
              </div>

              {/* OPÇÃO 2: CÓDIGO IFRAME PARA QUALQUER SITE EXTERNO */}
              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-white font-black">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <span>Opção 2: Código Embed / Iframe (Para Qualquer Site)</span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Se você tiver um site em WordPress, Wix ou página própria externa, copie o código abaixo e cole no seu site para exibir o gerador interativo:
                </p>

                <div className="relative">
                  <textarea
                    readOnly
                    rows={3}
                    value={`<iframe src="${origin}${embedFunnel.directOnboardingUrl}&in_frame=1" style="width: 100%; min-height: 720px; border: none; border-radius: 16px;" allow="camera; microphone; clipboard-write"></iframe>`}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-[10px] font-mono text-zinc-300 outline-none resize-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `<iframe src="${origin}${embedFunnel.directOnboardingUrl}&in_frame=1" style="width: 100%; min-height: 720px; border: none; border-radius: 16px;" allow="camera; microphone; clipboard-write"></iframe>`,
                        "embed_code"
                      )
                    }
                    className="absolute right-2 top-2 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-white border border-zinc-700 flex items-center gap-1"
                  >
                    {copiedKey === "embed_code" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === "embed_code" ? "Copiado!" : "Copiar"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: CONFIGURAÇÕES & TEXTOS DO FUNIL ─── */}
      {isConfigModalOpen && selectedFunnel && (
        <div className="fixed inset-0 z-[9999] bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-fuchsia-400" />
                <h3 className="text-base font-black text-white">
                  Configurar Máquina de Vendas
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-zinc-300 uppercase mb-1">
                  Título do Funil:
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                />
              </div>

              {selectedFunnel.productKey === "BIOSITE" && (
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 uppercase mb-1">
                    Chamada Persuasiva da Agenda (Gatilho Dopamina):
                  </label>
                  <input
                    type="text"
                    value={editAgendaCallout}
                    onChange={(e) => setEditAgendaCallout(e.target.value)}
                    placeholder="Marque seus horários na sua agenda e comece a lotar sua agenda..."
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Esta frase aparece apontando para a agenda no mini-site do lead para induzi-lo ao checkout.
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg"
                >
                  {savingConfig ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

