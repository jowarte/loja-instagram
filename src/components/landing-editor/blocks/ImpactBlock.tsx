"use client";

import React from "react";
import { ImpactBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface ImpactBlockProps {
  data: ImpactBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<ImpactBlockData>) => void;
}

export function ImpactBlock({ data, isEditMode = false, onUpdate }: ImpactBlockProps) {
  const {
    title = "Sua página profissional pronta em",
    highlightTitle = "menos de 5 minutos.",
    question = "98% das pessoas que visitam o seu Instagram vão embora sem comprar nada se o seu link na bio for desorganizado?",
    description = "O Instagram serve para atrair, mas quem converte o seguidor em cliente real é o seu link na bio. Com o ecossistema do Bio Flow, você transforma seu perfil em um mini-site completo com agendamento, catálogo, mapa, Pix e ainda acopla um programa de fidelidade digital.",
    pills = [],
  } = data;

  const handleFieldChange = (field: keyof ImpactBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section className="py-14 sm:py-24 bg-white px-4 sm:px-6 transition-all duration-150">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3 sm:space-y-4">
          <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black text-zinc-900 tracking-tight leading-tight">
            <InlineText
              value={title}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título da seção..."
              as="span"
            />{" "}
            <span className="text-fuchsia-500">
              <InlineText
                value={highlightTitle}
                onChange={(val) => handleFieldChange("highlightTitle", val)}
                isEditMode={isEditMode}
                placeholder="Destaque..."
                as="span"
              />
            </span>
          </h2>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white p-6 sm:p-12 shadow-2xl border border-zinc-800">
          <div className="absolute top-0 right-0 w-80 h-80 bg-fuchsia-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-5 sm:space-y-6">
            <h3 className="text-lg sm:text-2xl lg:text-3xl font-black text-white leading-tight tracking-tight">
              <InlineText
                value={question}
                onChange={(val) => handleFieldChange("question", val)}
                isEditMode={isEditMode}
                placeholder="Pergunta de gancho..."
                as="span"
              />
            </h3>

            <div className="text-sm sm:text-lg text-zinc-300 leading-relaxed font-normal">
              <InlineText
                value={description}
                onChange={(val) => handleFieldChange("description", val)}
                isEditMode={isEditMode}
                placeholder="Descrição de impacto..."
                as="p"
              />
            </div>

            {pills && pills.length > 0 && (
              <div className="pt-2 grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
                {pills.map((item, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center text-center ${item.color}`}
                  >
                    <InlineText
                      value={item.label}
                      onChange={(val) => {
                        const newPills = [...pills];
                        newPills[idx] = { ...newPills[idx], label: val };
                        handleFieldChange("pills", newPills);
                      }}
                      isEditMode={isEditMode}
                      placeholder="Funcionalidade"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
