"use client";

import React, { useState, useEffect } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import { updateProfessionalScheduleAction } from "../actions";

interface AvailabilityTabProps {
  professionals: any[];
}

export function AvailabilityTab({ professionals }: AvailabilityTabProps) {
  const [selectedProfId, setSelectedProfId] = useState<string>("");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [schedule, setSchedule] = useState<any>({ weekdays: {}, overrides: {} });
  const [saving, setSaving] = useState(false);

  // Initialize selected professional
  useEffect(() => {
    if (professionals.length > 0 && !selectedProfId) {
      setSelectedProfId(professionals[0].id);
    }
  }, [professionals]);

  // Load schedule when professional changes
  useEffect(() => {
    const prof = professionals.find(p => p.id === selectedProfId);
    if (prof) {
      try {
        const parsed = JSON.parse(prof.schedule || "{}");
        setSchedule({
          weekdays: parsed.weekdays || {
            0: [], // dom
            1: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
            2: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
            3: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
            4: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
            5: ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"],
            6: ["08:00", "09:00", "10:00", "11:00", "12:00"], // sab
          },
          overrides: parsed.overrides || {}
        });
      } catch (e) {
        setSchedule({ weekdays: {}, overrides: {} });
      }
    }
  }, [selectedProfId, professionals]);

  if (professionals.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center">
        <p className="text-sm font-bold text-white mb-1">Nenhum profissional cadastrado.</p>
        <p className="text-xs text-zinc-400">Vá na aba "Profissionais" e crie ao menos um para configurar a disponibilidade.</p>
      </div>
    );
  }

  const bioSiteId = professionals[0]?.bioSiteId;

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const dayOfWeek = getDay(selectedDate);
  
  // Get active slots for selected date
  const defaultSlots = schedule.weekdays[dayOfWeek] || [];
  const activeSlots = schedule.overrides[dateStr] !== undefined ? schedule.overrides[dateStr] : defaultSlots;

  // Generate all possible slots from 06:00 to 21:00
  const allSlots: string[] = [];
  for (let i = 6; i <= 21; i++) {
    const hour = i.toString().padStart(2, "0");
    allSlots.push(`${hour}:00`);
  }

  const toggleSlot = (slot: string) => {
    let newSlots = [...activeSlots];
    if (newSlots.includes(slot)) {
      newSlots = newSlots.filter(s => s !== slot);
    } else {
      newSlots.push(slot);
      newSlots.sort(); // Keep sorted
    }
    
    setSchedule((prev: any) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [dateStr]: newSlots
      }
    }));
  };

  const blockEntireDay = () => {
    setSchedule((prev: any) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [dateStr]: []
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    await updateProfessionalScheduleAction(selectedProfId, schedule);
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-amber-500 bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-500/20">
          💡 Todo horário que você abre ou fecha aqui já vale no ato pro cliente.
        </p>
        <div className="flex items-center gap-2">
          {professionals.length > 1 && (
            <select 
              value={selectedProfId}
              onChange={(e) => setSelectedProfId(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 text-white text-sm font-bold rounded-xl px-4 py-2 outline-none"
            >
              {professionals.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Lado Esquerdo: Calendário */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 flex-shrink-0 shadow-sm">
          <div className="mb-6">
            <h4 className="text-black font-black text-lg">Ajustes por data</h4>
          </div>
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-1.5 text-zinc-400 hover:text-black hover:bg-zinc-100 rounded-xl transition-colors border border-transparent hover:border-zinc-200">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-black font-bold capitalize text-sm">
              {format(currentDate, "MMMM yyyy", { locale: ptBR })}
            </span>
            <button onClick={nextMonth} className="p-1.5 text-zinc-400 hover:text-black hover:bg-zinc-100 rounded-xl transition-colors border border-transparent hover:border-zinc-200">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["dom", "seg", "ter", "qua", "qui", "sex", "sab"].map(d => (
              <div key={d} className="text-center text-[10px] font-bold text-zinc-400 py-1 uppercase">{d}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {/* Fill empty spaces at beginning of month */}
            {Array.from({ length: getDay(startOfMonth(currentDate)) }).map((_, i) => (
              <div key={`empty-${i}`} className="w-9 h-9" />
            ))}
            
            {days.map((day) => {
              const dStr = format(day, "yyyy-MM-dd");
              const dOfWeek = getDay(day);
              const defSlots = schedule.weekdays[dOfWeek] || [];
              const actSlots = schedule.overrides[dStr] !== undefined ? schedule.overrides[dStr] : defSlots;
              const isBlocked = actSlots.length === 0;
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              
              let btnClass = "hover:bg-zinc-100 text-black";
              if (isSelected) {
                btnClass = "bg-violet-500 text-white shadow-md shadow-violet-500/30 z-10 scale-110";
              } else if (isBlocked) {
                btnClass = "bg-pink-50 text-pink-400 opacity-60 line-through decoration-2";
              } else if (isToday) {
                btnClass = "bg-zinc-100 text-black border border-zinc-300";
              }

              return (
                <button
                  key={dStr}
                  onClick={() => setSelectedDate(day)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all relative ${btnClass}`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-zinc-400 mt-6 text-center">Dias <span className="line-through decoration-pink-400 text-pink-400">riscados</span> estão bloqueados.</p>
        </div>

        {/* Lado Direito: Horários */}
        <div className="bg-white border border-zinc-200 rounded-3xl p-6 flex-1 flex flex-col h-[550px] shadow-sm">
          <div className="mb-5 border-b border-zinc-100 pb-4 flex items-center justify-between">
            <div>
              <h4 className="text-black font-black text-lg capitalize">
                {format(selectedDate, "EEEE, dd 'De' MMMM", { locale: ptBR })}
              </h4>
              <p className="text-xs text-zinc-500 mt-1">Ligue ou desligue cada horário deste dia. Verde = aberto, cinza = fechado.</p>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold text-sm transition-colors flex items-center gap-2 shadow-lg shadow-violet-600/20"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Salvar
                </>
              )}
            </button>
          </div>

          <button 
            onClick={blockEntireDay}
            className="w-full py-3 mb-5 rounded-xl border border-zinc-200 text-zinc-600 font-bold text-sm hover:bg-zinc-50 transition-colors flex items-center justify-center gap-2"
          >
            <div className="w-4 h-4 border-2 border-zinc-400 rounded-full flex items-center justify-center">
              <div className="w-2.5 h-0.5 bg-zinc-400 rotate-45" />
            </div>
            Bloquear o dia inteiro
          </button>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-zinc-200">
            {allSlots.reduce((resultArray, item, index) => { 
              const chunkIndex = Math.floor(index / 2)
              if(!resultArray[chunkIndex]) {
                resultArray[chunkIndex] = [] // start a new chunk
              }
              resultArray[chunkIndex].push(item)
              return resultArray
            }, [] as string[][]).map((pair, idx) => (
              <div key={idx} className="flex gap-4">
                {pair.map(slot => {
                  const isActive = activeSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      onClick={() => toggleSlot(slot)}
                      className={`
                        flex-1 flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all
                        ${isActive ? "bg-pink-50/50 border-pink-100" : "bg-zinc-50 border-transparent"}
                      `}
                    >
                      <span className={`text-sm font-bold ${isActive ? "text-black" : "text-zinc-400 line-through"}`}>
                        {slot}
                      </span>
                      <div className={`w-3 h-3 rounded-full shadow-sm ${isActive ? "bg-pink-500" : "bg-zinc-300"}`} />
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
