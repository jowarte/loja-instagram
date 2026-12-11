"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Users,
  Copy,
  Check,
  Sparkles,
  Percent,
  TrendingUp,
  Share2,
  Loader2,
  ExternalLink,
  MessageCircle,
  Eye,
  ShieldCheck,
  CreditCard,
  LogIn,
  Link2,
  Send,
} from "lucide-react";
import {
  getTeamAffiliateHubDataAction,
  saveSharedPlanAffiliateConfigAction,
} from "@/app/admin/afiliados-equipe/actions";
import { TeamMemberAffiliateProfile } from "@/lib/teamAffiliateService";

interface AssignPlanAffiliateModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    id: string;
    name: string;
    priceMonthly: number;
    priceYearly?: number | null;
    planSource: "BIOSITE" | "SAAS";
    planCategory: string;
    paymentUrl?: string;
    defaultSalesUrl?: string;
    defaultCheckoutUrl?: string;
  } | null;
}

export function AssignPlanAffiliateModal({
  isOpen,
  onClose,
  plan,
}: AssignPlanAffiliateModalProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [members, setMembers] = useState<TeamMemberAffiliateProfile[]>([]);
  const [frontPercent, setFrontPercent] = useState<number>(30);
  const [recurringPercent, setRecurringPercent] = useState<number>(10);
  const [assignMode, setAssignMode] = useState<"ALL" | "CUSTOM">("ALL");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isVisibleInPanel, setIsVisibleInPanel] = useState<boolean>(true);
  const [customSalesPageUrl, setCustomSalesPageUrl] = useState<string>("");
  const [customCheckoutUrl, setCustomCheckoutUrl] = useState<string>("");

  const [selectedMemberForLink, setSelectedMemberForLink] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && plan) {
      loadConfig();
    }
  }, [isOpen, plan?.id]);

  const loadConfig = async () => {
    if (!plan) return;
    setLoading(true);
    setSavedSuccess(false);
    const res = await getTeamAffiliateHubDataAction();
    if (res.success) {
      setMembers(res.members || []);
      if (res.members && res.members.length > 0) {
        // Prioriza selecionar primeiro um Parceiro de Expansão se houver
        const firstPartner = res.members.find((m) => m.memberCategory === "EXPANSION_PARTNER");
        setSelectedMemberForLink(firstPartner ? firstPartner.userId : res.members[0].userId);
      }
      const key = `${plan.planSource}_${plan.id}`;
      const existing = (res.unifiedPlans || []).find((p) => p.id === key);
      const defaultCheckout = plan.paymentUrl || plan.defaultCheckoutUrl || "";
      const defaultSales = (plan.planCategory === "MINEAPP" ? "/mine-app/vendas" : "/biosite/pg");

      if (existing) {
        setFrontPercent(existing.frontCommissionPercent ?? 30);
        setRecurringPercent(existing.recurringCommissionPercent ?? 10);
        if (existing.assignedUserIds.includes("ALL")) {
          setAssignMode("ALL");
          setSelectedUserIds([]);
        } else {
          setAssignMode("CUSTOM");
          setSelectedUserIds(existing.assignedUserIds);
        }
        setIsVisibleInPanel(existing.isVisibleInPanel !== false);
        
        // Limpa URLs antigas salvas (/cadastro ou /parceiro/convite) e garante /biosite/pg
        const isOutdatedSales = existing.customSalesPageUrl && (
          existing.customSalesPageUrl.includes("/cadastro") ||
          existing.customSalesPageUrl.includes("/parceiro/convite")
        );
        const validSales = existing.customSalesPageUrl && !isOutdatedSales
          ? existing.customSalesPageUrl
          : defaultSales;
        setCustomSalesPageUrl(validSales);

        // Limpa checkout antigo que era gerado como /cadastro?plan=...
        const isOutdatedCheckout = existing.customCheckoutUrl && existing.customCheckoutUrl.includes("/cadastro?plan=");
        const validCheckout = existing.customCheckoutUrl && !isOutdatedCheckout
          ? existing.customCheckoutUrl
          : defaultCheckout;
        setCustomCheckoutUrl(validCheckout);
      } else {
        setFrontPercent(30);
        setRecurringPercent(10);
        setAssignMode("ALL");
        setSelectedUserIds([]);
        setIsVisibleInPanel(true);
        setCustomSalesPageUrl(defaultSales);
        setCustomCheckoutUrl(defaultCheckout);
      }
    }
    setLoading(false);
  };

  if (!isOpen || !plan) return null;

  const price = Number(plan.priceMonthly || 0);
  const frontValue = ((price * frontPercent) / 100).toFixed(2).replace(".", ",");
  const recurringValue = ((price * recurringPercent) / 100).toFixed(2).replace(".", ",");

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    const assignedUserIds =
      assignMode === "ALL"
        ? ["ALL"]
        : selectedUserIds.length > 0
        ? selectedUserIds
        : ["ALL"];

    const res = await saveSharedPlanAffiliateConfigAction({
      planId: plan.id,
      planSource: plan.planSource,
      planCategory: plan.planCategory,
      planName: plan.name,
      priceMonthly: price,
      priceYearly: plan.priceYearly,
      frontCommissionPercent: frontPercent,
      recurringCommissionPercent: recurringPercent,
      assignedUserIds,
      customSalesPageUrl,
      customCheckoutUrl,
      isVisibleInPanel,
    });

    setSaving(false);
    if (res.success) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } else {
      alert(res.error || "Erro ao salvar configuração de afiliado.");
    }
  };

  const activeMember =
    members.find((m) => m.userId === selectedMemberForLink) || members[0];
  const refCode = activeMember?.refCode || "equipe";
  const origin = typeof window !== "undefined" ? window.location.origin : "https://noeflow.com";

  const isPartner = activeMember?.memberCategory === "EXPANSION_PARTNER";

  const buildTrackedUrl = (rawUrl: string) => {
    if (!rawUrl || !rawUrl.trim()) return "";
    const clean = rawUrl.trim();
    const base = clean.startsWith("http")
      ? clean
      : `${origin}${clean.startsWith("/") ? "" : "/"}${clean}`;
    const sep = base.includes("?") ? "&" : "?";

    const isExternalCheckout =
      base.includes("cakto") ||
      base.includes("kiwify") ||
      base.includes("hotmart") ||
      base.includes("eduzz") ||
      base.includes("mercadopago") ||
      base.includes("stripe");

    if (isExternalCheckout) {
      return `${base}${sep}ref=${encodeURIComponent(refCode)}&src=${encodeURIComponent(refCode)}&sck=${encodeURIComponent(refCode)}`;
    }

    return `${base}${sep}ref=${encodeURIComponent(refCode)}`;
  };

  const isOutdatedSales = customSalesPageUrl && (
    customSalesPageUrl.includes("/cadastro") || customSalesPageUrl.includes("/parceiro/convite")
  );
  const salesBase = customSalesPageUrl && !isOutdatedSales
    ? customSalesPageUrl
    : (plan.planCategory === "MINEAPP" ? "/mine-app/vendas" : "/biosite/pg");
  const trackedSalesUrl = buildTrackedUrl(salesBase);

  const isOutdatedCheckout = customCheckoutUrl && customCheckoutUrl.includes("/cadastro?plan=");
  const effectiveCheckoutBase = (!isOutdatedCheckout && customCheckoutUrl) || plan.paymentUrl || "";
  const trackedCheckoutUrl = effectiveCheckoutBase 
    ? buildTrackedUrl(effectiveCheckoutBase) 
    : buildTrackedUrl(`/biosite/pg?ref=${refCode}#planos`);

  const partnerLoginUrl = isPartner ? `${origin}/parceiro/login` : `${origin}/auth/login`;

  const fullKitWhatsappText = `Olá ${activeMember?.name || "Parceiro"}! 👋 Seguem os seus links oficiais para divulgar o plano *${plan.name}*:

🔗 *1. Página de Vendas com Rastreio:*
${trackedSalesUrl}

💳 *2. Link Direto do Checkout / Pagamento:*
${trackedCheckoutUrl || trackedSalesUrl}

🔑 *3. Seu Painel de Parceiro (Login):*
${partnerLoginUrl}

💰 *Suas Comissões:*
• *${frontPercent}%* (R$ ${frontValue}) na 1ª venda
• *${recurringPercent}%* (R$ ${recurringValue}/mês) na recorrência!

Boas vendas! 🚀`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                  {plan.planCategory}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Configurar Afiliado / Equipe: {plan.name}
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Defina quanto o membro ganha no Front e na Recorrência e libere este plano no painel dele.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-zinc-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-fuchsia-500" />
            <span>Carregando dados da equipe e comissões...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6 flex-1">
            {/* 1. CONTROLE DE COMISSÕES (FRONT % E RECORRÊNCIA %) COM CÁLCULO AUTOMÁTICO */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-fuchsia-400">
                  <Percent className="w-4 h-4" />
                  <span>1. Definir Comissões deste Plano (Valor base: R$ {price.toFixed(2).replace(".", ",")}/mês)</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isVisibleInPanel}
                    onChange={(e) => setIsVisibleInPanel(e.target.checked)}
                    className="rounded accent-fuchsia-600 w-4 h-4"
                  />
                  <span>Exibir no Painel do Afiliado</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Front % */}
                <div className="bg-zinc-950 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
                      💰 Comissão no Front (1ª Venda)
                    </span>
                    <span className="text-xs font-black text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                      R$ {frontValue} / venda
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={frontPercent}
                      onChange={(e) => setFrontPercent(Number(e.target.value))}
                      className="flex-1 accent-emerald-500 cursor-pointer"
                    />
                    <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-1.5 w-20">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={frontPercent}
                        onChange={(e) => setFrontPercent(Number(e.target.value))}
                        className="w-full bg-transparent text-white font-black text-xs outline-none text-right"
                      />
                      <span className="text-xs font-bold text-zinc-400 ml-1">%</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    O membro ganha <strong className="text-white">R$ {frontValue}</strong> na hora que o cliente assina.
                  </p>
                </div>

                {/* Recorrência % */}
                <div className="bg-zinc-950 border border-fuchsia-500/30 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-fuchsia-400">
                      🔄 Comissão na Recorrência (Mensal)
                    </span>
                    <span className="text-xs font-black text-fuchsia-300 bg-fuchsia-500/15 px-2.5 py-0.5 rounded-lg border border-fuchsia-500/30">
                      R$ {recurringValue} / mês
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={recurringPercent}
                      onChange={(e) => setRecurringPercent(Number(e.target.value))}
                      className="flex-1 accent-fuchsia-500 cursor-pointer"
                    />
                    <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl px-2.5 py-1.5 w-20">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={recurringPercent}
                        onChange={(e) => setRecurringPercent(Number(e.target.value))}
                        className="w-full bg-transparent text-white font-black text-xs outline-none text-right"
                      />
                      <span className="text-xs font-bold text-zinc-400 ml-1">%</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    O membro acumula <strong className="text-white">+R$ {recurringValue}/mês</strong> a cada renovação ativa.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. QUEM VAI VER ESTE PLANO NO PAINEL DELE */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-400">
                <Users className="w-4 h-4" />
                <span>2. Quais Membros da Equipe verão este Plano no Painel?</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssignMode("ALL")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    assignMode === "ALL"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                  }`}
                >
                  ✅ Liberar para Toda a Equipe
                </button>
                <button
                  type="button"
                  onClick={() => setAssignMode("CUSTOM")}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    assignMode === "CUSTOM"
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                  }`}
                >
                  🎯 Escolher Membros Específicos
                </button>
              </div>

              {assignMode === "CUSTOM" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-40 overflow-y-auto">
                  {members.map((m) => {
                    const checked = selectedUserIds.includes(m.userId);
                    return (
                      <label
                        key={m.userId}
                        className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all text-xs ${
                          checked
                            ? "bg-indigo-500/15 border-indigo-500/50 text-white"
                            : "bg-zinc-950 border-zinc-800 text-zinc-400"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleUserSelection(m.userId)}
                            className="rounded accent-indigo-500"
                          />
                          <div className="truncate">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-white truncate">{m.name}</p>
                              <span
                                className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                                  m.memberCategory === "EXPANSION_PARTNER"
                                    ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30"
                                    : "bg-zinc-800 text-zinc-400"
                                }`}
                              >
                                {m.memberCategory === "EXPANSION_PARTNER" ? "⭐ Parceiro" : "👔 Equipe"}
                              </span>
                            </div>
                            <p className="text-[10px] font-mono text-indigo-400">?ref={m.refCode}</p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. GERADOR RÁPIDO DE LINK PARA UM MEMBRO ESPECÍFICO */}
            <div className="bg-gradient-to-br from-fuchsia-950/30 via-zinc-900 to-zinc-900 border border-fuchsia-500/30 rounded-2xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-fuchsia-300">
                  <Sparkles className="w-4 h-4" />
                  <span>3. Links Rastreáveis e Acessos do Membro:</span>
                </div>
                <select
                  value={selectedMemberForLink}
                  onChange={(e) => setSelectedMemberForLink(e.target.value)}
                  className="bg-zinc-950 border border-fuchsia-500/40 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none"
                >
                  {members.some((m) => m.memberCategory === "EXPANSION_PARTNER") && (
                    <optgroup label="⭐ Parceiros de Expansão Credenciados">
                      {members
                        .filter((m) => m.memberCategory === "EXPANSION_PARTNER")
                        .map((m) => (
                          <option key={m.userId} value={m.userId}>
                            ⭐ {m.name} (?ref={m.refCode})
                          </option>
                        ))}
                    </optgroup>
                  )}
                  {members.some((m) => m.memberCategory !== "EXPANSION_PARTNER") && (
                    <optgroup label="👔 Equipe / Usuários do Sistema">
                      {members
                        .filter((m) => m.memberCategory !== "EXPANSION_PARTNER")
                        .map((m) => (
                          <option key={m.userId} value={m.userId}>
                            {m.name} (?ref={m.refCode})
                          </option>
                        ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div className="space-y-4">
                {/* 1. Link da Página de Vendas Rastreável */}
                <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5" /> Página de Vendas com Rastreio de {activeMember?.name || "Parceiro"}:
                    </label>
                    <span className="text-[10px] text-zinc-500 font-mono">?ref={refCode}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={trackedSalesUrl}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-fuchsia-300 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(trackedSalesUrl, "sales")}
                      className="px-3.5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      {copiedKey === "sales" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "sales" ? "Copiado!" : "Copiar"}</span>
                    </button>
                    <a
                      href={trackedSalesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white shrink-0"
                      title="Abrir Página de Vendas"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* 2. Link Checkout / Pagamento do Plano com Rastreio */}
                <div className="bg-zinc-950/60 border border-emerald-500/30 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" /> Link do Checkout Direto com Rastreio (?ref= e &src=):
                    </label>
                    <span className="text-[10px] text-emerald-500/80 font-mono">Pega do Plano</span>
                  </div>

                  {/* Campo de personalização da URL de Checkout do plano se desejar ajustar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <span>URL Base de Checkout (Cadastrada no Plano ou Personalizada):</span>
                    </div>
                    <input
                      type="text"
                      value={customCheckoutUrl}
                      onChange={(e) => setCustomCheckoutUrl(e.target.value)}
                      placeholder="Ex: https://checkout.cakto.com.br/plano-pro"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 font-mono outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Input com a URL Final Rastreável */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={trackedCheckoutUrl || "Defina a URL de checkout acima para gerar o link rastreado"}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-300 outline-none"
                    />
                    <button
                      type="button"
                      disabled={!trackedCheckoutUrl}
                      onClick={() => handleCopy(trackedCheckoutUrl, "checkout")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-40"
                    >
                      {copiedKey === "checkout" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "checkout" ? "Copiado!" : "Copiar"}</span>
                    </button>
                    {trackedCheckoutUrl && (
                      <a
                        href={trackedCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white shrink-0"
                        title="Abrir Checkout do Plano"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* 3. Link de Login do Parceiro (Painel) */}
                <div className="bg-zinc-950/60 border border-indigo-500/30 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                      <LogIn className="w-3.5 h-3.5" /> Link de Login do Parceiro (Acesso ao Painel):
                    </label>
                    <span className="text-[10px] text-indigo-400 font-mono">Portal do Afiliado</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Envie este link para <strong className="text-white">{activeMember?.name}</strong> acessar o painel exclusivo, ver vendas e comissões.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={partnerLoginUrl}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-indigo-300 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(partnerLoginUrl, "login")}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      {copiedKey === "login" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "login" ? "Copiado!" : "Copiar"}</span>
                    </button>
                    <a
                      href={partnerLoginUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white shrink-0"
                      title="Abrir Tela de Login do Parceiro"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Botão Especial: Kit Completo WhatsApp */}
                <div className="pt-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(fullKitWhatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>📲 Enviar Kit Completo de Vendas para {activeMember?.name || "Parceiro"} no WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-zinc-800">
              <a
                href="/admin/afiliados-equipe"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300"
              >
                <Eye className="w-4 h-4" />
                <span>Abrir Painel de Afiliados & Simulador de Ganhos</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : savedSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Salvo no Painel do Membro!</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Salvar Regra & Liberar no Painel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

