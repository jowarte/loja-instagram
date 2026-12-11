"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Share2,
  X,
  Copy,
  Check,
  MessageCircle,
  ExternalLink,
  Sparkles,
  CreditCard,
  Globe,
  Tag,
  CheckCircle2,
  Zap,
  ShoppingBag,
  User
} from "lucide-react";
import { getBioPlansAction } from "@/app/admin/linknabio/plans/actions";

interface SharePlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId?: string | null;
}

export function SharePlansModal({ isOpen, onClose, planId }: SharePlansModalProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"plans_only" | "direct_checkout" | "sales_page" | "panel_login">("plans_only");
  const [selectedRegisterPlanId, setSelectedRegisterPlanId] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      loadPlans();
      if (planId) {
        setActiveTab("direct_checkout");
        setSelectedRegisterPlanId(planId);
      }
    }
  }, [isOpen, planId]);

  async function loadPlans() {
    setLoading(true);
    const res = await getBioPlansAction();
    if (res.success) {
      setPlans(res.plans || []);
    }
    setLoading(false);
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  if (!isOpen) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const plansOnlyUrl = `${origin}/biosite/planos`;
  const salesPageUrl = `${origin}/biosite/pg`;
  const loginUrl = `${origin}/biosite/login`;
  const registerUrl = selectedRegisterPlanId
    ? `${origin}/biosite/cadastro?plan=${selectedRegisterPlanId}`
    : `${origin}/biosite/cadastro`;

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
          className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 my-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white font-bold shadow-lg shadow-violet-500/20">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Compartilhar Planos & Links</h3>
                <p className="text-xs text-zinc-400">Escolha como deseja compartilhar os planos com seus clientes</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Abas de Escolha */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab("plans_only")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center ${
                activeTab === "plans_only"
                  ? "bg-violet-600 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Somente Planos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("direct_checkout")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center ${
                activeTab === "direct_checkout"
                  ? "bg-violet-600 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Checkout Direto</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sales_page")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center ${
                activeTab === "sales_page"
                  ? "bg-violet-600 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Página de Vendas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("panel_login")}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center ${
                activeTab === "panel_login"
                  ? "bg-violet-600 text-white shadow-md"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Painel de Login</span>
            </button>
          </div>

          {/* ─── ABA 1: SOMENTE PLANOS (SEM PÁGINA DE VENDAS) ─── */}
          {activeTab === "plans_only" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-5 bg-gradient-to-br from-violet-950/40 via-zinc-900 to-zinc-900 border border-violet-500/30 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-black bg-violet-500/20 text-violet-300">
                      Recomendado
                    </span>
                    <h4 className="text-xs font-bold text-white">Página Exclusiva de Planos (/biosite/planos)</h4>
                  </div>

                  <a
                    href={plansOnlyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
                  >
                    <span>Abrir Página</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  Esta página exibe <strong>somente a tabela de planos e preços</strong>, sem a página de vendas institucional. Ideal para mandar direto para o cliente escolher o plano e pagar.
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={plansOnlyUrl}
                    className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2.5 text-xs text-violet-300 font-mono"
                  />
                  <button
                    onClick={() => handleCopy(plansOnlyUrl, "plans_only")}
                    className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-md"
                  >
                    {copiedKey === "plans_only" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "plans_only" ? "Copiado!" : "Copiar Link"}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Olá! Conheça nossos planos e escolha a melhor opção para seu negócio: ${plansOnlyUrl}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl transition-colors shrink-0"
                    title="Enviar Link de Planos no WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ─── ABA 2: CHECKOUT DIRETO POR PLANO ─── */}
          {activeTab === "direct_checkout" && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Links Diretos de Pagamento / Checkout por Plano:
              </span>

              {loading ? (
                <div className="py-8 text-center text-zinc-500 text-xs">Carregando planos...</div>
              ) : plans.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 text-xs">Nenhum plano cadastrado no momento.</div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar">
                  {plans.map((p) => {
                    const checkoutUrl = p.paymentUrl || p.buttonUrl || `${origin}/biosite/cadastro?plan=${p.id}`;
                    const isHighlighted = planId === p.id;

                    return (
                      <div
                        key={p.id}
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isHighlighted
                            ? "bg-violet-500/15 border-violet-500/60"
                            : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                            style={{ backgroundColor: p.color || "#7c3aed" }}
                          />
                          <div className="truncate">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white truncate">{p.name}</span>
                              {p.hasTrial && (
                                <span className="px-1.5 py-0.5 text-[9px] font-black uppercase rounded bg-amber-500/20 text-amber-300">
                                  {p.trialDays}d Teste
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-400">
                              R$ {p.priceMonthly.toFixed(2).replace(".", ",")}/mês • até {p.maxBioSites} site(s)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleCopy(checkoutUrl, p.id)}
                            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            {copiedKey === p.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedKey === p.id ? "Copiado!" : "Copiar Link"}</span>
                          </button>

                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `Olá! Segue o link para assinar o ${p.name}: ${checkoutUrl}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-colors"
                            title="Enviar no WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── ABA 3: PÁGINA DE VENDAS COMPLETA ─── */}
          {activeTab === "sales_page" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200 flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-fuchsia-400" />
                    Página de Vendas Completa (/biosite/pg)
                  </span>
                  <a
                    href={salesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-fuchsia-400 hover:text-fuchsia-300 flex items-center gap-1 transition-colors"
                  >
                    <span>Visualizar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  Página com vídeo vertical em moldura 3D de celular, benefícios, depoimentos, comparativos e tabela de preços.
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={salesPageUrl}
                    className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-fuchsia-300 font-mono"
                  />
                  <button
                    onClick={() => handleCopy(salesPageUrl, "sales_page")}
                    className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    {copiedKey === "sales_page" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "sales_page" ? "Copiado!" : "Copiar"}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Olá! Conheça nossa ferramenta profissional de mini sites: ${salesPageUrl}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl transition-colors shrink-0"
                    title="Compartilhar no WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ─── ABA 4: LOGIN DO PAINEL ─── */}
          {activeTab === "panel_login" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-5 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-4">
                
                {/* LOGIN URL */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      Link de Login Direto
                    </span>
                    <a
                      href={loginUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                      <span>Acessar Login</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Página para clientes que já possuem conta fazerem o login no painel.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={loginUrl}
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-blue-300 font-mono"
                    />
                    <button
                      onClick={() => handleCopy(loginUrl, "panel_login")}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      {copiedKey === "panel_login" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "panel_login" ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                </div>

                <div className="h-px bg-zinc-800 my-2" />

                {/* REGISTER URL */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-200 flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      Link de Cadastro Grátis
                    </span>
                    <a
                      href={registerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                    >
                      <span>Acessar Cadastro</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Página para novos clientes criarem conta no seu painel.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={registerUrl}
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono"
                    />
                    <button
                      onClick={() => handleCopy(registerUrl, "panel_register")}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      {copiedKey === "panel_register" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "panel_register" ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end pt-2 border-t border-zinc-800">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
            >
              Fechar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
