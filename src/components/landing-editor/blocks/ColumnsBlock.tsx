"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { ColumnsBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

type ColumnItem = NonNullable<ColumnsBlockData["items"]>[number];

interface ColumnsBlockProps {
  data: ColumnsBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<ColumnsBlockData>) => void;
}

const DEFAULT_ITEMS: ColumnItem[] = [
  { icon: "⚡", title: "Rápido", text: "Resultados em poucos minutos, sem complicação." },
  { icon: "🔒", title: "Seguro", text: "Seus dados protegidos com as melhores práticas." },
  { icon: "🚀", title: "Eficiente", text: "Automação que trabalha por você 24 horas por dia." },
];

export function ColumnsBlock({ data, isEditMode = false, onUpdate }: ColumnsBlockProps) {
  const {
    badge = "",
    title = "Por que escolher a gente",
    description = "",
    theme = "light",
    columns = 3,
    items = DEFAULT_ITEMS,
  } = data;

  const isDark = theme === "dark";

  const update = (field: keyof ColumnsBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const updateItem = (idx: number, patch: Record<string, any>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    update("items", next);
  };

  const addItem = () => update("items", [...items, { icon: "⭐", title: "Novo item", text: "Descreva este item." }]);
  const removeItem = (idx: number) => update("items", items.filter((_, i) => i !== idx));

  const gridCols =
    columns === 2 ? "md:grid-cols-2" : columns === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"}`}>
      <div className="max-w-6xl mx-auto">
        {(badge || title || description || isEditMode) && (
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-3">
            {(badge || isEditMode) && (
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-xs font-bold uppercase tracking-wider">
                <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge (opcional)..." />
              </div>
            )}
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
            </h2>
            {(description || isEditMode) && (
              <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
                <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição (opcional)..." as="p" />
              </div>
            )}
          </div>
        )}

        <div className={`grid grid-cols-1 ${gridCols} gap-5`}>
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`relative rounded-3xl p-6 border shadow-sm flex flex-col gap-3 ${
                isDark ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200"
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500"
                  title="Remover coluna"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover rounded-2xl" />
              ) : (
                <div className="text-4xl">
                  <InlineText value={item.icon} onChange={(v) => updateItem(idx, { icon: v })} isEditMode={isEditMode} placeholder="😀" as="span" />
                </div>
              )}

              <h3 className="font-black text-lg leading-tight">
                <InlineText value={item.title} onChange={(v) => updateItem(idx, { title: v })} isEditMode={isEditMode} placeholder="Título..." as="span" />
              </h3>
              <div className={`text-sm leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                <InlineText value={item.text} onChange={(v) => updateItem(idx, { text: v })} isEditMode={isEditMode} placeholder="Texto..." as="p" />
              </div>

              {item.buttonText && (
                <a
                  href={isEditMode ? "#" : item.buttonUrl || "#"}
                  onClick={(e) => isEditMode && e.preventDefault()}
                  className="mt-auto inline-block self-start px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
                >
                  {item.buttonText}
                </a>
              )}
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
              Adicionar coluna
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

