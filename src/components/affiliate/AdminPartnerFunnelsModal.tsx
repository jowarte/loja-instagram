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
  Globe,
  Pencil,
  Eye,
  User,
  Bot,
  RefreshCw,
} from "lucide-react";
import {
  PartnerOnboardingFunnel,
  FunnelProductType,
  FunnelUsageMode,
} from "@/lib/partnerFunnelsService";
import {
  getPartnerFunnelsByAdminAction,
  createPartnerFunnelAction,
  updatePartnerFunnelAction,
  deletePartnerFunnelAction,
  attachFunnelToNoePageAction,
  syncMyPartnerBotFlowAction,
} from "@/app/parceiro/funnelsActions";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetUserId: string;
  partnerName: string;
  refCode: string;
}

export function AdminPartnerFunnelsModal({
  isOpen,
  onClose,
  targetUserId,
  partnerName,
  refCode,
}: Props) {
  const [funnels, setFunnels] = useState<PartnerOnboardingFunnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Estados de criação
  const [isCreating, setIsCreating] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<FunnelProductType>("BIOSITE");
  const [selectedUsageMode, setSelectedUsageMode] = useState<FunnelUsageMode>("DIRECT_LINK");
  const [customTitle, setCustomTitle] = useState("");
  const [savingNew, setSavingNew] = useState(false);

  // Estados de edição específica de um funil
  const [editingFunnel, setEditingFunnel] = useState<PartnerOnboardingFunnel | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAgendaCallout, setEditAgendaCallout] = useState("");
  const [editCheckoutUrl, setEditCheckoutUrl] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "paused">("active");
  const [savingEdit, setSavingEdit] = useState(false);
  const [syncingBot, setSyncingBot] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";

  const handleSyncBot = async () => {
    if (!confirm(`Deseja sincronizar o Robô WhatsApp deste parceiro (${partnerName}) com o Modelo Oficial Mestre do Super Admin?`)) {
      return;
    }
    setSyncingBot(true);
    try {
      const res = await syncMyPartnerBotFlowAction(targetUserId);
      if (res.success) {
        alert("✅ Robô de WhatsApp do parceiro atualizado com sucesso com o modelo oficial!");
      } else {
        alert(res.error || "Erro ao sincronizar fluxo.");
      }
    } finally {
      setSyncingBot(false);
    }
  };

  const loadFunnels = async () => {
    setLoading(true);
    const res = await getPartnerFunnelsByAdminAction(targetUserId);
    if (res.success && res.funnels) {
      setFunnels(res.funnels);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen && targetUserId) {
      loadFunnels();
      setIsCreating(false);
      setEditingFunnel(null);
    }
  }, [isOpen, targetUserId]);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNew(true);
    try {
      const res = await createPartnerFunnelAction({
        productKey: selectedProduct,
        usageMode: selectedUsageMode,
        customTitle: customTitle.trim() || undefined,
        targetUserId,
      });
      if (res.success) {
        setIsCreating(false);
        setCustomTitle("");
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao criar funil.");
      }
    } finally {
      setSavingNew(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFunnel) return;
    setSavingEdit(true);
    try {
      const res = await updatePartnerFunnelAction(
        editingFunnel.id,
        {
          title: editTitle,
          status: editStatus,
          checkoutUrl: editCheckoutUrl.trim() || editingFunnel.checkoutUrl,
          settings: {
            ...editingFunnel.settings,
            agendaCalloutText: editAgendaCallout,
          },
        },
        targetUserId
      );
      if (res.success) {
        setEditingFunnel(null);
        await loadFunnels();
      } else {
        alert(res.error || "Erro ao salvar alterações.");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (funnelId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta Máquina de Vendas deste parceiro?")) return;
    const res = await deletePartnerFunnelAction(funnelId, targetUserId);
    if (res.success) {
      await loadFunnels();
    } else {
      alert(res.error || "Erro ao excluir.");
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-fuchsia-500/30 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* Top Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between gap-4 bg-gradient-to-r from-zinc-900 via-zinc-900 to-fuchsia-950/30">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                Administração de Funis
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                ?ref={refCode}
              </span>
            </div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-fuchsia-400" />
              <span>Máquinas de Vendas & Funis: {partnerName}</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Personalize textos, links de checkout e configurações específicas deste parceiro.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncBot}
              disabled={syncingBot}
              className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-50"
              title="Sincronizar o fluxo de WhatsApp deste parceiro com o Modelo Mestre Oficial"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingBot ? "animate-spin" : ""}`} />
              <span>{syncingBot ? "Sincronizando..." : "Sincronizar Robô"}</span>
            </button>
            <a
              href={`/parceiro/dashboard?impersonate=${targetUserId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Abre o painel completo deste parceiro para você gerenciar como ele"
            >
              <span>Ver Portal do Parceiro</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corpo do Modal com Scroll */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Barra de Ação */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-300">
              Funis Configurados ({funnels.length})
            </span>
            <button
              type="button"
              onClick={() => setIsCreating(!isCreating)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:opacity-95 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isCreating ? "Fechar Novo Funil" : "+ Adicionar Funil p/ Parceiro"}</span>
            </button>
          </div>

          {/* FORMULÁRIO DE CRIAÇÃO PARA O PARCEIRO */}
          {isCreating && (
            <form
              onSubmit={handleCreate}
              className="p-5 rounded-2xl bg-zinc-950/80 border border-fuchsia-500/30 space-y-4 animate-in fade-in duration-150"
            >
              <h3 className="text-xs font-black uppercase text-fuchsia-400 tracking-wider">
                Novo Funil Onboarding para {partnerName}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                    Produto:
                  </label>
                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="BIOSITE">📱 Bio Site (Mini-site com Agenda & Fidelidade)</option>
                    <option value="NOEPAGE">💻 Noé Page (Construtor de Landing Pages)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                    Modo de Uso:
                  </label>
                  <select
                    value={selectedUsageMode}
                    onChange={(e) => setSelectedUsageMode(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="DIRECT_LINK">🔗 Link Direto de Divulgação</option>
                    <option value="EMBED_IN_PAGE">🌐 Embutido em Página do Noé Page</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  Título / Nome da Máquina de Vendas:
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Ex: Máquina de Vendas Especial Andreia"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-black uppercase flex items-center gap-1.5"
                >
                  {savingNew ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Salvar Funil para o Parceiro</span>
                </button>
              </div>
            </form>
          )}

          {/* FORMULÁRIO DE EDIÇÃO ESPECÍFICA DE UM FUNIL */}
          {editingFunnel && (
            <form
              onSubmit={handleSaveEdit}
              className="p-5 rounded-2xl bg-zinc-950 border border-indigo-500/40 space-y-4 animate-in fade-in duration-150"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Pencil className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-black uppercase text-white tracking-wider">
                    Editar Configuração: {editingFunnel.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingFunnel(null)}
                  className="text-zinc-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                    Título do Funil:
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                    Status do Funil:
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="active">🟢 Ativo (Recebendo Tráfego)</option>
                    <option value="paused">⏸️ Pausado</option>
                  </select>
                </div>
              </div>

              {editingFunnel.productKey === "BIOSITE" && (
                <div>
                  <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                    Chamada Persuasiva da Agenda (Gatilho Dopamina):
                  </label>
                  <input
                    type="text"
                    value={editAgendaCallout}
                    onChange={(e) => setEditAgendaCallout(e.target.value)}
                    placeholder="Marque seus horários na sua agenda e comece a lotar sua agenda..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                  URL de Checkout Personalizada (Opcional):
                </label>
                <input
                  type="text"
                  value={editCheckoutUrl}
                  onChange={(e) => setEditCheckoutUrl(e.target.value)}
                  placeholder="/biosite/planos ou link externo da Kiwify/Hotmart com tracking"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFunnel(null)}
                  className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase flex items-center gap-1.5"
                >
                  {savingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          )}

          {/* LISTA DOS FUNIS */}
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-5 h-5 animate-spin text-fuchsia-500" />
              <span className="text-xs font-bold">Carregando funis de {partnerName}...</span>
            </div>
          ) : funnels.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-2xl">
              Nenhum funil encontrado para este parceiro.
            </div>
          ) : (
            <div className="space-y-4">
              {funnels.map((funnel) => {
                const fullSalesUrl = `${origin}${funnel.salesPageUrl}`;
                const fullDirectUrl = `${origin}${funnel.directOnboardingUrl}`;
                const isBio = funnel.productKey === "BIOSITE";

                return (
                  <div
                    key={funnel.id}
                    className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 hover:border-zinc-700 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border flex items-center gap-1 ${
                            isBio
                              ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                              : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                          }`}
                        >
                          {isBio ? <Smartphone className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                          <span>{isBio ? "Bio Site & Agenda" : "Noé Page"}</span>
                        </span>
                        <h4 className="font-black text-white text-sm">{funnel.title}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            funnel.status === "active"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          {funnel.status === "active" ? "🟢 Ativo" : "⏸️ Pausado"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFunnel(funnel);
                            setEditTitle(funnel.title);
                            setEditAgendaCallout(funnel.settings?.agendaCalloutText || "");
                            setEditCheckoutUrl(funnel.checkoutUrl || "");
                            setEditStatus(funnel.status || "active");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold flex items-center gap-1 transition-colors"
                          title="Editar Configurações Específicas deste Funil"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Configurar</span>
                        </button>
                        {!funnel.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleDelete(funnel.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
                            title="Excluir este funil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-400">
                          <span>1. Página de Vendas:</span>
                          <a
                            href={fullSalesUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-fuchsia-400 hover:underline flex items-center gap-0.5"
                          >
                            <span>Abrir</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            readOnly
                            value={fullSalesUrl}
                            className="flex-1 bg-transparent text-[10px] font-mono text-zinc-300 outline-none truncate"
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy(fullSalesUrl, `s_${funnel.id}`)}
                            className="p-1 rounded text-zinc-400 hover:text-white"
                          >
                            {copiedKey === `s_${funnel.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-400">
                          <span>2. Gerador Onboarding Direto:</span>
                          <a
                            href={fullDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:underline flex items-center gap-0.5"
                          >
                            <span>Abrir</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            readOnly
                            value={fullDirectUrl}
                            className="flex-1 bg-transparent text-[10px] font-mono text-zinc-300 outline-none truncate"
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy(fullDirectUrl, `d_${funnel.id}`)}
                            className="p-1 rounded text-zinc-400 hover:text-white"
                          >
                            {copiedKey === `d_${funnel.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Detalhe de Chamada / Modo */}
                    {funnel.settings?.agendaCalloutText && (
                      <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 pt-1">
                        <span className="font-bold text-amber-400">Gatilho da Agenda:</span>
                        <span className="italic truncate">&quot;{funnel.settings.agendaCalloutText}&quot;</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
