"use client";

import React from "react";
import { Gift, CheckCircle2 } from "lucide-react";
import { FidelityBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText, InlineMediaPicker } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

interface FidelityBlockProps {
  data: FidelityBlockData & { mediaWidth?: number; mediaAlign?: "left" | "center" | "right" };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<FidelityBlockData>) => void;
}

export function FidelityBlock({ data, isEditMode = false, onUpdate }: FidelityBlockProps) {
  const {
    badge = "CRM & Fidelidade",
    title = "Faça seus clientes voltarem",
    highlightTitle = "sempre.",
    description = "Diga adeus às antigas formas de fidelizar. Crie um programa de recompensas e um CRM poderoso totalmente integrados ao seu link na bio.",
    items = [],
    imageUrl = "/api/media/file/feature_fidelity.jpg",
  } = data;

  const handleFieldChange = (field: keyof FidelityBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section
      id="fidelidade"
      className="py-14 sm:py-24 bg-gradient-to-b from-white to-fuchsia-50/30 px-4 sm:px-6 transition-all duration-150"
    >
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-14 items-center w-full min-w-0">
        {/* Mockup Imagem / App Redimensionável */}
        <div className="order-2 lg:order-1 relative flex justify-center min-w-0 w-full">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-fuchsia-300/40 to-violet-300/40 blur-[100px] -z-10" />
          <ResizableMedia
            src={imageUrl}
            width={(data as any).mediaWidth || 550}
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
                alt="Cartão de Fidelidade App"
                className="w-full rounded-3xl shadow-[0_20px_50px_rgba(217,70,239,0.2)] border border-white"
              />
            ) : isEditMode ? (
              <MediaDropzone
                acceptVideo={false}
                onUploaded={(url) => onUpdate?.({ ...data, imageUrl: url })}
                className="aspect-[16/9] min-h-[250px] rounded-3xl"
              />
            ) : null}
          </ResizableMedia>
        </div>

        {/* Textos */}
        <div className="order-1 lg:order-2 space-y-6 sm:space-y-8 min-w-0 w-full">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-fuchsia-200 text-fuchsia-600 text-xs font-bold uppercase tracking-wider shadow-sm">
            <Gift className="w-3.5 h-3.5" />
            <InlineText
              value={badge}
              onChange={(val) => handleFieldChange("badge", val)}
              isEditMode={isEditMode}
              placeholder="Badge fidelidade..."
            />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight break-words">
            <InlineText
              value={title}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título da seção..."
              as="span"
            />{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-violet-600">
              <InlineText
                value={highlightTitle}
                onChange={(val) => handleFieldChange("highlightTitle", val)}
                isEditMode={isEditMode}
                placeholder="Destaque..."
                as="span"
              />
            </span>
          </h2>

          <div className="text-base sm:text-lg text-zinc-600 font-medium leading-relaxed">
            <InlineText
              value={description}
              onChange={(val) => handleFieldChange("description", val)}
              isEditMode={isEditMode}
              placeholder="Descrição do programa de fidelidade..."
              as="p"
            />
          </div>

          {items && items.length > 0 && (
            <ul className="space-y-4">
              {items.map((item, i) => (
                <li key={i} className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-fuchsia-100 flex items-center justify-center shrink-0 mt-1">
                    <CheckCircle2 className="w-4 h-4 text-fuchsia-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900">
                      <InlineText
                        value={item.title}
                        onChange={(val) => {
                          const nextItems = [...items];
                          nextItems[i] = { ...nextItems[i], title: val };
                          handleFieldChange("items", nextItems);
                        }}
                        isEditMode={isEditMode}
                        placeholder="Título do benefício"
                      />
                    </h4>
                    <div className="text-sm text-zinc-500 mt-1">
                      <InlineText
                        value={item.desc}
                        onChange={(val) => {
                          const nextItems = [...items];
                          nextItems[i] = { ...nextItems[i], desc: val };
                          handleFieldChange("items", nextItems);
                        }}
                        isEditMode={isEditMode}
                        placeholder="Descrição do benefício..."
                        as="p"
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
