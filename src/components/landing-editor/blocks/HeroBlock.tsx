"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Play, Video, Smartphone, Image as ImageIcon, Upload } from "lucide-react";
import { HeroBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

interface HeroBlockProps {
  data: HeroBlockData & {
    mediaWidth?: number;
    mediaAlign?: "left" | "center" | "right";
    mediaOffset?: { x: number; y: number };
  };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<HeroBlockData>) => void;
}

export function HeroBlock({ data, isEditMode = false, onUpdate }: HeroBlockProps) {
  const {
    badge = "Novo Sistema de Fidelidade",
    title = "Sua agenda não está vazia por falta de cliente.",
    highlightTitle = "Está vazia porque ela desistiu de esperar resposta.",
    description = "Crie seu site profissional, capture leads, venda produtos e fidelize clientes com um sistema de recompensas automatizado. Tudo pronto em menos de 5 minutos.",
    primaryCtaText = "Começar Grátis",
    primaryCtaUrl = "/register",
    secondaryCtaText = "Ver Exemplos",
    secondaryCtaUrl = "#exemplos",
    socialProofText = "Mais de 10.000 criadores ativos",
    mediaType = "image",
    heroImageUrl = "/api/media/file/hero_mockup.jpg",
    videoType = "url",
    videoUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    embedHtml = "",
    phoneColor = "black",
    showPhoneFrame = true,
    autoplay = true,
    loop = true,
    muted = true,
    controls = true,
    mediaWidth = 500,
    mediaAlign = "center",
    mediaOffset = { x: 0, y: 0 },
  } = data;

  const handleFieldChange = (field: string, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  // Formata o vídeo
  const formattedEmbedUrl = useMemo(() => {
    if (!videoUrl) return "";
    const ytMatch = videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (ytMatch && ytMatch[1]) {
      const autoplayParam = autoplay ? "1" : "0";
      const muteParam = muted ? "1" : "0";
      const loopParam = loop ? `1&playlist=${ytMatch[1]}` : "0";
      return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=${autoplayParam}&mute=${muteParam}&loop=${loopParam}&controls=${controls ? "1" : "0"}&rel=0`;
    }
    const vimeoMatch = videoUrl.match(/vimeo\.com\/(?:video\/)?([0-9]+)/);
    if (vimeoMatch && vimeoMatch[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=${autoplay ? "1" : "0"}&muted=${muted ? "1" : "0"}&loop=${loop ? "1" : "0"}`;
    }
    return videoUrl;
  }, [videoUrl, autoplay, muted, loop, controls]);

  const isIframeUrl = formattedEmbedUrl.includes("youtube.com/embed") || formattedEmbedUrl.includes("player.vimeo.com");

  // Render do Player no Celular do Hero
  const renderHeroVideo = () => {
    if (videoType === "embed" && embedHtml) {
      return (
        <div
          className="w-full h-full flex items-center justify-center overflow-hidden"
          dangerouslySetInnerHTML={{ __html: embedHtml }}
        />
      );
    }
    if (isIframeUrl) {
      return (
        <iframe
          src={formattedEmbedUrl}
          className="w-full h-full object-cover border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    const isImageFile = /\.(jpg|jpeg|png|webp|jfif|gif|svg)$/i.test(videoUrl || "");
    if (videoUrl && !isImageFile) {
      return (
        <video
          key={videoUrl}
          src={videoUrl}
          autoPlay={autoplay ?? true}
          loop={loop ?? true}
          muted={muted ?? true}
          controls={controls ?? true}
          playsInline={true}
          className="w-full h-full object-cover"
        />
      );
    }
    if (videoUrl && isImageFile) {
      return (
        <img
          src={videoUrl}
          alt="Visualização do celular"
          className="w-full h-full object-cover"
        />
      );
    }
    return (
      <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-6 text-center text-zinc-400">
        <Play className="w-10 h-10 text-fuchsia-500 mb-2 animate-pulse" />
        <p className="text-xs font-bold text-zinc-200">Vídeo no Celular</p>
      </div>
    );
  };

  return (
    <section className="pt-6 pb-8 sm:pt-28 sm:pb-20 px-4 sm:px-6 overflow-hidden transition-all duration-150 bg-white">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 items-center w-full min-w-0">
        {/* Coluna Esquerda: Textos & Botões com Edição Inline */}
        <div className="space-y-4 sm:space-y-8 relative z-10 min-w-0 w-full">
          
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-fuchsia-50 border border-fuchsia-100 text-fuchsia-600 font-bold uppercase tracking-wider transition-all"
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
              placeholder="Digite o badge aqui..."
            />
          </div>

          {/* Título Principal */}
          <h1 className="text-2xl xs:text-3xl sm:text-5xl lg:text-7xl font-black text-zinc-900 leading-[1.12] tracking-tight break-words">
            <InlineText
              value={title}
              style={(data as any).titleStyle}
              onStyleChange={(st) => handleFieldChange("titleStyle" as any, st)}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título principal..."
              as="span"
              className="text-zinc-900"
            />{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-violet-500">
              <InlineText
                value={highlightTitle}
                style={(data as any).highlightTitleStyle}
                onStyleChange={(st) => handleFieldChange("highlightTitleStyle" as any, st)}
                onChange={(val) => handleFieldChange("highlightTitle", val)}
                isEditMode={isEditMode}
                placeholder="Título em destaque..."
                as="span"
              />
            </span>
          </h1>

          {/* Descrição */}
          <div className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl font-medium">
            <InlineText
              value={description}
              style={(data as any).descriptionStyle}
              onStyleChange={(st) => handleFieldChange("descriptionStyle" as any, st)}
              onChange={(val) => handleFieldChange("description", val)}
              isEditMode={isEditMode}
              placeholder="Descrição do seu produto ou serviço..."
              as="p"
              className="text-zinc-600"
            />
          </div>

          {/* Botões de Ação CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            {primaryCtaText && (
              <div className="w-full sm:w-auto">
                {isEditMode ? (
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                    }}
                    className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 text-white font-black flex items-center justify-center gap-2 shadow-xl shadow-fuchsia-500/30 ring-2 ring-fuchsia-400/20 cursor-pointer select-none"
                  >
                    <InlineText
                      value={primaryCtaText === "Começar Grátis" ? "CRIAR MEU MINI-SITE COM AGENDA E CLUBE" : primaryCtaText}
                      style={(data as any).primaryCtaTextStyle}
                      onStyleChange={(st) => handleFieldChange("primaryCtaTextStyle" as any, st)}
                      onChange={(val) => handleFieldChange("primaryCtaText", val)}
                      isEditMode={isEditMode}
                      placeholder="Texto do botão primário"
                    />
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </div>
                ) : (
                  <Link
                    href={primaryCtaUrl === "/register" ? "/biosite/criar" : (primaryCtaUrl || "/biosite/criar")}
                    className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 text-white font-black hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-xl shadow-fuchsia-500/30 hover:scale-[1.02] active:scale-[0.98] ring-2 ring-fuchsia-400/20"
                  >
                    <InlineText
                      value={primaryCtaText === "Começar Grátis" ? "CRIAR MEU MINI-SITE COM AGENDA E CLUBE" : primaryCtaText}
                      style={(data as any).primaryCtaTextStyle}
                      isEditMode={false}
                    />
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                )}
              </div>
            )}

            {secondaryCtaText && (
              <div className="w-full sm:w-auto">
                {isEditMode ? (
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                    }}
                    className="w-full sm:w-auto px-8 py-4 rounded-full bg-white border border-zinc-200 text-zinc-900 font-bold flex items-center justify-center cursor-pointer select-none"
                  >
                    <InlineText
                      value={secondaryCtaText}
                      style={(data as any).secondaryCtaTextStyle}
                      onStyleChange={(st) => handleFieldChange("secondaryCtaTextStyle" as any, st)}
                      onChange={(val) => handleFieldChange("secondaryCtaText", val)}
                      isEditMode={isEditMode}
                      placeholder="Texto do botão secundário"
                    />
                  </div>
                ) : (
                  <a
                    href={secondaryCtaUrl || "#exemplos"}
                    className="w-full sm:w-auto px-8 py-4 rounded-full bg-white border border-zinc-200 text-zinc-900 font-bold hover:bg-zinc-50 transition-colors flex items-center justify-center"
                  >
                    <InlineText
                      value={secondaryCtaText}
                      style={(data as any).secondaryCtaTextStyle}
                      isEditMode={false}
                    />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Prova Social */}
          <div className="flex items-center gap-4 text-sm text-zinc-500 font-medium">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-zinc-200" />
              ))}
            </div>
            <InlineText
              value={socialProofText}
              onChange={(val) => handleFieldChange("socialProofText", val)}
              isEditMode={isEditMode}
              placeholder="Texto de prova social..."
            />
          </div>
        </div>

        {/* Coluna Direita: Mídia Redimensionável (Imagem ou Vídeo no Celular 3D) */}
        <div className="relative flex justify-center min-w-0 w-full">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 bg-gradient-to-tr from-fuchsia-500/10 to-violet-500/10 blur-3xl rounded-full pointer-events-none -z-10" />

          <ResizableMedia
            src={heroImageUrl}
            width={mediaWidth}
            align={mediaAlign}
            offset={mediaOffset}
            mediaType={mediaType}
            videoUrl={videoUrl}
            videoType={videoType}
            embedHtml={embedHtml}
            isEditMode={isEditMode}
            allowVideo={true}
            onUpdate={({ src, width: w, align: al, offset: off, mediaType: mType, videoUrl: vUrl, videoType: vType, embedHtml: eHtml }) => {
              const changes: any = { ...data };
              if (w !== undefined) changes.mediaWidth = w;
              if (al !== undefined) changes.mediaAlign = al;
              if (off !== undefined) changes.mediaOffset = off;
              if (mType !== undefined) changes.mediaType = mType;
              if (src !== undefined) changes.heroImageUrl = src;
              if (vUrl !== undefined) changes.videoUrl = vUrl;
              if (vType !== undefined) changes.videoType = vType;
              if (eHtml !== undefined) changes.embedHtml = eHtml;
              onUpdate?.(changes);
            }}
            onRemove={() => {
              onUpdate?.({
                ...data,
                heroImageUrl: "",
                videoUrl: "",
                mediaType: "image",
              });
            }}
          >
            {mediaType === "video" ? (
              /* 📱 VÍDEO DENTRO DA MOLDURA 3D DE SMARTPHONE NO HERO */
              <div className="relative group perspective-1000 flex justify-center">
                <div
                  className={`relative w-full aspect-[9/18] max-h-[660px] rounded-[48px] p-3 shadow-2xl border-[6px] transition-transform duration-500 hover:scale-[1.01] ${
                    phoneColor === "silver"
                      ? "bg-zinc-200 border-zinc-300 shadow-zinc-400/50"
                      : phoneColor === "gold"
                      ? "bg-amber-100 border-amber-300 shadow-amber-500/30"
                      : phoneColor === "purple"
                      ? "bg-purple-950 border-purple-800 shadow-purple-900/50"
                      : "bg-zinc-900 border-zinc-800 shadow-black/60"
                  }`}
                >
                  {/* Notch / Dynamic Island */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-end px-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-950/80 border border-blue-900/50" />
                  </div>

                  {/* Reflexo de Vidro */}
                  <div className="absolute inset-3 rounded-[40px] pointer-events-none z-20 overflow-hidden">
                    <div className="absolute -top-[100%] -left-[100%] w-[300%] h-[300%] bg-gradient-to-tr from-transparent via-white/10 to-transparent rotate-45 pointer-events-none" />
                  </div>

                  {/* Tela do Celular com o Vídeo */}
                  <div className="relative w-full h-full rounded-[40px] overflow-hidden bg-black flex items-center justify-center">
                    {renderHeroVideo()}
                  </div>
                </div>
              </div>
            ) : heroImageUrl ? (
              /* 🖼️ MOCKUP DE IMAGEM */
              <img
                src={heroImageUrl}
                alt="Mockup do App"
                className="w-full h-auto drop-shadow-2xl rounded-[3rem] border-8 border-white object-cover"
              />
            ) : isEditMode ? (
              <MediaDropzone
                acceptVideo={true}
                onUploaded={(url, fileType) => {
                  if (fileType === "video") {
                    onUpdate?.({ ...data, mediaType: "video", videoUrl: url, videoType: "upload" });
                  } else {
                    onUpdate?.({ ...data, heroImageUrl: url, mediaType: "image" });
                  }
                }}
              />
            ) : null}
          </ResizableMedia>
        </div>
      </div>
    </section>
  );
}
