"use client";

import React from "react";
import {
  Sparkles, MousePointerClick, Calendar, MapPin, QrCode, CheckCircle2,
  ShoppingBag, Gift, BarChart3, Globe, Clock, Moon, Users, Share2,
  Smartphone, Check, Heart, Trophy, Zap, X
} from "lucide-react";
import { FeaturesBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText, InlineMediaPicker } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

const ICON_MAP: Record<string, any> = {
  MousePointerClick,
  Calendar,
  MapPin,
  QrCode,
  CheckCircle2,
  ShoppingBag,
  Gift,
  BarChart3,
  Globe,
  Clock,
  Moon,
  Users,
  Share2,
  Smartphone,
  Check,
  Heart,
  Trophy,
  Zap,
};

interface FeaturesBlockProps {
  data: FeaturesBlockData & {
    mediaWidth?: number;
    mediaAlign?: "left" | "center" | "right";
    mediaOffset?: { x: number; y: number };
  };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<FeaturesBlockData>) => void;
}

export function FeaturesBlock({ data, isEditMode = false, onUpdate }: FeaturesBlockProps) {
  const {
    badge = "Experiência de Alta Conversão",
    title = "A Experiência do Usuário (UX)",
    highlightTitle = "decide a venda.",
    description = "Páginas de link na bio confusas ou lentas fazem o usuário desistir em segundos. Ter botões editáveis, agendamento embutido e ferramentas visuais reduz o atrito e aumenta a conversão.",
    items = [],
    imageUrl = "/assets/ux_conversion.jpg",
    extraImages = [],
    theme = "dark",
    columns = 2,
    bgColor = "",
  } = data;

  const isLight = theme === "light" || bgColor === "white" || bgColor === "light";

  const handleFieldChange = (field: keyof FeaturesBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section
      className={`py-14 sm:py-24 px-4 sm:px-6 relative overflow-hidden transition-all duration-150 ${
        isLight
          ? "bg-gradient-to-b from-white via-fuchsia-50/20 to-white text-zinc-900 border-t border-zinc-100"
          : "bg-zinc-950 text-white border-t border-zinc-900"
      }`}
    >
      <div
        className={`absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          isLight ? "bg-fuchsia-400/10" : "bg-fuchsia-500/10"
        }`}
      />
      <div
        className={`absolute bottom-0 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          isLight ? "bg-violet-400/10" : "bg-violet-500/10"
        }`}
      />

      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-14 items-center relative z-10 w-full min-w-0">
        <div className="space-y-6 sm:space-y-8 min-w-0 w-full">
          {/* Badge */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all ${
              isLight
                ? "bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-600 shadow-xs"
                : "bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400"
            }`}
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

          {/* Título */}
          <h2
            className={`text-3xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight break-words ${
              isLight ? "text-zinc-900" : "text-white"
            }`}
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
              placeholder="Título da seção..."
              as="span"
              className={isLight ? "text-zinc-900" : "text-white"}
            />{" "}
            <span
              className={
                isLight
                  ? "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-violet-600"
                  : "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-violet-400"
              }
            >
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

          {/* Descrição */}
          <div
            className={`text-base sm:text-lg font-normal leading-relaxed break-words ${
              isLight ? "text-zinc-600 font-medium" : "text-zinc-300"
            }`}
            style={{
              color: (data as any).descriptionStyle?.color || undefined,
              fontSize: (data as any).descriptionStyle?.fontSize || undefined,
              fontFamily: (data as any).descriptionStyle?.fontFamily || undefined,
              textAlign: (data as any).descriptionStyle?.textAlign || undefined,
            }}
          >
            <InlineText
              value={description}
              style={(data as any).descriptionStyle}
              onStyleChange={(st) => handleFieldChange("descriptionStyle" as any, st)}
              onChange={(val) => handleFieldChange("description", val)}
              isEditMode={isEditMode}
              placeholder="Descrição dos recursos..."
              as="p"
              className={isLight ? "text-zinc-600" : "text-zinc-300"}
            />
          </div>

          {/* Grid de Itens */}
          {items && items.length > 0 && (
            <div className={`grid ${columns === 1 ? "grid-cols-1" : "sm:grid-cols-2"} gap-3.5 pt-2`}>
              {items.map((item, idx) => {
                const IconComponent = ICON_MAP[item.icon] || Sparkles;
                return (
                  <div
                    key={idx}
                    className={`p-4 sm:p-5 rounded-2xl transition-all min-w-0 w-full group/card ${
                      isLight
                        ? "bg-white border border-zinc-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:border-fuchsia-300 hover:shadow-[0_8px_30px_rgba(217,70,239,0.12)]"
                        : "bg-zinc-900/80 border border-zinc-800 hover:border-fuchsia-500/40"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 group-hover/card:scale-105 transition-transform mt-0.5 ${
                          isLight
                            ? "bg-gradient-to-tr from-fuchsia-500/10 to-violet-500/10 border border-fuchsia-500/20 text-fuchsia-600 font-black"
                            : "bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 font-bold"
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="space-y-1 min-w-0 flex-1">
                        <h4
                          className={`font-black text-sm leading-snug break-words ${
                            isLight ? "text-zinc-900" : "text-white"
                          }`}
                        >
                          <InlineText
                            value={item.title}
                            onChange={(val) => {
                              const nextItems = [...items];
                              nextItems[idx] = { ...nextItems[idx], title: val };
                              handleFieldChange("items", nextItems);
                            }}
                            isEditMode={isEditMode}
                            placeholder="Título do recurso"
                            className={isLight ? "text-zinc-900" : "text-white"}
                          />
                        </h4>
                        {item.desc && (
                          <div
                            className={`text-xs leading-relaxed break-words ${
                              isLight ? "text-zinc-600 font-medium" : "text-zinc-400"
                            }`}
                          >
                            <InlineText
                              value={item.desc}
                              onChange={(val) => {
                                const nextItems = [...items];
                                nextItems[idx] = { ...nextItems[idx], desc: val };
                                handleFieldChange("items", nextItems);
                              }}
                              isEditMode={isEditMode}
                              placeholder="Descrição do recurso..."
                              as="p"
                              className={isLight ? "text-zinc-600" : "text-zinc-400"}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Imagem do Bloco com Redimensionamento */}
        <div className="relative flex flex-col items-center justify-center gap-6 min-w-0 w-full">
          <ResizableMedia
            src={imageUrl}
            width={(data as any).mediaWidth || 550}
            align={(data as any).mediaAlign || "center"}
            offset={(data as any).mediaOffset || { x: 0, y: 0 }}
            isEditMode={isEditMode}
            allowVideo={false}
            onUpdate={({ src, width: w, align: al, offset: off }) => {
              const changes: any = { ...data };
              if (src !== undefined) changes.imageUrl = src;
              if (w !== undefined) changes.mediaWidth = w;
              if (al !== undefined) changes.mediaAlign = al;
              if (off !== undefined) changes.mediaOffset = off;
              onUpdate?.(changes);
            }}
            onRemove={() => onUpdate?.({ ...data, imageUrl: "" })}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Ilustração"
                className={`relative rounded-[2.5rem] shadow-2xl w-full object-cover ${
                  isLight ? "border border-zinc-200/80 shadow-[0_25px_60px_rgba(0,0,0,0.1)]" : "border border-zinc-800"
                }`}
              />
            ) : isEditMode ? (
              <MediaDropzone
                acceptVideo={false}
                onUploaded={(url) => onUpdate?.({ ...data, imageUrl: url })}
                className="aspect-[16/9] min-h-[250px] !rounded-[2.5rem]"
              />
            ) : null}
          </ResizableMedia>

          {/* Imagens Extras Stackadas */}
          {extraImages.map((url, i) => (
            <ResizableMedia
              key={i}
              isEditMode={isEditMode}
              width={(data as any).mediaWidth || 800}
              align={(data as any).mediaAlign || "center"}
              onUpdate={({ width: w, align: al }) => {
                const changes: any = { ...data };
                if (w !== undefined) changes.mediaWidth = w;
                if (al !== undefined) changes.mediaAlign = al;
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
                alt={`Imagem extra ${i + 1}`}
                className={`relative rounded-[2.5rem] shadow-2xl w-full object-cover mt-6 ${
                  isLight ? "border border-zinc-200/80 shadow-[0_25px_60px_rgba(0,0,0,0.1)]" : "border border-zinc-800"
                }`}
              />
            </ResizableMedia>
          ))}
        </div>
      </div>
    </section>
  );
}
