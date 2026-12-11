"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  Search,
  Filter,
  CreditCard,
  Eye,
  Trash2,
  Edit2,
  Share2,
  ExternalLink,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Globe,
  Loader2,
  Copy,
  Check,
  X,
  Lock,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Zap,
  Save
} from "lucide-react";
import Link from "next/link";
import {
  getBioClientsAction,
  getBioPlansListAction,
  createBioClientAction,
  updateBioClientAction,
  changeClientPlanAction,
  deleteBioClientAction,
  getClientBioSitesAction,
  BioClientItem,
} from "./actions";

export default function BioClientsPage() {
  const [clients, setClients] = useState<BioClientItem[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalClients: 0,
    registeredBioClients: 0,
    noeflowClients: 0,
    trialClients: 0,
    activeClients: 0,
    estimatedMRR: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [originFilter, setOriginFilter] = useState<"ALL" | "BIOSITES" | "NOEFLOW">("ALL");

  // Modais
  const [showAddModal, setShowAddModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showChangePlanModal, setShowChangePlanModal] = useState(false);
  const [showSitesModal, setShowSitesModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [selectedClient, setSelectedClient] = useState<BioClientItem | null>(null);
  const [clientSites, setClientSites] = useState<any[]>([]);
  const [loadingSites, setLoadingSites] = useState(false);

  // Form Novo Cliente
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formPlanId, setFormPlanId] = useState("");
  const [formIsTrial, setFormIsTrial] = useState(false);
  const [formTrialDays, setFormTrialDays] = useState(7);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Editar Cliente & Senha
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editStatus, setEditStatus] = useState(1);
  const [editPlanId, setEditPlanId] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  // Feedback Copiado
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [clientsRes, plansRes] = await Promise.all([
      getBioClientsAction(),
      getBioPlansListAction(),
    ]);

    if (clientsRes.success) {
      setClients(clientsRes.clients);
      if (clientsRes.stats) setStats(clientsRes.stats as any);
    }
    if (plansRes.success) {
      setPlans(plansRes.plans);
      if (plansRes.plans.length > 0 && !formPlanId) {
        setFormPlanId(plansRes.plans[0].id);
      }
    }
    setLoading(false);
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  function generateRandomPassword() {
    const pwd = "Bio@" + Math.floor(100000 + Math.random() * 900000);
    setFormPassword(pwd);
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      setFormError("Preencha o nome e o e-mail do cliente.");
      return;
    }
    setFormSaving(true);
    setFormError("");

    const res = await createBioClientAction({
      name: formName,
      email: formEmail,
      phone: formPhone,
      password: formPassword || undefined,
      bioPlanId: formPlanId || undefined,
      isTrial: formIsTrial,
      trialDays: formIsTrial ? formTrialDays : undefined,
    });

    setFormSaving(false);
    if (res.success) {
      setShowAddModal(false);
      setFormName("");
      setFormEmail("");
      setFormPhone("");
      setFormPassword("");
      loadData();
    } else {
      setFormError(res.error || "Erro ao criar cliente");
    }
  }

  // Cycle selection (Mensal vs Anual)
  const [selectedCycle, setSelectedCycle] = useState<"monthly" | "yearly">("monthly");
  const [editCycle, setEditCycle] = useState<"monthly" | "yearly">("monthly");

  async function handleChangePlan(
    newPlanId: string | null, 
    isTrial: boolean = false, 
    trialDays: number = 30, 
    status: number = 1,
    cycle: "monthly" | "yearly" = selectedCycle
  ) {
    if (!selectedClient) return;
    const days = isTrial ? trialDays : (cycle === "yearly" ? 365 : (trialDays || 30));
    await changeClientPlanAction(selectedClient.id, newPlanId, isTrial, days, status, cycle);
    setShowChangePlanModal(false);
    loadData();
  }

  function handleOpenEditModal(client: BioClientItem) {
    setSelectedClient(client);
    setEditName(client.name);
    setEditEmail(client.email);
    setEditPassword("");
    setEditStatus(client.status);
    setEditPlanId(client.bioPlanId || "");
    setEditCycle("monthly");
    setFormError("");
    setShowEditModal(true);
  }

  async function handleSaveEditClient(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClient) return;
    setEditSaving(true);
    setFormError("");

    try {
      const res = await updateBioClientAction(selectedClient.id, {
        name: editName,
        email: editEmail,
        status: editStatus,
        password: editPassword || undefined,
        bioPlanId: editPlanId || null,
        trialDays: editCycle === "yearly" ? 365 : 30,
      });

      if (res.success) {
        setShowEditModal(false);
        loadData();
      } else {
        setFormError(res.error || "Erro ao atualizar dados do cliente");
      }
    } catch (err: any) {
      setFormError(err.message || "Erro inesperado ao salvar alterações.");
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDeleteClient(client: BioClientItem) {
    if (!confirm(`Tem certeza que deseja excluir o cliente "${client.name}" e todos os seus mini sites?`)) return;
    await deleteBioClientAction(client.id);
    loadData();
  }

  async function handleOpenSites(client: BioClientItem) {
    setSelectedClient(client);
    setShowSitesModal(true);
    setLoadingSites(true);
    const res = await getClientBioSitesAction(client.id);
    if (res.success) {
      setClientSites(res.sites);
    }
    setLoadingSites(false);
  }

  // Filtragem
  const filteredClients = clients.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchPlan =
      planFilter === "ALL" ||
      (planFilter === "NO_PLAN" && !c.bioPlanId) ||
      c.bioPlanId === planFilter;

    const isTrial = c.trialExpiresAt && new Date(c.trialExpiresAt) > new Date();
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && c.status === 1 && !isTrial) ||
      (statusFilter === "TRIAL" && isTrial) ||
      (statusFilter === "INACTIVE" && c.status === 0);

    const matchOrigin =
      originFilter === "ALL" ||
      (originFilter === "BIOSITES" && c.isRegisteredInBioSites) ||
      (originFilter === "NOEFLOW" && !c.isRegisteredInBioSites);

    return matchSearch && matchPlan && matchStatus && matchOrigin;
  });

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-4 sm:p-6 pb-36 lg:pb-36">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/30 via-zinc-900 to-zinc-950 border border-indigo-500/20 p-8 shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_60%)]" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full flex items-center gap-1.5">
                  <Users className="w-3 h-3" /> Gestão de Clientes
                </span>
              </div>
              <h1 className="text-3xl font-black text-white mb-2">Clientes do BioSites</h1>
              <p className="text-zinc-400 text-sm max-w-xl">
                Controle de assinantes, separação de cadastros do Construtor vs Noé Flow, troca de planos e liberação de acesso.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-indigo-500/50 text-white text-xs font-bold shadow-lg transition-all"
              >
                <Share2 className="w-4 h-4 text-indigo-400" />
                <span>Compartilhar Planos</span>
              </button>

              <button
                onClick={() => {
                  generateRandomPassword();
                  setShowAddModal(true);
                }}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Cliente Manual</span>
              </button>
            </div>
          </div>
        </div>

        {/* Métricas do Topo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-zinc-400">Total de Clientes</span>
              <p className="text-2xl font-black text-white mt-0.5">{stats.totalClients}</p>
              <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">
                {stats.registeredBioClients || 0} no Construtor | {stats.noeflowClients || 0} Noé Flow
              </span>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-zinc-400">Em Teste (Trial)</span>
              <p className="text-2xl font-black text-amber-400 mt-0.5">{stats.trialClients}</p>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-zinc-400">Assinantes Ativos</span>
              <p className="text-2xl font-black text-emerald-400 mt-0.5">{stats.activeClients}</p>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-zinc-400">Faturamento Mensal (MRR)</span>
              <p className="text-2xl font-black text-white mt-0.5">
                R$ {stats.estimatedMRR.toFixed(2).replace(".", ",")}
              </p>
            </div>
          </div>
        </div>

        {/* Filtros e Busca */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Filtro por Origem/Cadastro */}
            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value as any)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-300 font-bold outline-none focus:border-indigo-500"
            >
              <option value="ALL">Todas as Origens (Todos)</option>
              <option value="BIOSITES">🌐 Cadastrados no Construtor (Mini Sites)</option>
              <option value="NOEFLOW">⚡ Apenas Noé Flow (Sem Cadastro)</option>
            </select>

            {/* Filtro por Plano */}
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-300 font-bold outline-none focus:border-indigo-500"
            >
              <option value="ALL">Todos os Planos</option>
              <option value="NO_PLAN">Sem Plano Associado</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  Plano: {p.name}
                </option>
              ))}
            </select>

            {/* Filtro por Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-300 font-bold outline-none focus:border-indigo-500"
            >
              <option value="ALL">Todos os Status</option>
              <option value="ACTIVE">Ativos Pagantes</option>
              <option value="TRIAL">Em Teste (Trial)</option>
              <option value="INACTIVE">Inativos</option>
            </select>
          </div>
        </div>

        {/* Tabela de Clientes */}
        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800/80 rounded-3xl p-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800/60 flex items-center justify-center mx-auto mb-4 text-zinc-600">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Nenhum cliente encontrado</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-6">
              Nenhum cliente corresponde aos filtros atuais ou nenhum cliente foi cadastrado ainda.
            </p>
            <button
              onClick={() => {
                generateRandomPassword();
                setShowAddModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
            >
              Adicionar Primeiro Cliente
            </button>
          </div>
        ) : (
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[1050px]">
                <thead className="bg-zinc-950/90 border-b border-zinc-800 text-zinc-400 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 min-w-[200px]">Cliente / Organização</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Cadastro / Origem</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Plano Atual</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Mini Sites</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Status &amp; Trial</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Data Adesão</th>
                    <th className="py-3.5 px-4 text-right sticky right-0 bg-zinc-950 z-20 min-w-[210px] border-l border-zinc-800/80 shadow-[-10px_0_15px_rgba(0,0,0,0.5)]">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {filteredClients.map((client) => {
                    const isTrial = client.trialExpiresAt && new Date(client.trialExpiresAt) > new Date();
                    const daysRemaining = client.trialExpiresAt
                      ? Math.ceil((new Date(client.trialExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                      : 0;

                    return (
                      <tr key={client.id} className="hover:bg-zinc-800/30 transition-colors group">
                        {/* Cliente */}
                        <td className="py-3.5 px-4 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-300 text-xs shrink-0">
                              {client.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-white text-xs block truncate max-w-[170px]" title={client.name}>{client.name}</span>
                              <span className="text-[10px] text-zinc-400 font-mono block truncate max-w-[170px]" title={client.email}>{client.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Cadastro / Origem */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {client.isRegisteredInBioSites ? (
                            <span
                              className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20 inline-flex items-center gap-1.5"
                              title="Cliente cadastrado no Construtor de Mini Sites"
                            >
                              <Globe className="w-3 h-3 text-purple-400" />
                              Construtor
                            </span>
                          ) : (
                            <span
                              className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1.5"
                              title="Cliente faz parte do Noé Flow mas AINDA NÃO fez cadastro no Construtor de Mini Sites"
                            >
                              <Zap className="w-3 h-3 text-amber-400" />
                              Apenas Noé Flow
                            </span>
                          )}
                        </td>

                        {/* Plano */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {client.plan ? (
                            <div className="flex flex-col gap-1">
                              <span
                                className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider text-white inline-flex items-center gap-1.5 w-max"
                                style={{ backgroundColor: client.plan.color || "#7c3aed" }}
                              >
                                <CreditCard className="w-3 h-3" />
                                {client.plan.name}
                              </span>
                              <span className="text-[10px] text-zinc-400 font-bold">
                                R$ {client.plan.priceMonthly.toFixed(2).replace(".", ",")}/mês
                              </span>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedClient(client);
                                setShowChangePlanModal(true);
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-all flex items-center gap-1 cursor-pointer"
                              title="Clique para liberar um plano para este cliente"
                            >
                              <Zap className="w-3 h-3 text-amber-400" />
                              <span>Sem Plano (Liberar)</span>
                            </button>
                          )}
                        </td>

                        {/* Mini Sites */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenSites(client)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-indigo-500/50 text-zinc-300 hover:text-white transition-all text-[11px] font-bold group/btn"
                            title="Ver Mini Sites deste cliente"
                          >
                            <Globe className="w-3.5 h-3.5 text-indigo-400 group-hover/btn:scale-110 transition-transform" />
                            <span>
                              {client.bioSitesCount} site{client.bioSitesCount !== 1 ? "s" : ""}
                            </span>
                            {client.plan && (
                              <span className="text-[10px] text-zinc-500">/ máx {client.plan.maxBioSites}</span>
                            )}
                          </button>
                          {!client.isRegisteredInBioSites && (
                            <span className="block text-[9px] text-amber-400 font-bold mt-1">
                              Sem Cadastro no Construtor
                            </span>
                          )}
                        </td>

                        {/* Status & Trial */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            {isTrial ? (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-flex items-center gap-1 w-max">
                                <Clock className="w-3 h-3" />
                                {daysRemaining > 0 ? `${daysRemaining}d restantes` : "Último dia"}
                              </span>
                            ) : client.status === 1 ? (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1 w-max">
                                <CheckCircle2 className="w-3 h-3" />
                                Ativo
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 inline-flex items-center gap-1 w-max">
                                <XCircle className="w-3 h-3" />
                                Inativo
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Data Adesão */}
                        <td className="py-3.5 px-3 text-zinc-400 text-[11px] whitespace-nowrap">
                          {new Date(client.createdAt).toLocaleDateString("pt-BR")}
                        </td>

                        {/* Ações: Pinned / Sticky Right */}
                        <td className="py-3.5 px-4 text-right sticky right-0 bg-zinc-950/95 backdrop-blur-md z-10 min-w-[210px] border-l border-zinc-800/80 shadow-[-10px_0_15px_rgba(0,0,0,0.5)] group-hover:bg-zinc-900/95 transition-colors">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Copiar Link de Cadastro se for Apenas Noé Flow */}
                            {!client.isRegisteredInBioSites && (
                              <button
                                onClick={() => {
                                  const link = `${window.location.origin}/linknabio/cadastro?email=${encodeURIComponent(client.email)}`;
                                  navigator.clipboard.writeText(link);
                                  alert(`Link de cadastro no Construtor copiado:\n${link}`);
                                }}
                                className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 transition-colors"
                                title="Copiar Link de Cadastro no Construtor para este cliente do Noé Flow"
                              >
                                <Share2 className="w-4 h-4" />
                              </button>
                            )}

                            {/* Liberar / Mudar Plano */}
                            <button
                              onClick={() => {
                                setSelectedClient(client);
                                setShowChangePlanModal(true);
                              }}
                              className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 transition-colors"
                              title="Liberar Acesso / Mudar Plano do Cliente"
                            >
                              <Zap className="w-4 h-4" />
                            </button>

                            {/* Editar Dados & Senha */}
                            <button
                              onClick={() => handleOpenEditModal(client)}
                              className="p-2 rounded-xl bg-zinc-900 hover:bg-purple-500/10 border border-zinc-800 hover:border-purple-500/30 text-zinc-400 hover:text-purple-400 transition-colors"
                              title="Editar Dados, E-mail ou Senha"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            {/* Olho - Acessar Mini Sites */}
                            <button
                              onClick={() => handleOpenSites(client)}
                              className="p-2 rounded-xl bg-zinc-900 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/30 text-zinc-400 hover:text-indigo-400 transition-colors"
                              title="Visualizar Mini Sites do Cliente"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Excluir */}
                            <button
                              onClick={() => handleDeleteClient(client)}
                              className="p-2 rounded-xl bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 transition-colors"
                              title="Excluir Cliente"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ─── MODAL 1: NOVO CLIENTE MANUAL ─── */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh] my-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Cadastrar Novo Cliente</h3>
                    <p className="text-xs text-zinc-400">Adicione uma conta de cliente no BioSites</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2 shrink-0 my-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleCreateClient} className="flex flex-col flex-1 min-h-0">
                <div className="overflow-y-auto pr-1 space-y-4 flex-1 custom-scrollbar py-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Nome do Cliente / Empresa</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ex: Dra. Mariana Silva"
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">E-mail</label>
                      <input
                        type="email"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="mariana@exemplo.com"
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">WhatsApp (opcional)</label>
                      <input
                        type="text"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="11999999999"
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-zinc-300">Senha Inicial</label>
                      <button
                        type="button"
                        onClick={generateRandomPassword}
                        className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        Gerar Senha Aleatória
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white font-mono outline-none transition-colors"
                    />
                  </div>

                  {/* Selecionar Plano */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Plano do BioSites</label>
                    <select
                      value={formPlanId}
                      onChange={(e) => {
                        const pId = e.target.value;
                        setFormPlanId(pId);
                        const sel = plans.find((p) => p.id === pId);
                        if (sel?.hasTrial) {
                          setFormIsTrial(true);
                          setFormTrialDays(sel.trialDays || 7);
                        }
                      }}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white font-bold outline-none transition-colors"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — R$ {p.priceMonthly.toFixed(2).replace(".", ",")}/mês ({p.maxBioSites} sites)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Modo Teste / Trial */}
                  <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-white">Ativar Período de Teste (Trial)</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formIsTrial}
                          onChange={(e) => setFormIsTrial(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    {formIsTrial && (
                      <div className="pt-2 border-t border-zinc-800 flex items-center gap-2">
                        <label className="text-[11px] text-zinc-400 font-bold shrink-0">Dias de Teste:</label>
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={formTrialDays}
                          onChange={(e) => setFormTrialDays(parseInt(e.target.value) || 7)}
                          className="w-20 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white font-black text-center"
                        />
                        <span className="text-[11px] text-zinc-500">dias corridos</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800 shrink-0 mt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={formSaving}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {formSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>Salvar Cliente</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 2: COMPARTILHAR PLANOS ─── */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh] my-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Compartilhar Planos com Clientes</h3>
                    <p className="text-xs text-zinc-400">Envie o link da página de vendas ou o checkout direto de cada plano</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto pr-1 space-y-4 flex-1 custom-scrollbar py-2">
                {/* Link Geral da Página de Vendas */}
                <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-zinc-300">Página de Vendas Geral (/biosite/pg)</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={typeof window !== "undefined" ? `${window.location.origin}/biosite/pg` : "/biosite/pg"}
                      className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-indigo-300 font-mono"
                    />
                    <button
                      onClick={() =>
                        handleCopy(
                          typeof window !== "undefined" ? `${window.location.origin}/biosite/pg` : "/biosite/pg",
                          "general"
                        )
                      }
                      className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      {copiedKey === "general" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "general" ? "Copiado!" : "Copiar"}</span>
                    </button>
                  </div>
                </div>

                {/* Lista de Planos com Checkout Direto */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Links Diretos por Plano</span>
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {plans.map((p) => {
                      const checkoutUrl = p.paymentUrl || p.buttonUrl || (typeof window !== "undefined" ? `${window.location.origin}/biosite/cadastro?plan=${p.id}` : `/biosite/cadastro?plan=${p.id}`);
                      return (
                        <div key={p.id} className="p-3 bg-zinc-900/40 border border-zinc-800 rounded-xl flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color || "#7c3aed" }} />
                            <div className="truncate">
                              <span className="text-xs font-bold text-white block truncate">{p.name}</span>
                              <span className="text-[10px] text-zinc-400">R$ {p.priceMonthly.toFixed(2).replace(".", ",")}/mês</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleCopy(checkoutUrl, p.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-1"
                            >
                              {copiedKey === p.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedKey === p.id ? "Copiado!" : "Copiar Link"}</span>
                            </button>

                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(`Olá! Conheça nosso ${p.name} para criar seu mini site profissional: ${checkoutUrl}`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-colors"
                              title="Enviar no WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-800 shrink-0 mt-2">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 3: MUDAR PLANO & LIBERAR ACESSO DO CLIENTE ─── */}
      <AnimatePresence>
        {showChangePlanModal && selectedClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowChangePlanModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh] my-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Liberar Acesso &amp; Mudar Plano</h3>
                    <p className="text-xs text-zinc-400">{selectedClient.name} ({selectedClient.email})</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowChangePlanModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto pr-1 space-y-5 flex-1 custom-scrollbar py-2">
                {/* Banner de Ações Rápidas */}
                <div className="p-4 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-zinc-900 border border-indigo-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Ações Rápidas de Liberação</span>
                  </div>
                  <p className="text-[11px] text-zinc-300">
                    Liberar publicação imediatamente para esta cliente ou conceder período de teste:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        const targetPlan = plans[0]?.id || null;
                        handleChangePlan(targetPlan, false, 0, 1);
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Liberar Publicação (Ativar)</span>
                    </button>

                    <button
                      onClick={() => {
                        const targetPlan = plans[0]?.id || null;
                        handleChangePlan(targetPlan, true, 30, 1);
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Clock className="w-4 h-4" />
                      <span>Conceder 30 Dias Trial</span>
                    </button>
                  </div>
                </div>

                {/* Seletor de Ciclo: Mensal vs Anual */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Modalidade do Plano a Conceder:</span>
                  <div className="flex items-center gap-2 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setSelectedCycle("monthly")}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedCycle === "monthly"
                          ? "bg-indigo-600 text-white shadow-md"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      🗓️ Plano Mensal (30 Dias)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCycle("yearly")}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedCycle === "yearly"
                          ? "bg-amber-500 text-black font-black shadow-md"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      ⭐️ Plano Anual (365 Dias / 1 Ano)
                    </button>
                  </div>
                </div>

                {/* Lista de Planos Disponíveis */}
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">Escolher Plano de Destino:</span>
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {/* Opção Sem Plano / Bloqueado */}
                    <button
                      onClick={() => handleChangePlan(null, false, 0, 0)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        !selectedClient.bioPlanId
                          ? "bg-rose-500/10 border-rose-500/40 text-rose-300 font-bold"
                          : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0" />
                        <div>
                          <span className="text-xs font-bold block">Sem Plano / Bloqueado</span>
                          <span className="text-[10px] text-zinc-500">Bloqueia publicação e recursos</span>
                        </div>
                      </div>

                      {!selectedClient.bioPlanId ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-500/20 text-rose-400">
                          Bloqueado
                        </span>
                      ) : (
                        <span className="text-[11px] text-rose-400 font-bold">Bloquear</span>
                      )}
                    </button>

                    {plans.map((p) => {
                      const isSelected = selectedClient.bioPlanId === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => handleChangePlan(p.id, false, selectedCycle === "yearly" ? 365 : 30, 1, selectedCycle)}
                          className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? "bg-indigo-500/15 border-indigo-500 text-white font-bold"
                              : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: p.color || "#7c3aed" }} />
                            <div>
                              <span className="text-xs font-bold block">{p.name} {selectedCycle === "yearly" ? "(Anual)" : "(Mensal)"}</span>
                              <span className="text-[10px] text-zinc-500">
                                {selectedCycle === "yearly" && p.priceYearly
                                  ? `R$ ${p.priceYearly.toFixed(2).replace(".", ",")}/ano (equiv. R$ ${(p.priceYearly / 12).toFixed(2).replace(".", ",")}/mês)`
                                  : `R$ ${p.priceMonthly.toFixed(2).replace(".", ",")}/mês`} • até {p.maxBioSites} sites
                              </span>
                            </div>
                          </div>

                          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors flex items-center gap-1">
                            <span>{isSelected ? (selectedCycle === "yearly" ? "Mudar p/ Anual" : "Renovar Mensal") : "Liberar Este"}</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-800 shrink-0 mt-2">
                <button
                  onClick={() => setShowChangePlanModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── MODAL 4: MINI SITES DO CLIENTE (OLHO) ─── */}
      <AnimatePresence>
        {showSitesModal && selectedClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowSitesModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 max-w-xl w-full shadow-2xl flex flex-col max-h-[90vh] my-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Mini Sites do Cliente</h3>
                    <p className="text-xs text-zinc-400">{selectedClient.name} ({selectedClient.email})</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSitesModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto pr-1 flex-1 custom-scrollbar py-2">
                {loadingSites ? (
                  <div className="py-12 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
                  </div>
                ) : clientSites.length === 0 ? (
                  <div className="py-12 text-center text-zinc-500 text-xs">
                    Este cliente ainda não criou nenhum mini site.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clientSites.map((site) => (
                      <div
                        key={site.id}
                        className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl flex items-center justify-between gap-4 hover:border-indigo-500/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-bold text-white truncate">{site.name}</h4>
                            {site.published ? (
                              <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 rounded-md">
                                Publicado
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[9px] font-bold bg-zinc-800 text-zinc-500 rounded-md">
                                Rascunho
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 font-mono truncate">
                            /biosite/{site.slug}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`/biosite/${site.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Abrir Site</span>
                          </a>

                          <a
                            href={`/admin/linknabio/${site.id}`}
                            className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-colors flex items-center gap-1.5"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-800 shrink-0 mt-2">
                <button
                  onClick={() => setShowSitesModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ─── MODAL 5: EDITAR DADOS & SENHA DO CLIENTE ─── */}
      <AnimatePresence>
        {showEditModal && selectedClient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh] my-auto"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold shrink-0">
                    <Edit2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Editar Dados &amp; Senha</h3>
                    <p className="text-xs text-zinc-400">{selectedClient.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2 shrink-0 my-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEditClient} className="flex flex-col flex-1 min-h-0">
                <div className="overflow-y-auto pr-1 space-y-4 flex-1 custom-scrollbar py-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">Nome do Cliente / Empresa</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1.5">E-mail de Acesso</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-zinc-300">Alterar Senha (deixe em branco se não quiser alterar)</label>
                      <button
                        type="button"
                        onClick={() => setEditPassword("Bio@" + Math.floor(100000 + Math.random() * 900000))}
                        className="text-[11px] font-bold text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        Gerar Nova Senha
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Digite a nova senha se for alterar"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white font-mono outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">Plano Atribuído</label>
                      <select
                        value={editPlanId}
                        onChange={(e) => setEditPlanId(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white font-bold outline-none transition-colors"
                      >
                        <option value="">Sem Plano</option>
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1.5">Status da Conta</label>
                      <select
                        value={editStatus}
                        onChange={(e) => setEditStatus(parseInt(e.target.value))}
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white font-bold outline-none transition-colors"
                      >
                        <option value={1}>Ativo (Liberado)</option>
                        <option value={0}>Inativo / Bloqueado</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800 shrink-0 mt-3">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Salvar Alterações</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
