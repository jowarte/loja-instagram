/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Loader2, Save, Gift, ShieldAlert, Users, QrCode, Coins, Percent, Eye, X, Search, UserPlus, Stamp, ArrowLeft, Check, Star, Calendar, FileText, Trash2, PlusCircle, TrendingUp, DollarSign, HelpCircle, Copy, ExternalLink, Smartphone, MessageCircle, Share2, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { getFidelityProgramAction, updateFidelityProgramAction, registerCustomerDirectAction, updateCustomerCrmAction, deleteLoyaltyCustomerAction, manualBonusAction } from "../actions";
import { FidelityTour } from "./FidelityTour";
import { ReferralAdminPanel } from "./ReferralAdminPanel";

export function FidelityAdminPanel({ bioSiteId, onUpdate }: { bioSiteId: string; onUpdate?: (data: any) => void }) {
  const [showReferralPanel, setShowReferralPanel] = React.useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [program, setProgram] = useState<any>(null);
  const [permission, setPermission] = useState<any>(null);
  const [showTour, setShowTour] = useState(false);

  // App Sharing State
  const [copiedAppUrl, setCopiedAppUrl] = useState(false);
  const [showAppQr, setShowAppQr] = useState(false);
  const appClientUrl = typeof window !== "undefined" ? `${window.location.origin}/appfidelidade` : "/appfidelidade";

  // Form State
  const [isActive, setIsActive] = useState(false);
  const [type, setType] = useState<"STAMPS" | "CASHBACK" | "POINTS">("STAMPS");
  const [stampsRequired, setStampsRequired] = useState(5);
  const [rewardText, setRewardText] = useState("");
  const [btnText, setBtnText] = useState("Clube Fidelidade");
  const [validationPin, setValidationPin] = useState("1234");
  const [cashbackPercent, setCashbackPercent] = useState(5.0);
  const [minRedeemAmount, setMinRedeemAmount] = useState(0.0);
  const [pointsPerReal, setPointsPerReal] = useState(1.0);
  const [pointsRewardThreshold, setPointsRewardThreshold] = useState(100);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const forceTour = urlParams.get("tour") === "1";
      const completed = localStorage.getItem(`fidelity_tour_completed_${bioSiteId || "global"}`);
      if (forceTour || !completed) {
        setShowTour(true);
      }
    }
  }, [bioSiteId]);

  // QR Code links
  const [showScannerQr, setShowScannerQr] = useState(false);
  const [scannerUrl, setScannerUrl] = useState("");

  // Customers Modal State
  const [showCustomersModal, setShowCustomersModal] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingCustomer, setViewingCustomer] = useState<any>(null);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerWhatsapp, setNewCustomerWhatsapp] = useState("");
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState("");
  
  // CRM Edit State
  const [isEditingCrm, setIsEditingCrm] = useState(false);
  const [editBirthDate, setEditBirthDate] = useState("");
  const [editCrmNotes, setEditCrmNotes] = useState("");
  const [editIsVip, setEditIsVip] = useState(false);
  const [savingCrm, setSavingCrm] = useState(false);

  // Manual Bonus State
  const [bonusCustomer, setBonusCustomer] = useState<any>(null);
  const [bonusAmount, setBonusAmount] = useState(1);
  const [bonusDescription, setBonusDescription] = useState("");
  const [savingBonus, setSavingBonus] = useState(false);

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadProgram = useCallback(async () => {
    setLoading(true);
    const res = await getFidelityProgramAction(bioSiteId);
    if (res.success && res.program) {
      setProgram(res.program);
      setPermission((res as any).permission || null);
      setIsActive(res.program.isActive);
      setType(res.program.type as any || "STAMPS");
      setStampsRequired(res.program.stampsRequired);
      setRewardText(res.program.rewardText || "");
      setBtnText(res.program.btnText || "Clube Fidelidade");
      setValidationPin(res.program.validationPin || "1234");
      setCashbackPercent(res.program.cashbackPercent);
      setMinRedeemAmount(res.program.minRedeemAmount);
      setPointsPerReal(res.program.pointsPerReal);
      setPointsRewardThreshold(res.program.pointsRewardThreshold);

      // Generate professional scanner URL
      const currentHost = window.location.origin;
      const siteSlug = res.program.bioSite?.slug || bioSiteId;
      setScannerUrl(`${currentHost}/fidelidade/${siteSlug}/scanner`);
    }
    setLoading(false);
  }, [bioSiteId]);

  useEffect(() => {
    loadProgram();
  }, [loadProgram]);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!program) return;
    setRegistering(true);
    setRegisterError("");
    
    const cleanWhatsapp = newCustomerWhatsapp.replace(/\D/g, "");
    if (cleanWhatsapp.length < 10) {
      setRegisterError("WhatsApp inválido. Digite com DDD.");
      setRegistering(false);
      return;
    }

    const res = await registerCustomerDirectAction(program.id, newCustomerName, cleanWhatsapp);
    if (res.success) {
      setNewCustomerName("");
      setNewCustomerWhatsapp("");
      setShowAddForm(false);
      loadProgram();
    } else {
      setRegisterError(res.error || "Erro ao cadastrar.");
    }
    setRegistering(false);
  };

  const handleDeleteCustomer = async (customerId: string) => {
    if (!confirm("Tem certeza que deseja excluir este cliente permanentemente? Todo o histórico dele será apagado.")) return;
    setDeletingId(customerId);
    const res = await deleteLoyaltyCustomerAction(customerId);
    if (res.success) {
      loadProgram();
      if (viewingCustomer?.id === customerId) setViewingCustomer(null);
    } else {
      alert("Erro ao excluir cliente: " + res.error);
    }
    setDeletingId(null);
  };

  const handleManualBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonusCustomer) return;
    setSavingBonus(true);
    const res = await manualBonusAction(bonusCustomer.id, {
      type,
      amount: Number(bonusAmount),
      description: bonusDescription || "Bônus Manual (Admin)"
    });
    if (res.success) {
      setBonusCustomer(null);
      setBonusAmount(1);
      setBonusDescription("");
      loadProgram();
    } else {
      alert("Erro ao aplicar bônus: " + res.error);
    }
    setSavingBonus(false);
  };

  const filteredCustomers = program?.customers?.filter((c: any) => {
    const q = searchQuery.toLowerCase();
    return c.name?.toLowerCase().includes(q) || c.whatsapp?.includes(q);
  }) || [];

  async function handleSave() {
    if (isActive && permission && permission.canPublish === false) {
      alert(permission.message || "Seu plano está suspenso ou com fatura vencida. Faça o pagamento/renovação para poder ativar o Clube de Fidelidade.");
      return;
    }
    setSaving(true);
    const res = await updateFidelityProgramAction(bioSiteId, {
      isActive,
      type,
      stampsRequired,
      rewardText,
      btnText,
      validationPin,
      cashbackPercent,
      minRedeemAmount,
      pointsPerReal,
      pointsRewardThreshold
    });
    if (res.success) {
      setProgram(res.program);
      if (onUpdate) {
        onUpdate({ loyaltyProgram: res.program });
      }
    } else {
      alert(res.error || "Erro ao salvar o programa de fidelidade.");
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10">
        <Loader2 className="w-6 h-6 text-violet-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-zinc-900 flex items-center gap-2">
            <Gift className="w-5 h-5 text-violet-600" />
            Clube de Fidelidade
          </h3>
          <p className="text-xs text-zinc-500 mt-1">Configure o programa de fidelidade (Carimbos, Cashback ou Pontos) para fidelizar seus clientes.</p>
        </div>
        <div id="fidelity-step-actions" className="flex flex-wrap items-center gap-2 mt-4 sm:mt-0">
            <button
              onClick={() => setShowTour(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 border border-amber-200 hover:border-amber-300 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl transition-all shadow-sm"
              title="Ver Guia Passo a Passo"
            >
              <HelpCircle className="w-4 h-4 text-amber-600" />
              Tutorial
            </button>
            <button
              onClick={() => setShowCustomersModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-xl transition-colors"
            >
              <Users className="w-4 h-4" />
              Lista de Clientes
            </button>
            <button
              onClick={() => setShowCustomersModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
            >
              <Star className="w-4 h-4 fill-white" />
              CRM Completo
            </button>
            <button
              onClick={() => window.open(`/appfidelidade`, "_blank")}
              className="flex items-center gap-1.5 px-4 py-2 bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-xs font-bold rounded-xl transition-all shadow-sm"
            >
              <Eye className="w-4 h-4" />
              Ver App do Cliente
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-violet-600/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar
            </button>
          </div>
      </div>

      {/* BANNER DE AVISO / PLANO SUSPENSO */}
      {permission && permission.canPublish === false && (
        <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-amber-900">
                {permission.isExpired ? "Clube de Fidelidade Suspenso / Fatura Vencida" : "Plano Bloqueado para Publicação"}
              </h4>
              <p className="text-xs text-amber-700 mt-0.5 font-medium">
                {permission.message || "Seu plano atual não permite ativar ou publicar o Clube de Fidelidade. Faça a renovação para liberar."}
              </p>
            </div>
          </div>
          <a
            href={permission.upgradeUrl || "/linknabio/pg"}
            className="w-full sm:w-auto text-center px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shrink-0 border border-violet-400/20"
          >
            Pagar Fatura / Renovar
          </a>
        </div>
      )}

      {/* ── CARD DE COMPARTILHAMENTO DO APP COM OS CLIENTES ── */}
      <div id="fidelity-step-share" className="bg-violet-50/80 border border-violet-200 rounded-2xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-violet-600 flex items-center justify-center shadow-md shadow-violet-600/20 shrink-0">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black text-zinc-900">Link do App para seus Clientes</h4>
                <span className="bg-violet-100 text-violet-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-violet-200 uppercase tracking-wider">Web App / PWA</span>
              </div>
              <p className="text-xs text-zinc-600 mt-0.5">
                Envie este link para seus clientes instalarem no celular e acompanharem os carimbos, cashback e prêmios.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAppQr(!showAppQr)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-xs font-bold text-zinc-700 transition-all shadow-sm"
            >
              <QrCode className="w-4 h-4 text-violet-600" />
              {showAppQr ? "Ocultar QR Code" : "QR Code do Balcão"}
            </button>
            
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent("🎁 Olá! Acesse nosso Clube de Fidelidade e acompanhe seus selos, cashback e prêmios direto no seu celular: " + appClientUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-all shadow-sm"
            >
              <MessageCircle className="w-4 h-4 fill-white/20" />
              Enviar no WhatsApp
            </a>
          </div>
        </div>

        {/* Link Input & Copy */}
        <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
          <div className="w-full flex-1 flex items-center bg-white border border-zinc-300 focus-within:border-violet-500 rounded-xl px-3.5 py-2.5 shadow-sm">
            <input
              type="text"
              readOnly
              value={appClientUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="w-full bg-transparent text-xs font-mono font-bold text-zinc-900 outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(appClientUrl);
                setCopiedAppUrl(true);
                setTimeout(() => setCopiedAppUrl(false), 2000);
              }
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-sm shadow-violet-600/20 shrink-0"
          >
            {copiedAppUrl ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Link Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar Link</span>
              </>
            )}
          </button>

          <a
            href={appClientUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-xs font-bold text-zinc-700 transition-all shadow-sm shrink-0"
            title="Abrir App"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="sm:hidden">Abrir App</span>
          </a>
        </div>

        {/* QR Code Balcão Display */}
        {showAppQr && (
          <div className="p-5 bg-white text-zinc-900 rounded-2xl border border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm mt-3 animate-in fade-in slide-in-from-top-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-2xl shadow-inner shrink-0">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(appClientUrl)}`}
                  alt="QR Code App Fidelidade"
                  className="w-28 h-28"
                />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-zinc-900">QR Code para Balcão ou Mesas</p>
                <p className="text-xs text-zinc-500 max-w-xs">
                  Seus clientes podem apontar a câmera do celular para este QR Code e acessar o clube de fidelidade na hora.
                </p>
                <p className="text-[11px] font-mono text-violet-600 font-bold mt-1 truncate max-w-xs">
                  {appClientUrl}
                </p>
              </div>
            </div>

            <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  window.open(`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(appClientUrl)}`, "_blank");
                }}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              >
                <Eye className="w-4 h-4" />
                Ampliar QR Code
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── INDIQUE E GANHE ── */}
      <div className="border border-purple-200 rounded-2xl overflow-hidden shadow-sm bg-gradient-to-br from-purple-50/80 to-blue-50/60">
        <button
          type="button"
          onClick={() => setShowReferralPanel(!showReferralPanel)}
          className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-purple-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-md shadow-purple-600/20">
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black text-zinc-900">Indique e Ganhe 🎁</h4>
                <span className="bg-purple-100 text-purple-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-purple-200 uppercase tracking-wider">Novo</span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">Clientes indicam amigos e ganham cashback quando o serviço é confirmado · Anti-Fraude</p>
            </div>
          </div>
          {showReferralPanel ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
        </button>
        {showReferralPanel && (
          <div className="px-5 pb-5" style={{ background: "linear-gradient(135deg, #0f0c29 0%, #1a1052 50%, #24243e 100%)", borderRadius: "0 0 16px 16px" }}>
            <ReferralAdminPanel bioSiteId={bioSiteId} />
          </div>
        )}
      </div>

      {/* Programa Ativo */}
      <div id="fidelity-step-active" className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 space-y-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-zinc-900">Programa Ativo</p>
            <p className="text-[11px] text-zinc-500">Liga ou desliga a aba de fidelidade no seu mini-site.</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isActive}
              onChange={(e) => {
                const val = e.target.checked;
                if (val && permission && permission.canPublish === false) {
                  alert(permission.message || "Seu plano está suspenso ou com fatura vencida. Faça o pagamento/renovação para ativar o Clube de Fidelidade.");
                  setIsActive(false);
                  return;
                }
                setIsActive(val);
              }}
            />
            <div className="w-11 h-6 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
          </label>
        </div>

        {isActive && (
          <div className="pt-4 border-t border-zinc-200 space-y-5">
            {/* Modalidade */}
            <div id="fidelity-step-mode">
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Modalidade do Programa</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "STAMPS", label: "Carimbos", desc: "A cada visita ganha selo" },
                  { value: "CASHBACK", label: "Cashback", desc: "Devolve % em reais" },
                  { value: "POINTS", label: "Pontos", desc: "R$ 1 gasto = X pontos" }
                ].map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setType(m.value as any)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all shadow-sm ${
                      type === m.value 
                        ? "bg-violet-50 border-violet-300 text-violet-700 font-bold" 
                        : "bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <span className="text-xs font-bold">{m.label}</span>
                    <span className="text-[9px] opacity-75 mt-0.5">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Configurações específicas */}
            {type === "STAMPS" && (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-600 mb-1">
                    Quantos selos para ganhar a recompensa?
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="2"
                      max="10"
                      value={stampsRequired}
                      onChange={(e) => setStampsRequired(Number(e.target.value))}
                      className="flex-1 accent-violet-600"
                    />
                    <span className="text-xl font-black text-violet-600 w-8 text-center">{stampsRequired}</span>
                  </div>

                  {/* Pré-visualização do Cartão do Cliente */}
                  <div className="mt-6">
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-3 text-center">Pré-visualização do Cartão</p>
                    
                    <div 
                      className="relative overflow-hidden rounded-3xl mx-auto max-w-md transform hover:scale-[1.01] transition-transform cursor-default"
                      style={{ 
                        background: "linear-gradient(145deg, #1e1b4b 0%, #312e81 25%, #4c1d95 50%, #6d28d9 75%, #7c3aed 100%)",
                        boxShadow: "0 20px 60px -15px rgba(109, 40, 217, 0.4), 0 0 0 1px rgba(255,255,255,0.08)"
                      }}
                    >
                      {/* Decorative elements */}
                      <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-400/10 rounded-full blur-xl" />
                      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-xl" />
                      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      
                      <div className="relative z-10 p-7">
                        {/* Header com estilo gold */}
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xl" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                              <Gift className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-black text-white text-base tracking-tight" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>Cartão Fidelidade</h4>
                              <p className="text-[10px] font-semibold" style={{ color: "#c4b5fd" }}>Acumule carimbos e ganhe prêmios</p>
                            </div>
                          </div>
                          <div className="px-3 py-1.5 rounded-full text-xs font-black" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#fff", boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)" }}>
                            {stampsRequired} selos
                          </div>
                        </div>
                        
                        {/* Stamps grid - números grandes e coloridos */}
                        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(stampsRequired, 5)}, 1fr)` }}>
                          {Array.from({ length: stampsRequired }).map((_, i) => {
                            const colors = [
                              "from-violet-500 to-purple-600",
                              "from-fuchsia-500 to-pink-600", 
                              "from-pink-500 to-rose-600",
                              "from-amber-400 to-orange-500",
                              "from-emerald-400 to-teal-500",
                              "from-cyan-400 to-blue-500",
                              "from-blue-500 to-indigo-600",
                              "from-rose-400 to-red-500",
                              "from-lime-400 to-green-500",
                              "from-yellow-400 to-amber-500"
                            ];
                            const colorClass = colors[i % colors.length];
                            return (
                              <div key={i} className="flex flex-col items-center gap-1.5">
                                <div 
                                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center shadow-lg relative overflow-hidden`}
                                  style={{ boxShadow: "0 4px 15px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)" }}
                                >
                                  <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 rounded-t-2xl" />
                                  <span className="relative text-xl font-black text-white" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>{i + 1}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Divider decorativo */}
                        <div className="my-5 flex items-center gap-3">
                          <div className="flex-1 h-[1px] bg-white/10" />
                          <Stamp className="w-4 h-4 text-white/30" />
                          <div className="flex-1 h-[1px] bg-white/10" />
                        </div>
                        
                        {/* Recompensa */}
                        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl p-4" style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)" }}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", boxShadow: "0 4px 12px rgba(245, 158, 11, 0.4)" }}>
                            <span className="text-lg">🏆</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "#c4b5fd" }}>Recompensa</p>
                            <p className="text-sm font-black text-white mt-0.5">
                              {rewardText || "Prêmio Especial"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div id="fidelity-step-reward">
                  <label className="block text-[11px] font-bold text-zinc-600 mb-1">Qual é a recompensa?</label>
                  <input
                    value={rewardText}
                    onChange={(e) => setRewardText(e.target.value)}
                    placeholder="Ex: 1 Pé e Mão Grátis"
                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                  />
                </div>
              </div>
            )}

            {type === "CASHBACK" && (
              <div id="fidelity-step-reward" className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">Percentual de Cashback de volta (%)</label>
                    <div className="relative">
                      <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="number"
                        step="0.1"
                        value={cashbackPercent}
                        onChange={(e) => setCashbackPercent(Number(e.target.value))}
                        className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl pl-4 pr-10 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">Saldo Mínimo para Resgate (R$)</label>
                    <div className="relative">
                      <Coins className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <input
                        type="number"
                        step="1"
                        value={minRedeemAmount}
                        onChange={(e) => setMinRedeemAmount(Number(e.target.value))}
                        className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl pl-4 pr-10 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {type === "POINTS" && (
              <div id="fidelity-step-reward" className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">Pontos por cada R$ 1,00 gasto</label>
                    <input
                      type="number"
                      step="0.1"
                      value={pointsPerReal}
                      onChange={(e) => setPointsPerReal(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">Pontos necessários para resgatar</label>
                    <input
                      type="number"
                      value={pointsRewardThreshold}
                      onChange={(e) => setPointsRewardThreshold(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-zinc-600 mb-1">Recompensa (Prêmio)</label>
                  <input
                    value={rewardText}
                    onChange={(e) => setRewardText(e.target.value)}
                    placeholder="Ex: R$ 50 de desconto ou brinde manicure"
                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
                  />
                </div>
              </div>
            )}
            {/* Texto do Botão */}
            <div id="fidelity-step-btn-text">
              <label className="block text-[11px] font-bold text-zinc-600 mb-1">Texto do Botão no Site</label>
              <input
                value={btnText}
                onChange={(e) => setBtnText(e.target.value)}
                placeholder="Ex: Clube Fidelidade"
                className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none shadow-sm"
              />
            </div>

            {/* PIN de Senha do Caixa */}
            <div id="fidelity-step-pin">
              <label className="block text-[11px] font-bold text-zinc-600 mb-1">PIN de Validação (Senha do Caixa)</label>
              <p className="text-[10px] text-zinc-500 mb-2">A senha que o funcionário insere no celular do cliente para creditar os pontos ou carimbar manualmente.</p>
              <input
                value={validationPin}
                onChange={(e) => setValidationPin(e.target.value)}
                placeholder="Ex: 1234"
                type="text"
                maxLength={4}
                className="w-32 bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-2.5 text-sm text-zinc-900 outline-none font-mono tracking-widest text-center shadow-sm"
              />
            </div>

            {/* Link do Scanner da Manicure */}
            <div id="fidelity-step-scanner" className="bg-violet-50 border border-violet-100 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-violet-700">
                <QrCode className="w-5 h-5" />
                <span className="text-xs font-bold">Painel do Leitor (Câmera da Manicure)</span>
              </div>
              <p className="text-[11px] text-violet-600/90 leading-relaxed">
                Abra este link no celular de suas manicures ou recepcionistas. Elas poderão usar a câmera para escanear as clientes e creditar pontos.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <input
                  readOnly
                  value={scannerUrl}
                  className="flex-1 bg-white border border-violet-200 rounded-lg px-2.5 py-1.5 text-[11px] text-zinc-700 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowScannerQr(!showScannerQr)}
                  className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-sm"
                >
                  <Eye className="w-3.5 h-3.5" />
                  QR Code Link
                </button>
              </div>
              {showScannerQr && (
                <div className="flex flex-col items-center justify-center p-3 bg-white rounded-lg border border-violet-200 mt-2">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(scannerUrl)}`}
                    alt="Scanner QR Link"
                    className="w-28 h-28"
                  />
                  <span className="text-[9px] text-zinc-500 mt-2">Aponte a câmera do celular para abrir o scanner</span>
                </div>
              )}
            </div>

            {/* Como Funciona */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-700">Instruções de Uso no Salão</p>
                <p className="text-[11px] text-amber-800 mt-1">
                  1. O cliente acessa o mini-site, clica em &quot;Fidelidade&quot; e vê seu QR Code.<br/>
                  2. Ao finalizar o serviço, a manicure abre o <strong>Painel do Leitor</strong> no celular dela.<br/>
                  3. A manicure escaneia o celular do cliente e digita o valor pago (ex: R$ 50,00).<br/>
                  4. O sistema credita o cashback, selo ou pontos correspondentes em tempo real!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clientes Cadastrados */}
      {program?.customers && program.customers.length > 0 && (
        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-zinc-200 flex items-center gap-2 bg-white">
            <Users className="w-4 h-4 text-zinc-500" />
            <h4 className="text-sm font-bold text-zinc-800">Clientes Cadastrados</h4>
            <span className="ml-auto text-[10px] font-bold bg-zinc-200 px-2 py-1 rounded-md text-zinc-700">
              {program.customers.length} Leads
            </span>
          </div>
          <div className="max-h-60 overflow-y-auto">
            {program.customers.map((c: any) => (
              <div key={c.id} className="flex items-center justify-between p-4 border-b border-zinc-200/50 last:border-0 hover:bg-zinc-100/55">
                <div>
                  <p className="text-sm font-bold text-zinc-900">{c.name}</p>
                  <p className="text-xs text-zinc-600 mt-0.5">{c.whatsapp}</p>
                </div>
                <div className="text-right">
                  {type === "STAMPS" && (
                    <p className="text-sm font-black text-violet-700">
                      {c.stampsCount} / {stampsRequired} selos
                    </p>
                  )}
                  {type === "CASHBACK" && (
                    <p className="text-sm font-black text-violet-700">
                      R$ {c.cashbackBalance.toFixed(2)} acumulado
                    </p>
                  )}
                  {type === "POINTS" && (
                    <p className="text-sm font-black text-violet-700">
                      {c.pointsBalance} / {pointsRewardThreshold} pts
                    </p>
                  )}
                  {c.totalRedeemed > 0 && (
                    <p className="text-xs text-emerald-600 font-bold mt-1">Resgatou {c.totalRedeemed}x</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Customers Modal */}
      {showCustomersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-7xl shadow-2xl flex flex-col h-[95vh] animate-in zoom-in-95 duration-200 relative overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-zinc-900 flex items-center gap-2">
                  <Star className="w-6 h-6 text-violet-600 fill-violet-600" />
                  CRM Profissional
                </h3>
                <p className="text-sm text-zinc-500 mt-1">
                  Gerencie as pessoas registradas, analise métricas financeiras e aplique bônus manuais ({program?.customers?.length || 0} clientes).
                </p>
              </div>
              <button
                onClick={() => {
                  setShowCustomersModal(false);
                  setShowAddForm(false);
                  setSearchQuery("");
                  setViewingCustomer(null);
                }}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-zinc-500" />
              </button>
            </div>

            {/* Actions & Search */}
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 space-y-4">
              
              {/* Global Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-zinc-200 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Receita Total</p>
                    <p className="text-xl font-black text-zinc-900">
                      R$ {program?.customers?.reduce((acc: number, c: any) => acc + (c.totalSpent || 0), 0).toFixed(2) || "0.00"}
                    </p>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-2xl border border-zinc-200 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center text-violet-600">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Clientes</p>
                    <p className="text-xl font-black text-zinc-900">{program?.customers?.length || 0}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-zinc-200 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                    <Star className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Clientes VIP</p>
                    <p className="text-xl font-black text-zinc-900">
                      {program?.customers?.filter((c: any) => c.isVip).length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nome ou WhatsApp..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-zinc-200 hover:border-zinc-300 focus:border-violet-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-zinc-900 outline-none shadow-sm transition-colors"
                  />
                </div>
              {!showAddForm ? (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold rounded-xl transition-all shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  Novo Cliente
                </button>
              ) : (
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold rounded-xl transition-all shadow-sm"
                >
                  Cancelar
                </button>
              )}
              </div>
            </div>

            {/* Add Customer Form */}
            {showAddForm && (
              <form onSubmit={handleAddCustomer} className="p-6 bg-violet-50/30 border-b border-violet-100/60 space-y-4 animate-in slide-in-from-top-4 duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-wider mb-1">Nome Completo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Maria Souza"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="w-full bg-white border border-zinc-200 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-wider mb-1">WhatsApp (com DDD)</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: 11999998888"
                      value={newCustomerWhatsapp}
                      onChange={(e) => setNewCustomerWhatsapp(e.target.value)}
                      className="w-full bg-white border border-zinc-200 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                </div>
                {registerError && (
                  <p className="text-[10px] text-rose-600 font-bold">{registerError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={registering}
                    className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-400 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                  >
                    {registering && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Cadastrar
                  </button>
                </div>
              </form>
            )}

            {viewingCustomer ? (
              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-zinc-50/30">
                <button 
                  onClick={() => {
                  setViewingCustomer(null);
                  setIsEditingCrm(false);
                }}
                  className="flex items-center gap-1 text-xs font-bold text-zinc-500 hover:text-zinc-800 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar para lista de clientes
                </button>

                <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm relative overflow-hidden">
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-lg shadow-inner ${viewingCustomer.isVip ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-violet-600'}`}>
                      {viewingCustomer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                        {viewingCustomer.name}
                        {viewingCustomer.isVip && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                      </h3>
                      <p className="text-sm text-zinc-500">{viewingCustomer.whatsapp}</p>
                    </div>
                  </div>
                  
                  {/* Status Tag */}
                  <div className="relative z-10">
                    {(() => {
                      const daysSinceLastVisit = viewingCustomer.lastStampAt 
                        ? Math.floor((new Date().getTime() - new Date(viewingCustomer.lastStampAt).getTime()) / (1000 * 3600 * 24))
                        : 999;
                      
                      let statusText = "Novo";
                      let statusColor = "bg-blue-100 text-blue-700";
                      
                      if (viewingCustomer.stampsCount > 0 || viewingCustomer.transactions?.length > 0) {
                        if (daysSinceLastVisit <= 30) {
                          statusText = "Ativo";
                          statusColor = "bg-emerald-100 text-emerald-700";
                        } else if (daysSinceLastVisit <= 60) {
                          statusText = "Em Risco";
                          statusColor = "bg-amber-100 text-amber-700";
                        } else {
                          statusText = "Inativo";
                          statusColor = "bg-rose-100 text-rose-700";
                        }
                      }
                      
                      return (
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${statusColor}`}>
                          {statusText}
                        </span>
                      );
                    })()}
                  </div>
                  
                  {viewingCustomer.isVip && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
                  )}
                </div>

                {/* Dashboard CRM Financeiro */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Total Gasto (LTV)</span>
                    <span className="text-lg font-black text-emerald-600">
                      R$ {((viewingCustomer.totalSpent || 0)).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Visitas</span>
                    <span className="text-lg font-black text-zinc-900">
                      {viewingCustomer.transactions ? viewingCustomer.transactions.filter((t: any) => t.type.includes('CREDIT')).length : 0}
                    </span>
                  </div>
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Ticket Médio</span>
                    <span className="text-lg font-black text-violet-600">
                      R$ {
                        viewingCustomer.transactions && viewingCustomer.transactions.filter((t: any) => t.type.includes('CREDIT')).length > 0 
                        ? ((viewingCustomer.totalSpent || 0) / viewingCustomer.transactions.filter((t: any) => t.type.includes('CREDIT')).length).toFixed(2)
                        : "0.00"
                      }
                    </span>
                  </div>
                </div>

                {/* Seção de Perfil CRM Editável */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-zinc-800 flex items-center gap-2">
                      Perfil CRM
                    </h4>
                    {!isEditingCrm ? (
                      <button 
                        onClick={() => {
                          setEditBirthDate(viewingCustomer.birthDate || "");
                          setEditCrmNotes(viewingCustomer.crmNotes || "");
                          setEditIsVip(viewingCustomer.isVip || false);
                          setIsEditingCrm(true);
                        }}
                        className="text-xs font-bold text-violet-600 hover:text-violet-700"
                      >
                        Editar
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setIsEditingCrm(false)}
                          className="text-xs font-bold text-zinc-500 hover:text-zinc-700"
                          disabled={savingCrm}
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={async () => {
                            setSavingCrm(true);
                            const res = await updateCustomerCrmAction(viewingCustomer.id, {
                              birthDate: editBirthDate,
                              crmNotes: editCrmNotes,
                              isVip: editIsVip
                            });
                            if (res.success) {
                              setViewingCustomer({
                                ...viewingCustomer,
                                birthDate: editBirthDate,
                                crmNotes: editCrmNotes,
                                isVip: editIsVip
                              });
                              // Update in the list as well
                              loadProgram(); 
                              setIsEditingCrm(false);
                            }
                            setSavingCrm(false);
                          }}
                          disabled={savingCrm}
                          className="text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded-lg flex items-center gap-1"
                        >
                          {savingCrm ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                          Salvar
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditingCrm ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Data de Aniversário</label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                          <input 
                            type="text" 
                            placeholder="DD/MM" 
                            value={editBirthDate}
                            onChange={(e) => setEditBirthDate(e.target.value)}
                            className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-900 outline-none"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Notas Ocultas (Admin)</label>
                        <div className="relative">
                          <FileText className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                          <textarea 
                            placeholder="Ex: Cliente prefere atendimento às terças..."
                            value={editCrmNotes}
                            onChange={(e) => setEditCrmNotes(e.target.value)}
                            className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-900 outline-none min-h-[80px]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <input 
                          type="checkbox" 
                          id="vip-checkbox"
                          checked={editIsVip}
                          onChange={(e) => setEditIsVip(e.target.checked)}
                          className="w-4 h-4 accent-amber-500 rounded border-zinc-300"
                        />
                        <label htmlFor="vip-checkbox" className="text-xs font-bold text-zinc-800 flex items-center gap-1">
                          Marcar como Cliente VIP <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {viewingCustomer.birthDate ? (
                        <div className="flex items-center gap-2 text-sm text-zinc-700">
                          <Calendar className="w-4 h-4 text-violet-500" />
                          <span className="font-bold">Aniversário:</span> {viewingCustomer.birthDate}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <Calendar className="w-4 h-4" />
                          <span>Aniversário não cadastrado</span>
                        </div>
                      )}

                      {viewingCustomer.crmNotes ? (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                          <div className="flex items-center gap-1.5 mb-1 text-amber-700">
                            <FileText className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-wider">Notas Ocultas</span>
                          </div>
                          <p className="text-xs text-amber-900 whitespace-pre-wrap">{viewingCustomer.crmNotes}</p>
                        </div>
                      ) : (
                        <div className="text-xs text-zinc-400 italic">
                          Nenhuma nota adicionada.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {type === "STAMPS" && (
                  <div>
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 text-center">Cartão do Cliente</h4>
                    <div 
                      className="relative overflow-hidden rounded-3xl mx-auto max-w-md transform transition-transform cursor-default"
                      style={{ 
                        background: "linear-gradient(145deg, #1e1b4b 0%, #312e81 25%, #4c1d95 50%, #6d28d9 75%, #7c3aed 100%)",
                        boxShadow: "0 20px 60px -15px rgba(109, 40, 217, 0.4), 0 0 0 1px rgba(255,255,255,0.08)"
                      }}
                    >
                      <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-400/10 rounded-full blur-xl" />
                      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-xl" />
                      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      
                      <div className="relative z-10 p-7">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xl" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                              <Gift className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-black text-white text-base tracking-tight" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>Cartão Fidelidade</h4>
                              <p className="text-[10px] font-semibold" style={{ color: "#c4b5fd" }}>{viewingCustomer.name}</p>
                            </div>
                          </div>
                          <div className="px-3 py-1.5 rounded-full text-xs font-black" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#fff", boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)" }}>
                            {viewingCustomer.stampsCount} / {stampsRequired}
                          </div>
                        </div>
                        
                        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(stampsRequired, 5)}, 1fr)` }}>
                          {Array.from({ length: stampsRequired }).map((_, i) => {
                            const isStamped = i < viewingCustomer.stampsCount;
                            
                            return (
                              <div key={i} className="flex flex-col items-center gap-1.5">
                                <div 
                                  className={`w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden transition-all ${
                                    isStamped 
                                      ? "bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg scale-110" 
                                      : "bg-white/10 border-2 border-dashed border-white/30"
                                  }`}
                                  style={isStamped ? { boxShadow: "0 4px 15px rgba(16, 185, 129, 0.4), inset 0 1px 0 rgba(255,255,255,0.3)" } : {}}
                                >
                                  {isStamped ? (
                                    <>
                                      <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-2xl" />
                                      <Check strokeWidth={4} className="w-8 h-8 text-white relative" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
                                    </>
                                  ) : (
                                    <>
                                      <Stamp className="w-5 h-5 text-white/40 mb-0.5" />
                                      <span className="text-[9px] font-black text-white/30 absolute bottom-1">{i + 1}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        <div className="my-5 flex items-center gap-3">
                          <div className="flex-1 h-[1px] bg-white/10" />
                          <Stamp className="w-4 h-4 text-white/30" />
                          <div className="flex-1 h-[1px] bg-white/10" />
                        </div>
                        
                        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl p-4" style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)" }}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", boxShadow: "0 4px 12px rgba(245, 158, 11, 0.4)" }}>
                            <span className="text-lg">🏆</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "#c4b5fd" }}>Recompensa</p>
                            <p className="text-sm font-black text-white mt-0.5">
                              {rewardText || "Prêmio Especial"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Resumo e Estatísticas */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-xs font-bold text-zinc-500 uppercase mb-1">Total de Resgates</span>
                    <span className="text-2xl font-black text-zinc-900">{viewingCustomer.totalRedeemed}x</span>
                  </div>
                  <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-xs font-bold text-zinc-500 uppercase mb-1">Última Visita</span>
                    <span className="text-sm font-bold text-zinc-900">
                      {viewingCustomer.lastStampAt ? new Date(viewingCustomer.lastStampAt).toLocaleDateString("pt-BR") : "Nunca"}
                    </span>
                  </div>
                </div>

                {/* Histórico do Cliente */}
                <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
                  <h4 className="text-sm font-bold text-zinc-800 mb-4 flex items-center gap-2">
                    Histórico de Atividades
                  </h4>
                  
                  {(!viewingCustomer.transactions || viewingCustomer.transactions.length === 0) ? (
                    <div className="text-center py-8 text-zinc-400 text-xs">
                      Nenhuma atividade registrada ainda.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {viewingCustomer.transactions.map((tx: any) => (
                        <div key={tx.id} className="flex items-start gap-3 pb-4 border-b border-zinc-100 last:border-0 last:pb-0">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            tx.type.includes('CREDIT') ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                          }`}>
                            {tx.type.includes('CREDIT') ? <Stamp className="w-4 h-4" /> : <Gift className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-zinc-900">{tx.description || tx.type}</p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">
                              {new Date(tx.createdAt).toLocaleString("pt-BR")}
                            </p>
                          </div>
                          {(tx.valueAmount > 0 || tx.pointsAmount > 0) && (
                            <div className="text-right">
                              {tx.valueAmount > 0 && <p className="text-xs font-bold text-zinc-700">R$ {tx.valueAmount.toFixed(2)}</p>}
                              {tx.pointsAmount > 0 && <p className="text-xs font-bold text-violet-600">+{tx.pointsAmount} pts</p>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                {filteredCustomers.length === 0 ? (
                  <div className="text-center py-12 text-zinc-400 text-xs">
                    Nenhum cliente cadastrado ou encontrado com essa busca.
                  </div>
                ) : (
                  filteredCustomers.map((c: any) => (
                    <div
                      key={c.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-white border border-zinc-200 rounded-2xl hover:bg-zinc-50 hover:border-violet-300 transition-colors gap-4 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-lg shadow-inner ${c.isVip ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' : 'bg-violet-100 text-violet-700'}`}>
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                            {c.name}
                            {c.isVip && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                          </h4>
                          <p className="text-xs text-zinc-500 mt-0.5">{c.whatsapp}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                              LTV: R$ {(c.totalSpent || 0).toFixed(2)}
                            </span>
                            <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">
                              {c.transactions?.filter((t:any) => t.type.includes('CREDIT')).length || 0} visitas
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                        <div className="text-left sm:text-right shrink-0">
                          {type === "STAMPS" && (
                            <p className="text-sm font-black text-violet-700">
                              {c.stampsCount} / {stampsRequired} selos
                            </p>
                          )}
                          {type === "CASHBACK" && (
                            <p className="text-sm font-black text-violet-700">
                              R$ {c.cashbackBalance.toFixed(2)}
                            </p>
                          )}
                          {type === "POINTS" && (
                            <p className="text-sm font-black text-violet-700">
                              {c.pointsBalance} pts
                            </p>
                          )}
                          {c.lastStampAt && (
                            <p className="text-[10px] text-zinc-400 mt-0.5">
                              Última visita: {new Date(c.lastStampAt).toLocaleDateString("pt-BR")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setBonusCustomer(c)}
                            title="Adicionar Bônus Manual"
                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold rounded-lg transition-colors"
                          >
                            <PlusCircle className="w-4 h-4" />
                            <span className="hidden sm:inline">Bônus</span>
                          </button>
                          <button
                            onClick={() => handleDeleteCustomer(c.id)}
                            disabled={deletingId === c.id}
                            title="Excluir Cliente"
                            className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                          >
                            {deletingId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setViewingCustomer(c)}
                            title="Ver Dossiê CRM"
                            className="flex items-center gap-1 px-3 py-1.5 bg-violet-50 text-violet-700 hover:bg-violet-100 text-xs font-bold rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            <span className="hidden sm:inline">Dossiê</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
            {/* Manual Bonus Modal Overlay */}
            {bonusCustomer && (
              <div className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white border border-zinc-200 rounded-3xl w-full max-w-sm shadow-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-emerald-500" />
                      Dar Bônus Manual
                    </h4>
                    <button onClick={() => setBonusCustomer(null)} className="text-zinc-400 hover:text-zinc-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 mb-6">
                    Você está adicionando bônus para <strong>{bonusCustomer.name}</strong>.
                  </p>
                  
                  <form onSubmit={handleManualBonus} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-wider mb-1">
                        {type === 'STAMPS' ? 'Quantidade de Selos' : type === 'CASHBACK' ? 'Valor em Reais (R$)' : 'Quantidade de Pontos'}
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step={type === 'CASHBACK' ? "0.01" : "1"}
                        required
                        value={bonusAmount}
                        onChange={(e) => setBonusAmount(Number(e.target.value))}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-wider mb-1">
                        Motivo / Descrição (Opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Presente de aniversário"
                        value={bonusDescription}
                        onChange={(e) => setBonusDescription(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setBonusCustomer(null)}
                        className="px-4 py-2 text-xs font-bold text-zinc-600 hover:text-zinc-900"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={savingBonus}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl disabled:opacity-50 transition-colors"
                      >
                        {savingBonus ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        Confirmar Bônus
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <FidelityTour
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        bioSiteId={bioSiteId}
      />
    </div>
  );
}

