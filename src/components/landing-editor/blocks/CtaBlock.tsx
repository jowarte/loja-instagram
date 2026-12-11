"use client";

import React from "react";
import Link from "next/link";
import { Zap, ArrowRight } from "lucide-react";
import { CtaBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface CtaBlockProps {
  data: CtaBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<CtaBlockData>) => void;
}

export function CtaBlock({ data, isEditMode = false, onUpdate }: CtaBlockProps) {
  const {
    title = "Pronto para ter um",
    highlightTitle = "sistema completo de vendas?",
    description = "Junte-se a milhares de empreendedores que já automatizaram suas vendas e fidelizaram clientes.",
    buttonText = "Começar Agora de Graça",
    buttonUrl = "/register",
  } = data;

  const handleFieldChange = (field: keyof CtaBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section className="py-16 sm:py-32 px-4 sm:px-6 bg-gradient-to-br from-fuchsia-600 to-violet-700 text-white text-center relative overflow-hidden transition-all duration-150">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      <div className="max-w-3xl mx-auto relative z-10 space-y-6 sm:space-y-8">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-xl">
          <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-6xl font-black tracking-tight leading-tight">
          <InlineText
            value={title}
            style={(data as any).titleStyle}
            onStyleChange={(st) => handleFieldChange("titleStyle" as any, st)}
            onChange={(val) => handleFieldChange("title", val)}
            isEditMode={isEditMode}
            placeholder="Título CTA..."
            as="span"
          />{" "}
          <span className="text-yellow-300">
            <InlineText
              value={highlightTitle}
              style={(data as any).highlightTitleStyle}
              onStyleChange={(st) => handleFieldChange("highlightTitleStyle" as any, st)}
              onChange={(val) => handleFieldChange("highlightTitle", val)}
              isEditMode={isEditMode}
              placeholder="Destaque..."
              as="span"
            />
          </span>
        </h2>
        <div className="text-base sm:text-xl text-fuchsia-100 font-medium max-w-2xl mx-auto">
          <InlineText
            value={description}
            style={(data as any).descriptionStyle}
            onStyleChange={(st) => handleFieldChange("descriptionStyle" as any, st)}
            onChange={(val) => handleFieldChange("description", val)}
            isEditMode={isEditMode}
            placeholder="Descrição da chamada..."
            as="p"
          />
        </div>
        <div className="pt-4 sm:pt-8">
          {isEditMode ? (
            <div
              onClick={(e) => {
                e.preventDefault();
              }}
              className="inline-flex items-center justify-center gap-3 px-7 py-4 sm:px-10 sm:py-5 rounded-full bg-yellow-300 text-zinc-900 text-base sm:text-lg font-black shadow-2xl shadow-yellow-400/30 max-w-full cursor-pointer select-none"
            >
              <InlineText
                value={buttonText}
                style={(data as any).buttonTextStyle}
                onStyleChange={(st) => handleFieldChange("buttonTextStyle" as any, st)}
                onChange={(val) => handleFieldChange("buttonText", val)}
                isEditMode={isEditMode}
                placeholder="Texto do botão..."
              />
              <ArrowRight className="w-5 h-5 shrink-0" />
            </div>
          ) : (
            <Link
              href={buttonUrl || "/register"}
              className="inline-flex items-center justify-center gap-3 px-7 py-4 sm:px-10 sm:py-5 rounded-full bg-yellow-300 text-zinc-900 text-base sm:text-lg font-black hover:bg-yellow-400 transition-colors shadow-2xl shadow-yellow-400/30 max-w-full"
            >
              <InlineText
                value={buttonText}
                style={(data as any).buttonTextStyle}
                isEditMode={false}
              />
              <ArrowRight className="w-5 h-5 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
