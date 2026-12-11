"use client";

import React, { useState } from "react";
import { Plus, Trash2, Check, X, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import {
  BeforeAfterBlockData,
  LogosBlockData,
  StatsCounterBlockData,
  TimelineBlockData,
  ComparisonTableBlockData,
  GuaranteeBlockData,
} from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

// ═══════════════════════════════════════════════════════════════════
// 1. ANTES × DEPOIS (BeforeAfterBlock)
// ═══════════════════════════════════════════════════════════════════
const DEFAULT_BEFORE_ITEMS = [
  "Demora horas para responder clientes no WhatsApp",
  "Agenda em caderno ou planilha com horários furados",
  "Clientes somem depois do primeiro atendimento",
  "Link na bio amador que não passa confiança",
];

const DEFAULT_AFTER_ITEMS = [
  "Agendamento online 24h no piloto automático",
  "Confirmação e lembretes enviados sozinhos",
  "Clube de Fidelidade que faz o cliente voltar sempre",
  "Mini-site profissional com catálogo, Pix e indicação",
];

export function BeforeAfterBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: BeforeAfterBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<BeforeAfterBlockData>) => void;
}) {
  const {
    badge = "Transformação Real",
    title = "Veja a diferença no seu negócio",
    description = "Compare como era antes e como fica depois de ativar sua estrutura profissional.",
    theme = "light",
    beforeLabel = "ANTES (Sem Automação)",
    afterLabel = "DEPOIS (Com Nosso Sistema)",
    beforeTitle = "Rotina cansativa e vendas perdidas",
    afterTitle = "Agenda cheia e clientes fidelizados",
    beforeImageUrl = "",
    afterImageUrl = "",
    beforeItems = DEFAULT_BEFORE_ITEMS,
    afterItems = DEFAULT_AFTER_ITEMS,
  } = data;

  const [sliderPos, setSliderPos] = useState(50);
  const isDark = theme === "dark";
  const update = (field: keyof BeforeAfterBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateList = (key: "beforeItems" | "afterItems", list: string[], idx: number, val: string) => {
    const next = [...list];
    next[idx] = val;
    update(key, next);
  };

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-3">
          {(badge || isEditMode) && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-600 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge..." />
            </div>
          )}
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
          </h2>
          {(description || isEditMode) && (
            <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
              <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição..." as="p" />
            </div>
          )}
        </div>

        {/* Slider interativo se ambas as fotos estiverem configuradas */}
        {beforeImageUrl && afterImageUrl && (
          <div className="relative max-w-3xl mx-auto mb-10 rounded-3xl overflow-hidden border border-zinc-200 shadow-xl select-none aspect-video">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={afterImageUrl} alt={afterLabel} className="w-full h-full object-cover" />
            <div
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={beforeImageUrl} alt={beforeLabel} className="w-full h-full object-cover max-w-none" style={{ width: "100%" }} />
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
            <div
              className="absolute inset-y-0 w-1 bg-white shadow-[0_0_15px_rgba(0,0,0,0.6)] pointer-events-none z-10"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-zinc-900 font-black text-xs flex items-center justify-center shadow-lg">
                ↔
              </div>
            </div>
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-red-600/90 text-white text-xs font-black uppercase">
              {beforeLabel}
            </span>
            <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-black uppercase">
              {afterLabel}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card ANTES */}
          <div
            className={`rounded-3xl p-6 sm:p-8 border-2 ${
              isDark ? "bg-red-950/20 border-red-500/30" : "bg-red-50/50 border-red-200"
            }`}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-red-500/15 text-red-600 text-xs font-black uppercase tracking-wider mb-3">
              <InlineText value={beforeLabel} onChange={(v) => update("beforeLabel", v)} isEditMode={isEditMode} />
            </span>
            <h3 className="text-xl font-black mb-4">
              <InlineText value={beforeTitle} onChange={(v) => update("beforeTitle", v)} isEditMode={isEditMode} as="span" />
            </h3>
            {beforeImageUrl && !afterImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={beforeImageUrl} alt={beforeLabel} className="w-full h-48 object-cover rounded-2xl mb-4" />
            )}
            <ul className="space-y-3">
              {beforeItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center shrink-0 mt-0.5">
                    <X className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex-1">
                    <InlineText value={item} onChange={(v) => updateList("beforeItems", beforeItems, i, v)} isEditMode={isEditMode} />
                  </div>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => update("beforeItems", beforeItems.filter((_, x) => x !== i))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {isEditMode && (
              <button
                type="button"
                onClick={() => update("beforeItems", [...beforeItems, "Novo ponto negativo..."])}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-red-600"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar item
              </button>
            )}
          </div>

          {/* Card DEPOIS */}
          <div
            className={`rounded-3xl p-6 sm:p-8 border-2 shadow-lg ${
              isDark ? "bg-emerald-950/20 border-emerald-500/40" : "bg-emerald-50/60 border-emerald-300"
            }`}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-600 text-xs font-black uppercase tracking-wider mb-3">
              <InlineText value={afterLabel} onChange={(v) => update("afterLabel", v)} isEditMode={isEditMode} />
            </span>
            <h3 className="text-xl font-black mb-4">
              <InlineText value={afterTitle} onChange={(v) => update("afterTitle", v)} isEditMode={isEditMode} as="span" />
            </h3>
            {afterImageUrl && !beforeImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={afterImageUrl} alt={afterLabel} className="w-full h-48 object-cover rounded-2xl mb-4" />
            )}
            <ul className="space-y-3">
              {afterItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex-1 font-medium">
                    <InlineText value={item} onChange={(v) => updateList("afterItems", afterItems, i, v)} isEditMode={isEditMode} />
                  </div>
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => update("afterItems", afterItems.filter((_, x) => x !== i))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {isEditMode && (
              <button
                type="button"
                onClick={() => update("afterItems", [...afterItems, "Novo resultado positivo..."])}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-600"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar item
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 2. LOGOS DE CLIENTES / PARCEIROS (LogosBlock)
// ═══════════════════════════════════════════════════════════════════
type LogoItem = NonNullable<LogosBlockData["items"]>[number];

const DEFAULT_LOGOS: LogoItem[] = [
  { name: "Studio Belle", tag: "Estética" },
  { name: "Barbearia Imperial", tag: "Barbearia" },
  { name: "Clínica Sorriso", tag: "Odonto" },
  { name: "Pet Care VIP", tag: "Pet Shop" },
  { name: "Espaço Zen", tag: "Bem-estar" },
  { name: "Boutique Glamour", tag: "Moda" },
];

export function LogosBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: LogosBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<LogosBlockData>) => void;
}) {
  const {
    badge = "Empresas que confiam",
    title = "Negócios que já crescem com a gente",
    description = "",
    theme = "light",
    items = DEFAULT_LOGOS,
  } = data;

  const isDark = theme === "dark";
  const update = (field: keyof LogosBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateItem = (idx: number, patch: Partial<LogoItem>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    update("items", next);
  };

  return (
    <section className={`py-12 sm:py-16 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-zinc-50/70 text-zinc-900"}`}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          {(badge || isEditMode) && (
            <p className="text-xs font-black uppercase tracking-widest text-violet-500">
              <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge..." />
            </p>
          )}
          <h3 className="text-xl sm:text-2xl font-black">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
          </h3>
          {(description || isEditMode) && (
            <div className={`text-sm ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
              <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição (opcional)..." as="p" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3.5">
          {items.map((item, i) => (
            <div
              key={i}
              className={`relative rounded-2xl p-4 border flex flex-col items-center justify-center text-center min-h-[84px] transition-all ${
                isDark ? "bg-zinc-900 border-zinc-800 hover:border-violet-500/40" : "bg-white border-zinc-200/80 hover:border-violet-300 shadow-sm"
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => update("items", items.filter((_, x) => x !== i))}
                  className="absolute top-1.5 right-1.5 p-1 rounded text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              {item.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.logoUrl} alt={item.name} className="max-h-10 object-contain" />
              ) : (
                <>
                  <span className="font-black text-sm tracking-tight">
                    <InlineText value={item.name} onChange={(v) => updateItem(i, { name: v })} isEditMode={isEditMode} />
                  </span>
                  {(item.tag || isEditMode) && (
                    <span className={`text-[10px] mt-0.5 ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                      <InlineText value={item.tag} onChange={(v) => updateItem(i, { tag: v })} isEditMode={isEditMode} placeholder="Segmento" />
                    </span>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {isEditMode && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => update("items", [...items, { name: "Nova Marca", tag: "Parceiro" }])}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar logo / marca
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 3. NÚMEROS DE IMPACTO / CONTADOR DE RESULTADOS (StatsCounterBlock)
// ═══════════════════════════════════════════════════════════════════
type StatItem = NonNullable<StatsCounterBlockData["items"]>[number];

const DEFAULT_STATS: StatItem[] = [
  { value: "+10.000", label: "Clientes Atendidos", sublabel: "Em todo o Brasil" },
  { value: "98,7%", label: "Taxa de Satisfação", sublabel: "Avaliação 5 estrelas" },
  { value: "24h / 7d", label: "Atendimento Automático", sublabel: "Sem perder nenhum lead" },
  { value: "3x Mais", label: "Retorno de Clientes", sublabel: "Com fidelidade ativa" },
];

export function StatsCounterBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: StatsCounterBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<StatsCounterBlockData>) => void;
}) {
  const {
    badge = "Resultados Comprovados",
    title = "Números que falam por si",
    description = "",
    theme = "dark",
    items = DEFAULT_STATS,
  } = data;

  const isDark = theme === "dark";
  const update = (field: keyof StatsCounterBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateItem = (idx: number, patch: Partial<StatItem>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    update("items", next);
  };

  return (
    <section
      className={`py-14 sm:py-20 px-4 sm:px-6 ${
        isDark ? "bg-gradient-to-br from-zinc-950 via-violet-950/30 to-zinc-950 text-white" : "bg-white text-zinc-900"
      }`}
    >
      <div className="max-w-6xl mx-auto">
        {(badge || title || description || isEditMode) && (
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
            {(badge || isEditMode) && (
              <span className="inline-block px-3.5 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-400 text-xs font-bold uppercase tracking-wider">
                <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} />
              </span>
            )}
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} as="span" />
            </h2>
            {(description || isEditMode) && (
              <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
                <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição (opcional)..." as="p" />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((item, i) => (
            <div
              key={i}
              className={`relative rounded-3xl p-6 text-center border ${
                isDark ? "bg-zinc-900/80 border-zinc-800" : "bg-zinc-50 border-zinc-200"
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => update("items", items.filter((_, x) => x !== i))}
                  className="absolute top-2.5 right-2.5 p-1 rounded text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <div className="text-3xl sm:text-5xl font-black bg-gradient-to-r from-fuchsia-500 to-violet-500 bg-clip-text text-transparent">
                <InlineText value={item.value} onChange={(v) => updateItem(i, { value: v })} isEditMode={isEditMode} as="span" />
              </div>
              <div className="font-bold text-sm sm:text-base mt-2">
                <InlineText value={item.label} onChange={(v) => updateItem(i, { label: v })} isEditMode={isEditMode} />
              </div>
              {(item.sublabel || isEditMode) && (
                <div className={`text-xs mt-1 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                  <InlineText value={item.sublabel} onChange={(v) => updateItem(i, { sublabel: v })} isEditMode={isEditMode} placeholder="Subtítulo..." />
                </div>
              )}
            </div>
          ))}
        </div>

        {isEditMode && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => update("items", [...items, { value: "+100%", label: "Nova Métrica", sublabel: "Detalhe" }])}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar número
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 4. LINHA DO TEMPO / PASSO A PASSO (TimelineBlock)
// ═══════════════════════════════════════════════════════════════════
type TimelineItem = NonNullable<TimelineBlockData["items"]>[number];

const DEFAULT_TIMELINE: TimelineItem[] = [
  { step: "PASSO 1", title: "Crie sua conta em 1 minuto", desc: "Escolha seu modelo pronto e personalize cores, fotos e serviços." },
  { step: "PASSO 2", title: "Coloque o link no seu Instagram", desc: "Seus visitantes agora encontram agenda, catálogo, Pix e localização em um só lugar." },
  { step: "PASSO 3", title: "Receba clientes e fidelize no automático", desc: "A cada serviço concluído, o cliente acumula pontos e indica amigos." },
];

export function TimelineBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: TimelineBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<TimelineBlockData>) => void;
}) {
  const {
    badge = "Como Funciona",
    title = "Simples, rápido e passo a passo",
    description = "Veja como colocar tudo no ar em poucos minutos:",
    theme = "light",
    items = DEFAULT_TIMELINE,
  } = data;

  const isDark = theme === "dark";
  const update = (field: keyof TimelineBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateItem = (idx: number, patch: Partial<TimelineItem>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    update("items", next);
  };

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          {(badge || isEditMode) && (
            <span className="inline-block px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 text-xs font-bold uppercase tracking-wider">
              <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} />
            </span>
          )}
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} as="span" />
          </h2>
          {(description || isEditMode) && (
            <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
              <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} as="p" />
            </div>
          )}
        </div>

        <div className="relative space-y-6 before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-fuchsia-500 before:to-violet-600">
          {items.map((item, i) => (
            <div key={i} className="relative pl-16">
              <div className="absolute left-0 top-1 w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-violet-600 text-white font-black text-sm flex items-center justify-center shadow-lg">
                {i + 1}
              </div>
              <div
                className={`relative rounded-3xl p-6 border ${
                  isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200"
                }`}
              >
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => update("items", items.filter((_, x) => x !== i))}
                    className="absolute top-3 right-3 p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <span className="text-[11px] font-black uppercase tracking-wider text-fuchsia-500">
                  <InlineText value={item.step} onChange={(v) => updateItem(i, { step: v })} isEditMode={isEditMode} />
                </span>
                <h3 className="text-lg sm:text-xl font-black mt-1">
                  <InlineText value={item.title} onChange={(v) => updateItem(i, { title: v })} isEditMode={isEditMode} as="span" />
                </h3>
                <div className={`text-sm mt-1.5 leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                  <InlineText value={item.desc} onChange={(v) => updateItem(i, { desc: v })} isEditMode={isEditMode} as="p" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {isEditMode && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() =>
                update("items", [
                  ...items,
                  { step: `PASSO ${items.length + 1}`, title: "Nova etapa", desc: "Descreva o que acontece nesta etapa." },
                ])
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar etapa
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 5. TABELA COMPARATIVA: NÓS × CONCORRENTES (ComparisonTableBlock)
// ═══════════════════════════════════════════════════════════════════
type CompRow = NonNullable<ComparisonTableBlockData["rows"]>[number];

const DEFAULT_ROWS: CompRow[] = [
  { feature: "Mini-site profissional de alta conversão", us: true, them: false },
  { feature: "Agendamento online 24h com lembretes", us: true, them: false },
  { feature: "Clube de Fidelidade + Indique e Ganhe", us: true, them: false },
  { feature: "Pagamento via Pix com QR Code", us: true, them: false },
  { feature: "Suporte próximo e configuração rápida", us: true, them: false },
];

export function ComparisonTableBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: ComparisonTableBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<ComparisonTableBlockData>) => void;
}) {
  const {
    badge = "Comparativo Honesto",
    title = "Por que somos a melhor escolha?",
    description = "Compare tudo o que você recebe em um único lugar:",
    theme = "light",
    usLabel = "Nosso Sistema",
    themLabel = "Outras Ferramentas",
    rows = DEFAULT_ROWS,
  } = data;

  const isDark = theme === "dark";
  const update = (field: keyof ComparisonTableBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateRow = (idx: number, patch: Partial<CompRow>) => {
    const next = [...rows];
    next[idx] = { ...next[idx], ...patch };
    update("rows", next);
  };

  const renderCell = (val: boolean | string, isUs: boolean, onToggle: () => void) => {
    if (typeof val === "string" && val !== "true" && val !== "false") {
      return <span className="text-xs font-bold">{val}</span>;
    }
    const ok = val === true || val === "true";
    return (
      <button
        type="button"
        onClick={isEditMode ? onToggle : undefined}
        title={isEditMode ? "Clique para alternar ✓ / ✕" : undefined}
        className={`w-7 h-7 rounded-full inline-flex items-center justify-center ${
          ok
            ? isUs
              ? "bg-emerald-500 text-white shadow-sm"
              : "bg-zinc-300 text-zinc-800"
            : "bg-red-500/15 text-red-500"
        }`}
      >
        {ok ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
      </button>
    );
  };

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          {(badge || isEditMode) && (
            <span className="inline-block px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 text-xs font-bold uppercase tracking-wider">
              <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} />
            </span>
          )}
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} as="span" />
          </h2>
          {(description || isEditMode) && (
            <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
              <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} as="p" />
            </div>
          )}
        </div>

        <div className={`rounded-3xl border overflow-hidden shadow-lg ${isDark ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"}`}>
          <div className={`grid grid-cols-12 items-center px-4 sm:px-6 py-4 font-black text-xs sm:text-sm border-b ${isDark ? "bg-zinc-950 border-zinc-800" : "bg-zinc-50 border-zinc-200"}`}>
            <div className="col-span-6 sm:col-span-6">Recurso / Benefício</div>
            <div className="col-span-3 sm:col-span-3 text-center text-violet-600">
              <InlineText value={usLabel} onChange={(v) => update("usLabel", v)} isEditMode={isEditMode} />
            </div>
            <div className="col-span-3 sm:col-span-3 text-center text-zinc-400">
              <InlineText value={themLabel} onChange={(v) => update("themLabel", v)} isEditMode={isEditMode} />
            </div>
          </div>

          {rows.map((row, i) => (
            <div
              key={i}
              className={`grid grid-cols-12 items-center px-4 sm:px-6 py-4 text-sm border-b last:border-b-0 ${
                isDark ? "border-zinc-800" : "border-zinc-100"
              }`}
            >
              <div className="col-span-6 font-medium pr-2 flex items-center gap-2">
                <InlineText value={row.feature} onChange={(v) => updateRow(i, { feature: v })} isEditMode={isEditMode} />
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => update("rows", rows.filter((_, x) => x !== i))}
                    className="text-red-400 hover:text-red-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="col-span-3 text-center">
                {renderCell(row.us, true, () => updateRow(i, { us: !(row.us === true || row.us === "true") }))}
              </div>
              <div className="col-span-3 text-center">
                {renderCell(row.them, false, () => updateRow(i, { them: !(row.them === true || row.them === "true") }))}
              </div>
            </div>
          ))}
        </div>

        {isEditMode && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => update("rows", [...rows, { feature: "Novo diferencial comparativo", us: true, them: false }])}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar linha
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════
// 6. SELO DE GARANTIA / SEGURANÇA (GuaranteeBlock)
// ═══════════════════════════════════════════════════════════════════
const DEFAULT_GUARANTEE_BULLETS = [
  "Cancelamento simples com 1 clique, sem burocracia",
  "Reembolso integral de 100% dentro do prazo da garantia",
  "Pagamento criptografado e ambiente 100% seguro",
];

export function GuaranteeBlock({
  data,
  isEditMode = false,
  onUpdate,
}: {
  data: GuaranteeBlockData;
  isEditMode?: boolean;
  onUpdate?: (updated: Partial<GuaranteeBlockData>) => void;
}) {
  const {
    badge = "Risco Zero para Você",
    days = 7,
    title = "Garantia Incondicional de Satisfação",
    description = "Teste sem compromisso! Se dentro do prazo você sentir que não é para o seu negócio, devolvemos 100% do seu investimento.",
    theme = "dark",
    bullets = DEFAULT_GUARANTEE_BULLETS,
    buttonText = "QUERO TESTAR COM GARANTIA TOTAL",
    buttonUrl = "#planos",
  } = data;

  const isDark = theme === "dark";
  const update = (field: keyof GuaranteeBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div
        className={`max-w-4xl mx-auto rounded-3xl p-6 sm:p-10 border-2 shadow-xl flex flex-col md:flex-row items-center gap-8 ${
          isDark
            ? "bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/30 border-emerald-500/30"
            : "bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/40 border-emerald-300"
        }`}
      >
        {/* Selo Visual */}
        <div className="shrink-0 flex flex-col items-center justify-center w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_15px_40px_rgba(16,185,129,0.35)] border-4 border-emerald-300/40 text-center p-4">
          <ShieldCheck className="w-8 h-8 mb-1" />
          <span className="text-3xl sm:text-4xl font-black leading-none">{days} DIAS</span>
          <span className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-90">Garantia Total</span>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 space-y-4 text-center md:text-left">
          {(badge || isEditMode) && (
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-black uppercase tracking-wider">
              <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} />
            </span>
          )}
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} as="span" />
          </h2>
          <div className={`text-sm sm:text-base leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
            <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} as="p" />
          </div>

          <ul className="space-y-2 pt-1">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-center gap-2.5 text-xs sm:text-sm justify-center md:justify-start">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <InlineText
                  value={b}
                  onChange={(v) => {
                    const next = [...bullets];
                    next[i] = v;
                    update("bullets", next);
                  }}
                  isEditMode={isEditMode}
                />
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => update("bullets", bullets.filter((_, x) => x !== i))}
                    className="text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>

          {buttonText && (
            <div className="pt-2">
              <a
                href={isEditMode ? "#" : buttonUrl || "#planos"}
                onClick={(e) => isEditMode && e.preventDefault()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm shadow-lg transition-all"
              >
                <InlineText value={buttonText} onChange={(v) => update("buttonText", v)} isEditMode={isEditMode} />
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

