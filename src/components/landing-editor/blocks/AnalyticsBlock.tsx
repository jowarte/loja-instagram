"use client";

import React from "react";
import { AnalyticsBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

interface AnalyticsBlockProps {
  data: AnalyticsBlockData & { mediaWidth?: number; mediaAlign?: "left" | "center" | "right" };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<AnalyticsBlockData>) => void;
}

export function AnalyticsBlock({ data, isEditMode = false, onUpdate }: AnalyticsBlockProps) {
  const {
    title = "Saiba de onde vem",
    highlightTitle = "cada clique.",
    description = "Métricas detalhadas em tempo real. Descubra quais botões geram mais vendas e entenda o comportamento da sua audiência.",
    imageUrl = "/api/media/file/feature_analytics.jpg",
  } = data;

  const handleFieldChange = (field: keyof AnalyticsBlockData | "mediaWidth" | "mediaAlign", value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section className="py-14 sm:py-24 bg-[#0a0a0a] text-white px-4 sm:px-6 relative overflow-hidden transition-all duration-150">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-fuchsia-900/20" />
      
      <div className="max-w-7xl mx-auto relative z-10 text-center mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 sm:mb-6 tracking-tight leading-tight">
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
        <div className="text-base sm:text-xl text-zinc-400 max-w-2xl mx-auto font-normal">
          <InlineText
            value={description}
            onChange={(val) => handleFieldChange("description", val)}
            isEditMode={isEditMode}
            placeholder="Descrição das métricas..."
            as="p"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto flex justify-center">
        <ResizableMedia
          src={imageUrl}
          width={(data as any).mediaWidth || 800}
          align={(data as any).mediaAlign || "center"}
          isEditMode={isEditMode}
          allowVideo={false}
          onUpdate={({ src, width: w, align: al }) => {
            const changes: any = { ...data };
            if (src !== undefined) changes.imageUrl = src;
            if (w !== undefined) changes.mediaWidth = w;
            if (al !== undefined) changes.mediaAlign = al;
            onUpdate?.(changes);
          }}
          onRemove={() => onUpdate?.({ ...data, imageUrl: "" })}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Dashboard Analytics"
              className="w-full rounded-2xl shadow-[0_0_100px_rgba(217,70,239,0.2)] border border-white/10"
            />
          ) : isEditMode ? (
            <MediaDropzone
              acceptVideo={false}
              onUploaded={(url) => onUpdate?.({ ...data, imageUrl: url })}
              className="aspect-[16/9] min-h-[300px] rounded-2xl"
            />
          ) : null}
        </ResizableMedia>
      </div>
    </section>
  );
}
