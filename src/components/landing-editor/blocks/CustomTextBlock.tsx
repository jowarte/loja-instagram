"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { CustomTextBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface CustomTextBlockProps {
  data: CustomTextBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<CustomTextBlockData>) => void;
}

export function CustomTextBlock({ data, isEditMode = false, onUpdate }: CustomTextBlockProps) {
  const {
    badge,
    title = "Título Personalizado",
    content = "Conteúdo livre para você descrever seus produtos e ofertas.",
    align = "center",
    buttonText,
    buttonUrl,
    bgColor,
  } = data;

  const handleFieldChange = (field: keyof CustomTextBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  const textAlignClass =
    align === "left"
      ? "text-left items-start"
      : align === "right"
      ? "text-right items-end"
      : "text-center items-center";

  return (
    <section
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden transition-all duration-150"
      style={{ backgroundColor: bgColor || "transparent" }}
    >
      <div className={`max-w-4xl mx-auto flex flex-col ${textAlignClass}`}>
        {(badge || isEditMode) && (
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 border border-violet-100 text-violet-600 font-bold uppercase tracking-wider mb-3 transition-all"
            style={{
              color: (data as any).badgeStyle?.color || undefined,
              fontSize: (data as any).badgeStyle?.fontSize || "0.75rem",
              borderColor: (data as any).badgeStyle?.color ? `${(data as any).badgeStyle.color}40` : undefined,
              backgroundColor: (data as any).badgeStyle?.color ? `${(data as any).badgeStyle.color}15` : undefined,
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <InlineText
              value={badge}
              style={(data as any).badgeStyle}
              onStyleChange={(st) => handleFieldChange("badgeStyle" as any, st)}
              onChange={(val) => handleFieldChange("badge", val)}
              isEditMode={isEditMode}
              placeholder="Badge..."
            />
          </div>
        )}

        <h2
          className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-4 leading-tight"
          style={{
            color: (data as any).titleStyle?.color || undefined,
            fontSize: (data as any).titleStyle?.fontSize || undefined,
            fontFamily: (data as any).titleStyle?.fontFamily || undefined,
            textAlign: (data as any).titleStyle?.textAlign || undefined,
          }}
        >
          <InlineText
            value={title}
            style={(data as any).titleStyle}
            onStyleChange={(st) => handleFieldChange("titleStyle" as any, st)}
            onChange={(val) => handleFieldChange("title", val)}
            isEditMode={isEditMode}
            placeholder="Título principal..."
            as="span"
          />
        </h2>

        <div
          className="text-base sm:text-lg text-zinc-600 leading-relaxed font-normal max-w-2xl whitespace-pre-line mb-6"
          style={{
            color: (data as any).contentStyle?.color || undefined,
            fontSize: (data as any).contentStyle?.fontSize || undefined,
            fontFamily: (data as any).contentStyle?.fontFamily || undefined,
            textAlign: (data as any).contentStyle?.textAlign || undefined,
          }}
        >
          <InlineText
            value={content}
            style={(data as any).contentStyle}
            onStyleChange={(st) => handleFieldChange("contentStyle" as any, st)}
            onChange={(val) => handleFieldChange("content", val)}
            isEditMode={isEditMode}
            placeholder="Digite o texto aqui..."
            as="p"
          />
        </div>

        {(buttonText || isEditMode) && (
          <div className="pt-2">
            {isEditMode ? (
              <div
                onClick={(e) => {
                  e.preventDefault();
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-zinc-900 text-white font-bold text-sm shadow-md cursor-pointer select-none"
              >
                <InlineText
                  value={buttonText}
                  style={(data as any).buttonTextStyle}
                  onStyleChange={(st) => handleFieldChange("buttonTextStyle" as any, st)}
                  onChange={(val) => handleFieldChange("buttonText", val)}
                  isEditMode={isEditMode}
                  placeholder="Texto do botão..."
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </div>
            ) : (
              <Link
                href={buttonUrl || "/register"}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-zinc-900 text-white font-bold text-sm hover:bg-zinc-800 transition-colors shadow-md"
              >
                <InlineText
                  value={buttonText}
                  style={(data as any).buttonTextStyle}
                  isEditMode={false}
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
