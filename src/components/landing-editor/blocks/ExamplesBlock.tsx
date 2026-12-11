"use client";

import React from "react";
import { ExamplesBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText, InlineMediaPicker } from "../InlineEdit";

interface ExamplesBlockProps {
  data: ExamplesBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<ExamplesBlockData>) => void;
}

export function ExamplesBlock({ data, isEditMode = false, onUpdate }: ExamplesBlockProps) {
  const {
    badge = "Exemplos reais",
    title = "Serve pro",
    highlightTitle = "seu negócio também.",
    description = "De barbearia a consultório, cada mini-site é único como sua marca.",
    cards = [],
  } = data;

  const handleFieldChange = (field: keyof ExamplesBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section
      id="exemplos"
      className="py-14 sm:py-24 bg-white px-4 sm:px-6 border-t border-zinc-100 transition-all duration-150"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 sm:mb-16 space-y-3 sm:space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-xs font-bold uppercase tracking-wider">
            <InlineText
              value={badge}
              onChange={(val) => handleFieldChange("badge", val)}
              isEditMode={isEditMode}
              placeholder="Badge..."
            />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 tracking-tight leading-tight max-w-4xl">
            <InlineText
              value={title}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título..."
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
          <div className="text-base sm:text-lg text-zinc-500 font-medium">
            <InlineText
              value={description}
              onChange={(val) => handleFieldChange("description", val)}
              isEditMode={isEditMode}
              placeholder="Descrição dos exemplos..."
              as="p"
            />
          </div>
        </div>

        {cards && cards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {cards.map((card, idx) => (
              <div
                key={idx}
                className="relative group rounded-[2.5rem] border border-zinc-200 bg-white p-4 shadow-2xl shadow-zinc-200/50 overflow-hidden hover:shadow-fuchsia-500/20 transition-all duration-500 transform hover:-translate-y-2"
              >
                <InlineMediaPicker
                  currentUrl={card.imageUrl}
                  mediaType="image"
                  allowVideo={false}
                  isEditMode={isEditMode}
                  onUpdate={({ url }) => {
                    const nextCards = [...cards];
                    nextCards[idx] = { ...nextCards[idx], imageUrl: url };
                    handleFieldChange("cards", nextCards);
                  }}
                >
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="w-full rounded-[2rem] object-cover aspect-[9/19]"
                  />
                </InlineMediaPicker>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
