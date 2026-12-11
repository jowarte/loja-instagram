"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Sparkles, Play, ArrowRight } from "lucide-react";
import { VideoBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";

interface VideoBlockProps {
  data: VideoBlockData & { mediaWidth?: number; mediaAlign?: "left" | "center" | "right" };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<VideoBlockData>) => void;
}

export function VideoBlock({ data, isEditMode = false, onUpdate }: VideoBlockProps) {
  const {
    badge,
    title = "Veja como funciona na prática",
    subtitle = "Uma experiência simples, rápida e que converte seguidores em clientes reais.",
    videoType = "url",
    videoUrl = "",
    embedHtml = "",
    format = "mobile",
    showPhoneFrame = true,
    phoneColor = "black",
    autoplay = false,
    loop = true,
    muted = true,
    controls = true,
    buttonText,
    buttonUrl,
    buttonColor,
    buttonTextColor = "#ffffff",
    buttonPulse = true,
    bgColor,
    textColor,
    caption,
    mediaWidth = format === "mobile" ? 340 : 800,
    mediaAlign = "center",
  } = data;

  const handleFieldChange = (field: string, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  // Formata a URL caso seja YouTube ou Vimeo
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
  const isDirectVideo = !isIframeUrl && (videoType === "upload" || videoUrl.endsWith(".mp4") || videoUrl.endsWith(".webm") || videoUrl.startsWith("/api/media/file/") || videoUrl.startsWith("/uploads/"));

  // Renderizador do Player Interno
  const renderVideoPlayer = () => {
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
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      );
    }

    if (videoUrl || isDirectVideo) {
      return (
        <video
          src={videoUrl}
          autoPlay={autoplay}
          loop={loop}
          muted={muted}
          controls={controls}
          playsInline
          className="w-full h-full object-cover"
        />
      );
    }

    return (
      <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 flex flex-col items-center justify-center p-6 text-center text-zinc-400">
        <div className="w-16 h-16 rounded-full bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center mb-4 text-fuchsia-400 animate-pulse">
          <Play className="w-8 h-8 fill-fuchsia-400 ml-1" />
        </div>
        <p className="font-bold text-sm text-zinc-200">Vídeo no Celular</p>
        <p className="text-xs text-zinc-400 mt-1 max-w-[200px]">
          Clique para subir um vídeo do PC ou colar link do YouTube.
        </p>
      </div>
    );
  };

  return (
    <section
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden transition-all duration-150"
      style={{
        backgroundColor: bgColor || "transparent",
        color: textColor || "#09090b",
      }}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-fuchsia-500/10 via-violet-500/10 to-transparent blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Badge */}
        {(badge || isEditMode) && (
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-fuchsia-50 border border-fuchsia-100 text-fuchsia-600 font-bold uppercase tracking-wider mb-4 shadow-sm transition-all"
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
              placeholder="Badge do vídeo..."
            />
          </div>
        )}

        {/* Title */}
        <h2
          className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight max-w-3xl leading-tight mb-4"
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
            placeholder="Título do vídeo..."
            as="span"
          />
        </h2>

        {/* Subtitle */}
        <div
          className="text-base sm:text-lg text-zinc-500 max-w-2xl font-medium leading-relaxed mb-8"
          style={{
            color: (data as any).subtitleStyle?.color || undefined,
            fontSize: (data as any).subtitleStyle?.fontSize || undefined,
            fontFamily: (data as any).subtitleStyle?.fontFamily || undefined,
            textAlign: (data as any).subtitleStyle?.textAlign || undefined,
          }}
        >
          <InlineText
            value={subtitle}
            style={(data as any).subtitleStyle}
            onStyleChange={(st) => handleFieldChange("subtitleStyle" as any, st)}
            onChange={(val) => handleFieldChange("subtitle", val)}
            isEditMode={isEditMode}
            placeholder="Subtítulo descritivo do vídeo..."
            as="p"
          />
        </div>

        {/* ── REDIMENSIONAMENTO E ALINHAMENTO DO VÍDEO ── */}
        <ResizableMedia
          src=""
          width={mediaWidth}
          align={mediaAlign}
          mediaType="video"
          videoUrl={videoUrl}
          videoType={videoType}
          embedHtml={embedHtml}
          isEditMode={isEditMode}
          allowVideo={true}
          onUpdate={({ width: w, align: al, videoUrl: vUrl, videoType: vType, embedHtml: eHtml }) => {
            const changes: any = { ...data };
            if (w !== undefined) changes.mediaWidth = w;
            if (al !== undefined) changes.mediaAlign = al;
            if (vUrl !== undefined) changes.videoUrl = vUrl;
            if (vType !== undefined) changes.videoType = vType;
            if (eHtml !== undefined) changes.embedHtml = eHtml;
            onUpdate?.(changes);
          }}
          onRemove={() => onUpdate?.({ ...data, videoUrl: "", embedHtml: "" })}
        >
          {format === "mobile" ? (
            showPhoneFrame ? (
              /* 📱 SMARTPHONE 3D CHASSIS (9:16) */
              <div className="relative group perspective-1000 w-full flex justify-center">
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
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-end px-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-950/80 border border-blue-900/50" />
                  </div>

                  <div className="absolute inset-3 rounded-[40px] pointer-events-none z-20 overflow-hidden">
                    <div className="absolute -top-[100%] -left-[100%] w-[300%] h-[300%] bg-gradient-to-tr from-transparent via-white/10 to-transparent rotate-45 pointer-events-none" />
                  </div>

                  <div className="relative w-full h-full rounded-[40px] overflow-hidden bg-black flex items-center justify-center">
                    {renderVideoPlayer()}
                  </div>
                </div>
              </div>
            ) : (
              /* Vertical Sem Moldura */
              <div className="w-full aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 bg-black">
                {renderVideoPlayer()}
              </div>
            )
          ) : format === "square" ? (
            /* Quadrado 1:1 */
            <div className="w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 bg-black">
              {renderVideoPlayer()}
            </div>
          ) : (
            /* Cinema Widescreen 16:9 */
            <div className="w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border border-zinc-200/80 bg-black">
              {renderVideoPlayer()}
            </div>
          )}
        </ResizableMedia>

        {/* Caption */}
        {(caption || isEditMode) && (
          <div className="text-xs text-zinc-400 mt-4 max-w-md italic">
            <InlineText
              value={caption}
              onChange={(val) => handleFieldChange("caption", val)}
              isEditMode={isEditMode}
              placeholder="Legenda abaixo do vídeo..."
            />
          </div>
        )}

        {/* Botão CTA */}
        {(buttonText || isEditMode) && (
          <div className="mt-8">
            {isEditMode ? (
              <div
                onClick={(e) => {
                  e.preventDefault();
                }}
                style={{
                  backgroundColor: buttonColor || "#7c3aed",
                  color: buttonTextColor || "#ffffff",
                }}
                className={`inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm sm:text-base shadow-xl cursor-pointer select-none ${
                  buttonPulse ? "animate-pulse" : ""
                }`}
              >
                <InlineText
                  value={buttonText}
                  style={(data as any).buttonTextStyle}
                  onStyleChange={(st) => handleFieldChange("buttonTextStyle" as any, st)}
                  onChange={(val) => handleFieldChange("buttonText", val)}
                  isEditMode={isEditMode}
                  placeholder="Texto do botão CTA"
                />
                <ArrowRight className="w-4 h-4 shrink-0" />
              </div>
            ) : (
              <Link
                href={buttonUrl || "/register"}
                style={{
                  backgroundColor: buttonColor || "#7c3aed",
                  color: buttonTextColor || "#ffffff",
                }}
                className={`inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm sm:text-base shadow-xl hover:opacity-95 transition-all ${
                  buttonPulse ? "animate-pulse" : ""
                }`}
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
