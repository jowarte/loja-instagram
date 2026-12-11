"use client";

import React from "react";
import { Star, Quote, Plus, Trash2 } from "lucide-react";
import { TestimonialsBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface TestimonialsBlockProps {
  data: TestimonialsBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<TestimonialsBlockData>) => void;
}

const DEFAULT_ITEMS: NonNullable<TestimonialsBlockData["items"]> = [
  { name: "Mariana Souza", role: "Cliente", text: "Atendimento incrível! Já indiquei para todas as minhas amigas.", rating: 5 },
  { name: "Carlos Lima", role: "Empreendedor", text: "Em poucos dias já vi a diferença nas minhas vendas. Recomendo demais!", rating: 5 },
  { name: "Fernanda Alves", role: "Cliente", text: "Prático, bonito e muito fácil de usar. Valeu cada centavo.", rating: 5 },
];

export function TestimonialsBlock({ data, isEditMode = false, onUpdate }: TestimonialsBlockProps) {
  const {
    badge = "Prova Social",
    title = "O que nossos clientes dizem",
    description = "Resultados reais de quem já usa e aprova.",
    theme = "light",
    items = DEFAULT_ITEMS,
  } = data;

  const isDark = theme === "dark";

  const update = (field: keyof TestimonialsBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateItem = (idx: number, patch: Record<string, any>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    update("items", next);
  };

  const addItem = () =>
    update("items", [...items, { name: "Nome do Cliente", role: "Cargo / Cidade", text: "Escreva aqui o depoimento.", rating: 5 }]);

  const removeItem = (idx: number) => update("items", items.filter((_, i) => i !== idx));

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600 text-xs font-bold uppercase tracking-wider">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge..." />
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
          </h2>
          <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
            <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição..." as="p" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`relative rounded-3xl p-6 border shadow-sm flex flex-col gap-4 ${
                isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200"
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500"
                  title="Remover depoimento"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <Quote className="w-7 h-7 text-fuchsia-400/60" />
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={!isEditMode}
                    onClick={() => updateItem(idx, { rating: s })}
                    className={isEditMode ? "cursor-pointer" : "cursor-default"}
                  >
                    <Star className={`w-4 h-4 ${s <= (item.rating ?? 5) ? "fill-amber-400 text-amber-400" : "text-zinc-300"}`} />
                  </button>
                ))}
              </div>
              <div className={`text-sm leading-relaxed flex-1 ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
                <InlineText
                  value={item.text}
                  onChange={(v) => updateItem(idx, { text: v })}
                  isEditMode={isEditMode}
                  placeholder="Depoimento..."
                  as="p"
                />
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-zinc-200/60">
                {item.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.avatarUrl} alt={item.name} className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white font-black flex items-center justify-center">
                    {(item.name || "?").trim().charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-sm leading-tight">
                    <InlineText value={item.name} onChange={(v) => updateItem(idx, { name: v })} isEditMode={isEditMode} placeholder="Nome..." as="span" />
                  </p>
                  <p className={`text-xs ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                    <InlineText value={item.role} onChange={(v) => updateItem(idx, { role: v })} isEditMode={isEditMode} placeholder="Cargo / Cidade..." as="span" />
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {isEditMode && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-md"
            >
              <Plus className="w-4 h-4" />
              Adicionar depoimento
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

