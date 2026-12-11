"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Play,
  Volume2,
  VolumeX,
  ExternalLink,
  Clock,
  Sparkles,
  Zap,
  ArrowRight,
  Gift,
  ShieldCheck,
  Video,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GlobalAdCampaign,
  AdPlacement,
  extractYouTubeId,
} from "@/lib/ads/adsConfig";
import {
  getActiveAdForPlacementAction,
  recordAdImpressionAction,
  recordAdClickAction,
} from "@/app/admin/noe-flow/actions";

interface GlobalAdsDisplayProps {
  placement?: AdPlacement;
  overrideAd?: GlobalAdCampaign | null; // Usado para Live Preview no Admin
  isPreview?: boolean;
}

export function GlobalAdsDisplay({
  placement = "all",
  overrideAd,
  isPreview = false,
}: GlobalAdsDisplayProps) {
  const [ad, setAd] = useState<GlobalAdCampaign | null>(overrideAd || null);
  const [isOpen, setIsOpen] = useState(isPreview);
  const [countdownSeconds, setCountdownSeconds] = useState(900); // 15 min default
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const impressionRecorded = useRef(false);

  useEffect(() => {
    if (overrideAd) {
      setAd(overrideAd);
      setIsOpen(true);
      if (overrideAd.countdownMinutes) {
        setCountdownSeconds(overrideAd.countdownMinutes * 60);
      }
      return;
    }

    if (isPreview) return;

    getActiveAdForPlacementAction(placement).then((activeAd) => {
      if (!activeAd) return;

      // Verificar frequência de exibição
      if (activeAd.frequency === "once_session") {
        if (typeof window !== "undefined" && sessionStorage.getItem(`ad_closed_${activeAd.id}`)) {
          return;
        }
      } else if (activeAd.frequency === "once_ever") {
        if (typeof window !== "undefined" && localStorage.getItem(`ad_closed_${activeAd.id}`)) {
          return;
        }
      }

      setAd(activeAd);
      if (activeAd.countdownMinutes) {
        setCountdownSeconds(activeAd.countdownMinutes * 60);
      }

      // Gatilho de Exibição
      if (activeAd.trigger === "immediate") {
        setIsOpen(true);
      } else if (activeAd.trigger === "delay") {
        const delayMs = (activeAd.triggerDelaySeconds || 4) * 1000;
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, delayMs);
        return () => clearTimeout(timer);
      } else if (activeAd.trigger === "exit_intent") {
        const handleMouseLeave = (e: MouseEvent) => {
          if (e.clientY <= 5) {
            setIsOpen(true);
            document.removeEventListener("mouseleave", handleMouseLeave);
          }
        };
        document.addEventListener("mouseleave", handleMouseLeave);
        return () => document.removeEventListener("mouseleave", handleMouseLeave);
      }
    });
  }, [placement, overrideAd, isPreview]);

  // Registra impressão quando o anúncio abre
  useEffect(() => {
    if (isOpen && ad && !impressionRecorded.current && !isPreview) {
      impressionRecorded.current = true;
      recordAdImpressionAction(ad.id).catch(() => {});
    }
  }, [isOpen, ad, isPreview]);

  // Contagem regressiva
  useEffect(() => {
    if (!isOpen || !ad?.hasCountdown) return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, ad?.hasCountdown]);

  if (!isOpen || !ad) return null;

  const handleClose = () => {
    setIsOpen(false);
    if (!isPreview && ad) {
      if (ad.frequency === "once_session") {
        sessionStorage.setItem(`ad_closed_${ad.id}`, "true");
      } else if (ad.frequency === "once_ever") {
        localStorage.setItem(`ad_closed_${ad.id}`, "true");
      }
    }
  };

  const handleCtaClick = () => {
    if (!isPreview && ad) {
      recordAdClickAction(ad.id).catch(() => {});
    }
    if (ad.ctaUrl) {
      if (ad.ctaUrl.startsWith("http")) {
        window.open(ad.ctaUrl, "_blank");
      } else {
        window.location.href = ad.ctaUrl;
      }
    }
    handleClose();
  };

  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const youtubeId = ad.youtubeVideoId || (ad.mediaType === "youtube" ? extractYouTubeId(ad.mediaUrl) : null);

  // 1. FORMATO: BARRA DE TOPO (TOP BANNER)
  if (ad.format === "top_banner") {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-[120] bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 text-white shadow-xl px-4 py-2.5 flex items-center justify-between gap-4 border-b border-white/10"
        >
          <div className="flex items-center gap-3 overflow-hidden text-sm">
            {ad.badgeText && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-black uppercase tracking-wider shrink-0">
                {ad.badgeText}
              </span>
            )}
            <span className="font-bold truncate">{ad.title}</span>
            {ad.subtitle && (
              <span className="text-white/80 text-xs hidden md:inline truncate">— {ad.subtitle}</span>
            )}
            {ad.hasCountdown && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/30 text-amber-300 font-mono text-xs font-bold shrink-0">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatCountdown(countdownSeconds)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCtaClick}
              className="px-4 py-1.5 rounded-xl bg-white text-indigo-950 font-black text-xs hover:bg-white/90 shadow transition flex items-center gap-1.5"
            >
              <span>{ad.ctaText || "Aproveitar"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleClose}
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
              title="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 2. FORMATO: CARD FLUTUANTE (FLOATING CARD NO CANTO INFERIOR)
  if (ad.format === "floating_card") {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-[120] w-88 max-w-[calc(100vw-3rem)] rounded-3xl bg-[#0f111a] border border-zinc-800 shadow-2xl p-5 text-white overflow-hidden ring-1 ring-blue-500/20"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-black uppercase tracking-wider border border-blue-500/20">
              <Sparkles className="w-3 h-3" />
              {ad.badgeText || "AVISO"}
            </span>
            <button
              onClick={handleClose}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="font-bold text-sm text-white mb-1 leading-snug">{ad.title}</h4>
          {ad.subtitle && <p className="text-xs text-zinc-400 mb-3 line-clamp-2">{ad.subtitle}</p>}

          {/* Mídia Miniatura */}
          {ad.mediaType === "youtube" && youtubeId && (
            <div className="rounded-xl overflow-hidden aspect-video bg-black mb-3 border border-zinc-800">
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                className="w-full h-full"
                allowFullScreen
                title={ad.title}
              />
            </div>
          )}

          {ad.mediaType === "uploaded_video" && ad.mediaUrl && (
            <div className="rounded-xl overflow-hidden aspect-video bg-black mb-3 border border-zinc-800">
              <video src={ad.mediaUrl} controls className="w-full h-full object-cover" />
            </div>
          )}

          {ad.mediaType === "uploaded_image" && ad.mediaUrl && (
            <div className="rounded-xl overflow-hidden max-h-36 bg-zinc-900 mb-3 border border-zinc-800">
              <img src={ad.mediaUrl} alt={ad.title} className="w-full h-full object-cover" />
            </div>
          )}

          <button
            onClick={handleCtaClick}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-bold text-xs text-white shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-1.5"
          >
            <span>{ad.ctaText || "Conferir Agora"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 3. FORMATO: VÍDEO FLUTUANTE (STORIES / REELS MINI-PLAYER)
  if (ad.format === "floating_video") {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 40 }}
          className="fixed bottom-6 right-6 z-[120] w-72 rounded-3xl bg-[#0a0c12] border border-blue-500/40 shadow-2xl overflow-hidden text-white ring-2 ring-blue-500/30"
        >
          {/* Header com Fechar e Mute */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-black uppercase text-blue-300 border border-blue-500/30">
              {ad.badgeText || "VÍDEO EXPLICATIVO"}
            </span>
            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                onClick={() => setIsVideoMuted(!isVideoMuted)}
                className="p-1.5 rounded-full bg-black/60 backdrop-blur-md text-white/80 hover:text-white transition"
              >
                {isVideoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-full bg-black/60 backdrop-blur-md text-white/80 hover:text-white transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Vídeo */}
          <div className="aspect-[9/12] max-h-80 bg-black relative flex items-center justify-center">
            {ad.mediaType === "youtube" && youtubeId ? (
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=${isVideoMuted ? 1 : 0}&loop=1&rel=0`}
                className="w-full h-full pointer-events-auto"
                allow="autoplay; encrypted-media"
                title={ad.title}
              />
            ) : ad.mediaType === "uploaded_video" && ad.mediaUrl ? (
              <video
                src={ad.mediaUrl}
                autoPlay
                loop
                muted={isVideoMuted}
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-6 text-center text-zinc-500">
                <Video className="w-12 h-12 mx-auto mb-2 text-blue-500" />
                <p className="text-xs text-zinc-400">{ad.title}</p>
              </div>
            )}
          </div>

          {/* Informações e Botão */}
          <div className="p-4 bg-[#0d1019] border-t border-zinc-800/80 space-y-2">
            <div className="font-bold text-xs text-white leading-snug line-clamp-2">{ad.title}</div>
            <button
              onClick={handleCtaClick}
              className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs transition shadow-md flex items-center justify-center gap-1.5"
            >
              <span>{ad.ctaText || "Assistir Completo"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 4 & 5. FORMATO PADRÃO: POP-UP MODAL CENTRAL OU OFERTA EXCLUSIVA
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg rounded-3xl bg-[#0e1017] border border-blue-500/30 shadow-2xl overflow-hidden text-white flex flex-col max-h-[90vh]"
        >
          {/* Botão Fechar */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-white transition border border-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 md:p-8 overflow-y-auto space-y-5">
            {/* Badge & Timer */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-400 text-xs font-black uppercase tracking-wider border border-blue-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                {ad.badgeText || "OFERTA EXCLUSIVA"}
              </span>

              {ad.hasCountdown && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Expira em: {formatCountdown(countdownSeconds)}</span>
                </div>
              )}
            </div>

            {/* Título & Subtítulo */}
            <div>
              <h3 className="text-2xl font-black text-white leading-tight tracking-tight">
                {ad.title}
              </h3>
              {ad.subtitle && (
                <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                  {ad.subtitle}
                </p>
              )}
            </div>

            {/* Mídia: YouTube, Vídeo do PC ou Imagem */}
            {ad.mediaType === "youtube" && youtubeId && (
              <div className="rounded-2xl overflow-hidden aspect-video bg-black border border-zinc-800 shadow-inner">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0&autoplay=1`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={ad.title}
                />
              </div>
            )}

            {ad.mediaType === "uploaded_video" && ad.mediaUrl && (
              <div className="rounded-2xl overflow-hidden aspect-video bg-black border border-zinc-800 shadow-inner">
                <video
                  src={ad.mediaUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {ad.mediaType === "uploaded_image" && ad.mediaUrl && (
              <div className="rounded-2xl overflow-hidden max-h-56 bg-zinc-900 border border-zinc-800">
                <img src={ad.mediaUrl} alt={ad.title} className="w-full h-full object-cover" />
              </div>
            )}

            {/* Bloco de Oferta com Preço de/por */}
            {ad.hasOffer && (ad.offerPrice || ad.offerOldPrice) && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-violet-500/10 border border-blue-500/20 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                    Condição Exclusiva
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    {ad.offerOldPrice && (
                      <span className="text-sm text-zinc-500 line-through font-semibold">
                        {ad.offerOldPrice}
                      </span>
                    )}
                    {ad.offerPrice && (
                      <span className="text-2xl font-black text-emerald-400">
                        {ad.offerPrice}
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase">
                  Desconto Ativo
                </div>
              </div>
            )}

            {/* Botões de Ação */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleCtaClick}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:via-indigo-500 hover:to-violet-500 font-black text-sm text-white shadow-xl shadow-blue-500/25 transition transform active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <span>{ad.ctaText || "Aproveitar Agora"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {ad.secondaryCtaText && (
                <button
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-xl text-zinc-400 hover:text-white text-xs font-bold transition"
                >
                  {ad.secondaryCtaText}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

