"use client";

import React from "react";
import { Sparkles, ArrowRight, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { ImageBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

interface ImageBlockProps {
  data: ImageBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<ImageBlockData>) => void;
}

export function ImageBlock({ data, isEditMode = false, onUpdate }: ImageBlockProps) {
  const {
    badge,
    imageUrl = "",
    extraImages = [],
    mediaWidth = 800,
    align = "center",
    buttonText,
    buttonUrl,
    bgColor = "transparent",
    textColor,
  } = data;

  // Substitui "Sua Imagem Aqui" por "Seu Texto Aqui" conforme solicitado pelo usuário
  const title =
    data.title === "Sua Imagem Aqui"
      ? "Seu Texto Aqui"
      : data.title !== undefined
      ? data.title
      : "Seu Texto Aqui";

  const subtitle =
    data.subtitle === "Adicione uma descrição impactante para a imagem."
      ? "Adicione uma descrição ou texto explicativo para a sua oferta."
      : data.subtitle !== undefined
      ? data.subtitle
      : "Adicione uma descrição ou texto explicativo para a sua oferta.";

  const handleFieldChange = (field: keyof ImageBlockData, value: any) => {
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

  const hasAnyText = Boolean(badge || title || subtitle);

  return (
    <section
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden transition-all duration-150"
      style={{ backgroundColor: bgColor }}
    >
      <div className={`max-w-6xl mx-auto flex flex-col ${textAlignClass} gap-8`}>
        
        {/* 1. TEXTOS (TÍTULO E SUBTÍTULO NO TOPO) */}
        {(isEditMode || hasAnyText) && (
          <div className="flex flex-col gap-4 max-w-3xl w-full">
            {(badge || isEditMode) && (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 font-bold uppercase tracking-wider mb-2 self-start mx-auto transition-all"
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
                  onDelete={() => handleFieldChange("badge", "")}
                  isEditMode={isEditMode}
                  placeholder="Badge de Destaque..."
                />
              </div>
            )}

            {(title || isEditMode) && (
              <h2
                className="text-3xl sm:text-5xl font-black tracking-tight leading-tight"
                style={{
                  color: (data as any).titleStyle?.color || textColor || "#18181b",
                  fontSize: (data as any).titleStyle?.fontSize || undefined,
                  fontFamily: (data as any).titleStyle?.fontFamily || undefined,
                  textAlign: (data as any).titleStyle?.textAlign || undefined,
                }}
              >
                <InlineText
                  value={title}
                  style={{
                    color: (data as any).titleStyle?.color || textColor || "#18181b",
                    fontSize: (data as any).titleStyle?.fontSize,
                    fontFamily: (data as any).titleStyle?.fontFamily,
                    fontWeight: (data as any).titleStyle?.fontWeight,
                    textAlign: (data as any).titleStyle?.textAlign,
                    offset: (data as any).titleStyle?.offset,
                  }}
                  onStyleChange={(st) => handleFieldChange("titleStyle" as any, st)}
                  onChange={(val) => handleFieldChange("title", val)}
                  onDelete={() => handleFieldChange("title", "")}
                  isEditMode={isEditMode}
                  placeholder="Seu Texto Aqui..."
                  as="span"
                />
              </h2>
            )}

            {(subtitle || isEditMode) && (
              <div
                className="text-lg sm:text-xl font-medium"
                style={{
                  color: (data as any).subtitleStyle?.color || (textColor ? `${textColor}cc` : "#71717a"),
                  fontSize: (data as any).subtitleStyle?.fontSize || undefined,
                  fontFamily: (data as any).subtitleStyle?.fontFamily || undefined,
                  textAlign: (data as any).subtitleStyle?.textAlign || undefined,
                }}
              >
                <InlineText
                  value={subtitle}
                  style={{
                    color: (data as any).subtitleStyle?.color || (textColor ? `${textColor}cc` : "#71717a"),
                    fontSize: (data as any).subtitleStyle?.fontSize,
                    fontFamily: (data as any).subtitleStyle?.fontFamily,
                    fontWeight: (data as any).subtitleStyle?.fontWeight,
                    textAlign: (data as any).subtitleStyle?.textAlign,
                    offset: (data as any).subtitleStyle?.offset,
                  }}
                  onStyleChange={(st) => handleFieldChange("subtitleStyle" as any, st)}
                  onChange={(val) => handleFieldChange("subtitle", val)}
                  onDelete={() => handleFieldChange("subtitle", "")}
                  isEditMode={isEditMode}
                  placeholder="Seu subtítulo ou descrição..."
                  as="p"
                />
              </div>
            )}
          </div>
        )}

        {/* 2. MÍDIA (IMAGEM NO CENTRO - SMART QUADRO) */}
        <div className="w-full flex flex-col items-center mt-4 gap-6">
          <ResizableMedia
            src={imageUrl}
            width={mediaWidth}
            align="center"
            offset={(data as any).mediaOffset}
            mediaType="image"
            isEditMode={isEditMode}
            allowVideo={false}
            onUpdate={({ src, width: w, offset: off }) => {
              const changes: any = { ...data };
              if (w !== undefined) changes.mediaWidth = w;
              if (src !== undefined) changes.imageUrl = src;
              if (off !== undefined) changes.mediaOffset = off;
              onUpdate?.(changes);
            }}
            onRemove={() => onUpdate?.({ ...data, imageUrl: "" })}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Imagem Personalizada"
                className="w-full h-auto rounded-3xl drop-shadow-xl object-cover border-4 border-white"
              />
            ) : isEditMode ? (
              <MediaDropzone
                acceptVideo={false}
                onUploaded={(url) => onUpdate?.({ ...data, imageUrl: url })}
                className="aspect-[16/9] max-h-[400px] min-h-[200px] rounded-3xl"
              />
            ) : null}
          </ResizableMedia>

          {/* Imagens Extras existentes se houver */}
          {extraImages.map((url, i) => (
            <div key={i} className="mt-6 w-full flex flex-col items-center justify-center">
              <ResizableMedia
                isEditMode={isEditMode}
                width={mediaWidth}
                align={align}
                onUpdate={({ width: w, align: al }) => {
                  const changes: any = { ...data };
                  if (w !== undefined) changes.mediaWidth = w;
                  if (al !== undefined) changes.align = al;
                  onUpdate?.(changes);
                }}
                onRemove={() => {
                  const newExtra = [...extraImages];
                  newExtra.splice(i, 1);
                  onUpdate?.({ ...data, extraImages: newExtra });
                }}
              >
                <img
                  src={url}
                  alt={`Imagem Adicional ${i + 1}`}
                  className="w-full h-auto rounded-3xl drop-shadow-xl object-cover border-4 border-white"
                />
              </ResizableMedia>
            </div>
          ))}
        </div>

        {/* 3. BOTÃO DE AÇÃO (CTA NO FUNDO) */}
        {(buttonText || isEditMode) && (
          <div className="mt-6 flex justify-center w-full">
            {isEditMode ? (
              <div
                onClick={(e) => {
                  e.preventDefault();
                }}
                className="px-8 py-4 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center gap-2 shadow-xl cursor-pointer select-none"
              >
                <InlineText
                  value={buttonText}
                  style={(data as any).buttonTextStyle}
                  onStyleChange={(st) => handleFieldChange("buttonTextStyle" as any, st)}
                  onChange={(val) => handleFieldChange("buttonText", val)}
                  onDelete={() => handleFieldChange("buttonText", "")}
                  isEditMode={isEditMode}
                  placeholder="Texto do Botão..."
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </div>
            ) : (
              <Link
                href={buttonUrl || "#"}
                className="px-8 py-4 rounded-full bg-zinc-900 text-white font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-xl"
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
