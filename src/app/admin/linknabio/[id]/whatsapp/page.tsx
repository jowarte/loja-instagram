"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Loader2, QrCode, LogOut, CheckCircle2, MessageSquare, 
  Save, Settings2, Smartphone, Clock, CalendarCheck, UserCheck, 
  Star, Sparkles, AlertCircle, Send
} from "lucide-react";
import { 
  getBioSiteWhatsAppConfigAction, 
  generateEvolutionQrCodeAction, 
  checkEvolutionStatusAction, 
  disconnectEvolutionAction, 
  updateWhatsAppAutomationAction 
} from "./actions";

export default function WhatsAppCentralPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<any>(null);
  
  const [qrCodeBase64, setQrCodeBase64] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("disconnected");
  const [polling, setPolling] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  // States para as 5 Automações de Mensagens
  const [automationEnabled, setAutomationEnabled] = useState(false);
  const [confirmationMsg, setConfirmationMsg] = useState("");

  const [reminder24hEnabled, setReminder24hEnabled] = useState(true);
  const [reminder24hMsg, setReminder24hMsg] = useState("");

  const [reminder2hEnabled, setReminder2hEnabled] = useState(false);
  const [reminder2hMsg, setReminder2hMsg] = useState("");

  const [manualBookingEnabled, setManualBookingEnabled] = useState(true);
  const [manualBookingMsg, setManualBookingMsg] = useState("");

  const [reviewEnabled, setReviewEnabled] = useState(false);
  const [reviewMsg, setReviewMsg] = useState("");

  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);

  useEffect(() => {
    loadConfig();
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (polling && status !== "connected") {
      interval = setInterval(async () => {
        const res = await checkEvolutionStatusAction(id);
        if (res.success) {
          setStatus(res.status);
          if (res.status === "connected") {
            setPolling(false);
            setQrCodeBase64(null);
          }
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [polling, status, id]);

  async function loadConfig() {
    setLoading(true);
    const res = await getBioSiteWhatsAppConfigAction(id);
    if (res.success && res.config) {
      const cfg = res.config;
      setConfig(cfg);
      setStatus(cfg.whatsappInstanceStatus || "disconnected");
      
      setAutomationEnabled(cfg.whatsappAutomationEnabled || false);
      setConfirmationMsg(cfg.whatsappConfirmationMsg || "Olá {nome_cliente}! Seu agendamento para {servico} no dia {data} às {hora} foi confirmado com sucesso. Obrigado!");

      setReminder24hEnabled(cfg.whatsappReminder24hEnabled ?? true);
      setReminder24hMsg(cfg.whatsappReminder24hMsg || "Olá {nome_cliente}! Lembrando que seu agendamento para {servico} é amanhã, dia {data} às {hora}. Te aguardamos!");

      setReminder2hEnabled(cfg.whatsappReminder2hEnabled ?? false);
      setReminder2hMsg(cfg.whatsappReminder2hMsg || "Olá {nome_cliente}! Seu agendamento para {servico} é hoje às {hora}. Estamos te esperando!");

      setManualBookingEnabled(cfg.whatsappManualBookingEnabled ?? true);
      setManualBookingMsg(cfg.whatsappManualBookingMsg || "Olá {nome_cliente}! Um agendamento foi realizado para você: {servico} no dia {data} às {hora}. Até breve!");

      setReviewEnabled(cfg.whatsappReviewEnabled ?? false);
      setReviewMsg(cfg.whatsappReviewMsg || "Olá {nome_cliente}! Obrigado pela sua visita hoje no serviço {servico}. Como foi sua experiência? Adoraríamos ouvir sua opinião! ⭐");

      if (cfg.whatsappInstanceStatus === "connected") {
        checkEvolutionStatusAction(id).then(r => {
          if (r.success) setStatus(r.status);
        });
      }
    } else {
      alert("Erro ao carregar configurações: " + res.error);
    }
    setLoading(false);
  }

  async function handleConnect() {
    setLoadingAction(true);
    const res = await generateEvolutionQrCodeAction(id);
    if (res.success) {
      setStatus(res.status);
      if (res.status === "disconnected" && res.qrCode) {
        let code = res.qrCode;
        if (!code.startsWith("data:image")) {
           code = `data:image/png;base64,${code}`;
        }
        setQrCodeBase64(code);
        setPolling(true);
      }
    } else {
      alert("Erro ao conectar: " + res.error);
    }
    setLoadingAction(false);
  }

  async function handleDisconnect() {
    if (!confirm("Tem certeza que deseja desconectar este número?")) return;
    setLoadingAction(true);
    await disconnectEvolutionAction(id);
    setStatus("disconnected");
    setQrCodeBase64(null);
    setPolling(false);
    setLoadingAction(false);
  }

  async function handleSaveSettings() {
    setSavingSettings(true);
    const res = await updateWhatsAppAutomationAction(id, {
      enabled: automationEnabled,
      confirmationMsg,
      reminder24hEnabled,
      reminder24hMsg,
      reminder2hEnabled,
      reminder2hMsg,
      manualBookingEnabled,
      manualBookingMsg,
      reviewEnabled,
      reviewMsg
    });
    setSavingSettings(false);
    if (res.success) {
      setSavedSettings(true);
      setTimeout(() => setSavedSettings(false), 3000);
    } else {
      alert("Erro ao salvar: " + res.error);
    }
  }

  const variables = ["{nome_cliente}", "{servico}", "{data}", "{hora}", "{link_confirmacao}"];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-zinc-50 overflow-y-auto custom-scrollbar flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200 sticky top-0 z-20 shadow-sm shrink-0">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(`/admin/linknabio/${id}`)}
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-zinc-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-500" /> Central do WhatsApp
              </h1>
              <p className="text-xs text-zinc-500">Configure agendamentos automáticos, lembretes de 24h e notificações.</p>
            </div>
          </div>
          
          <button
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : savedSettings ? <CheckCircle2 className="w-4 h-4 text-emerald-200" /> : <Save className="w-4 h-4" />}
            {savedSettings ? "Salvo!" : "Salvar Alterações"}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mt-8 space-y-8 w-full pb-32 flex-1">
        
        {config?.whatsappEnabled === false && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center font-bold text-base shrink-0">
                ⚠️
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-900">Módulo WhatsApp Desabilitado</h4>
                <p className="text-xs text-amber-700 mt-0.5">
                  A integração com o WhatsApp está desativada no momento. Ative no Painel de Integrações para disparar mensagens.
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push("/admin/linknabio/config")}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0"
            >
              Ir para Integrações
            </button>
          </div>
        )}
        
        {/* Seção 1: Conexão do Dispositivo WhatsApp */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 flex-1">
              <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-indigo-500" /> Dispositivo WhatsApp
              </h2>
              <p className="text-sm text-zinc-600">
                Conecte seu WhatsApp lendo o QR Code abaixo para que o sistema possa enviar mensagens automáticas aos seus clientes.
              </p>
              
              <div className="mt-4 flex items-center gap-3">
                <div className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                  status === "connected" ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                }`}>
                  <div className={`w-2 h-2 rounded-full ${status === "connected" ? "bg-emerald-500" : "bg-zinc-400"}`} />
                  {status === "connected" ? "Conectado e Ativo" : "Desconectado"}
                </div>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 min-w-[280px] flex flex-col items-center justify-center text-center">
              {loadingAction ? (
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  <p className="text-xs text-zinc-500 font-medium">Processando...</p>
                </div>
              ) : status === "connected" ? (
                <div className="flex flex-col items-center justify-center py-4 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900">WhatsApp Conectado!</p>
                    <p className="text-xs text-zinc-500">Pronto para envios automáticos.</p>
                  </div>
                  <button
                    onClick={handleDisconnect}
                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"
                  >
                    <Unplug className="w-4 h-4" /> Desconectar Número
                  </button>
                </div>
              ) : qrCodeBase64 ? (
                <div className="flex flex-col items-center justify-center space-y-3">
                  <img src={qrCodeBase64} alt="QR Code WhatsApp" className="w-48 h-48 rounded-xl border border-zinc-300 shadow-md" />
                  <p className="text-xs text-zinc-600 font-medium">Abra o WhatsApp ➔ Dispositivos Conectados e escaneie o código.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 space-y-4">
                  <QrCode className="w-12 h-12 text-zinc-400" />
                  <button
                    onClick={handleConnect}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                  >
                    <QrCode className="w-4 h-4" /> Conectar via QR Code
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Seção 2: Automação Global */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-8">
          
          <div className="flex items-center justify-between pb-6 border-b border-zinc-100">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-indigo-500" /> Automações de Mensagens
              </h2>
              <p className="text-sm text-zinc-600 mt-1">Ligue ou desligue o envio de confirmações e lembretes por WhatsApp.</p>
            </div>
            
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={automationEnabled}
                onChange={(e) => setAutomationEnabled(e.target.checked)}
              />
              <div className="w-14 h-7 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          {/* Card A: Confirmação de Agendamento Online */}
          <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">1. Confirmação (Agendamento Online)</h3>
                  <p className="text-xs text-zinc-500">Enviada no mesmo instante em que o cliente conclui a reserva no seu site.</p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Automático</span>
            </div>

            <textarea
              value={confirmationMsg}
              onChange={(e) => setConfirmationMsg(e.target.value)}
              rows={3}
              className="w-full bg-white border border-zinc-300 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors resize-none"
            />
            
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-zinc-400 font-medium">Variáveis:</span>
              {variables.map(v => (
                <button 
                  key={v}
                  onClick={() => setConfirmationMsg(prev => prev + " " + v)}
                  className="px-2 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-mono text-zinc-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Card B: Lembrete Automático de 24 Horas Antes */}
          <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">2. Lembrete de 24 Horas Antes (1 Dia Antes)</h3>
                  <p className="text-xs text-zinc-500">Disparado 1 dia antes da data marcada para reduzir faltas e esquecimentos.</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={reminder24hEnabled}
                  onChange={(e) => setReminder24hEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {reminder24hEnabled && (
              <>
                <textarea
                  value={reminder24hMsg}
                  onChange={(e) => setReminder24hMsg(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-zinc-300 focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors resize-none"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-zinc-400 font-medium">Variáveis:</span>
                  {variables.map(v => (
                    <button 
                      key={v}
                      onClick={() => setReminder24hMsg(prev => prev + " " + v)}
                      className="px-2 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-mono text-zinc-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Card C: Lembrete de Última Hora (2 Horas Antes) */}
          <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">3. Lembrete de 2 Horas Antes (Última Hora)</h3>
                  <p className="text-xs text-zinc-500">Aviso rápido 2 horas antes para confirmar que o cliente já está a caminho.</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={reminder2hEnabled}
                  onChange={(e) => setReminder2hEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            {reminder2hEnabled && (
              <>
                <textarea
                  value={reminder2hMsg}
                  onChange={(e) => setReminder2hMsg(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-zinc-300 focus:border-purple-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors resize-none"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-zinc-400 font-medium">Variáveis:</span>
                  {variables.map(v => (
                    <button 
                      key={v}
                      onClick={() => setReminder2hMsg(prev => prev + " " + v)}
                      className="px-2 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-mono text-zinc-600 hover:border-purple-400 hover:text-purple-600 transition-colors"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Card D: Agendamento Manual (Feito no Painel da Profissional) */}
          <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">4. Comprovante de Agendamento Manual</h3>
                  <p className="text-xs text-zinc-500">Disparado quando a própria profissional marca o horário manualmente no painel.</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={manualBookingEnabled}
                  onChange={(e) => setManualBookingEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>

            {manualBookingEnabled && (
              <>
                <textarea
                  value={manualBookingMsg}
                  onChange={(e) => setManualBookingMsg(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-zinc-300 focus:border-amber-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors resize-none"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-zinc-400 font-medium">Variáveis:</span>
                  {variables.map(v => (
                    <button 
                      key={v}
                      onClick={() => setManualBookingMsg(prev => prev + " " + v)}
                      className="px-2 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-mono text-zinc-600 hover:border-amber-400 hover:text-amber-600 transition-colors"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Card E: Pós-Atendimento & Avaliação (Sugestão Extra) */}
          <div className="p-5 bg-zinc-50 border border-zinc-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-pink-500/10 text-pink-600 flex items-center justify-center font-bold">
                  <Star className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                    5. Pós-Atendimento & Avaliação ⭐
                    <span className="text-[10px] font-bold text-pink-600 bg-pink-100 px-2 py-0.5 rounded-full">Recomendado</span>
                  </h3>
                  <p className="text-xs text-zinc-500">Enviada após o serviço para pedir feedback e incentivar indicações/cashback.</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={reviewEnabled}
                  onChange={(e) => setReviewEnabled(e.target.checked)}
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
              </label>
            </div>

            {reviewEnabled && (
              <>
                <textarea
                  value={reviewMsg}
                  onChange={(e) => setReviewMsg(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-zinc-300 focus:border-pink-500 rounded-xl px-4 py-3 text-sm text-zinc-900 outline-none transition-colors resize-none"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-zinc-400 font-medium">Variáveis:</span>
                  {variables.map(v => (
                    <button 
                      key={v}
                      onClick={() => setReviewMsg(prev => prev + " " + v)}
                      className="px-2 py-1 bg-white border border-zinc-200 rounded-md text-[10px] font-mono text-zinc-600 hover:border-pink-400 hover:text-pink-600 transition-colors"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Botão de Salvar no Fim da Seção */}
          <div className="flex justify-end pt-4 border-t border-zinc-100">
            <button
              onClick={handleSaveSettings}
              disabled={savingSettings}
              className="px-8 py-3 bg-zinc-900 hover:bg-black text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : savedSettings ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
              {savedSettings ? "Salvo com Sucesso!" : "Salvar Configurações da Central"}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
