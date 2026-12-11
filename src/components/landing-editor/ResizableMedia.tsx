"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, Maximize2, Trash2,
  RefreshCw, Video, Camera, Sparkles, Upload, Link2, X, Check, GripVertical, Move,
  FolderOpen, Play, Search, HardDrive, CheckCircle2, Film, AlertCircle, Copy, ExternalLink, Image as ImageIcon
} from "lucide-react";

interface ResizableMediaProps {
  src?: string;
  alt?: string;
  width?: number | string; // largura em px ou %
  align?: "left" | "center" | "right";
  offset?: { x: number; y: number };
  mediaType?: "image" | "video";
  videoUrl?: string;
  videoType?: "upload" | "url" | "embed";
  embedHtml?: string;
  isEditMode: boolean;
  allowVideo?: boolean;
  onUpdate: (data: {
    src?: string;
    width?: number;
    align?: "left" | "center" | "right";
    offset?: { x: number; y: number };
    mediaType?: "image" | "video";
    videoUrl?: string;
    videoType?: "upload" | "url" | "embed";
    embedHtml?: string;
  }) => void;
  onRemove?: () => void;
  children?: React.ReactNode;
  className?: string;
}

function formatBytes(bytes: number, decimals = 1) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (i < 0 || i >= sizes.length) return bytes + " B";
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function FastVideoPreview({ url, name }: { url: string; name: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [duration, setDuration] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const videoSrc = url ? (url.includes("#") ? url : `${url}#t=0.1`) : "";

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-zinc-950 flex items-center justify-center overflow-hidden"
    >
      {!isVisible ? (
        <div className="flex flex-col items-center justify-center gap-1.5 text-zinc-600">
          <Film className="w-6 h-6 animate-pulse" />
          <span className="text-[10px] font-mono">Aguardando rolagem...</span>
        </div>
      ) : hasError ? (
        <div className="flex flex-col items-center justify-center gap-1 text-zinc-500 p-2 text-center">
          <AlertCircle className="w-6 h-6 text-amber-500" />
          <span className="text-[11px] font-medium text-zinc-400">Não foi possível carregar o vídeo</span>
        </div>
      ) : (
        <>
          <video
            src={videoSrc}
            controls
            preload="metadata"
            playsInline
            onLoadedMetadata={(e) => {
              setIsLoaded(true);
              const d = e.currentTarget.duration;
              if (d && !isNaN(d) && isFinite(d)) {
                const mins = Math.floor(d / 60);
                const secs = Math.floor(d % 60);
                setDuration(`${mins}:${secs < 10 ? "0" : ""}${secs}`);
              }
            }}
            onLoadedData={() => setIsLoaded(true)}
            onCanPlay={() => setIsLoaded(true)}
            onError={() => {
              setHasError(true);
              setIsLoaded(true);
            }}
            className="w-full h-full object-contain"
          />

          {!isLoaded && !hasError && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 pointer-events-none z-10 transition-opacity">
              <RefreshCw className="w-5 h-5 text-violet-400 animate-spin" />
              <span className="text-[11px] text-zinc-300 font-semibold">Carregando prévia...</span>
            </div>
          )}

          {duration && (
            <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-md pointer-events-none z-10 border border-white/10 shadow-sm">
              {duration}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ResizableMedia({
  src,
  alt = "Mídia",
  width = 500,
  align = "center",
  offset,
  mediaType = "image",
  videoUrl,
  videoType = "url",
  embedHtml,
  isEditMode,
  allowVideo = true,
  onUpdate,
  onRemove,
  children,
  className = "",
}: ResizableMediaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentWidth, setCurrentWidth] = useState<number>(
    typeof width === "number" ? width : parseInt(String(width), 10) || 500
  );
  const [currentOffset, setCurrentOffset] = useState<{ x: number; y: number }>(
    offset || { x: 0, y: 0 }
  );
  const [isDraggingPosition, setIsDraggingPosition] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (offset) {
      setCurrentOffset(offset);
    }
  }, [offset?.x, offset?.y]);

  const isVideoExt = (urlOrName: string) => /\.(mp4|webm|mov|m4v|ogg)$/i.test(urlOrName || "");
  const isImageExt = (urlOrName: string) => /\.(jpg|jpeg|png|webp|jfif|gif|svg)$/i.test(urlOrName || "");

  // Modal State
  const [modalMediaType, setModalMediaType] = useState<"image" | "video">(mediaType);
  const [modalUrl, setModalUrl] = useState(() => {
    if (mediaType === "video") {
      return videoUrl && !isImageExt(videoUrl) ? videoUrl : "";
    }
    return src && !isVideoExt(src) ? src : "";
  });
  const [modalEmbed, setModalEmbed] = useState(embedHtml || "");
  const [uploading, setUploading] = useState(false);

  // Biblioteca do Servidor State
  const [serverMedias, setServerMedias] = useState<any[]>([]);
  const [loadingMedias, setLoadingMedias] = useState(false);
  const [activeSourceTab, setActiveSourceTab] = useState<"server" | "upload" | "link">("server");
  const [mediaSearch, setMediaSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (typeof width === "number") {
      setCurrentWidth(width);
    }
  }, [width]);

  // Busca lista de mídias salvas no servidor
  const fetchServerMedias = useCallback(async () => {
    setLoadingMedias(true);
    try {
      const res = await fetch(`/api/media/list`);
      const json = await res.json();
      if (json && Array.isArray(json.medias)) {
        setServerMedias(json.medias);
      }
    } catch (e) {
      console.error("Erro ao carregar mídias salvas no servidor:", e);
    } finally {
      setLoadingMedias(false);
    }
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      fetchServerMedias();
    }
  }, [isModalOpen, fetchServerMedias]);

  // Redimensionamento por Arraste da Ponta (Drag Resize Handle)
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!isEditMode) return;
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startWidth = containerRef.current?.offsetWidth || currentWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = moveEvent.clientX - startX;
        const multiplier = align === "center" ? 2 : 1;
        const newWidth = Math.max(150, Math.min(1200, Math.round(startWidth + deltaX * multiplier)));
        setCurrentWidth(newWidth);
      };

      const handleMouseUp = (upEvent: MouseEvent) => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        setIsDragging(false);

        const finalDeltaX = upEvent.clientX - startX;
        const multiplier = align === "center" ? 2 : 1;
        const finalWidth = Math.max(150, Math.min(1200, Math.round(startWidth + finalDeltaX * multiplier)));
        onUpdate({ width: finalWidth });
      };

      setIsDragging(true);
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [isEditMode, currentWidth, align, onUpdate]
  );

  // Upload do PC direto para a pasta do servidor
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith("video/") || isVideoExt(file.name);
    if (isVideo) {
      setModalMediaType("video");
    } else {
      setModalMediaType("image");
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (json.url) {
        setModalUrl(json.url);
        if (isVideo) {
          setModalEmbed("");
        }
        await fetchServerMedias();
        setActiveSourceTab("server");
      } else {
        alert("Erro no upload: " + (json.error || "Tente novamente."));
      }
    } catch {
      alert("Erro ao enviar arquivo para o servidor.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Excluir mídia física do servidor
  const handleDeleteMedia = async (media: any) => {
    const confirmMsg = `Deseja realmente apagar o arquivo do servidor?\n\nNome: ${media.name}\nLocal: ${media.serverPath || 'public/uploads'}\n\nIsso liberará espaço em disco.`;
    if (!confirm(confirmMsg)) {
      return;
    }

    setDeletingId(media.id);
    try {
      const res = await fetch(`/api/media/list?id=${encodeURIComponent(media.id)}&filename=${encodeURIComponent(media.filename || "")}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        if (modalUrl === media.url) {
          setModalUrl("");
        }
        await fetchServerMedias();
      } else {
        alert("Erro ao excluir arquivo: " + (json.error || "Tente novamente"));
      }
    } catch {
      alert("Erro ao excluir arquivo do servidor.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleApplyModal = () => {
    if (modalMediaType === "video") {
      if (isImageExt(modalUrl) && !modalEmbed) {
        alert("Atenção: Você selecionou um arquivo de imagem (.jpg/.png) no campo de vídeo. Escolha um vídeo da biblioteca ou suba um arquivo de vídeo do seu computador.");
        return;
      }
      onUpdate({
        mediaType: "video",
        videoUrl: modalUrl,
        videoType: modalEmbed ? "embed" : "upload",
        embedHtml: modalEmbed,
      });
    } else {
      if (isVideoExt(modalUrl)) {
        alert("Atenção: Você selecionou um arquivo de vídeo no campo de foto. Escolha uma imagem ou mude para a aba de Vídeo.");
        return;
      }
      onUpdate({
        mediaType: "image",
        src: modalUrl,
      });
    }
    setIsModalOpen(false);
  };

  // Arraste de Posição da Mídia (Drag to Reposition)
  const handlePositionDragStart = useCallback(
    (e: React.MouseEvent) => {
      if (!isEditMode) return;
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const initialOffsetX = currentOffset.x;
      const initialOffsetY = currentOffset.y;

      setIsDraggingPosition(true);
      document.body.style.userSelect = "none";
      document.body.style.cursor = "grabbing";

      let finalX = initialOffsetX;
      let finalY = initialOffsetY;

      const onMouseMove = (moveEvent: MouseEvent) => {
        moveEvent.preventDefault();
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;
        finalX = Math.round(initialOffsetX + deltaX);
        finalY = Math.round(initialOffsetY + deltaY);
        setCurrentOffset({ x: finalX, y: finalY });
      };

      const onMouseUp = () => {
        document.body.style.userSelect = "";
        document.body.style.cursor = "";
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        setIsDraggingPosition(false);
        onUpdate({ offset: { x: finalX, y: finalY } });
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [isEditMode, currentOffset, onUpdate]
  );

  // Alinhamento
  const alignClass =
    align === "left"
      ? "justify-start text-left"
      : align === "right"
      ? "justify-end text-right"
      : "justify-center text-center";

  const isVideoItem = (item: any) => {
    if (item.type === "video") return true;
    const str = `${item.filename || ""} ${item.name || ""} ${item.url || ""}`;
    return isVideoExt(str);
  };

  const isImageItem = (item: any) => {
    if (item.type === "image") return true;
    const str = `${item.filename || ""} ${item.name || ""} ${item.url || ""}`;
    return isImageExt(str);
  };

  // Mídias filtradas
  const filteredMedias = serverMedias.filter((item) => {
    const matchType = modalMediaType === "video" ? isVideoItem(item) : isImageItem(item);
    if (!matchType) return false;
    if (mediaSearch.trim()) {
      const q = mediaSearch.toLowerCase();
      return (
        (item.name && item.name.toLowerCase().includes(q)) ||
        (item.filename && item.filename.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const videoFilesCount = serverMedias.filter(isVideoItem).length;
  const imageFilesCount = serverMedias.filter(isImageItem).length;

  return (
    <div className={`w-full flex ${alignClass} my-4 relative group/resizable max-w-full min-w-0`}>
      <div
        ref={containerRef}
        style={{
          width: `${currentWidth}px`,
          maxWidth: "100%",
          transform: currentOffset.x || currentOffset.y ? `translate(${currentOffset.x}px, ${currentOffset.y}px)` : undefined,
          transition: isDraggingPosition ? "none" : "transform 0.15s ease",
        }}
        className={`relative max-w-full min-w-0`}
      >
        {/* Se for modo de edição, renderiza a moldura de seleção */}
        {isEditMode && (
          <div className="absolute -inset-2 border-2 border-dashed border-violet-400/80 group-hover/resizable:border-violet-600 rounded-3xl pointer-events-none z-30 transition-colors" />
        )}

        {/* ── ALÇA PROEMINENTE: CLIQUE E ARRASTE A IMAGEM ── */}
        {isEditMode && (
          <div
            onMouseDown={handlePositionDragStart}
            className="absolute top-3 left-3 z-40 px-3 py-1.5 rounded-full bg-zinc-950/95 hover:bg-violet-600 border border-zinc-700/80 text-white text-xs font-bold shadow-2xl flex items-center gap-1.5 cursor-grab active:cursor-grabbing select-none backdrop-blur-md transition-all hover:scale-105 active:scale-95"
            title="Clique e arraste com o mouse para mover livremente a imagem"
          >
            <GripVertical className="w-4 h-4 text-violet-400" />
            <span>Arrastar Imagem</span>
          </div>
        )}

        {/* ── BARRA DE CONTROLE DA MÍDIA (FLUTUA NO TOPO DA IMAGEM/VÍDEO) ── */}
        {isEditMode && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-zinc-950/95 text-white p-1 px-2.5 rounded-2xl shadow-2xl border border-zinc-700/80 backdrop-blur-xl animate-in fade-in duration-150 pointer-events-auto">

            {/* ⠿ Botão Arrastar Posição */}
            <div
              onMouseDown={handlePositionDragStart}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-sm cursor-grab active:cursor-grabbing"
              title="Clique e arraste para posicionar livremente a imagem"
            >
              <Move className="w-3.5 h-3.5" />
              <span>Arrastar</span>
            </div>

            {/* ↺ Resetar Posição */}
            {(currentOffset.x !== 0 || currentOffset.y !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setCurrentOffset({ x: 0, y: 0 });
                  onUpdate({ offset: { x: 0, y: 0 } });
                }}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Resetar posição original (centralizar)"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}

            {/* 🔄 Trocar Mídia */}
            <button
              type="button"
              onClick={() => {
                setModalMediaType(mediaType);
                if (mediaType === "video") {
                  const safeVid = videoUrl && !isImageExt(videoUrl) ? videoUrl : "";
                  setModalUrl(safeVid);
                  setModalEmbed(embedHtml || "");
                } else {
                  const safeImg = src && !isVideoExt(src) ? src : "";
                  setModalUrl(safeImg);
                  setModalEmbed("");
                }
                setActiveSourceTab("server");
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-bold transition-all shadow-sm"
              title="Trocar imagem ou vídeo (abrir galeria do servidor)"
            >
              {mediaType === "video" ? <Video className="w-3.5 h-3.5 text-fuchsia-400" /> : <Camera className="w-3.5 h-3.5 text-fuchsia-400" />}
              <span>Trocar</span>
            </button>

            {/* ⬅️ Alinhar Esquerda */}
            <button
              type="button"
              onClick={() => {
                setCurrentOffset({ x: 0, y: currentOffset.y });
                onUpdate({ align: "left", offset: { x: 0, y: currentOffset.y } });
              }}
              className={`p-1.5 rounded-xl transition-colors ${
                align === "left" ? "bg-zinc-800 text-violet-400" : "text-zinc-400 hover:text-white"
              }`}
              title="Alinhar à Esquerda"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>

            {/* ⏺️ Centralizar */}
            <button
              type="button"
              onClick={() => {
                setCurrentOffset({ x: 0, y: currentOffset.y });
                onUpdate({ align: "center", offset: { x: 0, y: currentOffset.y } });
              }}
              className={`p-1.5 rounded-xl transition-colors ${
                align === "center" ? "bg-zinc-800 text-violet-400" : "text-zinc-400 hover:text-white"
              }`}
              title="Centralizar na Página"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>

            {/* ➡️ Alinhar Direita */}
            <button
              type="button"
              onClick={() => {
                setCurrentOffset({ x: 0, y: currentOffset.y });
                onUpdate({ align: "right", offset: { x: 0, y: currentOffset.y } });
              }}
              className={`p-1.5 rounded-xl transition-colors ${
                align === "right" ? "bg-zinc-800 text-violet-400" : "text-zinc-400 hover:text-white"
              }`}
              title="Alinhar à Direita"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>

            {/* 📏 Indicador de Largura */}
            <div className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
              {currentWidth}px
            </div>

            {/* 🗑️ Excluir Mídia */}
            {onRemove && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Deseja realmente remover esta mídia?")) {
                    onRemove();
                  }
                }}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/20 transition-colors"
                title="Excluir Imagem / Vídeo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* ── CONTEÚDO DA MÍDIA (IMAGEM, VÍDEO OU CHILDREN) ── */}
        <div className="relative w-full rounded-[2.5rem] overflow-hidden">
          {children ? (
            children
          ) : src ? (
            <img
              src={src}
              alt={alt}
              className={`w-full h-auto object-cover rounded-[2.5rem] shadow-2xl border-4 border-white ${className}`}
            />
          ) : null}
        </div>

        {/* ── 📐 ALÇA DE REDIMENSIONAMENTO NA PONTA INFERIOR DIREITA ── */}
        {isEditMode && (
          <div
            onMouseDown={handleMouseDown}
            className="absolute -bottom-3 -right-3 w-8 h-8 rounded-full bg-violet-600 hover:bg-violet-500 text-white shadow-2xl border-2 border-white flex items-center justify-center cursor-nwse-resize z-40 hover:scale-125 active:scale-95 transition-transform"
            title="Arraste esta ponta para aumentar ou diminuir o tamanho da imagem"
          >
            <Maximize2 className="w-3.5 h-3.5 rotate-90" />
          </div>
        )}
      </div>

      {/* ── MODAL COMPLETO: BIBLIOTECA DO SERVIDOR & ALTERAR MÍDIA ── */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[9999999] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-zinc-200 flex flex-col max-h-[92vh] overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Header Fixo */}
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50 shrink-0">
              <div className="space-y-0.5">
                <h3 className="font-black text-base text-zinc-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-fuchsia-600" />
                  <span>Central de Mídias & Vídeos do Servidor</span>
                </h3>
                <p className="text-xs text-zinc-500 font-medium">
                  Selecione vídeos ou fotos já salvos no servidor, visualize a prévia ou envie novos arquivos.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-200/80 hover:bg-zinc-300 flex items-center justify-center text-zinc-600 transition-colors"
                title="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. Seleção de Tipo (Imagem vs Vídeo) */}
            {allowVideo && (
              <div className="px-6 pt-3 pb-2 shrink-0 bg-white">
                <div className="flex bg-zinc-100 p-1 rounded-2xl border border-zinc-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      setModalMediaType("video");
                      if (isImageExt(modalUrl) || !modalUrl) {
                        const safeVid = videoUrl && !isImageExt(videoUrl) ? videoUrl : "";
                        setModalUrl(safeVid);
                        setModalEmbed(embedHtml || "");
                      }
                      setActiveSourceTab("server");
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                      modalMediaType === "video"
                        ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-500/20"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Vídeo no Celular (3D) ({videoFilesCount} no servidor)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalMediaType("image");
                      if (isVideoExt(modalUrl) || !modalUrl) {
                        const safeImg = src && !isVideoExt(src) ? src : "";
                        setModalUrl(safeImg);
                        setModalEmbed("");
                      }
                      setActiveSourceTab("server");
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                      modalMediaType === "image"
                        ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-500/20"
                        : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Imagem / Foto ({imageFilesCount} no servidor)</span>
                  </button>
                </div>
              </div>
            )}

            {/* 3. Sub-Abas de Origem (Biblioteca do Servidor / Upload / Link Externo) */}
            <div className="px-6 pt-1 pb-3 shrink-0 flex items-center gap-2 border-b border-zinc-100">
              <button
                type="button"
                onClick={() => setActiveSourceTab("server")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeSourceTab === "server"
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>Biblioteca do Servidor ({modalMediaType === "video" ? videoFilesCount : imageFilesCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSourceTab("upload")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeSourceTab === "upload"
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-violet-400" />
                <span>Subir Novo Arquivo do PC</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSourceTab("link")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeSourceTab === "link"
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                <Link2 className="w-3.5 h-3.5 text-blue-400" />
                <span>URL / Embed Externo</span>
              </button>
            </div>

            {/* 4. Corpo com Rolagem */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">

              {/* ── ABA 1: BIBLIOTECA DO SERVIDOR ── */}
              {activeSourceTab === "server" && (
                <div className="space-y-4">
                  {/* Banner Explicativo de Onde os Arquivos Ficam Guardados */}
                  <div className="bg-gradient-to-r from-violet-950 via-purple-900 to-fuchsia-950 text-white rounded-2xl p-4 shadow-xl border border-violet-500/30">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-bold text-sm text-fuchsia-200">
                          <HardDrive className="w-4 h-4 text-fuchsia-400" />
                          <span>Onde estão seus vídeos no servidor:</span>
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed max-w-xl">
                          Seus arquivos ficam gravados na pasta <code className="bg-black/50 px-1.5 py-0.5 rounded text-fuchsia-300 font-mono text-[11px]">public/uploads/</code> do servidor.
                          Você pode assistir a prévia de qualquer um abaixo, trocar quando quiser ou limpar cópias antigas sem precisar reenviar do computador!
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={fetchServerMedias}
                          disabled={loadingMedias}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all"
                          title="Recarregar lista do servidor"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingMedias ? "animate-spin" : ""}`} />
                          <span>Atualizar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSourceTab("upload")}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir Outro</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Barra de Pesquisa de Arquivo */}
                  <div className="flex items-center gap-2 bg-zinc-100 rounded-xl px-3 py-2 border border-zinc-200">
                    <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                    <input
                      type="text"
                      value={mediaSearch}
                      onChange={(e) => setMediaSearch(e.target.value)}
                      placeholder={`Buscar ${modalMediaType === "video" ? "vídeos" : "imagens"} por nome ou formato...`}
                      className="w-full bg-transparent text-xs text-zinc-800 outline-none placeholder:text-zinc-400"
                    />
                    {mediaSearch && (
                      <button
                        type="button"
                        onClick={() => setMediaSearch("")}
                        className="text-zinc-400 hover:text-zinc-600 text-xs px-1"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Listagem de Mídias */}
                  {loadingMedias ? (
                    <div className="py-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-2">
                      <div className="w-8 h-8 border-3 border-violet-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-semibold">Carregando seus vídeos do servidor...</p>
                    </div>
                  ) : filteredMedias.length === 0 ? (
                    <div className="py-12 px-6 rounded-2xl border-2 border-dashed border-zinc-200 text-center space-y-3 bg-zinc-50/50">
                      <Film className="w-10 h-10 mx-auto text-zinc-300" />
                      <div>
                        <p className="text-sm font-bold text-zinc-800">
                          Nenhum {modalMediaType === "video" ? "vídeo" : "arquivo de imagem"} encontrado no servidor
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          {mediaSearch
                            ? "Nenhum arquivo corresponde à busca atual."
                            : "Suba o seu arquivo direto do computador clicando no botão abaixo."}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSourceTab("upload")}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-sm transition-all"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir Arquivo do Computador</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {filteredMedias.map((item) => {
                        const isSelected = modalUrl === item.url;
                        return (
                          <div
                            key={item.id || item.url}
                            className={`rounded-2xl border-2 p-3 transition-all flex flex-col justify-between gap-3 ${
                              isSelected
                                ? "border-violet-600 bg-violet-50/50 shadow-md ring-2 ring-violet-500/20"
                                : "border-zinc-200 hover:border-zinc-300 bg-white shadow-sm hover:shadow"
                            }`}
                          >
                            {/* Visualizador Mini Player (para Vídeo) ou Imagem */}
                            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center group/card">
                              {item.type === "video" ? (
                                <FastVideoPreview url={item.url} name={item.name} />
                              ) : (
                                <img
                                  src={item.url}
                                  alt={item.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              )}
                              {isSelected && (
                                <div className="absolute top-2 right-2 bg-violet-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 z-10 pointer-events-none">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>EM USO</span>
                                </div>
                              )}
                            </div>

                            {/* Informações detalhadas */}
                            <div className="space-y-1 text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-bold text-zinc-900 truncate block text-xs" title={item.name}>
                                  {item.name}
                                </span>
                                <span className="shrink-0 font-mono text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 font-bold border border-zinc-200">
                                  {formatBytes(item.size)}
                                </span>
                              </div>

                              <div className="text-[11px] text-zinc-500 flex items-center justify-between">
                                <span>Salvo: {formatDate(item.createdAt)}</span>
                                <span className="text-[10px] text-zinc-400 font-mono uppercase">{item.type}</span>
                              </div>

                              {/* Caminho no Servidor com Botão Copiar */}
                              <div className="flex items-center gap-1 text-[10px] text-zinc-500 font-mono bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1">
                                <span className="truncate flex-1" title={item.serverPath || item.url}>
                                  {item.serverPath || item.url}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyUrl(item.url)}
                                  className="text-zinc-500 hover:text-violet-600 p-0.5"
                                  title="Copiar URL do arquivo"
                                >
                                  {copiedUrl === item.url ? (
                                    <Check className="w-3 h-3 text-green-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Botões de Ação */}
                            <div className="flex items-center gap-2 pt-1 border-t border-zinc-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setModalUrl(item.url);
                                  if (item.type === "video") setModalEmbed("");
                                }}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                                  isSelected
                                    ? "bg-violet-600 text-white shadow-violet-500/20"
                                    : "bg-zinc-900 hover:bg-violet-600 text-white"
                                }`}
                              >
                                {isSelected ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Vídeo Selecionado</span>
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Usar este {modalMediaType === "video" ? "Vídeo" : "Arquivo"}</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteMedia(item)}
                                disabled={deletingId === item.id}
                                className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                title="Excluir arquivo do servidor"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ── ABA 2: ENVIAR DO COMPUTADOR ── */}
              {activeSourceTab === "upload" && (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-violet-300 bg-violet-50/50 rounded-3xl p-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center mx-auto">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-zinc-900">
                        {uploading ? "Enviando arquivo para o servidor..." : "Subir arquivo direto do seu computador"}
                      </p>
                      <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                        O arquivo será salvo com segurança na pasta <code className="bg-white px-1 py-0.5 rounded text-violet-700 font-mono text-[11px]">public/uploads</code> e ficará disponível permanentemente na sua biblioteca para trocar quando desejar.
                      </p>
                    </div>

                    <label className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-xs cursor-pointer hover:opacity-90 transition-opacity shadow-lg shadow-violet-500/25">
                      {uploading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Processando e salvando...</span>
                        </>
                      ) : (
                        <>
                          <FolderOpen className="w-4 h-4" />
                          <span>Escolher Arquivo do PC</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept={modalMediaType === "video" ? "video/*" : "image/*"}
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>

                    <p className="text-[11px] text-zinc-400">
                      Suporta: {modalMediaType === "video" ? "MP4, WEBM, MOV" : "JPG, PNG, WEBP, GIF"}
                    </p>
                  </div>
                </div>
              )}

              {/* ── ABA 3: LINK EXTERNO / EMBED ── */}
              {activeSourceTab === "link" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Cole a URL direta ({modalMediaType === "video" ? "YouTube, Vimeo ou .mp4 direto" : "Link da imagem"})
                    </label>
                    <input
                      type="text"
                      value={modalUrl}
                      onChange={(e) => setModalUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-violet-500 shadow-sm font-mono"
                    />
                  </div>

                  {modalMediaType === "video" && (
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Ou código Embed HTML (VTurb / PandaVideo / Iframe)
                      </label>
                      <textarea
                        rows={3}
                        value={modalEmbed}
                        onChange={(e) => setModalEmbed(e.target.value)}
                        placeholder="<iframe src='...'></iframe>"
                        className="w-full bg-zinc-900 text-zinc-100 font-mono text-xs border border-zinc-700 rounded-xl p-3 outline-none resize-none focus:border-violet-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. Footer Fixo */}
            <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50/80 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs truncate max-w-md">
                <span className="font-bold text-zinc-500 shrink-0">Mídia Escolhida:</span>
                {modalUrl ? (
                  <span
                    className={`font-mono font-semibold truncate px-2 py-0.5 rounded-lg text-[11px] ${
                      (modalMediaType === "video" && isImageExt(modalUrl)) || (modalMediaType === "image" && isVideoExt(modalUrl))
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-violet-100/70 text-violet-700"
                    }`}
                    title={modalUrl}
                  >
                    {modalUrl} {(modalMediaType === "video" && isImageExt(modalUrl)) ? "⚠️ (Imagem para vídeo)" : ""}
                  </span>
                ) : (
                  <span className="text-zinc-400 italic text-[11px]">Nenhuma mídia selecionada</span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-200/80 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleApplyModal}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-xs hover:opacity-95 shadow-md shadow-fuchsia-500/20 flex items-center gap-1.5 transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Aplicar Mídia</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
