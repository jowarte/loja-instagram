"use client";

import React, { useEffect, useRef } from "react";
import { Sparkles, Code } from "lucide-react";
import { HtmlBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface HtmlBlockProps {
  data: HtmlBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<HtmlBlockData>) => void;
}

export function HtmlBlock({ data, isEditMode = false, onUpdate }: HtmlBlockProps) {
  const {
    badge,
    title,
    subtitle,
    htmlCode = "",
    containerWidth = "default",
    bgColor,
    titleColor,
    textColor,
    theme,
  } = data;

  const containerRef = useRef<HTMLDivElement>(null);

  // Executa scripts inseridos no HTML caso existam
  useEffect(() => {
    if (!containerRef.current || !htmlCode) return;
    const scripts = containerRef.current.querySelectorAll("script");
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.appendChild(document.createTextNode(oldScript.innerHTML));
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });
  }, [htmlCode]);

  const handleFieldChange = (field: keyof HtmlBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  // Verifica se o bloco está em modo claro ou escuro
  const isExplicitLight =
    theme === "light" ||
    textColor === "dark" ||
    textColor === "#18181b" ||
    bgColor === "#ffffff" ||
    bgColor === "#fafafa" ||
    bgColor === "#f4f4f5" ||
    bgColor === "white";

  const isDark = !isExplicitLight;

  const computedTitleColor =
    (data as any).titleStyle?.color ||
    titleColor ||
    (isDark ? "#ffffff" : "#18181b");

  const computedSubtitleColor =
    (data as any).subtitleStyle?.color ||
    (isDark ? "#a1a1aa" : "#71717a");

  const badgeClass = isDark
    ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
    : "bg-violet-50 border-violet-100 text-violet-600";

  const widthClass =
    containerWidth === "narrow"
      ? "max-w-3xl"
      : containerWidth === "wide"
      ? "max-w-6xl"
      : containerWidth === "full"
      ? "w-full max-w-none px-0"
      : "max-w-5xl";

  return (
    <section
      className="py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden transition-all duration-150"
      style={{ backgroundColor: bgColor || "transparent" }}
    >
      <div className={`mx-auto ${widthClass}`}>
        {(badge || title || subtitle || (isEditMode && (badge || title || subtitle))) && (
          <div className="text-center mb-8">
            {(badge || isEditMode) && (
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider mb-3 transition-all ${badgeClass}`}
                style={{
                  color: (data as any).badgeStyle?.color || undefined,
                }}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <InlineText
                  value={badge}
                  style={(data as any).badgeStyle}
                  onStyleChange={(st) => handleFieldChange("badgeStyle" as any, st)}
                  onChange={(val) => handleFieldChange("badge", val)}
                  isEditMode={isEditMode}
                  placeholder="Badge da seção..."
                />
              </div>
            )}
            {(title || isEditMode) && (
              <h3
                className="text-2xl sm:text-3xl font-black tracking-tight mb-2 transition-colors"
                style={{
                  color: computedTitleColor,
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
                  placeholder="Título da seção..."
                  as="span"
                />
              </h3>
            )}
            {(subtitle || isEditMode) && (
              <p
                className="text-sm font-medium max-w-xl mx-auto transition-colors"
                style={{
                  color: computedSubtitleColor,
                }}
              >
                <InlineText
                  value={subtitle}
                  style={(data as any).subtitleStyle}
                  onStyleChange={(st) => handleFieldChange("subtitleStyle" as any, st)}
                  onChange={(val) => handleFieldChange("subtitle", val)}
                  isEditMode={isEditMode}
                  placeholder="Subtítulo da seção (opcional)..."
                  as="span"
                />
              </p>
            )}
          </div>
        )}

        {htmlCode ? (
          <div
            ref={containerRef}
            className="w-full overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: htmlCode }}
          />
        ) : (
          <div className="border-2 border-dashed border-zinc-200 rounded-2xl p-8 text-center text-zinc-400 bg-zinc-50/50">
            <Code className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
            <p className="text-sm font-bold text-zinc-600">Bloco de Código HTML Personalizado</p>
            <p className="text-xs text-zinc-400 mt-1">
              Cole códigos HTML, widgets, formulários, contadores ou scripts no editor.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
