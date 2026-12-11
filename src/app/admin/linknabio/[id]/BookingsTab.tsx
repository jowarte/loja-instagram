"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CalendarDays, Clock, User, Phone, CheckCircle2, XCircle, AlertCircle, 
  Trash2, Edit3, MessageCircle, ExternalLink, Loader2, Save, Filter, Plus, X, Send
} from "lucide-react";
import { 
  getBioSiteBookingsAction, updateBioBookingStatusAction, 
  updateBioBookingAction, deleteBioBookingAction 
} from "../actions";
import { sendDirectWhatsAppMessageAction } from "./whatsapp/actions";

interface BioBooking {
  id: string;
  bioSiteId: string;
  professionalId?: string;
  serviceId?: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  observations?: string;
  status: string;
  createdAt: string;
  service?: any;
  professional?: any;
}

export default function BookingsTab({ site, onUpdate, isSupportMode }: { site: any; onUpdate?: () => void; isSupportMode?: boolean }) {
  if (isSupportMode) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 text-center space-y-4 my-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
          <CalendarDays className="w-6 h-6" />
        </div>
        <h3 className="text-base font-black text-white">Modo Suporte Técnico — Agendamentos Ocultos</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
          Os registros de agendamentos e informações de clientes deste mini-site estão ocultos por questões de privacidade e LGPD.
        </p>
      </div>
    );
  }
  const [bookings, setBookings] = useState<BioBooking[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtro de Data (Hoje, Amanhã, Todos, ou Custom)
  const todayStr = new Date().toISOString().split("T")[0];
  const [dateFilter, setDateFilter] = useState<string>(todayStr);

  // Edit Modal State
  const [editingBooking, setEditingBooking] = useState<BioBooking | null>(null);
  const [editClientName, setEditClientName] = useState("");
  const [editClientPhone, setEditClientPhone] = useState("");
  const [editServiceId, setEditServiceId] = useState("");
  const [editProfessionalId, setEditProfessionalId] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editObs, setEditObs] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Sending WhatsApp Reminder State
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);

  const services = site.services || [];
  const professionals = site.professionals || [];

  useEffect(() => {
    loadBookings();
  }, [site.id, dateFilter]);

  async function loadBookings() {
    setLoading(true);
    const res = await getBioSiteBookingsAction(site.id, dateFilter);
    if (res.success) {
      setBookings(res.bookings || []);
    }
    setLoading(false);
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

  async function handleQuickStatusChange(bookingId: string, newStatus: string) {
    const res = await updateBioBookingStatusAction(bookingId, newStatus);
    if (res.success) {
      loadBookings();
    } else {
      alert("Erro ao atualizar status: " + res.error);
    }
  }

  async function handleDeleteBooking(bookingId: string) {
    if (!confirm("Tem certeza que deseja cancelar e excluir este agendamento?")) return;
    const res = await deleteBioBookingAction(bookingId);
    if (res.success) {
      loadBookings();
    } else {
      alert("Erro ao excluir: " + res.error);
    }
  }

  function openEditModal(booking: BioBooking) {
    setEditingBooking(booking);
    setEditClientName(booking.clientName);
    setEditClientPhone(booking.clientPhone);
    setEditServiceId(booking.serviceId || (services[0]?.id || ""));
    setEditProfessionalId(booking.professionalId || (professionals[0]?.id || ""));
    setEditDate(booking.date);
    setEditTime(booking.time);
    setEditStatus(booking.status || "CONFIRMED");
    setEditObs(booking.observations || "");
  }

  async function handleSaveEdit() {
    if (!editingBooking) return;
    if (!editClientName.trim() || !editClientPhone.trim()) {
      alert("Preencha o nome e o telefone do cliente.");
      return;
    }

    setSavingEdit(true);
    const res = await updateBioBookingAction(editingBooking.id, {
      clientName: editClientName,
      clientPhone: editClientPhone,
      serviceId: editServiceId,
      professionalId: editProfessionalId,
      date: editDate,
      time: editTime,
      status: editStatus,
      observations: editObs
    });
    setSavingEdit(false);

    if (res.success) {
      setEditingBooking(null);
      loadBookings();
    } else {
      alert("Erro ao salvar: " + res.error);
    }
  }

  async function handleSendReminder(booking: BioBooking) {
    setSendingReminderId(booking.id);
    const serviceName = booking.service?.name || "Serviço";
    const formattedDate = booking.date.split("-").reverse().join("/");
    
    const confirmLink = `${window.location.origin}/api/confirm-booking?id=${booking.id}&action=confirm`;
    const msg = `Olá ${booking.clientName}! Passando para lembrar do seu agendamento de ${serviceName} para o dia ${formattedDate} às ${booking.time} com a gente. Tudo certo?\n\nPara confirmar sua presença, clique aqui:\n${confirmLink}`;
    
    const res = await sendDirectWhatsAppMessageAction(site.id, booking.clientPhone, msg);
    setSendingReminderId(null);

    if (res.success) {
      alert(`Lembrete enviado via WhatsApp para ${booking.clientName}!`);
    } else {
      alert("Erro ao enviar lembrete: " + res.error);
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case "CONFIRMED":
        return <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">CONFIRMADO</span>;
      case "COMPLETED":
        return <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">CONCLUÍDO</span>;
      case "CANCELLED":
        return <span className="px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold">CANCELADO</span>;
      default:
        return <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">PENDENTE</span>;
    }
  }

  // Data de Amanhã
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header com Filtro de Data */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-violet-600" /> Horários Agendados
            </h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Visualize, edite ou altere o status dos agendamentos por data.
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setDateFilter(todayStr)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                dateFilter === todayStr
                  ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                  : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border-zinc-200"
              }`}
            >
              Hoje
            </button>

            <button
              onClick={() => setDateFilter(tomorrowStr)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                dateFilter === tomorrowStr
                  ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                  : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border-zinc-200"
              }`}
            >
              Amanhã
            </button>

            <button
              onClick={() => setDateFilter("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                dateFilter === "all"
                  ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                  : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border-zinc-200"
              }`}
            >
              Todos
            </button>

            <input
              type="date"
              value={dateFilter === "all" ? "" : dateFilter}
              onChange={(e) => setDateFilter(e.target.value || "all")}
              className="bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-2.5 py-1 text-xs text-zinc-900 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Lista de Agendamentos */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600 mx-auto" />
            <p className="text-xs text-zinc-400 mt-2 font-medium">Carregando agendamentos...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-12 text-center text-zinc-400">
            <CalendarDays className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-zinc-600">
              {dateFilter === todayStr
                ? "Nenhum agendamento para hoje"
                : dateFilter === "all"
                ? "Nenhum agendamento registrado ainda"
                : `Nenhum agendamento para a data ${dateFilter.split("-").reverse().join("/")}`}
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Você pode criar novos agendamentos na aba <strong>Leads</strong> ou pelo link do seu BioSite.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {bookings.map((b) => (
              <div key={b.id} className="p-4 hover:bg-zinc-50/80 transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Horário & Dados do Cliente */}
                  <div className="flex items-start gap-3">
                    <div className="bg-violet-50 text-violet-700 border border-violet-200 rounded-xl p-2 px-3 text-center shrink-0">
                      <span className="text-sm font-black block font-mono">{b.time}</span>
                      <span className="text-[10px] font-bold text-violet-600 block">
                        {b.date.split("-").reverse().join("/")}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-zinc-900 text-sm">{b.clientName}</span>
                        {getStatusBadge(b.status)}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mt-1">
                        <span className="font-mono text-zinc-700 font-bold">{formatPhone(b.clientPhone)}</span>
                        {b.service && (
                          <>
                            <span>•</span>
                            <span className="text-zinc-600 font-medium">{b.service.name} (R$ {b.service.price})</span>
                          </>
                        )}
                        {b.professional && (
                          <>
                            <span>•</span>
                            <span className="text-zinc-500">Com {b.professional.name}</span>
                          </>
                        )}
                      </div>

                      {b.observations && (
                        <p className="text-[11px] text-zinc-400 italic mt-1">"{b.observations}"</p>
                      )}
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    {/* Botão de Enviar Lembrete WhatsApp */}
                    {site?.whatsappEnabled !== false && (
                      <button
                        onClick={() => handleSendReminder(b)}
                        disabled={sendingReminderId === b.id}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors flex items-center gap-1"
                        title="Enviar lembrete pelo WhatsApp"
                      >
                        {sendingReminderId === b.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        Lembrete
                      </button>
                    )}

                    {/* Selector de Troca Rápida de Status */}
                    <select
                      value={b.status}
                      onChange={(e) => handleQuickStatusChange(b.id, e.target.value)}
                      className="bg-zinc-50 border border-zinc-300 text-zinc-700 text-xs font-bold rounded-xl px-2 py-1.5 outline-none hover:bg-zinc-100 transition-colors"
                    >
                      <option value="CONFIRMED">Confirmado</option>
                      <option value="COMPLETED">Concluído</option>
                      <option value="PENDING">Pendente</option>
                      <option value="CANCELLED">Cancelado</option>
                    </select>

                    <button
                      onClick={() => openEditModal(b)}
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                      title="Editar agendamento"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDeleteBooking(b.id)}
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Excluir agendamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MODAL DE EDIÇÃO DE AGENDAMENTO ──────────────────────── */}
      <AnimatePresence>
        {editingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-zinc-200 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 relative text-zinc-900"
            >
              <button
                onClick={() => setEditingBooking(null)}
                className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-100 text-violet-700 rounded-2xl border border-violet-200">
                  <Edit3 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Editar Agendamento</h3>
                  <p className="text-xs text-zinc-500">Altere os dados do cliente, horário ou serviço.</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Nome do Cliente</label>
                    <input
                      type="text"
                      value={editClientName}
                      onChange={(e) => setEditClientName(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">WhatsApp</label>
                    <input
                      type="text"
                      value={editClientPhone}
                      onChange={(e) => setEditClientPhone(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Serviço</label>
                  <select
                    value={editServiceId}
                    onChange={(e) => setEditServiceId(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                  >
                    {services.map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.name} - R$ {s.price} ({s.duration || 30} min)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Profissional / Atendente</label>
                  <select
                    value={editProfessionalId}
                    onChange={(e) => setEditProfessionalId(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none"
                  >
                    {professionals.map((p: any) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.role ? `(${p.role})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Data</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-2 py-2 text-xs text-zinc-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Horário</label>
                    <input
                      type="time"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-2 py-2 text-xs text-zinc-900 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-2 py-2 text-xs text-zinc-900 outline-none font-bold"
                    >
                      <option value="CONFIRMED">Confirmado</option>
                      <option value="COMPLETED">Concluído</option>
                      <option value="PENDING">Pendente</option>
                      <option value="CANCELLED">Cancelado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Observações</label>
                  <textarea
                    value={editObs}
                    onChange={(e) => setEditObs(e.target.value)}
                    rows={2}
                    className="w-full bg-zinc-50 border border-zinc-300 focus:border-violet-600 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200">
                  <button
                    onClick={() => setEditingBooking(null)}
                    className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-800 text-xs font-bold transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    disabled={savingEdit}
                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    {savingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Salvar Alterações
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
