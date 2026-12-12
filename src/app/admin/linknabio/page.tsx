"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Link2, ExternalLink, BarChart3, Trash2, Edit3,
  Globe, Eye, EyeOff, Zap, Search, CalendarDays, TrendingUp,
  Copy, Check, Loader2, X, ArrowRight, Gift, Share2, LogOut,
  User, Clock, AlertTriangle, CreditCard, Sparkles, Smartphone
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useSession, signOut } from "next-auth/react";
import {
  getBioSitesAction,
  createBioSiteAction,
  deleteBioSiteAction,
  getClientProfileAndBillingAction,
  getBioSitePixelAction,
  getBioSiteAdPopupStateAction
} from "./actions";
import { ShareBioModal } from "@/components/linknabio/ShareBioModal";
import { SharePlansModal } from "@/components/linknabio/SharePlansModal";
import { ClientProfileModal } from "@/components/linknabio/ClientProfileModal";
import { BioSitePixelModal } from "@/components/linknabio/BioSitePixelModal";
import { ClientBioSitePopup } from "@/components/linknabio/ClientBioSitePopup";
import { PWAInstallBanner } from "@/components/pwa/PWAInstallBanner";
import { PWAInstallModal } from "@/components/pwa/PWAInstallModal";

const GRADIENT_PALETTE = [
  "from-violet-600 to-indigo-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-cyan-500 to-blue-600",
  "from-fuchsia-500 to-purple-600",
];

function getGradient(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return GRADIENT_PALETTE[Math.abs(hash) % GRADIENT_PALETTE.length];
}

function SlugInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden focus-within:border-violet-500 transition-colors">
      <span className="px-3 text-zinc-500 text-sm whitespace-nowrap border-r border-zinc-700 py-3">
        lojanabio.online/
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
        placeholder="meu-negocio"
        className="flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600"
      />
    </div>
  );
}

export default function LinkNaBioAdminPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;
  const vendorUid = (session?.user as any)?.vendorUid;
  const isSuperadmin = role === "superadmin" || (role === "admin" && vendorUid === "vendor_main_01");
  
  const [sites, setSites] = useState<any[]>([]);
  const [billingInfo, setBillingInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pixelId, setPixelId] = useState("");
  const [showPixelModal, setShowPixelModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSharePlansModal, setShowSharePlansModal] = useState(false);
  const [showPWAModal, setShowPWAModal] = useState(false);
  
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [shareSite, setShareSite] = useState<any | null>(null);
  const [adPopupState, setAdPopupState] = useState<any>(null);
  const [isWelcomeArrival, setIsWelcomeArrival] = useState(false);

  useEffect(() => {
    loadSites();
    loadBilling();
    loadPixel();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("welcome") === "1" || params.get("welcome") === "true") {
        setIsWelcomeArrival(true);
      }
    }
    getBioSiteAdPopupStateAction().then((res) => {
      if (res?.success) {
        setAdPopupState(res);
      }
    });
  }, []);

  const [panelVisibility, setPanelVisibility] = useState<{
    showFidelityCard?: boolean;
    showPwaBanner?: boolean;
    showCreateButton?: boolean;
    showStats?: boolean;
    showDeleteButton?: boolean;
  }>({});

  async function loadPixel() {
    fetch("/api/admin/panel-visibility")
      .then((r) => r.json())
      .then((d) => setPanelVisibility(d || {}))
      .catch(() => {});
    const res = await getBioSitePixelAction();
    if (res.success && res.pixelId) {
      setPixelId(res.pixelId);
    }
  }

  // Inicializa o Pixel do Facebook e dispara PageView nesta página (/biosite)
  useEffect(() => {
    if (!pixelId) return;
    const cleanId = pixelId.replace(/[^0-9]/g, "");
    if (!cleanId) return;

    if (typeof window !== "undefined") {
      const w = window as any;
      if (!w.fbq) {
        const n: any = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!w._fbq) w._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        w.fbq = n;

        const s = document.createElement("script");
        s.async = true;
        s.src = "https://connect.facebook.net/en_US/fbevents.js";
        const first = document.getElementsByTagName("script")[0];
        if (first && first.parentNode) {
          first.parentNode.insertBefore(s, first);
        } else {
          document.head.appendChild(s);
        }
      }
      w.fbq("init", cleanId);
      w.fbq("track", "PageView");
    }
  }, [pixelId]);

  async function loadSites() {
    setLoading(true);
    const res = await getBioSitesAction();
    if (res.success) setSites(res.sites || []);
    setLoading(false);
  }

  async function loadBilling() {
    const res = await getClientProfileAndBillingAction();
    if (res.success) {
      setBillingInfo(res.billing);
    }
  }

  function handleNameChange(name: string) {
    setNewName(name);
    setNewSlug(name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
  }

  async function handleCreate() {
    if (!newName.trim() || !newSlug.trim()) return;
    setCreating(true);
    setCreateError("");
    const res = await createBioSiteAction({ name: newName, slug: newSlug });
    setCreating(false);
    if (res.success && res.site) {
      setShowCreateModal(false);
      setNewName("");
      setNewSlug("");
      window.location.href = `/admin/linknabio/${res.site.id}`;
    } else {
      setCreateError(res.error || "Erro ao criar");
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    await deleteBioSiteAction(id);
    setSites((prev) => prev.filter((s) => s.id !== id));
    setDeletingId(null);
  }

  function copyLink(slug: string, id: string) {
    navigator.clipboard.writeText(`${window.location.origin}/${slug}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const filtered = sites.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.slug.toLowerCase().includes(search.toLowerCase())
  );

  const totalViews = sites.reduce((acc, s) => acc + (s._count?.views || 0), 0);
  const totalBookings = sites.reduce((acc, s) => acc + (s._count?.bookings || 0), 0);

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-8 pb-24">
      {/* Header de Navegação com Trava de Segurança e Perfil */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        {isSuperadmin ? (
          <button
            onClick={() => router.push("/admin")}
            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-200 text-xs font-bold transition-colors"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Voltar ao Painel Superadmin (Noé Flow)
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-400 font-bold tracking-wide">
              Bio Flow • Construtor de Link na Bio
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {isSuperadmin && (
            <button
              onClick={() => setShowPixelModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:border-violet-500/50 text-xs font-bold transition-all cursor-pointer shadow-sm group"
              title="Configurar Facebook Pixel de /biosite"
            >
              <div className={`w-2 h-2 rounded-full ${pixelId ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" : "bg-zinc-500"}`} />
              <Globe className="w-3.5 h-3.5 text-violet-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Pixel do Facebook</span>
              <span className="sm:hidden">Pixel</span>
            </button>
          )}

          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 hover:border-zinc-700 text-xs font-bold transition-all cursor-pointer shadow-sm"
            title="Ver E-mail e Alterar Senha"
          >
            <div className="w-5 h-5 rounded-lg bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <User className="w-3 h-3" />
            </div>
            <span className="max-w-[180px] truncate">{session?.user?.email || "Meu Perfil"}</span>
          </button>

          <button
            onClick={() => signOut({ callbackUrl: "/biosite/login" })}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:border-rose-500/40 text-xs font-bold transition-all cursor-pointer"
            title="Sair da Conta"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {/* ─── BANNER 1: FATURA VENCIDA ─── */}
      {billingInfo?.isExpired && (
        <div className="mb-6 p-5 rounded-3xl bg-gradient-to-r from-rose-950/80 via-rose-900/40 to-zinc-950 border border-rose-500/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in duration-300">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <span>Mensalidade Vencida em {billingInfo.formattedDueDate}</span>
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-black bg-rose-500 text-white">
                  Ação Necessária
                </span>
              </h3>
              <p className="text-xs text-zinc-300 mt-1 max-w-2xl">
                A fatura do seu plano ({billingInfo.planName}) venceu. Efetue o pagamento da mensalidade agora para manter seus mini-sites e catálogos no ar sem interrupções.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
            {billingInfo.paymentUrl && (
              <a
                href={billingInfo.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center justify-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pagar Fatura Agora</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* ─── BANNER 2: 7 DIAS ANTES DO VENCIMENTO ─── */}
      {billingInfo?.isExpiringSoon && !billingInfo?.isExpired && (
        <div className="mb-6 p-4 rounded-3xl bg-gradient-to-r from-amber-950/60 via-zinc-900 to-zinc-950 border border-amber-500/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <span>Sua mensalidade vence em {billingInfo.daysRemaining} dias ({billingInfo.formattedDueDate})</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] uppercase font-black bg-amber-500/20 text-amber-300">
                  Lembrete
                </span>
              </h4>
              <p className="text-[11px] text-zinc-400">
                Plano: {billingInfo.planName} • R$ {billingInfo.priceMonthly?.toFixed(2).replace(".", ",")}/mês
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {billingInfo.paymentUrl && (
              <a
                href={billingInfo.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Adiantar Pagamento / Renovar</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Hero Header com Capa Premium */}
      <div className="relative overflow-hidden rounded-3xl mb-8 border border-violet-500/30 p-8 md:p-10 shadow-2xl bg-zinc-950">
        {/* Imagem de Capa em Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity hover:opacity-50 transition-opacity duration-700" 
          style={{ backgroundImage: `url('/minisite_creator_cover.jpg')` }} 
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-transparent z-0" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-violet-500/30 flex items-center justify-center shadow-lg shadow-violet-500/30 overflow-hidden">
                <img src="/bioflow-logo.png" alt="Bio Flow" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-violet-400">Bio Flow Engine</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
              Construtor de Mini-sites <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400">& Link na Bio</span>
            </h1>
            <p className="text-zinc-300 text-sm max-w-lg leading-relaxed">
              Crie páginas de alta conversão para Instagram, TikTok e redes sociais. Com agendamentos online, catálogo digital, pagamentos via Pix e automação no WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {panelVisibility.showPwaBanner !== false && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowPWAModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-3.5 px-5 rounded-2xl shadow-xl shadow-emerald-600/30 transition-all shrink-0 border border-white/20"
              >
                <Smartphone className="w-5 h-5 text-emerald-200" />
                Baixar App no Celular
              </motion.button>
            )}

            {panelVisibility.showCreateButton !== false && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold py-3.5 px-7 rounded-2xl shadow-xl shadow-violet-600/30 transition-all shrink-0 border border-white/20"
              >
                <Plus className="w-5 h-5" />
                Criar Novo Mini-site
              </motion.button>
            )}
          </div>
        </div>

        {panelVisibility.showStats !== false && (
        <div className="relative z-10 mt-6 flex gap-4 flex-wrap">
          {[
            { icon: Globe, label: "Mini-sites", value: sites.length, color: "text-violet-400" },
            { icon: Eye, label: "Visitas totais", value: totalViews, color: "text-cyan-400" },
            { icon: CalendarDays, label: "Agendamentos", value: totalBookings, color: "text-emerald-400" },
            { icon: TrendingUp, label: "Publicados", value: sites.filter(s => s.published).length, color: "text-amber-400" },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-2.5 bg-black/40 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-xl shadow-lg">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-xs text-zinc-300 font-medium">{stat.label}:</span>
              <span className="text-xs font-black text-white">{stat.value}</span>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Banner Instalar App no Celular */}
      {panelVisibility.showPwaBanner !== false && <PWAInstallBanner />}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar mini-site..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-violet-500 transition-colors"
          />
        </div>
        <p className="text-xs text-zinc-500 self-end sm:self-center">
          {filtered.length} {filtered.length === 1 ? "mini-site" : "mini-sites"} encontrado{filtered.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* Sites Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-zinc-800 rounded-3xl p-8">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4">
            <Link2 className="w-8 h-8 text-zinc-600" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">Nenhum mini-site criado</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto mb-6">
            Crie seu primeiro mini-site e comece a faturar recorrentemente.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition-colors shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-4 h-4" />
            Criar agora
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {panelVisibility.showFidelityCard !== false && (!search || "clube de fidelidade".includes(search.toLowerCase()) || "fidelidade".includes(search.toLowerCase())) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-zinc-900/60 border border-zinc-800 hover:border-violet-500/40 rounded-3xl overflow-hidden transition-all hover:shadow-xl hover:shadow-violet-500/10 flex flex-col"
            >
              <div className="h-28 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/30 relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-black/20" />
                <Gift className="relative w-12 h-12 text-white/40 group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-violet-500/20 border border-violet-500/30 text-violet-400">
                  <Zap className="w-2.5 h-2.5 fill-violet-400" /> Ativo
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold text-white text-base mb-1 truncate">Clube de Fidelidade</h3>
                <p className="text-zinc-500 text-xs mb-3 truncate">/fidelidade</p>

                <div className="flex flex-col gap-1 mb-4">
                  <span className="text-zinc-400 text-xs line-clamp-2 min-h-[2rem]">
                    Gerencie cashback, pontos e carimbos dos seus clientes em um app completo.
                  </span>
                </div>

                <div className="mt-auto flex items-center gap-2">
                  <button
                    onClick={() => router.push("/fidelidade?tour=1")}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-500 border border-violet-500/30 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    Configurar
                  </button>
                  <a
                    href="/appfidelidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-xl text-zinc-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {filtered.map((site) => {
            const gradient = getGradient(site.name);
            const siteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/${site.slug}`;
            const editUrl = `/admin/linknabio/${site.id}`;

            return (
              <motion.div
                key={site.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative bg-zinc-900/60 border border-zinc-800 hover:border-violet-500/40 rounded-3xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-violet-950/20 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header (Clique para Editar) */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <Link 
                      href={editUrl}
                      onClick={() => { window.location.href = editUrl; }}
                      className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-90 transition-opacity cursor-pointer group/title"
                    >
                      <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-black text-base shadow-md shrink-0 group-hover/title:scale-105 transition-transform`}>
                        {site.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-white text-sm truncate group-hover/title:text-violet-300 transition-colors">
                          {site.name}
                        </h3>
                        <p className="text-[11px] text-zinc-500 font-mono truncate">
                          /{site.slug}
                        </p>
                      </div>
                    </Link>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                      site.published
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-zinc-800 text-zinc-500 border border-zinc-700"
                    }`}>
                      {site.published ? "Publicado" : "Rascunho"}
                    </span>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-zinc-950/60 rounded-xl p-2.5 text-center border border-zinc-800/60">
                      <span className="text-[10px] text-zinc-500 block">Visitas</span>
                      <span className="text-xs font-black text-white">{site._count?.views || 0}</span>
                    </div>
                    <div className="bg-zinc-950/60 rounded-xl p-2.5 text-center border border-zinc-800/60">
                      <span className="text-[10px] text-zinc-500 block">Agendamentos</span>
                      <span className="text-xs font-black text-white">{site._count?.bookings || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShareSite(site)}
                      className="p-2 rounded-xl bg-zinc-800/80 hover:bg-violet-600/20 text-zinc-400 hover:text-violet-300 border border-zinc-700/50 hover:border-violet-500/30 transition-all text-xs"
                      title="Compartilhar / QR Code"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => copyLink(site.slug, site.id)}
                      className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white border border-zinc-700/50 transition-colors text-xs"
                      title="Copiar Link"
                    >
                      {copiedId === site.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <a
                      href={siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white border border-zinc-700/50 transition-colors text-xs"
                      title="Visualizar Página Pública"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDelete(site.id)}
                      disabled={deletingId === site.id}
                      className="p-2 rounded-xl hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 transition-colors text-xs disabled:opacity-40"
                      title="Excluir"
                    >
                      {deletingId === site.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                    <Link
                      href={editUrl}
                      onClick={() => { window.location.href = editUrl; }}
                      className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs shadow-md transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Editar</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ─── MODAL: CRIAR MINI SITE ─── */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 font-bold">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Criar Novo Mini-site</h3>
                    <p className="text-xs text-zinc-400">Configure o nome e link de acesso</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {createError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">Nome do Mini-site / Empresa</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Ex: Dra. Mariana Estética"
                    className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">Link Personalizado (Slug)</label>
                  <SlugInput value={newSlug} onChange={setNewSlug} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newName.trim() || !newSlug.trim() || creating}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-bold shadow-lg shadow-violet-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>{creating ? "Criando..." : "Criar Mini-site"}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Mini Site Modal */}
      {shareSite && (
        <ShareBioModal
          isOpen={!!shareSite}
          onClose={() => setShareSite(null)}
          siteName={shareSite.businessName || shareSite.name}
          slug={shareSite.slug}
          customDomain={shareSite.customDomain}
          logoUrl={shareSite.logoUrl}
        />
      )}

      {/* Share Plans Modal */}
      <SharePlansModal
        isOpen={showSharePlansModal}
        onClose={() => setShowSharePlansModal(false)}
      />

      {/* Client Profile & Billing Modal */}
      <ClientProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onUpdated={() => {
          loadBilling();
        }}
      />

      {/* Facebook Pixel Modal */}
      <BioSitePixelModal
        isOpen={showPixelModal}
        onClose={() => setShowPixelModal(false)}
        currentPixelId={pixelId}
        onSaved={(newId) => setPixelId(newId)}
      />

      {/* PWA Install Modal */}
      <PWAInstallModal
        isOpen={showPWAModal}
        onClose={() => setShowPWAModal(false)}
      />

      {/* Central de Anúncios & Pop-up de Conversão no Painel Geral (/biosite) */}
      {adPopupState?.config &&
        ((adPopupState.eligibleByAudience && adPopupState.config.showInSitesDashboard !== false) ||
          isWelcomeArrival) && (
          <ClientBioSitePopup
            slug={sites[0]?.slug || adPopupState.slug || ""}
            siteName={sites[0]?.businessName || sites[0]?.name || adPopupState.siteName || "Meu Mini-Site"}
            userEmail={adPopupState.userEmail || session?.user?.email || ""}
            config={adPopupState.config}
            isWelcome={isWelcomeArrival}
          />
        )}
    </div>
  );
}
