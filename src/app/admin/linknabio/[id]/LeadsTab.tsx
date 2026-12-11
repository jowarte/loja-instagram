"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Loader2, Save, MessageCircle, ExternalLink, CalendarDays, 
  CheckSquare, Square, Send, Clock, UserCheck, CheckCircle2, X, Sparkles, UserPlus 
} from "lucide-react";
import { getBioSiteLeadsAction, updateBioSiteAction, createBioLeadAction } from "../actions";
import { createBookingAction } from "@/app/linknabio/[slug]/actions";
import { sendDirectWhatsAppMessageAction } from "./whatsapp/actions";

interface BioLead {
  id: string;
  name: string;
  whatsapp: string;
  origin: string;
  createdAt: string;
}

export default function LeadsTab({ site, onUpdate, isSupportMode }: { site: any; onUpdate: () => void; isSupportMode?: boolean }) {
  if (isSupportMode) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center space-y-4 my-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="text-base font-black text-white">Modo Suporte Técnico — Dados Ocultos</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
          Os dados pessoais e contatos cadastrados pelos clientes deste mini-site estão ocultos por questões de privacidade e LGPD.
        </p>
      </div>
    );
  }
  const [leads, setLeads] = useState<BioLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingMsg, setSavingMsg] = useState(false);
  const [whatsappTriggerMessage, setWhatsappTriggerMessage] = useState(site.whatsappTriggerMessage || "");

  // Cadastro Manual de Lead
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false);
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadWhatsapp, setNewLeadWhatsapp] = useState("");
  const [addingLead, setAddingLead] = useState(false);

  // Seleção múltipla
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modais
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [targetLeads, setTargetLeads] = useState<BioLead[]>([]);

  // Form de Agendamento
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedProfessionalId, setSelectedProfessionalId] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingTime, setBookingTime] = useState<string>("14:00");
  const [bookingObs, setBookingObs] = useState<string>("");
  const [scheduling, setScheduling] = useState(false);
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  // Form de Mensagem
  const [messageTemplate, setMessageTemplate] = useState("lembrete");
  const [customMessage, setCustomMessage] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [sendMsgSuccess, setSendMsgSuccess] = useState(false);

  const services = site.services || [];
  const professionals = site.professionals || [];

  useEffect(() => {
    loadLeads();
  }, [site.id]);

  useEffect(() => {
    if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(services[0].id);
    }
    if (professionals.length > 0 && !selectedProfessionalId) {
      setSelectedProfessionalId(professionals[0].id);
    }
    const today = new Date().toISOString().split("T")[0];
    setBookingDate(today);
  }, [site]);

  async function loadLeads() {
    setLoading(true);
    const res = await getBioSiteLeadsAction(site.id);
    if (res.success) {
      setLeads(res.leads);
    }
    setLoading(false);
  }

  async function saveTriggerMessage() {
    setSavingMsg(true);
    await updateBioSiteAction(site.id, { whatsappTriggerMessage });
    setSavingMsg(false);
    onUpdate();
  }

  function formatPhone(phone: string) {
    const p = phone.replace(/\D/g, "");
    if (p.length === 11) {
      return `(${p.substring(0, 2)}) ${p.substring(2, 7)}-${p.substring(7)}`;
    } else if (p.length === 10) {
      return `(${p.substring(0, 2)}) ${p.substring(2, 6)}-${p.substring(6)}`;
    }
    return phone;
  }

  function getWhatsAppLink(phone: string, text?: string) {
    const cleanPhone = phone.replace(/\D/g, "");
    const encoded = text ? `?text=${encodeURIComponent(text)}` : "";
    return `https://wa.me/55${cleanPhone}${encoded}`;
  }

  const isAllSelected = leads.length > 0 && selectedIds.length === leads.length;

  function toggleSelectAll() {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(leads.map((l) => l.id));
    }
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  function openScheduleFor(leadsList: BioLead[]) {
    setTargetLeads(leadsList);
    setScheduleSuccess(false);
    setScheduleModalOpen(true);
  }

  function openMessageFor(leadsList: BioLead[]) {
    setTargetLeads(leadsList);
    setSendMsgSuccess(false);
    const leadName = leadsList.length === 1 ? leadsList[0].name : "{nome}";
    const defaultText = `Olá ${leadName}! Passando para lembrar do seu atendimento conosco no ${site.title || "nosso espaço"}. Tudo certo por aí?`;
    setCustomMessage(defaultText);
    setMessageTemplate("lembrete");
    setMessageModalOpen(true);
  }

  function handleTemplateChange(templateKey: string) {
    setMessageTemplate(templateKey);
    const leadName = targetLeads.length === 1 ? targetLeads[0].name : "{nome}";
    const siteTitle = site.title || "nosso espaço";

    let text = "";
    if (templateKey === "lembrete") {
      text = `Olá ${leadName}! Passando para confirmar seu horário no ${siteTitle}. Qualquer dúvida estamos à disposição!`;
    } else if (templateKey === "retorno") {
      text = `Olá ${leadName}! Faz um tempinho que não nos vemos no ${siteTitle}. Que tal agendarmos seu próximo horário esta semana?`;
    } else if (templateKey === "oferta") {
      text = `Olá ${leadName}! Temos uma condição super especial para você hoje no ${siteTitle}! Quer dar uma olhadinha em nossas vagas disponíveis?`;
    } else {
      text = `Olá ${leadName}! `;
    }
    setCustomMessage(text);
  }

  async function handleConfirmSchedule() {
    if (!selectedServiceId || !selectedProfessionalId || !bookingDate || !bookingTime) {
      alert("Por favor, preencha o serviço, profissional, data e hora.");
      return;
    }

    setScheduling(true);
    let successCount = 0;

    for (const lead of targetLeads) {
      const res = await createBookingAction({
        bioSiteId: site.id,
        professionalId: selectedProfessionalId,
        serviceId: selectedServiceId,
        date: bookingDate,
        time: bookingTime,
        clientName: lead.name,
        clientPhone: lead.whatsapp,
        observations: bookingObs || "Agendado via Painel de Leads"
      });

      if (res.success) {
        successCount++;
      }
    }

    setScheduling(false);
    setScheduleSuccess(true);
    setTimeout(() => {
      setScheduleModalOpen(false);
      setScheduleSuccess(false);
      setSelectedIds([]);
      onUpdate();
    }, 1500);
  }

  async function handleSendMessageViaAPI() {
    if (!customMessage.trim()) {
      alert("Digite uma mensagem para enviar.");
      return;
    }

    setSendingMsg(true);
    let successCount = 0;
    let errors: string[] = [];

    for (const lead of targetLeads) {
      const formattedText = customMessage.replace(/\{nome\}/g, lead.name);
      const res = await sendDirectWhatsAppMessageAction(site.id, lead.whatsapp, formattedText);
      if (res.success) {
        successCount++;
      } else {
        errors.push(`${lead.name}: ${res.error}`);
      }
    }

    setSendingMsg(false);
    if (successCount > 0) {
      setSendMsgSuccess(true);
      setTimeout(() => {
        setMessageModalOpen(false);
        setSendMsgSuccess(false);
        setSelectedIds([]);
      }, 1500);
    } else {
      alert("Erro ao enviar mensagens:\n" + errors.join("\n"));
    }
  }

  async function handleCreateLead() {
    if (!newLeadName.trim() || !newLeadWhatsapp.trim()) {
      alert("Por favor, informe o Nome e o WhatsApp do cliente.");
      return;
    }

    setAddingLead(true);
    const res = await createBioLeadAction(site.id, newLeadName, newLeadWhatsapp);
    setAddingLead(false);

    if (res.success) {
      setNewLeadName("");
      setNewLeadWhatsapp("");
      setAddLeadModalOpen(false);
      loadLeads();
    } else {
      alert("Erro ao cadastrar lead: " + res.error);
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-black text-zinc-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-violet-600" /> Clientes e Contatos
          </h2>
          <p className="text-zinc-500 text-xs">
            Gerencie contatos capturados, agende horários e envie mensagens diretas.
          </p>
        </div>

        <button
          onClick={() => setAddLeadModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm shrink-0"
        >
          <UserPlus className="w-4 h-4" /> Adicionar Cliente Manual
        </button>
      </div>

      {/* Mensagem de Acionamento Padrão */}
      {site?.whatsappEnabled !== false && (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <div>
            <h3 className="text-xs font-bold text-zinc-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" /> Mensagem de Acionamento (WhatsApp)
            </h3>
            <p className="text-[11px] text-zinc-500 mt-1">
              Esta é a mensagem pré-preenchida no WhatsApp quando o lead finaliza um agendamento.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={whatsappTriggerMessage}
              onChange={(e) => setWhatsappTriggerMessage(e.target.value)}
              placeholder="Ex: Olá! Gostaria de confirmar meu agendamento..."
              className="flex-1 bg-zinc-50 border border-zinc-300 focus:border-violet-500 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-400"
            />
            <button
              onClick={saveTriggerMessage}
              disabled={savingMsg}
              className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
            >
              {savingMsg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Salvar
            </button>
          </div>
        </div>
      )}

      {/* Barra de Ações em Lote (Sticky se houver selecionados) */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-violet-900 text-white p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-md border border-violet-800"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">
                {selectedIds.length}
              </div>
              <span className="text-xs font-bold">
                {selectedIds.length === 1 ? "1 cliente selecionado" : `${selectedIds.length} clientes selecionados`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const selectedLeads = leads.filter((l) => selectedIds.includes(l.id));
                  openScheduleFor(selectedLeads);
                }}
                className="px-3 py-1.5 rounded-lg bg-white text-violet-900 hover:bg-violet-50 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <CalendarDays className="w-3.5 h-3.5" /> Agendar
              </button>

              {site?.whatsappEnabled !== false && (
                <button
                  onClick={() => {
                    const selectedLeads = leads.filter((l) => selectedIds.includes(l.id));
                    openMessageFor(selectedLeads);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Mensagem em Lote
                </button>
              )}

              <button
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1.5 rounded-lg text-violet-200 hover:text-white text-xs font-bold transition-colors"
              >
                Limpar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lista de Leads (Sem Rolagem Lateral - Totalmente Adaptada) */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-sm">
        {/* Sub-cabeçalho de Controles */}
        <div className="bg-zinc-50 border-b border-zinc-200/80 px-4 py-3 flex items-center justify-between text-xs text-zinc-500 font-bold">
          <div className="flex items-center gap-3">
            <button onClick={toggleSelectAll} className="text-zinc-600 hover:text-zinc-900 flex items-center gap-1.5">
              {isAllSelected ? <CheckSquare className="w-4 h-4 text-violet-600" /> : <Square className="w-4 h-4" />}
              <span>Selecionar Todos ({leads.length})</span>
            </button>
          </div>
          <span>Total: {leads.length} contatos</span>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600 mx-auto" />
            <p className="text-xs text-zinc-400 mt-2 font-medium">Carregando contatos...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-12 text-center text-zinc-400">
            <Users className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-zinc-600">Nenhum cliente capturado ainda</p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Os contatos agendados no seu BioSite ou adicionados manualmente aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {leads.map((lead) => {
              const isSelected = selectedIds.includes(lead.id);
              return (
                <div
                  key={lead.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isSelected ? "bg-violet-50/60" : "hover:bg-zinc-50/80"
                  }`}
                >
                  {/* Dados do Lead */}
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => toggleSelectOne(lead.id)} className="text-zinc-400 hover:text-zinc-700 shrink-0">
                      {isSelected ? <CheckSquare className="w-4 h-4 text-violet-600" /> : <Square className="w-4 h-4" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-900 text-sm truncate">{lead.name}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 border border-violet-200 text-[10px] font-bold shrink-0">
                          {lead.origin}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5">
                        <span className="font-mono font-bold text-zinc-700">{formatPhone(lead.whatsapp)}</span>
                        <span>•</span>
                        <span className="text-[11px] text-zinc-400">
                          {new Date(lead.createdAt).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    <button
                      onClick={() => openScheduleFor([lead])}
                      className="px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 text-xs font-bold transition-colors flex items-center gap-1"
                      title="Agendar horário para este cliente"
                    >
                      <CalendarDays className="w-3.5 h-3.5 text-violet-600" /> Agendar
                    </button>

                    {site?.whatsappEnabled !== false && (
                      <>
                        <button
                          onClick={() => openMessageFor([lead])}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors flex items-center gap-1"
                          title="Enviar mensagem no WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> Mensagem
                        </button>

                        <a
                          href={getWhatsAppLink(lead.whatsapp)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                          title="Abrir no WhatsApp Web"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL DE AGENDAMENTO DE HORÁRIO ──────────────────────── */}
      <AnimatePresence>
        {scheduleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-zinc-200 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 relative text-zinc-900"
            >
              <button
                onClick={() => setScheduleModalOpen(false)}
                className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-100 text-violet-700 rounded-2xl border border-violet-200">
                  <CalendarDays className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Agendar Horário</h3>
                  <p className="text-xs text-zinc-500">
                    {targetLeads.length === 1
                      ? `Cliente: ${targetLeads[0].name} (${formatPhone(targetLeads[0].whatsapp)})`
                      : `${targetLeads.length} clientes selecionados`}
                  </p>
                </div>
              </div>

              {scheduleSuccess ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900">Agendamento Realizado!</h4>
                  <p className="text-xs text-zinc-500">
                    O horário foi agendado e a confirmação será enviada via WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Serviço</label>
                    <select
                      value={selectedServiceId}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                    >
                      {services.length === 0 ? (
                        <option value="">Nenhum serviço cadastrado</option>
                      ) : (
                        services.map((s: any) => (
                          <option key={s.id} value={s.id}>
                            {s.name} - R$ {s.price} ({s.duration || 30} min)
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Profissional / Atendente</label>
                    <select
                      value={selectedProfessionalId}
                      onChange={(e) => setSelectedProfessionalId(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                    >
                      {professionals.length === 0 ? (
                        <option value="">Atendente Padrão</option>
                      ) : (
                        professionals.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.role ? `(${p.role})` : ""}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Data</label>
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Horário</label>
                      <input
                        type="time"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Observações (Opcional)</label>
                    <textarea
                      value={bookingObs}
                      onChange={(e) => setBookingObs(e.target.value)}
                      placeholder="Ex: Cliente prefere atendimento presencial..."
                      rows={2}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                    <button
                      onClick={() => setScheduleModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-800 text-xs font-bold transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleConfirmSchedule}
                      disabled={scheduling}
                      className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      {scheduling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CalendarDays className="w-3.5 h-3.5" />}
                      Confirmar Agendamento
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL DE MENSAGEM WHATSAPP ──────────────────────── */}
      <AnimatePresence>
        {messageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-zinc-200 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 relative text-zinc-900"
            >
              <button
                onClick={() => setMessageModalOpen(false)}
                className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl border border-emerald-200">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Enviar Mensagem WhatsApp</h3>
                  <p className="text-xs text-zinc-500">
                    {targetLeads.length === 1
                      ? `Para: ${targetLeads[0].name} (${formatPhone(targetLeads[0].whatsapp)})`
                      : `Para ${targetLeads.length} clientes selecionados`}
                  </p>
                </div>
              </div>

              {sendMsgSuccess ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900">Mensagem Enviada!</h4>
                  <p className="text-xs text-zinc-500">
                    A mensagem foi disparada com sucesso via WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Modelo de Mensagem</label>
                    <select
                      value={messageTemplate}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-emerald-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                    >
                      <option value="lembrete">💬 Lembrete / Confirmação de Atendimento</option>
                      <option value="retorno">🔄 Reengajamento / Convite para Retorno</option>
                      <option value="oferta">🎁 Oferta / Promoção Exclusiva</option>
                      <option value="custom">✏️ Mensagem Personalizada</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Texto da Mensagem</label>
                    <textarea
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      rows={4}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-emerald-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none resize-none"
                    />
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Dica: Use <span className="font-mono text-violet-600 font-bold">{"{nome}"}</span> para substituir pelo nome real do cliente.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-zinc-200">
                    {targetLeads.length === 1 && (
                      <a
                        href={getWhatsAppLink(targetLeads[0].whatsapp, customMessage.replace(/\{nome\}/g, targetLeads[0].name))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto px-4 py-2 rounded-xl border border-zinc-300 hover:bg-zinc-100 text-zinc-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Abrir no Web
                      </a>
                    )}

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => setMessageModalOpen(false)}
                        className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-800 text-xs font-bold transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleSendMessageViaAPI}
                        disabled={sendingMsg}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                      >
                        {sendingMsg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Disparar Mensagem
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL DE CADASTRO MANUAL DE LEAD ──────────────────────── */}
      <AnimatePresence>
        {addLeadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-zinc-200 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-5 relative text-zinc-900"
            >
              <button
                onClick={() => setAddLeadModalOpen(false)}
                className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-100 text-violet-700 rounded-2xl border border-violet-200">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Novo Cliente Manual</h3>
                  <p className="text-xs text-zinc-500">Cadastre um contato para agendamentos e envios.</p>
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Nome Completo do Cliente</label>
                  <input
                    type="text"
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    placeholder="Ex: Maria Oliveira"
                    className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Número do WhatsApp (DDD + Número)</label>
                  <input
                    type="text"
                    value={newLeadWhatsapp}
                    onChange={(e) => setNewLeadWhatsapp(e.target.value)}
                    placeholder="Ex: (11) 98888-7777"
                    className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none font-mono"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                  <button
                    onClick={() => setAddLeadModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-800 text-xs font-bold transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleCreateLead}
                    disabled={addingLead}
                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    {addingLead ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Cadastrar Cliente
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
