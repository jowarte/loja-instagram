"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Webhook,
  Copy,
  Check,
  Zap,
  ExternalLink,
  ShieldCheck,
  Play,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Layers,
  Sparkles
} from "lucide-react";
import { simulateBioFlowWebhookAction, getBioFlowWebhookLogsAction } from "@/app/admin/linknabio/plans/actions";

interface PlanItem {
  id: string;
  name: string;
  color: string;
  priceMonthly: number;
  webhookProductId?: string | null;
}

interface BioFlowSalesWebhookModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: PlanItem[];
  defaultPlanId?: string | null;
}

export function BioFlowSalesWebhookModal({
  isOpen,
  onClose,
  plans,
  defaultPlanId,
}: BioFlowSalesWebhookModalProps) {
  const [activeTab, setActiveTab] = useState<"urls" | "tester" | "guides" | "logs">("urls");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(defaultPlanId || (plans[0]?.id || ""));

  // Tester State
  const [simName, setSimName] = useState("Cliente Teste");
  const [simEmail, setSimEmail] = useState("comprador.teste@gmail.com");
  const [simPhone, setSimPhone] = useState("11999998888");
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<any>(null);

  // Logs State
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [origin, setOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (defaultPlanId) {
      setSelectedPlanId(defaultPlanId);
    } else if (plans.length > 0 && !selectedPlanId) {
      setSelectedPlanId(plans[0].id);
    }
  }, [defaultPlanId, plans]);

  useEffect(() => {
    if (activeTab === "logs" && isOpen) {
      loadLogs();
    }
  }, [activeTab, isOpen]);

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await getBioFlowWebhookLogsAction();
      if (res.success) {
        setLogs(res.logs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanId) {
      alert("Selecione um plano.");
      return;
    }
    setSimLoading(true);
    setSimResult(null);
    try {
      let res: any;
      try {
        res = await simulateBioFlowWebhookAction({
          planId: selectedPlanId,
          name: simName,
          email: simEmail,
          phone: simPhone,
        });
      } catch (saErr: any) {
        console.warn("Server action desatualizada na sessão do navegador, usando fallback API:", saErr);
        const apiRes = await fetch(`/api/webhooks/bioflow/${selectedPlanId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "order_approved",
            status: "approved",
            Customer: {
              full_name: simName,
              email: simEmail,
              mobile: simPhone || "5511999999999",
            },
            Product: {
              id: selectedPlanId,
            }
          })
        });
        res = await apiRes.json();
      }
      setSimResult(res);
    } catch (err: any) {
      setSimResult({ success: false, error: err.message });
    } finally {
      setSimLoading(false);
    }
  };

  if (!isOpen) return null;

  const globalWebhookUrl = `${origin || "https://seusite.com"}/api/webhooks/bioflow`;
  const planWebhookUrl = selectedPlanId
    ? `${origin || "https://seusite.com"}/api/webhooks/bioflow/${selectedPlanId}`
    : globalWebhookUrl;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Cabeçalho */}
          <div className="p-6 border-b border-zinc-800 bg-gradient-to-r from-violet-950/40 via-zinc-900/60 to-fuchsia-950/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <Webhook className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    Dono da Plataforma
                  </span>
                  <h2 className="text-lg font-black text-white">Conexão de Vendas & Liberação Automática</h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Crie a conta do comprador e libere o acesso ao Bio Flow automaticamente quando uma venda for confirmada.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Abas de Navegação */}
          <div className="flex border-b border-zinc-800 bg-zinc-900/50 px-6 gap-2 overflow-x-auto py-2">
            {[
              { id: "urls", label: "Links de Conexão (Webhook)", icon: Zap },
              { id: "tester", label: "Testar Liberação de Acesso", icon: Play },
              { id: "guides", label: "Como Configurar na Plataforma", icon: HelpCircle },
              { id: "logs", label: "Histórico de Vendas", icon: Clock },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Conteúdo */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            {/* ABA 1: LINKS */}
            {activeTab === "urls" && (
              <div className="space-y-6">
                {/* Link Geral */}
                <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <h3 className="text-sm font-bold text-white">Link Geral de Conexão (Recomendado)</h3>
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono">Envio: POST</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Cole este link nas configurações de Webhook da sua plataforma (Kiwify, Cakto, Hotmart, Asaas, etc.). O sistema identifica a compra e ativa o plano do cliente na hora.
                  </p>
                  <div className="flex items-center gap-2 bg-black/60 border border-zinc-800 rounded-xl p-2.5">
                    <code className="text-xs font-mono text-violet-300 flex-1 break-all select-all">
                      {globalWebhookUrl}
                    </code>
                    <button
                      onClick={() => handleCopy(globalWebhookUrl, "global")}
                      className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 shadow-md"
                    >
                      {copiedKey === "global" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === "global" ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                </div>

                {/* Specific Plan Webhook */}
                <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">URL Específica por Plano</h3>
                    <span className="text-xs text-violet-400 font-bold">Liberação Direta</span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Se você quiser que um produto específico da plataforma libere diretamente um plano pré-determinado sem precisar cadastrar ID de produto:
                  </p>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300">Escolha o Plano:</label>
                    <select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full bg-black/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — R$ {p.priceMonthly.toFixed(2)}/mês (ID: {p.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 bg-black/60 border border-zinc-800 rounded-xl p-2.5">
                    <code className="text-xs font-mono text-fuchsia-300 flex-1 break-all select-all">
                      {planWebhookUrl}
                    </code>
                    <button
                      onClick={() => handleCopy(planWebhookUrl, "plan")}
                      className="px-3 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 shadow-md"
                    >
                      {copiedKey === "plan" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === "plan" ? "Copiado!" : "Copiar"}
                    </button>
                  </div>
                </div>

                {/* How it works banner */}
                <div className="p-4 rounded-2xl bg-violet-950/20 border border-violet-500/20 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-zinc-300 space-y-1">
                    <p className="font-bold text-white">Automação 100% Completa:</p>
                    <p className="text-zinc-400 leading-relaxed">
                      Ao receber a confirmação de pagamento, o sistema:
                      <br />1. Cria a conta do cliente com e-mail e senha gerada automaticamente.
                      <br />2. Ativa o plano e as ferramentas do Bio Flow (Agenda, Catálogo, Fidelidade, etc.).
                      <br />3. Cria o mini-site inicial para o cliente já encontrar pronto ao logar.
                      <br />4. Dispara o e-mail de boas-vindas com o link de acesso.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TESTER / SIMULATOR */}
            {activeTab === "tester" && (
              <form onSubmit={handleRunSimulation} className="space-y-5">
                <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-1">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Play className="w-4 h-4 text-emerald-400" /> Testador de Liberação de Acesso
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Simule uma compra aprovada em tempo real para verificar a criação da conta, mini-site e ativação do plano.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">Plano a Liberar</label>
                    <select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (R$ {p.priceMonthly.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">Nome do Comprador</label>
                    <input
                      type="text"
                      value={simName}
                      onChange={(e) => setSimName(e.target.value)}
                      required
                      placeholder="Nome do cliente"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">E-mail do Comprador</label>
                    <input
                      type="email"
                      value={simEmail}
                      onChange={(e) => setSimEmail(e.target.value)}
                      required
                      placeholder="cliente@exemplo.com"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">WhatsApp / Telefone (Opcional)</label>
                    <input
                      type="text"
                      value={simPhone}
                      onChange={(e) => setSimPhone(e.target.value)}
                      placeholder="11999998888"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={simLoading}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
                >
                  {simLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processando Simulação...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Disparar Venda de Teste & Liberar Bio Flow
                    </>
                  )}
                </button>

                {simResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl border ${
                      simResult.success
                        ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-950/30 border-rose-500/30 text-rose-300"
                    } space-y-2`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {simResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                      )}
                      {simResult.message || (simResult.success ? "Sucesso!" : "Erro ao simular")}
                    </div>
                    {simResult.success && (
                      <div className="text-xs space-y-1 text-zinc-300 font-mono bg-black/40 p-3 rounded-xl">
                        <p>Plano Liberado: <strong className="text-emerald-400">{simResult.planName}</strong></p>
                        <p>E-mail: <strong className="text-white">{simResult.email}</strong></p>
                        {simResult.generatedPassword && (
                          <p>Senha Gerada: <strong className="text-yellow-300">{simResult.generatedPassword}</strong></p>
                        )}
                        <p>ID da Conta Criada: <span className="text-zinc-500">{simResult.vendorId}</span></p>
                      </div>
                    )}
                    {simResult.error && (
                      <p className="text-xs text-rose-400">{simResult.error}</p>
                    )}
                  </motion.div>
                )}
              </form>
            )}

            {/* TAB 3: GUIDES */}
            {activeTab === "guides" && (
              <div className="space-y-4">
                {[
                  {
                    platform: "Kiwify",
                    color: "border-green-500/30 bg-green-500/5",
                    badge: "bg-green-500/20 text-green-400",
                    steps: [
                      "No painel da Kiwify, acesse 'Apps' -> 'Webhooks'.",
                      "Clique em 'Criar Webhook'.",
                      "Cole a URL do Webhook do Bio Flow.",
                      "Selecione o evento: 'Pedido aprovado' ou 'Compra aprovada'.",
                      "Selecione o seu produto e clique em Salvar."
                    ]
                  },
                  {
                    platform: "Cakto",
                    color: "border-emerald-500/30 bg-emerald-500/5",
                    badge: "bg-emerald-500/20 text-emerald-400",
                    steps: [
                      "No painel Cakto, acesse seu Produto -> 'Configurações' -> 'Webhooks'.",
                      "Adicione a URL do Webhook.",
                      "Marque o evento de 'Venda Aprovada' / 'Pix Pago'.",
                      "Salve as alterações."
                    ]
                  },
                  {
                    platform: "Hotmart",
                    color: "border-amber-500/30 bg-amber-500/5",
                    badge: "bg-amber-500/20 text-amber-400",
                    steps: [
                      "Acesse 'Ferramentas' -> 'Webhooks (Webhook 2.0)'.",
                      "Clique em 'Cadastrar Webhook'.",
                      "Cole a URL do Webhook e marque 'Compras Aprovadas'.",
                      "Selecione o produto desejado e salve."
                    ]
                  },
                  {
                    platform: "Asaas / PerfectPay / Outros",
                    color: "border-blue-500/30 bg-blue-500/5",
                    badge: "bg-blue-500/20 text-blue-400",
                    steps: [
                      "Cadastre a URL do webhook nas configurações de integrações.",
                      "Marque os eventos de pagamento recebido / confirmado.",
                      "O sistema processará o JSON automaticamente."
                    ]
                  }
                ].map((guide, idx) => (
                  <div key={idx} className={`p-4 rounded-2xl border ${guide.color} space-y-2`}>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${guide.badge}`}>
                          {guide.platform}
                        </span>
                        Como configurar na {guide.platform}
                      </h4>
                    </div>
                    <ol className="text-xs text-zinc-300 list-decimal list-inside space-y-1">
                      {guide.steps.map((st, i) => (
                        <li key={i} className="leading-relaxed">{st}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: LOGS */}
            {activeTab === "logs" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Últimos Webhooks Recebidos</h3>
                  <button
                    onClick={loadLogs}
                    disabled={loadingLogs}
                    className="text-xs text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1"
                  >
                    <Clock className="w-3.5 h-3.5" /> Atualizar
                  </button>
                </div>

                {loadingLogs ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                  </div>
                ) : logs.length === 0 ? (
                  <div className="py-12 text-center text-zinc-500 text-xs">
                    Nenhum disparo de webhook registrado ainda. Faça uma simulação na aba "Simular Venda" para testar!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {logs.map((lg) => (
                      <div
                        key={lg.id}
                        className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                              lg.status === "processed"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : lg.status === "ignored"
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-rose-500/20 text-rose-400"
                            }`}
                          >
                            {lg.status}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {new Date(lg.createdAt).toLocaleString("pt-BR")}
                          </span>
                        </div>
                        <p className="text-zinc-300 font-mono text-[11px] truncate">
                          {lg.error || "Venda processada com sucesso."}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
            <div className="text-[11px] text-zinc-500">
              Disponível em: <code className="text-zinc-400">/api/webhooks/bioflow</code>
            </div>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
            >
              Fechar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
