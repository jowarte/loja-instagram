"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, Save, Loader2, X, ArrowRight, Eye, EyeOff,
  Star, CreditCard, Link2, ShoppingBag, Calendar, Gift,
  Users, Webhook, QrCode, FileText, BarChart3, Globe,
  GripVertical, ChevronDown, ChevronUp, Sparkles, Share2,
  MessageCircle, Copy, Check, UserCircle, Lock, Unlock, Zap,
  Monitor, ShieldAlert, CheckCircle2, XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getBioPlansAction, saveBioPlanAction, deleteBioPlanAction } from "./actions";
import { BioFlowSalesWebhookModal } from "@/components/linknabio/BioFlowSalesWebhookModal";
import { SharePlansModal } from "@/components/linknabio/SharePlansModal";
import { AssignPlanAffiliateModal } from "@/components/affiliate/AssignPlanAffiliateModal";

interface BioPlan {
  id: string;
  name: string;
  description: string | null;
  priceMonthly: number;
  priceYearly: number | null;
  isVisible: boolean;
  isPopular: boolean;
  color: string;
  order: number;
  paymentUrl: string | null;
  buttonText: string | null;
  buttonColor: string | null;
  buttonUrl: string | null;
  hasTrial: boolean;
  trialDays: number;
  canPublish: boolean;
  billingPeriod?: string | null;
  hasLinkNaBio: boolean;
  hasCatalog: boolean;
  hasAgenda: boolean;
  hasFidelidade: boolean;
  hasCRM: boolean;
  hasWebhooks: boolean;
  hasQRCode: boolean;
  hasForms: boolean;
  hasAnalytics: boolean;
  hasCustomDomain: boolean;
  maxBioSites: number;
  webhookProductId?: string | null;
  webhookToken?: string | null;
}

const FEATURE_LIST = [
  { key: "hasLinkNaBio", label: "Link na Bio", icon: Link2, color: "text-violet-400" },
  { key: "hasCatalog", label: "Catálogo de Produtos", icon: ShoppingBag, color: "text-amber-400" },
  { key: "hasAgenda", label: "Agenda / Agendamentos", icon: Calendar, color: "text-cyan-400" },
  { key: "hasFidelidade", label: "Clube de Fidelidade", icon: Gift, color: "text-pink-400" },
  { key: "hasCRM", label: "CRM de Clientes", icon: Users, color: "text-emerald-400" },
  { key: "hasWebhooks", label: "Webhooks", icon: Webhook, color: "text-orange-400" },
  { key: "hasQRCode", label: "QR Code / Scanner", icon: QrCode, color: "text-blue-400" },
  { key: "hasForms", label: "Formulários de Contato", icon: FileText, color: "text-teal-400" },
  { key: "hasAnalytics", label: "Métricas / Analytics", icon: BarChart3, color: "text-indigo-400" },
  { key: "hasCustomDomain", label: "Domínio Personalizado", icon: Globe, color: "text-rose-400" },
] as const;

const COLOR_OPTIONS = [
  "#7c3aed", "#6366f1", "#3b82f6", "#06b6d4", "#10b981",
  "#f59e0b", "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6",
];

const emptyPlan: Omit<BioPlan, "id"> & { id: string } = {
  id: "new",
  name: "",
  description: "",
  priceMonthly: 0,
  priceYearly: null,
  isVisible: true,
  isPopular: false,
  color: "#7c3aed",
  order: 0,
  paymentUrl: "",
  buttonText: "Começar Grátis",
  buttonColor: "",
  buttonUrl: "",
  hasTrial: false,
  trialDays: 7,
  canPublish: true,
  billingPeriod: "monthly",
  hasLinkNaBio: true,
  hasCatalog: false,
  hasAgenda: false,
  hasFidelidade: false,
  hasCRM: false,
  hasWebhooks: false,
  hasQRCode: false,
  hasForms: false,
  hasAnalytics: false,
  hasCustomDomain: false,
  maxBioSites: 1,
  webhookProductId: "",
  webhookToken: "",
};

export default function BioPlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<BioPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState<BioPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookModalPlanId, setWebhookModalPlanId] = useState<string | null>(null);
  const [showSharePlansModal, setShowSharePlansModal] = useState(false);
  const [shareModalPlanId, setShareModalPlanId] = useState<string | null>(null);
  const [copiedPlanId, setCopiedPlanId] = useState<string | null>(null);
  const [previewPlan, setPreviewPlan] = useState<BioPlan | null>(null);
  const [affiliateModalPlan, setAffiliateModalPlan] = useState<any | null>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    setLoading(true);
    const res = await getBioPlansAction();
    if (res.success) setPlans(res.plans as BioPlan[]);
    setLoading(false);
  }

  async function handleSave() {
    if (!editingPlan || !editingPlan.name.trim()) return;
    setSaving(true);
    setSaveError("");
    const res = await saveBioPlanAction(editingPlan);
    setSaving(false);
    if (res.success) {
      setEditingPlan(null);
      loadPlans();
    } else {
      setSaveError(res.error || "Erro ao salvar plano");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir este plano?")) return;
    setDeletingId(id);
    await deleteBioPlanAction(id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
    setDeletingId(null);
  }

  function toggleFeature(key: string) {
    if (!editingPlan) return;
    setEditingPlan({ ...editingPlan, [key]: !(editingPlan as any)[key] });
  }

  const enabledCount = (plan: BioPlan) =>
    FEATURE_LIST.filter((f) => (plan as any)[f.key]).length;

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 pb-24 lg:pb-6">
      {/* Back */}
      <button
        onClick={() => router.push("/admin/linknabio")}
        className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-xs font-bold mb-6 transition-colors"
      >
        <ArrowRight className="w-4 h-4 rotate-180" />
        Voltar ao Link na Bio
      </button>

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl mb-8 bg-gradient-to-br from-violet-900/40 via-indigo-900/30 to-fuchsia-900/20 border border-violet-500/20 p-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.15),transparent_60%)]" />
        <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-violet-400">Bio Flow</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-2">Planos do Bio Flow</h1>
            <p className="text-zinc-400 text-sm max-w-md">
              Crie e gerencie os planos de assinatura que serão exibidos na sua página de vendas do Bio Flow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setWebhookModalPlanId(null);
                setShowWebhookModal(true);
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 px-5 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all text-xs sm:text-sm"
              title="Configurar Webhooks de Checkout (Kiwify, Cakto, Hotmart, Asaas, etc.)"
            >
              <Webhook className="w-4 h-4" />
              <span>Conexão de Vendas</span>
            </button>
            <a
              href="/admin/afiliados-equipe"
              className="flex items-center gap-2 bg-fuchsia-600/20 hover:bg-fuchsia-600/30 border border-fuchsia-500/40 text-fuchsia-300 font-bold py-3.5 px-5 rounded-2xl transition-all shadow-md text-xs sm:text-sm"
              title="Abrir Central de Links, Comissões e Simulador da Equipe"
            >
              <Users className="w-4 h-4 text-fuchsia-400" />
              <span>Afiliados & Equipe</span>
            </a>
            <button
              onClick={() => {
                setShareModalPlanId(null);
                setShowSharePlansModal(true);
              }}
              className="flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 hover:border-violet-500/50 text-white font-bold py-3.5 px-5 rounded-2xl transition-all shadow-md text-xs sm:text-sm group"
              title="Compartilhar Links dos Planos"
            >
              <Share2 className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <span>Compartilhar Planos</span>
            </button>
            <a
              href="/biosite/pg"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 hover:border-violet-500/50 text-white font-bold py-3.5 px-5 rounded-2xl transition-all shadow-md text-xs sm:text-sm group"
              title="Abrir Página de Vendas"
            >
              <Eye className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <span>Ver Página de Vendas</span>
            </a>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setEditingPlan(emptyPlan as BioPlan)}
              className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold py-3.5 px-7 rounded-2xl shadow-lg shadow-violet-500/25 transition-all shrink-0"
            >
              <Plus className="w-5 h-5" />
              Criar Plano
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mt-6 flex gap-6 flex-wrap">
          {[
            { icon: CreditCard, label: "Total de planos", value: plans.length, color: "text-violet-400" },
            { icon: Eye, label: "Visíveis na página", value: plans.filter((p) => p.isVisible).length, color: "text-emerald-400" },
            { icon: Star, label: "Destacados", value: plans.filter((p) => p.isPopular).length, color: "text-amber-400" },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-2.5">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-zinc-400 text-sm">{stat.label}:</span>
              <span className="text-white font-black text-sm">{stat.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
        </div>
      ) : plans.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-24 flex flex-col items-center"
        >
          <div className="w-24 h-24 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 shadow-xl">
            <CreditCard className="w-10 h-10 text-zinc-600" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Nenhum plano criado</h2>
          <p className="text-zinc-500 text-sm mb-8 max-w-xs">
            Crie seu primeiro plano para exibir na página de vendas do seu Bio Flow.
          </p>
          <button
            onClick={() => setEditingPlan(emptyPlan as BioPlan)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold py-3 px-7 rounded-2xl transition-colors"
          >
            <Plus className="w-5 h-5" />
            Criar primeiro plano
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence>
            {plans.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                className="group bg-zinc-900/60 border border-zinc-800 hover:border-violet-500/40 rounded-3xl overflow-hidden transition-all hover:shadow-xl hover:shadow-violet-500/10 flex flex-col"
              >
                {/* Color bar */}
                <div className="h-2" style={{ backgroundColor: plan.color }} />

                <div className="p-6 flex flex-col flex-1">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <h3 className="text-lg font-black text-white">{plan.name}</h3>
                        {plan.isPopular && (
                          <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-amber-400" /> Popular
                          </span>
                        )}
                        {plan.hasTrial && (
                          <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> {plan.trialDays || 7}d Teste
                          </span>
                        )}
                        {!plan.canPublish && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded-full">
                            Sem Publicação
                          </span>
                        )}
                      </div>
                      {plan.description && (
                        <p className="text-zinc-500 text-xs line-clamp-2">{plan.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 ml-3">
                      {plan.isVisible ? (
                        <span className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
                          <Eye className="w-3 h-3" /> Visível
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold bg-zinc-800 text-zinc-500 border border-zinc-700 rounded-lg">
                          <EyeOff className="w-3 h-3" /> Oculto
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">
                        R$ {plan.priceMonthly.toFixed(2).replace(".", ",")}
                      </span>
                      <span className="text-zinc-500 text-sm font-bold">/mês</span>
                    </div>
                    {plan.priceYearly && (
                      <p className="text-zinc-600 text-xs mt-0.5">
                        ou R$ {plan.priceYearly.toFixed(2).replace(".", ",")} /ano
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <div className="flex-1 mb-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
                      {enabledCount(plan)} ferramentas incluídas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {FEATURE_LIST.filter((f) => (plan as any)[f.key]).map((f) => (
                        <span
                          key={f.key}
                          className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold bg-zinc-800/80 text-zinc-300 border border-zinc-700/50 rounded-lg"
                        >
                          <f.icon className={`w-3 h-3 ${f.color}`} />
                          {f.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Max sites & Button badge */}
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-4 pt-3 border-t border-zinc-800/80">
                    <span>
                      Até <strong className="text-white">{plan.maxBioSites}</strong> mini-site{plan.maxBioSites > 1 ? "s" : ""}
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white shadow-sm truncate max-w-[130px]"
                      style={{ backgroundColor: plan.buttonColor || plan.color || "#7c3aed" }}
                      title={`Texto do botão: ${plan.buttonText || (plan.paymentUrl ? "Assinar Agora" : "Começar Grátis")}`}
                    >
                      {plan.buttonText || (plan.paymentUrl ? "Assinar Agora" : "Começar Grátis")}
                    </span>
                  </div>

                  {/* Botão de Compartilhar Link deste Plano */}
                  <div className="mb-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        const url = plan.paymentUrl || plan.buttonUrl || `${typeof window !== "undefined" ? window.location.origin : ""}/biosite/cadastro?plan=${plan.id}`;
                        navigator.clipboard.writeText(url);
                        setCopiedPlanId(plan.id);
                        setTimeout(() => setCopiedPlanId(null), 2000);
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                      title="Copiar Link de Checkout / Venda deste Plano"
                    >
                      {copiedPlanId === plan.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPlanId === plan.id ? "Link Copiado!" : "Copiar Link"}</span>
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Olá! Conheça nosso ${plan.name} para criar seu mini site profissional: ${
                          plan.paymentUrl || plan.buttonUrl || `${typeof window !== "undefined" ? window.location.origin : ""}/biosite/cadastro?plan=${plan.id}`
                        }`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-colors"
                      title="Enviar Link no WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>

                    <button
                      onClick={() => {
                        setShareModalPlanId(plan.id);
                        setShowSharePlansModal(true);
                      }}
                      className="p-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 transition-colors"
                      title="Ver Opções de Compartilhamento"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Botão Compartilhar c/ Membro da Equipe (Afiliado + % Front e Recorrência) */}
                  <button
                    type="button"
                    onClick={() =>
                      setAffiliateModalPlan({
                        id: plan.id,
                        name: plan.name,
                        priceMonthly: plan.priceMonthly,
                        priceYearly: plan.priceYearly,
                        planSource: "BIOSITE",
                        planCategory: "BIOSITE",
                        defaultSalesUrl: "/biosite/pg",
                        defaultCheckoutUrl: plan.paymentUrl || plan.buttonUrl || `/biosite/cadastro?plan=${plan.id}`,
                      })
                    }
                    className="w-full mb-3 py-2 px-3 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-black transition-all flex items-center justify-center gap-1.5"
                    title="Configurar % Front e Recorrência e compartilhar com Membro da Equipe"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>🤝 Link Afiliado / Equipe (% Front & Recorrência)</span>
                  </button>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingPlan({ ...plan })}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-300 text-xs font-bold py-2.5 rounded-xl transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      onClick={() => setPreviewPlan(plan)}
                      className="p-2.5 bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-500/20 hover:border-cyan-500/40 rounded-xl text-cyan-400 hover:text-cyan-300 transition-colors"
                      title="Simular visão do cliente neste plano"
                    >
                      <UserCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setWebhookModalPlanId(plan.id);
                        setShowWebhookModal(true);
                      }}
                      className="p-2.5 bg-zinc-800 hover:bg-emerald-500/10 border border-zinc-700 hover:border-emerald-500/30 rounded-xl text-zinc-400 hover:text-emerald-400 transition-colors"
                      title="Ver Webhook de Integração deste Plano"
                    >
                      <Webhook className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      disabled={deletingId === plan.id}
                      className="p-2.5 bg-zinc-800 hover:bg-red-500/10 border border-zinc-700 hover:border-red-500/30 rounded-xl text-zinc-400 hover:text-red-400 transition-colors"
                    >
                      {deletingId === plan.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {editingPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setEditingPlan(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl shadow-violet-500/10 my-8"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-black text-white">
                    {editingPlan.id === "new" ? "Criar Plano" : "Editar Plano"}
                  </h2>
                  <p className="text-zinc-400 text-sm mt-1">Configure nome, preço e ferramentas do plano</p>
                </div>
                <button
                  onClick={() => setEditingPlan(null)}
                  className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Name + Description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-2">Nome do Plano</label>
                    <input
                      value={editingPlan.name}
                      onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                      placeholder="Ex: Plano Profissional"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-2">Descrição (opcional)</label>
                    <input
                      value={editingPlan.description || ""}
                      onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                      placeholder="Ideal para pequenos negócios"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-2">Preço Mensal (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editingPlan.priceMonthly}
                      onChange={(e) => setEditingPlan({ ...editingPlan, priceMonthly: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-2">Preço Anual (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editingPlan.priceYearly || ""}
                      onChange={(e) => setEditingPlan({ ...editingPlan, priceYearly: parseFloat(e.target.value) || null })}
                      placeholder="Opcional"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-2">Máx. de Mini-sites</label>
                    <input
                      type="number"
                      min="1"
                      value={editingPlan.maxBioSites}
                      onChange={(e) => setEditingPlan({ ...editingPlan, maxBioSites: parseInt(e.target.value) || 1 })}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* ─── Modo de Teste / Degustação (Trial) ─── */}
                <div className="bg-gradient-to-br from-amber-950/30 via-zinc-900 to-zinc-900 border border-amber-500/30 rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          Modo de Teste / Degustação (Trial)
                          {editingPlan.hasTrial && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black">
                              Ativo
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Permita que o cliente use, edite, compartilhe fidelidade e teste tudo por um período antes de pagar
                        </p>
                      </div>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPlan.hasTrial}
                        onChange={(e) => setEditingPlan({ ...editingPlan, hasTrial: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>

                  {editingPlan.hasTrial && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-4 pt-3 border-t border-zinc-800"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Quantidade de Dias de Teste */}
                        <div>
                          <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Dias de Teste Grátis
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="1"
                              max="365"
                              value={editingPlan.trialDays ?? 7}
                              onChange={(e) => setEditingPlan({ ...editingPlan, trialDays: parseInt(e.target.value) || 7 })}
                              className="w-full bg-zinc-950 border border-zinc-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white font-black outline-none transition-colors"
                              placeholder="7"
                            />
                            <div className="flex gap-1 shrink-0">
                              {[3, 7, 14, 30].map((d) => (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={() => setEditingPlan({ ...editingPlan, trialDays: d })}
                                  className={`px-2.5 py-2 text-xs font-bold rounded-lg border transition-all ${
                                    editingPlan.trialDays === d
                                      ? "bg-amber-500 text-zinc-950 border-amber-400 font-black shadow-sm"
                                      : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white"
                                  }`}
                                >
                                  {d}d
                                </button>
                              ))}
                            </div>
                          </div>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            Você pode digitar qualquer quantidade de dias desejada.
                          </p>
                        </div>

                        {/* Cobrança Recorrente pós-teste */}
                        <div>
                          <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                            Período após o Teste
                          </label>
                          <select
                            value={editingPlan.billingPeriod || "monthly"}
                            onChange={(e) => setEditingPlan({ ...editingPlan, billingPeriod: e.target.value })}
                            className="w-full bg-zinc-950 border border-zinc-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-xs text-white font-bold outline-none transition-colors"
                          >
                            <option value="monthly">Mensal (Cobrança por Mês)</option>
                            <option value="yearly">Anual (Cobrança por Ano)</option>
                            <option value="lifetime">Vitalício / Pagamento Único</option>
                          </select>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            Modalidade de assinatura quando o período de teste expirar.
                          </p>
                        </div>
                      </div>

                      {/* Trava de Publicação */}
                      <div className="bg-black/40 border border-amber-500/20 rounded-xl p-3.5 flex items-start gap-3">
                        <label className="relative inline-flex items-center cursor-pointer mt-0.5 shrink-0">
                          <input
                            type="checkbox"
                            checked={!editingPlan.canPublish}
                            onChange={(e) => setEditingPlan({ ...editingPlan, canPublish: !e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                        </label>
                        <div>
                          <p className="text-xs font-bold text-white">
                            Bloquear Publicação Online durante o Teste
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                            Quando ativado: o cliente pode <strong>logar, editar, adicionar catálogo, testar e compartilhar fidelidade e visualizar</strong> o mini-site, mas <strong>NÃO consegue publicar</strong> o mini-site na internet até assinar o plano!
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* ─── Botão do Plano (CTA) ─── */}
                <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center">
                      <Link2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Botão de Ação do Plano</h3>
                      <p className="text-xs text-zinc-500">Personalize o texto, o link e a cor do botão na página de vendas</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Texto do Botão */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-2">
                        Texto do Botão
                      </label>
                      <input
                        value={editingPlan.buttonText ?? ""}
                        onChange={(e) => setEditingPlan({ ...editingPlan, buttonText: e.target.value })}
                        placeholder="Ex: Começar Grátis, Assinar Agora, Falar no WhatsApp..."
                        className="w-full bg-zinc-950 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Padrão: &quot;Começar Grátis&quot; (ou &quot;Assinar Agora&quot; se tiver link).
                      </p>
                    </div>

                    {/* Link do Botão (Mensal/Padrão) */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-2">
                        Link do Botão (Checkout / WhatsApp / URL) - Mensal
                      </label>
                      <input
                        value={editingPlan.buttonUrl || editingPlan.paymentUrl || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingPlan({ ...editingPlan, buttonUrl: val, paymentUrl: val });
                        }}
                        placeholder="Ex: https://pay.kiwify.com.br/... ou https://wa.me/..."
                        className="w-full bg-zinc-950 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Deixe vazio para direcionar para o cadastro padrão (/register).
                      </p>
                    </div>

                    {/* Link do Botão (Anual) */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-2">
                        Link do Botão (Plano Anual)
                      </label>
                      <input
                        value={editingPlan.buttonUrlYearly || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingPlan({ ...editingPlan, buttonUrlYearly: val });
                        }}
                        placeholder="Ex: Checkout anual na Kiwify..."
                        className="w-full bg-zinc-950 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1">
                        A URL que será usada quando a chave &quot;Anual&quot; for ativada.
                      </p>
                    </div>
                  </div>

                  {/* Cor do Botão */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-2">
                      Cor do Botão (opcional)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPlan({ ...editingPlan, buttonColor: "" })}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                          !editingPlan.buttonColor
                            ? "bg-violet-600/30 border-violet-500 text-violet-300 shadow-sm"
                            : "bg-zinc-950 border-zinc-700 text-zinc-400 hover:text-white"
                        }`}
                      >
                        Automático (Cor do Plano / Destaque)
                      </button>
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setEditingPlan({ ...editingPlan, buttonColor: c })}
                          className="w-8 h-8 rounded-xl border-2 transition-all hover:scale-110"
                          style={{
                            backgroundColor: c,
                            borderColor: editingPlan.buttonColor === c ? "#fff" : "transparent",
                          }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Preview do Botão */}
                  <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-xs text-zinc-500 font-medium">Pré-visualização do botão:</span>
                    <div
                      className="px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-md transition-all text-center"
                      style={{
                        backgroundColor: editingPlan.buttonColor || editingPlan.color || "#7c3aed",
                      }}
                    >
                      {editingPlan.buttonText?.trim() || (editingPlan.buttonUrl || editingPlan.paymentUrl ? "Assinar Agora" : "Começar Grátis")}
                    </div>
                  </div>
                </div>

                {/* Webhook & Checkout Integration (Superadmin) */}
                <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Webhook className="w-4 h-4 text-emerald-400" />
                      <label className="text-sm font-bold text-white">Integração de Vendas & Liberação Automática</label>
                    </div>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
                      Auto-Liberação
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                        ID do Produto na Plataforma de Checkout (Kiwify / Cakto / Hotmart / Asaas) - Mensal
                      </label>
                      <input
                        type="text"
                        value={editingPlan.webhookProductId || ""}
                        onChange={(e) => setEditingPlan({ ...editingPlan, webhookProductId: e.target.value })}
                        placeholder="Ex: prod_abc123 ou ID numérico da Kiwify/Hotmart"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1 mb-4">
                        Quando uma venda com esse ID for aprovada, o sistema criará a conta do comprador e liberará este plano automaticamente (Mensal).
                      </p>
                      
                      <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                        ID do Produto de Checkout (Plano Anual)
                      </label>
                      <input
                        type="text"
                        value={editingPlan.webhookProductIdYearly || ""}
                        onChange={(e) => setEditingPlan({ ...editingPlan, webhookProductIdYearly: e.target.value })}
                        placeholder="Ex: prod_anual_456"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Deixe vazio se não houver um plano anual separado.
                      </p>
                    </div>

                    {editingPlan.id !== "new" && (
                      <div className="p-3 bg-black/50 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-[11px] text-zinc-400">
                          <span className="font-bold text-zinc-300">Webhook Direto deste Plano:</span>
                          <br />
                          <code className="text-emerald-400 font-mono text-[10px]">
                            {typeof window !== "undefined" ? window.location.origin : ""}/api/webhooks/bioflow/{editingPlan.id}
                          </code>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof window !== "undefined") {
                              navigator.clipboard.writeText(`${window.location.origin}/api/webhooks/bioflow/${editingPlan.id}`);
                              alert("URL do Webhook copiada com sucesso!");
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0"
                        >
                          Copiar Webhook
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Color + Toggles Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Color Picker */}
                  <div>
                    <label className="block text-sm font-bold text-zinc-300 mb-3">Cor do Plano</label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c}
                          onClick={() => setEditingPlan({ ...editingPlan, color: c })}
                          className="w-8 h-8 rounded-xl border-2 transition-all hover:scale-110"
                          style={{
                            backgroundColor: c,
                            borderColor: editingPlan.color === c ? "#fff" : "transparent",
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Visibility + Popular */}
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-zinc-300 mb-1">Opções</label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div
                        onClick={() => setEditingPlan({ ...editingPlan, isVisible: !editingPlan.isVisible })}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                          editingPlan.isVisible ? "bg-emerald-500" : "bg-zinc-700"
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            editingPlan.isVisible ? "translate-x-5" : ""
                          }`}
                        />
                      </div>
                      <span className="text-sm font-bold text-zinc-300 group-hover:text-white transition-colors">
                        Visível na página de vendas
                      </span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div
                        onClick={() => setEditingPlan({ ...editingPlan, isPopular: !editingPlan.isPopular })}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                          editingPlan.isPopular ? "bg-amber-500" : "bg-zinc-700"
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            editingPlan.isPopular ? "translate-x-5" : ""
                          }`}
                        />
                      </div>
                      <span className="text-sm font-bold text-zinc-300 group-hover:text-white transition-colors">
                        Destacar como &quot;Mais Popular&quot;
                      </span>
                    </label>
                  </div>
                </div>

                {/* Features Grid */}
                <div>
                  <label className="block text-sm font-bold text-zinc-300 mb-3">Ferramentas Incluídas</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FEATURE_LIST.map((f) => {
                      const isEnabled = (editingPlan as any)[f.key];
                      return (
                        <button
                          key={f.key}
                          onClick={() => toggleFeature(f.key)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                            isEnabled
                              ? "bg-violet-500/10 border-violet-500/30 text-white"
                              : "bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                          }`}
                        >
                          <f.icon className={`w-5 h-5 ${isEnabled ? f.color : "text-zinc-600"}`} />
                          <span className="text-sm font-bold flex-1">{f.label}</span>
                          <div
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                              isEnabled
                                ? "bg-violet-500 border-violet-500"
                                : "border-zinc-600"
                            }`}
                          >
                            {isEnabled && (
                              <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                                <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Error */}
                {saveError && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                    {saveError}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setEditingPlan(null)}
                  className="flex-1 py-3 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 rounded-xl font-bold text-sm transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={!editingPlan.name.trim() || saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl text-sm transition-all"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? "Salvando..." : "Salvar Plano"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* BioFlow Sales Webhook Modal (Superadmin) */}
      <BioFlowSalesWebhookModal
        isOpen={showWebhookModal}
        onClose={() => setShowWebhookModal(false)}
        plans={plans}
        defaultPlanId={webhookModalPlanId}
      />

      {/* Share Plans Modal */}
      <SharePlansModal
        isOpen={showSharePlansModal}
        onClose={() => setShowSharePlansModal(false)}
        planId={shareModalPlanId}
      />

      {/* ─── Modal: Simular como Cliente ─── */}
      <AnimatePresence>
        {previewPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewPlan(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              {/* Header */}
              <div className="sticky top-0 bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-800 px-6 py-4 rounded-t-3xl flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                    <UserCircle className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">Visão do Cliente</h3>
                    <p className="text-[11px] text-zinc-500">Simulando plano: <strong className="text-cyan-400">{previewPlan.name}</strong></p>
                  </div>
                </div>
                <button onClick={() => setPreviewPlan(null)} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Status de Publicação */}
                <div className={`rounded-2xl p-4 border ${
                  previewPlan.canPublish
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : "bg-rose-500/5 border-rose-500/20"
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      previewPlan.canPublish
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-rose-500/10 text-rose-400"
                    }`}>
                      {previewPlan.canPublish ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${
                        previewPlan.canPublish ? "text-emerald-300" : "text-rose-300"
                      }`}>
                        {previewPlan.canPublish ? "Publicação Liberada" : "Publicação Bloqueada"}
                      </p>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        {previewPlan.canPublish
                          ? "O cliente pode publicar o mini-site na internet normalmente. Visitantes poderão acessar o link público."
                          : "O cliente NÃO consegue publicar na internet. Ao clicar em \"Publicar\", será exibido um modal de upgrade. Visitantes que acessarem o link verão a tela de bloqueio."
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {/* Simulação: O que o cliente vê ao tentar publicar */}
                {!previewPlan.canPublish && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">O que o cliente vê ao tentar publicar:</p>
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-center space-y-3">
                      <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
                        <ShieldAlert className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-white">Modo Teste / Degustação</p>
                      <p className="text-[11px] text-zinc-500 leading-relaxed max-w-xs mx-auto">
                        Seu plano de teste permite criar, editar e visualizar tudo em tempo real! Para colocar no ar, faça o upgrade.
                      </p>
                      <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[11px] font-bold px-4 py-2 rounded-xl">
                        <Zap className="w-3.5 h-3.5" /> Assinar Plano Completo
                      </div>
                    </div>
                  </div>
                )}

                {/* Simulação: O que visitantes veem ao acessar o link */}
                {!previewPlan.canPublish && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">O que visitantes veem ao acessar o link público:</p>
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-center space-y-3">
                      <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
                        <Zap className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-white">Mini-site em Modo de Teste</p>
                      <p className="text-[11px] text-zinc-500 leading-relaxed max-w-xs mx-auto">
                        Este mini-site foi criado no modo degustação. Para colocá-lo no ar, faça o upgrade do seu plano.
                      </p>
                      <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[11px] font-bold px-4 py-2 rounded-xl">
                        Assinar Plano Completo
                      </div>
                    </div>
                  </div>
                )}

                {/* Trial Info */}
                {previewPlan.hasTrial && (
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-amber-300">Modo Degustação Ativo</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          <strong className="text-amber-400">{previewPlan.trialDays} dias</strong> de teste grátis • Após o período, o cliente será direcionado para assinar.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Ferramentas Disponíveis */}
                <div className="space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Ferramentas que o cliente pode usar:</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {FEATURE_LIST.map((f) => {
                      const enabled = (previewPlan as any)[f.key];
                      return (
                        <div
                          key={f.key}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                            enabled
                              ? "bg-zinc-800/50 text-zinc-200 border border-zinc-700/50"
                              : "bg-zinc-950/50 text-zinc-600 border border-zinc-800/30"
                          }`}
                        >
                          {enabled ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-zinc-700 shrink-0" />
                          )}
                          <f.icon className={`w-3.5 h-3.5 shrink-0 ${enabled ? f.color : "text-zinc-700"}`} />
                          <span>{f.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Limites */}
                <div className="bg-zinc-800/30 border border-zinc-700/30 rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <Monitor className="w-5 h-5 text-violet-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white">Limite de Mini-sites</p>
                      <p className="text-[11px] text-zinc-500">O cliente pode criar até <strong className="text-violet-400">{previewPlan.maxBioSites}</strong> mini-site{previewPlan.maxBioSites > 1 ? "s" : ""}.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-zinc-900/95 backdrop-blur-sm border-t border-zinc-800 px-6 py-4 rounded-b-3xl">
                <button
                  onClick={() => setPreviewPlan(null)}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold text-sm rounded-xl transition-colors"
                >
                  Fechar Simulação
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AssignPlanAffiliateModal
        isOpen={!!affiliateModalPlan}
        onClose={() => setAffiliateModalPlan(null)}
        plan={affiliateModalPlan}
      />
    </div>
  );
}
