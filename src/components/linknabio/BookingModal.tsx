"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, X, Clock, CalendarDays, User, ArrowLeft, CheckCircle2 } from "lucide-react";
import { getAvailableSlotsAction, createBookingAction } from "../../app/linknabio/[slug]/actions";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: any;
  services: any[];
  professionals: any[];
}

export function BookingModal({ isOpen, onClose, site, services, professionals }: BookingModalProps) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedProf, setSelectedProf] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [observations, setObservations] = useState("");
  
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedService(null);
      setSelectedProf(null);
      setSelectedDate(new Date());
      setSelectedTime(null);
      setClientName("");
      setClientPhone("");
      setObservations("");
      setBookingSuccess(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === 3 && selectedProf && selectedDate) {
      loadSlots(selectedProf.id, selectedDate);
    }
  }, [step, selectedProf, selectedDate]);

  async function loadSlots(profId: string, date: Date) {
    setLoadingSlots(true);
    const dateStr = format(date, "yyyy-MM-dd");
    const res = await getAvailableSlotsAction(profId, selectedService?.id, dateStr);
    if (res.success && res.slots) {
      setAvailableSlots(res.slots);
    } else {
      setAvailableSlots([]);
    }
    setLoadingSlots(false);
    setSelectedTime(null);
  }

  if (!isOpen || !mounted) return null;

  const handleNext = () => {
    if (step === 1 && selectedService) {
      if (professionals.length === 1) {
        setSelectedProf(professionals[0]);
        setStep(3);
      } else {
        setStep(2);
      }
    } else if (step === 2 && selectedProf) {
      setStep(3);
    } else if (step === 3 && selectedDate && selectedTime) {
      setStep(4);
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    if (step === 3) {
      if (professionals.length === 1) setStep(1);
      else setStep(2);
    }
    if (step === 4) setStep(3);
  };

  const handleSubmit = async () => {
    if (!clientName || !clientPhone) return alert("Preencha nome e WhatsApp");
    setSubmitting(true);
    const res = await createBookingAction({
      bioSiteId: site.id,
      professionalId: selectedProf.id,
      serviceId: selectedService.id,
      date: format(selectedDate, "yyyy-MM-dd"),
      time: selectedTime!,
      clientName,
      clientPhone,
      observations,
    });
    setSubmitting(false);
    if (res.success) {
      setBookingSuccess(true);
    } else {
      alert("Erro ao agendar: " + res.error);
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const renderStep1 = () => (
    <div className="space-y-3">
      <h3 className="font-bold text-lg text-black mb-4">Escolha um serviço</h3>
      {services.length === 0 ? (
        <p className="text-zinc-500 text-sm">Nenhum serviço cadastrado.</p>
      ) : (
        services.map(svc => (
          <button
            key={svc.id}
            onClick={() => { 
              setSelectedService(svc); 
              if (professionals.length === 1) {
                setSelectedProf(professionals[0]);
                setStep(3);
              } else {
                setStep(2);
              }
            }}
            className="w-full bg-white border border-zinc-200 hover:border-violet-400 hover:bg-violet-50/50 rounded-2xl p-4 flex items-center justify-between text-left transition-all group"
          >
            <div>
              <p className="font-bold text-zinc-900 group-hover:text-violet-700 transition-colors">{svc.name}</p>
              <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {svc.duration} min</span>
                <span className="font-medium text-zinc-700">R$ {svc.price.toFixed(2)}</span>
              </div>
            </div>
            <div className="w-6 h-6 rounded-full border-2 border-zinc-200 group-hover:border-violet-500 group-hover:bg-violet-500 flex items-center justify-center transition-all">
              <ChevronRight className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
            </div>
          </button>
        ))
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-3">
      <h3 className="font-bold text-lg text-black mb-4">Escolha um profissional</h3>
      {professionals.map(prof => (
        <button
          key={prof.id}
          onClick={() => { 
            setSelectedProf(prof); 
            setStep(3); 
          }}
          className="w-full bg-white border border-zinc-200 hover:border-violet-400 hover:bg-violet-50/50 rounded-2xl p-4 flex items-center gap-4 text-left transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-zinc-100 flex flex-shrink-0 items-center justify-center overflow-hidden border border-zinc-200">
            {prof.photoUrl ? (
              <img src={prof.photoUrl} alt={prof.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-6 h-6 text-zinc-400" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-bold text-zinc-900 group-hover:text-violet-700 transition-colors">{prof.name}</p>
          </div>
          <div className="w-6 h-6 rounded-full border-2 border-zinc-200 group-hover:border-violet-500 group-hover:bg-violet-500 flex items-center justify-center transition-all">
            <ChevronRight className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
          </div>
        </button>
      ))}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      <h3 className="font-bold text-lg text-black mb-2">Quando você quer agendar?</h3>
      
      {/* Mini Calendar */}
      <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-200">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1 hover:bg-zinc-200 rounded-lg"><ChevronLeft className="w-4 h-4 text-zinc-600" /></button>
          <span className="font-bold text-sm text-black capitalize">{format(currentMonth, "MMMM yyyy", { locale: ptBR })}</span>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1 hover:bg-zinc-200 rounded-lg"><ChevronRight className="w-4 h-4 text-zinc-600" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-zinc-400 mb-2">
          {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => <div key={i}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: getDay(startOfMonth(currentMonth)) }).map((_, i) => <div key={`e-${i}`} />)}
          {days.map(day => {
            const isSelected = isSameDay(day, selectedDate);
            const isPast = day < new Date(new Date().setHours(0,0,0,0));
            return (
              <button
                key={day.toISOString()}
                disabled={isPast}
                onClick={() => setSelectedDate(day)}
                className={`
                  h-9 rounded-lg flex items-center justify-center text-sm transition-colors
                  ${isPast ? "opacity-30 cursor-not-allowed text-zinc-500" : 
                    isSelected ? "bg-violet-600 text-white font-bold" : "hover:bg-zinc-200 text-zinc-900"}
                `}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="font-bold text-sm text-zinc-900 mb-3 capitalize">
          {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
        </p>
        
        {loadingSlots ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="bg-red-50 text-red-500 text-sm p-4 rounded-xl border border-red-100 text-center">
            Nenhum horário disponível para este dia.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-200">
            {availableSlots.map(time => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`
                  py-2.5 rounded-xl text-sm font-bold border transition-colors
                  ${selectedTime === time ? "bg-violet-600 text-white border-violet-600" : "bg-white text-zinc-700 border-zinc-200 hover:border-violet-400 hover:text-violet-600"}
                `}
              >
                {time}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        disabled={!selectedTime}
        onClick={handleNext}
        className="w-full py-3.5 bg-zinc-900 hover:bg-black text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Continuar
      </button>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-4">
      <h3 className="font-bold text-lg text-black mb-2">Seus dados</h3>
      
      <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 flex gap-4">
        <div className="bg-white p-2 rounded-xl border border-violet-100 text-violet-600 self-start">
          <CalendarDays className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-sm text-zinc-900">{selectedService?.name}</p>
          <p className="text-xs text-zinc-600 mt-1 capitalize">
            {format(selectedDate, "dd 'de' MMMM", { locale: ptBR })} às {selectedTime}
          </p>
          <p className="text-xs text-zinc-500 mt-1">com {selectedProf?.name}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1">Nome completo</label>
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-black outline-none transition-colors"
            placeholder="Como quer ser chamado?"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1">WhatsApp</label>
          <input
            value={clientPhone}
            onChange={(e) => setClientPhone(e.target.value)}
            className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-black outline-none transition-colors"
            placeholder="(11) 99999-9999"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1">Observações (opcional)</label>
          <textarea
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            rows={2}
            className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-black outline-none transition-colors resize-none"
            placeholder="Alguma restrição ou pedido especial?"
          />
        </div>
      </div>

      <button
        disabled={submitting || !clientName || !clientPhone}
        onClick={handleSubmit}
        className="w-full py-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-600/20 flex items-center justify-center gap-2 mt-4"
      >
        {submitting ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          "Confirmar Agendamento"
        )}
      </button>
    </div>
  );

  // Extract WhatsApp number from buttons if it exists
  let whatsappNumber = "";
  try {
    const buttons = JSON.parse(site?.buttons || "[]");
    const waBtn = buttons.find((b: any) => b.type === "whatsapp");
    if (waBtn && waBtn.url) {
      whatsappNumber = waBtn.url.replace(/\D/g, "");
    }
  } catch (e) {}

  const renderSuccess = () => (
    <div className="text-center py-8 space-y-4">
      <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h3 className="font-black text-2xl text-black">Agendado!</h3>
      <p className="text-zinc-600 text-sm max-w-[250px] mx-auto">
        Tudo certo, <b>{clientName}</b>! Seu horário para <b>{selectedService?.name}</b> no dia <b>{format(selectedDate, "dd/MM", { locale: ptBR })} às {selectedTime}</b> está confirmado.
      </p>
      
      <div className="pt-6 mt-6 border-t border-zinc-100">
        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            site?.whatsappTriggerMessage
              ? site.whatsappTriggerMessage
                  .replace(/{servico}/g, selectedService?.name || "")
                  .replace(/{data}/g, format(selectedDate, "dd/MM", { locale: ptBR }))
                  .replace(/{hora}/g, selectedTime || "")
              : `Olá! Gostaria de confirmar meu agendamento de ${selectedService?.name} no dia ${format(selectedDate, "dd/MM", { locale: ptBR })} às ${selectedTime}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 bg-[#25D366] hover:bg-[#20b858] text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 mb-3"
        >
          Mandar oi no WhatsApp
        </a>
        <button
          onClick={onClose}
          className="w-full py-3 text-zinc-500 font-bold text-sm hover:text-black transition-colors"
        >
          Voltar para o site
        </button>
      </div>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-100 flex items-center justify-between relative shrink-0">
          {step > 1 && !bookingSuccess ? (
            <button onClick={handleBack} className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-full transition-colors text-zinc-600">
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-9" />
          )}
          <span className="font-black text-sm text-zinc-900 tracking-tight">
            {bookingSuccess ? "Sucesso" : "Agendamento"}
          </span>
          <button onClick={onClose} className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-full transition-colors text-zinc-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {bookingSuccess ? renderSuccess() : (
            <>
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
              {step === 4 && renderStep4()}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
