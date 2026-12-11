"use client";

import React, { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { CountdownBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface CountdownBlockProps {
  data: CountdownBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<CountdownBlockData>) => void;
}

function splitTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function CountdownBlock({ data, isEditMode = false, onUpdate }: CountdownBlockProps) {
  const {
    badge = "Oferta por tempo limitado",
    title = "Aproveite antes que acabe!",
    description = "Condição especial válida apenas até o fim do contador.",
    theme = "dark",
    mode = "evergreen",
    targetDate = "",
    evergreenMinutes = 15,
    expiredText = "Oferta encerrada. Fale com a gente para saber das próximas condições.",
    buttonText = "QUERO APROVEITAR AGORA",
    buttonUrl = "#planos",
  } = data;

  const isDark = theme === "dark";
  const [remaining, setRemaining] = useState<number | null>(null);

  const update = (field: keyof CountdownBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  useEffect(() => {
    let deadline: number;

    if (mode === "fixed") {
      const parsed = targetDate ? new Date(targetDate).getTime() : NaN;
      // Sem data válida: usa 24h a partir de agora como pré-visualização
      deadline = isNaN(parsed) ? Date.now() + 24 * 3600 * 1000 : parsed;
    } else {
      const minutes = Math.max(1, Number(evergreenMinutes) || 15);
      if (isEditMode) {
        deadline = Date.now() + minutes * 60 * 1000;
      } else {
        const key = `bf_countdown_${minutes}_${(title || "").slice(0, 24)}`;
        let start = Number(window.localStorage.getItem(key));
        if (!start || isNaN(start)) {
          start = Date.now();
          window.localStorage.setItem(key, String(start));
        }
        deadline = start + minutes * 60 * 1000;
      }
    }

    const tick = () => setRemaining(deadline - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [mode, targetDate, evergreenMinutes, isEditMode, title]);

  const expired = remaining !== null && remaining <= 0 && !isEditMode;
  const t = splitTime(remaining ?? 0);
  const pad = (n: number) => String(n).padStart(2, "0");

  const cells: { label: string; value: string }[] = [
    ...(mode === "fixed" && t.days > 0 ? [{ label: "Dias", value: pad(t.days) }] : []),
    { label: "Horas", value: pad(t.hours + (mode === "fixed" ? 0 : t.days * 24)) },
    { label: "Min", value: pad(t.minutes) },
    { label: "Seg", value: pad(t.seconds) },
  ];

  return (
    <section
      className={`py-14 sm:py-20 px-4 sm:px-6 ${
        isDark ? "bg-gradient-to-br from-zinc-950 via-zinc-900 to-fuchsia-950 text-white" : "bg-gradient-to-br from-amber-50 to-rose-50 text-zinc-900"
      }`}
    >
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-500 text-xs font-black uppercase tracking-wider animate-pulse">
          <Timer className="w-3.5 h-3.5" />
          <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge..." />
        </div>

        <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
          <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
        </h2>
        <div className={isDark ? "text-zinc-300" : "text-zinc-600"}>
          <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição..." as="p" />
        </div>

        {expired ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 font-bold p-5">{expiredText}</div>
        ) : (
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            {cells.map((c, i) => (
              <React.Fragment key={c.label}>
                {i > 0 && <span className="text-2xl sm:text-4xl font-black opacity-40 -mt-5">:</span>}
                <div className="flex flex-col items-center">
                  <div
                    className={`min-w-[64px] sm:min-w-[92px] px-3 py-3 sm:py-4 rounded-2xl text-3xl sm:text-5xl font-black tabular-nums shadow-xl ${
                      isDark ? "bg-white/10 border border-white/15 backdrop-blur" : "bg-white border border-zinc-200"
                    }`}
                  >
                    {c.value}
                  </div>
                  <span className="mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest opacity-60">{c.label}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        )}

        {!expired && buttonText && (
          <a
            href={isEditMode ? "#" : buttonUrl}
            onClick={(e) => isEditMode && e.preventDefault()}
            className="inline-block px-8 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-95 text-white font-black text-sm sm:text-base shadow-xl shadow-fuchsia-600/30 transition-transform hover:scale-[1.03]"
          >
            <InlineText value={buttonText} onChange={(v) => update("buttonText", v)} isEditMode={isEditMode} placeholder="Texto do botão..." as="span" />
          </a>
        )}
      </div>
    </section>
  );
}

