"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  CreditCard,
  X,
  Save,
  Loader2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  Phone,
  Mail,
  Sparkles,
  Clock,
  ShieldCheck,
  Globe,
  ShoppingBag,
  Gift,
  LogOut
} from "lucide-react";
import { signOut } from "next-auth/react";
import { getClientProfileAndBillingAction, updateClientProfileDetailsAction } from "@/app/admin/linknabio/actions";

interface ClientProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

export function ClientProfileModal({ isOpen, onClose, onUpdated }: ClientProfileModalProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "plan">("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Dados do formulário
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Dados do plano e fatura
  const [billingInfo, setBillingInfo] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      loadProfile();
    }
  }, [isOpen]);

  async function loadProfile() {
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");
    const res = await getClientProfileAndBillingAction();
    if (res.success && res.profile) {
      setName(res.profile.name || "");
      setEmail(res.profile.email || "");
      setPhone(res.profile.phone || "");
      setBillingInfo(res.billing);
    }
    setLoading(false);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    const res = await updateClientProfileDetailsAction({
      name,
      email,
      phone,
      password: password || undefined,
    });

    setSaving(false);
    if (res.success) {
      setSuccessMsg("Dados atualizados com sucesso!");
      setPassword("");
      if (onUpdated) onUpdated();
      setTimeout(() => setSuccessMsg(""), 3000);
    } else {
      setErrorMsg(res.error || "Erro ao salvar alterações");
    }
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 my-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Meu Perfil & Plano</h3>
                <p className="text-xs text-zinc-400">Informações cadastrais, vencimento da fatura e detalhes do plano</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === "profile"
                  ? "bg-zinc-800 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Dados Pessoais</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("plan")}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === "plan"
                  ? "bg-zinc-800 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Plano & Fatura</span>
              {billingInfo?.isExpiringSoon && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
              {billingInfo?.isExpired && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              )}
            </button>
          </div>

          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
            </div>
          ) : (
            <>
              {/* ─── TAB 1: DADOS PESSOAIS ─── */}
              {activeTab === "profile" && (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {successMsg && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Nome Completo</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">E-mail de Login</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">WhatsApp / Telefone</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="11999999999"
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                      Nova Senha (deixe em branco se não quiser alterar)
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/biosite/login" })}
                      className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold transition-all flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sair da Conta</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>Salvar Perfil</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* ─── TAB 2: PLANO & FATURA ─── */}
              {activeTab === "plan" && billingInfo && (
                <div className="space-y-4">
                  {/* Status da Fatura / Alerta */}
                  {billingInfo.isExpired ? (
                    <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 space-y-2">
                      <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Mensalidade Vencida em {billingInfo.formattedDueDate}</span>
                      </div>
                      <p className="text-[11px] text-zinc-300">
                        Sua assinatura expirou. Efetue o pagamento da fatura para reativar e manter seus mini-sites no ar.
                      </p>
                      {billingInfo.paymentUrl && (
                        <a
                          href={billingInfo.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pagar Fatura Agora</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : billingInfo.isExpiringSoon ? (
                    <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 space-y-2">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>Sua mensalidade vence em {billingInfo.daysRemaining} dias ({billingInfo.formattedDueDate})</span>
                      </div>
                      <p className="text-[11px] text-zinc-300">
                        Adiantar o pagamento garante que seus mini sites não fiquem fora do ar.
                      </p>
                      {billingInfo.paymentUrl && (
                        <a
                          href={billingInfo.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md transition-colors"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Renovar / Pagar Fatura</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <span className="text-xs font-bold text-white block">Assinatura em Dia</span>
                          <span className="text-[11px] text-zinc-400">
                            Próxima fatura vence em {billingInfo.formattedDueDate} ({billingInfo.daysRemaining} dias restantes)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Card do Plano */}
                  <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Plano Atual</span>
                        <h4 className="text-lg font-black text-white mt-0.5">{billingInfo.planName}</h4>
                        {billingInfo.isTrial && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30 mt-1">
                            <Sparkles className="w-2.5 h-2.5" /> Modo Degustação (Trial)
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-xl font-black text-white">
                          R$ {billingInfo.priceMonthly.toFixed(2).replace(".", ",")}
                        </span>
                        <span className="text-[11px] text-zinc-400 block">/mês</span>
                      </div>
                    </div>

                    {/* Barra de Uso de Mini Sites */}
                    <div className="space-y-1.5 pt-3 border-t border-zinc-800">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400 font-bold">Mini Sites Criados</span>
                        <span className="text-white font-black">
                          {billingInfo.usedBioSitesCount} de {billingInfo.maxBioSites} permitidos
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((billingInfo.usedBioSitesCount / (billingInfo.maxBioSites || 1)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Recursos Inclusos */}
                    <div className="pt-2 border-t border-zinc-800 flex flex-wrap gap-2">
                      {billingInfo.features?.map((f: string) => (
                        <span
                          key={f}
                          className="px-2.5 py-1 rounded-lg bg-zinc-950 text-zinc-300 border border-zinc-800 text-[10px] font-bold flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-3 h-3 text-indigo-400" />
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
