"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  MessageCircle,
  CreditCard,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Sparkles,
  Phone,
  Mail,
  Calendar,
  ExternalLink,
  Loader2,
  Copy,
  Check,
  RefreshCw,
  PlusCircle,
  ShieldAlert,
  HelpCircle,
  DollarSign,
  TrendingUp,
  Smartphone,
  Globe,
  Share2,
  Zap,
} from "lucide-react";
import {
  getPartnerClientsAction,
  togglePartnerClientBlockAction,
  createTestPartnerClientAction,
  PartnerClient,
  PartnerClientsStats,
} from "@/app/parceiro/actions";

interface Props {
  partnerUserId: string;
  refCode: string;
  partnerName: string;
}

export function PartnerClientsManagement({ partnerUserId, refCode, partnerName }: Props) {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<PartnerClient[]>([]);
  const [stats, setStats] = useState<PartnerClientsStats>({
    totalClients: 0,
    totalPaid: 0,
    totalOverdue: 0,
    totalBlocked: 0,
    totalTrial: 0,
    totalFrontEarned: 0,
    monthlyRecurringEarned: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [systemFilter, setSystemFilter] = useState<string>("ALL");

  // Bloqueio / Desbloqueio
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Cliente de teste
  const [creatingTest, setCreatingTest] = useState(false);

  // Modal de Detalhes & Scripts
  const [selectedClientModal, setSelectedClientModal] = useState<PartnerClient | null>(null);
  const [copiedScriptKey, setCopiedScriptKey] = useState<string | null>(null);

  const loadClients = async () => {
    setLoading(true);
    const res = await getPartnerClientsAction(partnerUserId, refCode);
    if (res.success) {
      setClients(res.clients || []);
      setStats(res.stats);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadClients();
  }, [partnerUserId, refCode]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      // Filtro de busca
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.planName.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Filtro de status
      if (statusFilter === "PAID" && c.invoiceStatus !== "paid") return false;
      if (statusFilter === "OVERDUE" && c.invoiceStatus !== "overdue") return false;
      if (statusFilter === "BLOCKED" && c.invoiceStatus !== "blocked") return false;
      if (statusFilter === "TRIAL" && c.invoiceStatus !== "trial") return false;

      // Filtro de sistema / produto de origem
      if (systemFilter !== "ALL" && c.systemOrigin !== systemFilter) return false;

      return true;
    });
  }, [clients, searchTerm, statusFilter, systemFilter]);

  // Alternar Bloqueio / Desbloqueio
  const handleToggleBlock = async (client: PartnerClient) => {
    const actionWord = client.vendorStatus === 1 ? "BLOQUEAR" : "DESBLOQUEAR";
    if (
      !confirm(
        `Tem certeza que deseja ${actionWord} o acesso do cliente "${client.name}"?\n${
          client.vendorStatus === 1
            ? "O cliente perderá o acesso às ferramentas até que seja reativado."
            : "O acesso do cliente será liberado imediatamente no sistema."
        }`
      )
    ) {
      return;
    }

    setTogglingId(client.id);
    const res = await togglePartnerClientBlockAction(client.id, client.vendorStatus, refCode);
    setTogglingId(null);

    if (res.success) {
      // Atualiza estado local
      setClients((prev) =>
        prev.map((c) => {
          if (c.id === client.id) {
            const newStatus = res.newStatus ?? (client.vendorStatus === 1 ? 0 : 1);
            return {
              ...c,
              vendorStatus: newStatus,
              isBlocked: newStatus === 0,
              invoiceStatus: newStatus === 0 ? "blocked" : c.daysRemainingOrOverdue < 0 ? "overdue" : "paid",
              invoiceStatusLabel: newStatus === 0 ? "Bloqueado" : c.daysRemainingOrOverdue < 0 ? "Vencida" : "Em Dia",
            };
          }
          return c;
        })
      );
      // Atualiza estatísticas
      loadClients();
    } else {
      alert(res.error || "Erro ao alterar status de acesso do cliente.");
    }
  };

  // Gerar cliente de teste
  const handleCreateTestClient = async (type: "paid" | "overdue" | "trial") => {
    setCreatingTest(true);
    const res = await createTestPartnerClientAction(partnerUserId, refCode, type);
    setCreatingTest(false);
    if (res.success) {
      loadClients();
    } else {
      alert(res.error || "Erro ao gerar cliente de teste.");
    }
  };

  // Monta link de WhatsApp de Cobrança
  const buildWhatsAppBillingLink = (client: PartnerClient) => {
    const cleanPhone = client.phone.replace(/\D/g, "");
    const firstName = client.name.split(" ")[0];
    const text = `Olá ${firstName}! Tudo bem?\n\nAqui é o ${partnerName}, seu consultor parceiro do Noé Flow.\n\nNotamos que a fatura da sua assinatura do *${client.planName}* (R$ ${client.planPrice.toFixed(
      2
    )}/mês) está com a regularização pendente (vencimento: ${client.invoiceDueDate}).\n\nPara garantir que suas páginas, automações e robôs continuem operando sem interrupção, acerte com segurança pelo link oficial:\n👉 ${
      client.paymentUrl || `https://noeflow.com/planos?ref=${refCode}`
    }\n\nQualquer dúvida técnica ou na configuração, pode me responder por aqui! 🚀`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  // Monta link de WhatsApp de Suporte
  const buildWhatsAppSupportLink = (client: PartnerClient) => {
    const cleanPhone = client.phone.replace(/\D/g, "");
    const firstName = client.name.split(" ")[0];
    const text = `Olá ${firstName}! Tudo bem?\n\nAqui é o ${partnerName}, seu consultor oficial no Noé Flow. Vi que você entrou através do meu link de divulgação.\n\nEstou à sua disposição para te ajudar a criar suas páginas e colocar seus robôs de WhatsApp para vender. Como posso te auxiliar hoje?`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const formatBRL = (val: number) =>
    val.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScriptKey(key);
    setTimeout(() => setCopiedScriptKey(null), 2000);
  };

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-fuchsia-950/40">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                Gestão da Carteira do Parceiro
              </span>
              <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-lg border border-zinc-800">
                ?ref={refCode}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Lista de Clientes Cadastrados pelo Seu Link
            </h2>
            <p className="text-xs text-zinc-400">
              Todos que entram pelo seu link de divulgação aparecem aqui. Monitore faturas, envie cobranças ou mensagens de suporte no WhatsApp e controle o bloqueio manual de acesso.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => loadClients()}
            disabled={loading}
            className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all text-xs font-bold flex items-center gap-1.5"
            title="Recarregar Clientes"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-fuchsia-400" : ""}`} />
            <span className="hidden sm:inline">Atualizar</span>
          </button>

          {/* Botões para Simular Cliente de Teste */}
          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <span className="text-[10px] font-black uppercase text-zinc-500 px-2">Simular Teste:</span>
            <button
              onClick={() => handleCreateTestClient("paid")}
              disabled={creatingTest}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase transition-all"
              title="Criar cliente teste com fatura em dia"
            >
              + Em Dia
            </button>
            <button
              onClick={() => handleCreateTestClient("overdue")}
              disabled={creatingTest}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-[10px] font-black uppercase transition-all"
              title="Criar cliente teste com fatura vencida para testar cobrança"
            >
              + Vencido
            </button>
            <button
              onClick={() => handleCreateTestClient("trial")}
              disabled={creatingTest}
              className="px-2.5 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/30 text-[10px] font-black uppercase transition-all"
              title="Criar cliente teste em trial"
            >
              + Trial
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Total Indicados</span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats.totalClients}</p>
          <span className="text-[10px] text-zinc-500 mt-1">Clientes cadastrados</span>
        </div>

        <div className="bg-zinc-950/70 border border-emerald-500/30 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Em Dia</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{stats.totalPaid}</p>
          <span className="text-[10px] text-zinc-500 mt-1">Acesso ativo & faturando</span>
        </div>

        <div className="bg-zinc-950/70 border border-amber-500/30 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Faturas Vencidas</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{stats.totalOverdue}</p>
          <span className="text-[10px] text-amber-400/80 mt-1">Prontos p/ cobrança WA</span>
        </div>

        <div className="bg-zinc-950/70 border border-red-500/30 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-400 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Bloqueados</span>
            <Lock className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-2xl font-black text-red-400">{stats.totalBlocked}</p>
          <span className="text-[10px] text-zinc-500 mt-1">Acesso suspenso</span>
        </div>

        <div className="bg-gradient-to-br from-fuchsia-950/50 to-zinc-950 border border-fuchsia-500/40 rounded-2xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-fuchsia-300 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Sua Recorrência</span>
            <TrendingUp className="w-4 h-4 text-fuchsia-400" />
          </div>
          <p className="text-xl font-black text-fuchsia-300">R$ {formatBRL(stats.monthlyRecurringEarned)}</p>
          <span className="text-[10px] text-zinc-400 mt-1">/mês desta carteira</span>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por cliente, WhatsApp, produto ou plano..."
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-all placeholder:text-zinc-600"
            />
          </div>

          {/* Filtros por Status da Fatura */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "ALL", label: `Todas Faturas (${clients.length})` },
              { id: "PAID", label: `🟢 Em Dia (${stats.totalPaid})` },
              { id: "OVERDUE", label: `🟡 Vencidos (${stats.totalOverdue})` },
              { id: "BLOCKED", label: `🔴 Bloqueados (${stats.totalBlocked})` },
              { id: "TRIAL", label: `⏳ Trial (${stats.totalTrial})` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  statusFilter === f.id
                    ? "bg-fuchsia-600 text-white border-fuchsia-500 shadow-sm"
                    : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filtros por Sistema / Produto de Origem */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-t border-zinc-800/60 pt-2.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 shrink-0">
            Filtrar por Sistema:
          </span>
          {[
            { id: "ALL", label: `Todos (${clients.length})`, icon: Sparkles },
            { id: "MINEAPP", label: `📱 Mine-App (${stats.countMineApp || 0})`, icon: Smartphone, color: "text-violet-300" },
            { id: "NOEFLOW", label: `⚡ Noé Flow (${stats.countNoeFlow || 0})`, icon: Zap, color: "text-indigo-300" },
            { id: "NOEPAGE", label: `🎨 Noé Page (${stats.countNoePage || 0})`, icon: Globe, color: "text-cyan-300" },
            { id: "BIOSITE", label: `🌐 Bio Site (${stats.countBioSite || 0})`, icon: Share2, color: "text-emerald-300" },
          ].map((sf) => (
            <button
              key={sf.id}
              onClick={() => setSystemFilter(sf.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                systemFilter === sf.id
                  ? "bg-violet-600 text-white border-violet-500 shadow-sm"
                  : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
              }`}
            >
              <span>{sf.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabela de Clientes */}
      {loading ? (
        <div className="py-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-fuchsia-500" />
          <span className="text-xs font-bold">Carregando lista de clientes do parceiro...</span>
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="py-14 text-center border border-dashed border-zinc-800 rounded-2xl p-6 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 flex items-center justify-center text-zinc-400 mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">Nenhum cliente encontrado</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            {searchTerm
              ? "Nenhum cliente corresponde aos termos da pesquisa."
              : "Divulgue seus links acima (?ref=" +
                refCode +
                ") ou clique em '+ Em Dia / + Vencido' acima para testar com um cliente simulado."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/60">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] font-black bg-zinc-950">
                <th className="py-3.5 px-4">Cliente Indicado</th>
                <th className="py-3.5 px-3">Sistema & Produto</th>
                <th className="py-3.5 px-3">Status da Fatura</th>
                <th className="py-3.5 px-3">Vencimento</th>
                <th className="py-3.5 px-3">Suas Comissões</th>
                <th className="py-3.5 px-4 text-right">Ações do Parceiro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredClients.map((client) => {
                const isOverdue = client.invoiceStatus === "overdue";
                const isBlocked = client.vendorStatus === 0 || client.invoiceStatus === "blocked";
                const isPaid = client.invoiceStatus === "paid";
                const isTrial = client.invoiceStatus === "trial";
                const cleanPhone = client.phone.replace(/\D/g, "");

                return (
                  <tr key={client.id} className="hover:bg-zinc-900/60 transition-colors">
                    {/* Cliente */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-fuchsia-600/30 to-indigo-600/30 border border-fuchsia-500/30 flex items-center justify-center text-white font-black text-xs shrink-0 mt-0.5">
                          {client.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white text-xs">{client.name}</p>
                          <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-zinc-500" />
                            <span>{client.email}</span>
                          </p>
                          {client.phone && (
                            <p className="text-[11px] text-emerald-400/90 flex items-center gap-1 mt-0.5 font-mono">
                              <Phone className="w-3 h-3 text-emerald-400" />
                              <a
                                href={`https://wa.me/${cleanPhone}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                              >
                                {client.phone}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Sistema & Produto */}
                    <td className="py-3.5 px-3">
                      {client.systemOrigin === "MINEAPP" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/30 text-[10px] font-black mb-1">
                          <Smartphone className="w-3 h-3 text-violet-400" />
                          <span>Mine-App (Link na Bio)</span>
                        </span>
                      ) : client.systemOrigin === "NOEPAGE" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-black mb-1">
                          <Globe className="w-3 h-3 text-cyan-400" />
                          <span>Noé Page (Sites)</span>
                        </span>
                      ) : client.systemOrigin === "BIOSITE" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-black mb-1">
                          <Share2 className="w-3 h-3 text-emerald-400" />
                          <span>Bio Site (Link na Bio)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[10px] font-black mb-1">
                          <Zap className="w-3 h-3 text-indigo-400" />
                          <span>Noé Flow (Automação)</span>
                        </span>
                      )}
                      <p className="font-bold text-zinc-200 text-xs">{client.planName}</p>
                      <p className="text-[11px] font-black text-white mt-0.5">
                        R$ {formatBRL(client.planPrice)}
                        <span className="text-[10px] text-zinc-500 font-normal">/mês</span>
                      </p>
                    </td>

                    {/* Status da Fatura */}
                    <td className="py-3.5 px-3">
                      {isBlocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 text-[10px] font-black">
                          <XCircle className="w-3 h-3" /> Bloqueado
                        </span>
                      ) : isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-black animate-pulse">
                          <AlertTriangle className="w-3 h-3" /> Fatura Vencida
                        </span>
                      ) : isTrial ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[10px] font-black">
                          <Clock className="w-3 h-3" /> Período Teste
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3" /> Em Dia
                        </span>
                      )}
                    </td>

                    {/* Vencimento */}
                    <td className="py-3.5 px-3">
                      <p className="font-mono text-zinc-200 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-zinc-500" />
                        <span>{client.invoiceDueDate}</span>
                      </p>
                      {client.daysRemainingOrOverdue < 0 ? (
                        <span className="text-[10px] font-bold text-red-400 block mt-0.5">
                          {Math.abs(client.daysRemainingOrOverdue)} dias em atraso
                        </span>
                      ) : client.daysRemainingOrOverdue <= 5 ? (
                        <span className="text-[10px] font-bold text-amber-400 block mt-0.5">
                          Vence em {client.daysRemainingOrOverdue} dias
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-500 block mt-0.5">
                          Renovação em {client.daysRemainingOrOverdue} dias
                        </span>
                      )}
                    </td>

                    {/* Comissões */}
                    <td className="py-3.5 px-3">
                      <div className="space-y-0.5">
                        <p className="text-[11px] text-emerald-400 font-bold">
                          Front: <strong>R$ {formatBRL(client.frontCommission)}</strong>
                        </p>
                        <p className="text-[11px] text-fuchsia-400 font-bold">
                          Recorrência: <strong>R$ {formatBRL(client.recurringCommission)}/mês</strong>
                        </p>
                      </div>
                    </td>

                    {/* Ações Rápidas */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* 1. Mandar Cobrança WhatsApp (se vencido ou trial) */}
                        {client.phone && (
                          <a
                            href={buildWhatsAppBillingLink(client)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                              isOverdue
                                ? "bg-amber-500 text-black hover:bg-amber-400 shadow-md shadow-amber-950/40"
                                : "bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-amber-500/20"
                            }`}
                            title="Mandar cobrança pelo WhatsApp com link de renovação"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Cobrar WhatsApp</span>
                          </a>
                        )}

                        {/* 2. WhatsApp Suporte / Atendimento */}
                        {client.phone && (
                          <a
                            href={buildWhatsAppSupportLink(client)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-all"
                            title="Falar no WhatsApp / Prestar Suporte"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}

                        {/* 3. Bloquear / Desbloquear Acesso */}
                        <button
                          onClick={() => handleToggleBlock(client)}
                          disabled={togglingId === client.id}
                          className={`p-1.5 rounded-lg transition-all border ${
                            isBlocked
                              ? "bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border-emerald-500/30"
                              : "bg-red-500/15 hover:bg-red-500/25 text-red-400 border-red-500/30"
                          }`}
                          title={isBlocked ? "Desbloquear acesso deste cliente" : "Bloquear acesso deste cliente"}
                        >
                          {togglingId === client.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : isBlocked ? (
                            <Unlock className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </button>

                        {/* 4. Detalhes & Scripts */}
                        <button
                          onClick={() => setSelectedClientModal(client)}
                          className="px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold"
                          title="Ver detalhes da fatura e scripts prontos"
                        >
                          Ver Detalhes
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de Detalhes da Fatura & Scripts de Cobrança */}
      {selectedClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-500/15 px-2.5 py-0.5 rounded-full border border-fuchsia-500/30">
                  Ficha do Cliente Indicado
                </span>
                <h3 className="text-xl font-black text-white mt-1">
                  {selectedClientModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedClientModal(null)}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Resumo da Assinatura */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Plano</span>
                <span className="text-xs font-black text-white">{selectedClientModal.planName}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Mensalidade</span>
                <span className="text-xs font-black text-emerald-400">
                  R$ {formatBRL(selectedClientModal.planPrice)}/mês
                </span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Status Fatura</span>
                <span className="text-xs font-black text-amber-400">{selectedClientModal.invoiceStatusLabel}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Vencimento</span>
                <span className="text-xs font-black text-zinc-200">{selectedClientModal.invoiceDueDate}</span>
              </div>
            </div>

            {/* Scripts Prontos para o Parceiro Enviar no WhatsApp */}
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-fuchsia-400" />
                <span>Scripts Rápidos de Conversão & Cobrança (WhatsApp):</span>
              </h4>

              {/* Script 1: Cobrança Imediata com Link de Pagamento */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Cobrança de Fatura Vencida / Pendente:</span>
                  </span>
                  <button
                    onClick={() => {
                      const msg = `Olá ${selectedClientModal.name.split(" ")[0]}! Aqui é o ${partnerName}, seu consultor parceiro do Noé Flow.\n\nNotamos que a fatura da sua assinatura do *${selectedClientModal.planName}* (R$ ${selectedClientModal.planPrice.toFixed(2)}) está pendente para regularização.\n\nPara não interromper suas páginas e robôs, regularize pelo link oficial:\n👉 ${selectedClientModal.paymentUrl || `https://noeflow.com/planos?ref=${refCode}`}\n\nQualquer dúvida, conte comigo! 🚀`;
                      copyToClipboard(msg, "scr_cobranca");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[10px] font-bold flex items-center gap-1"
                  >
                    {copiedScriptKey === "scr_cobranca" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedScriptKey === "scr_cobranca" ? "Copiado!" : "Copiar Texto"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-zinc-300 leading-relaxed font-mono bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                  Olá {selectedClientModal.name.split(" ")[0]}! Aqui é o {partnerName}, seu consultor parceiro do Noé Flow. Notamos que a fatura da sua assinatura do *{selectedClientModal.planName}* está pendente...
                </p>
              </div>

              {/* Script 2: Boas-Vindas e Atendimento */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-300 flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Boas-Vindas & Atendimento Consultivo:</span>
                  </span>
                  <button
                    onClick={() => {
                      const msg = `Olá ${selectedClientModal.name.split(" ")[0]}! Tudo bem?\n\nAqui é o ${partnerName}, seu consultor oficial no Noé Flow. Vi que você entrou através do meu link de divulgação.\n\nEstou à sua disposição para te ajudar a criar suas páginas e colocar seus robôs de WhatsApp para vender. Como posso te auxiliar hoje?`;
                      copyToClipboard(msg, "scr_welcome");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[10px] font-bold flex items-center gap-1"
                  >
                    {copiedScriptKey === "scr_welcome" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedScriptKey === "scr_welcome" ? "Copiado!" : "Copiar Texto"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-zinc-300 leading-relaxed font-mono bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                  Olá {selectedClientModal.name.split(" ")[0]}! Tudo bem? Aqui é o {partnerName}, seu consultor oficial no Noé Flow. Estou à disposição para te ajudar a configurar...
                </p>
              </div>
            </div>

            {/* Ações no Rodapé do Modal */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-800">
              <button
                onClick={() => handleToggleBlock(selectedClientModal)}
                disabled={togglingId === selectedClientModal.id}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  selectedClientModal.vendorStatus === 0
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30"
                }`}
              >
                {selectedClientModal.vendorStatus === 0 ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Desbloquear Acesso Imediatamente</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Bloquear Acesso Manualmente</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                {selectedClientModal.phone && (
                  <a
                    href={buildWhatsAppBillingLink(selectedClientModal)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Cobrar pelo WhatsApp</span>
                  </a>
                )}
                <button
                  onClick={() => setSelectedClientModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

