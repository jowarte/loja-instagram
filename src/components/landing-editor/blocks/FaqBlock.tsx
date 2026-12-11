"use client";

import React, { useState } from "react";
import { Sparkles, ChevronDown } from "lucide-react";
import { FaqBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface FaqBlockProps {
  data: FaqBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<FaqBlockData>) => void;
}

export function FaqBlock({ data, isEditMode = false, onUpdate }: FaqBlockProps) {
  const {
    badge = "Tire suas dúvidas",
    title = "Perguntas Frequentes",
    description = "Encontre respostas para as principais dúvidas sobre o Bio Flow.",
    items = [],
  } = data;

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const handleFieldChange = (field: keyof FaqBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section className="py-14 sm:py-24 bg-zinc-50 px-4 sm:px-6 border-t border-zinc-200/60 transition-all duration-150">
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-xs font-bold uppercase tracking-wider mx-auto shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <InlineText
              value={badge}
              onChange={(val) => handleFieldChange("badge", val)}
              isEditMode={isEditMode}
              placeholder="Badge FAQ..."
            />
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 tracking-tight">
            <InlineText
              value={title}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título da seção FAQ..."
              as="span"
            />
          </h2>
          <div className="text-zinc-500 font-medium">
            <InlineText
              value={description}
              onChange={(val) => handleFieldChange("description", val)}
              isEditMode={isEditMode}
              placeholder="Descrição do FAQ..."
              as="p"
            />
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200/80 bg-white shadow-sm overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-base text-zinc-900 hover:text-violet-600 transition-colors"
                >
                  <span className="flex-1">
                    <InlineText
                      value={item.question}
                      onChange={(val) => {
                        const nextItems = [...items];
                        nextItems[idx] = { ...nextItems[idx], question: val };
                        handleFieldChange("items", nextItems);
                      }}
                      isEditMode={isEditMode}
                      placeholder="Digite a pergunta..."
                    />
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-violet-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-4 animate-in fade-in duration-200">
                    <InlineText
                      value={item.answer}
                      onChange={(val) => {
                        const nextItems = [...items];
                        nextItems[idx] = { ...nextItems[idx], answer: val };
                        handleFieldChange("items", nextItems);
                      }}
                      isEditMode={isEditMode}
                      placeholder="Digite a resposta..."
                      as="p"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
