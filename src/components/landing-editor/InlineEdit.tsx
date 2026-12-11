"use client";

import React, { useState, useRef, useEffect } from "react";
import { Camera, Edit2, Upload, Video, Image as ImageIcon, X, Check, Smartphone, Trash2, GripVertical, Move, Sparkles, Plus, RotateCcw } from "lucide-react";
import { FloatingTextToolbar, TextStyle } from "./FloatingTextToolbar";

interface InlineTextProps {
  value: string | undefined;
  onChange?: (newValue: string) => void;
  onDelete?: () => void;
  isEditMode: boolean;
  className?: string;
  placeholder?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  style?: TextStyle;
  onStyleChange?: (newStyle: TextStyle) => void;
  allowDrag?: boolean;
}

const EMPTY_STYLE: TextStyle = {};

function getContrastInputBg(color?: string): string {
  if (!color) return "bg-zinc-950/95 border-violet-500";
  if (color.startsWith("#")) {
    const hex = color.replace("#", "");
    const fullHex = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const r = parseInt(fullHex.substring(0, 2), 16) || 0;
    const g = parseInt(fullHex.substring(2, 4), 16) || 0;
    const b = parseInt(fullHex.substring(4, 6), 16) || 0;
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    if (brightness > 140) {
      return "bg-zinc-950/95 border-violet-500";
    }
    return "bg-white/95 border-violet-500";
  }
  return "bg-zinc-950/95 border-violet-500";
}

export function InlineText({
  value = "",
  onChange,
  onDelete,
  isEditMode,
  className = "",
  placeholder = "Clique para editar...",
  as: Component = "span",
  style = EMPTY_STYLE,
  onStyleChange,
  allowDrag = true,
}: InlineTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);
  const [text, setText] = useState(value);
  const [currentStyle, setCurrentStyle] = useState<TextStyle>(style);
  const [isDraggingPosition, setIsDraggingPosition] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>(
    style?.offset || { x: 0, y: 0 }
  );

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (style) {
      setCurrentStyle((prev) => {
        if (
          prev.color === style.color &&
          prev.fontSize === style.fontSize &&
          prev.fontFamily === style.fontFamily &&
          prev.fontWeight === style.fontWeight &&
          prev.textAlign === style.textAlign &&
          prev.offset?.x === style.offset?.x &&
          prev.offset?.y === style.offset?.y
        ) {
          return prev;
        }
        return { ...prev, ...style };
      });
      if (style.offset) {
        setDragOffset(style.offset);
      }
    }
  }, [
    style?.color,
    style?.fontSize,
    style?.fontFamily,
    style?.fontWeight,
    style?.textAlign,
    style?.offset?.x,
    style?.offset?.y,
  ]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  // Se não estiver em modo de edição, renderiza estático com as formatações gravadas
  if (!isEditMode) {
    if (!value) return null;

    return (
      <Component
        className={className}
        style={{
          color: currentStyle.color,
          fontSize: currentStyle.fontSize,
          fontFamily: currentStyle.fontFamily,
          fontWeight: currentStyle.fontWeight,
          textAlign: currentStyle.textAlign,
          transform: currentStyle.offset?.x || currentStyle.offset?.y
            ? `translate(${currentStyle.offset.x}px, ${currentStyle.offset.y}px)`
            : undefined,
        }}
      >
        {value}
      </Component>
    );
  }

  const handleBlur = () => {
    setIsEditing(false);
    if (text !== value) {
      onChange?.(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && Component !== "p") {
      e.preventDefault();
      handleBlur();
    } else if (e.key === "Escape") {
      setText(value);
      setIsEditing(false);
      setShowToolbar(false);
    }
  };

  const handleStyleUpdate = (newStyle: TextStyle) => {
    setCurrentStyle(newStyle);
    onStyleChange?.(newStyle);
  };

  const handleDeleteText = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (onDelete) {
      onDelete();
    }
    onChange?.("");
    setText("");
    setIsEditing(false);
    setShowToolbar(false);
  };

  // Arraste livre de texto por mouse
  const handlePositionDragStart = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const initialOffsetX = dragOffset.x;
    const initialOffsetY = dragOffset.y;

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
      setDragOffset({ x: finalX, y: finalY });
    };

    const onMouseUp = () => {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      setIsDraggingPosition(false);
      const newStyle: TextStyle = {
        ...currentStyle,
        offset: { x: finalX, y: finalY },
      };
      setCurrentStyle(newStyle);
      onStyleChange?.(newStyle);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const handleResetPosition = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newStyle: TextStyle = {
      ...currentStyle,
      offset: { x: 0, y: 0 },
    };
    setCurrentStyle(newStyle);
    setDragOffset({ x: 0, y: 0 });
    onStyleChange?.(newStyle);
  };

  // Se o valor estiver vazio e não estiver editando, mostra um botão discreto de adicionar texto
  if (!value && !isEditing && isEditMode) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsEditing(true);
          setShowToolbar(true);
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-violet-400/70 text-violet-600 bg-violet-50/90 hover:bg-violet-100 hover:border-violet-500 text-xs font-semibold transition-all my-1 group/add-text shadow-sm"
        title="Clique para adicionar texto a este campo"
      >
        <Plus className="w-3.5 h-3.5 text-violet-500 group-hover/add-text:scale-110 transition-transform" />
        <span>+ Adicionar texto</span>
      </button>
    );
  }

  const inlineStyles: React.CSSProperties = {
    color: currentStyle.color,
    fontSize: currentStyle.fontSize,
    fontFamily: currentStyle.fontFamily,
    fontWeight: currentStyle.fontWeight,
    textAlign: currentStyle.textAlign,
  };

  const contrastBg = getContrastInputBg(currentStyle.color);

  return (
    <span
      ref={wrapperRef}
      style={{
        transform: dragOffset.x || dragOffset.y ? `translate(${dragOffset.x}px, ${dragOffset.y}px)` : undefined,
        transition: isDraggingPosition ? "none" : "transform 0.15s ease",
      }}
      className={`relative inline-block max-w-full group/inline-wrapper`}
    >
      {/* ── BARRA FLUTUANTE DE FORMATAÇÃO DE TEXTO ── */}
      {showToolbar && (
        <FloatingTextToolbar
          style={currentStyle}
          onChangeStyle={handleStyleUpdate}
          onClose={() => setShowToolbar(false)}
          onDragStart={allowDrag ? handlePositionDragStart : undefined}
          onResetPosition={handleResetPosition}
        />
      )}

      {/* ── MINI CONTROLES HOVER DE TEXTO: ARRASTAR, RESETAR & EXCLUIR ── */}
      {isEditMode && !isEditing && (
        <span
          className="absolute -top-8 left-0 transition-opacity z-30 flex items-center gap-1 bg-zinc-950/95 text-white p-1 rounded-xl shadow-2xl border border-zinc-700/80 text-[10px] pointer-events-auto opacity-0 group-hover/inline-wrapper:opacity-100 backdrop-blur-md select-none"
        >
          {allowDrag && (
            <div
              onMouseDown={handlePositionDragStart}
              className="p-1 px-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-white font-bold flex items-center gap-1 cursor-grab active:cursor-grabbing select-none"
              title="Clique e arraste com o mouse para mover livremente este texto"
            >
              <Move className="w-3 h-3 text-violet-200" />
              <span>Arrastar</span>
            </div>
          )}

          {(dragOffset.x !== 0 || dragOffset.y !== 0) && (
            <button
              type="button"
              onClick={handleResetPosition}
              className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              title="Resetar posição original"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={handleDeleteText}
              className="p-1 hover:bg-red-600 rounded-lg text-red-300 hover:text-white flex items-center gap-1 transition-colors"
              title="Excluir este texto"
            >
              <Trash2 className="w-3 h-3" />
              <span>Excluir</span>
            </button>
          )}
        </span>
      )}

      {isEditing ? (
        Component === "p" || (text && text.length > 80) ? (
          <textarea
            ref={inputRef as any}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              ...inlineStyles,
              color: currentStyle.color || "inherit",
            }}
            className={`w-full ${contrastBg} border-2 rounded-xl p-2.5 outline-none shadow-2xl resize-none ${className}`}
            rows={3}
          />
        ) : (
          <input
            ref={inputRef as any}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              ...inlineStyles,
              color: currentStyle.color || "inherit",
            }}
            className={`${contrastBg} border-2 rounded-lg px-2.5 py-1 outline-none shadow-2xl ${className}`}
          />
        )
      ) : (
        <Component
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
            setShowToolbar(true);
          }}
          style={inlineStyles}
          className={`relative cursor-pointer group/inline rounded-lg transition-all duration-150 hover:bg-violet-500/10 hover:outline-2 hover:outline-dashed hover:outline-violet-400 p-0.5 ${className}`}
          title="Clique para editar o texto"
        >
          {value || <span className="opacity-40 italic">{placeholder}</span>}
          <span className="inline-block opacity-0 group-hover/inline:opacity-100 ml-1.5 align-middle transition-opacity">
            <Edit2 className="w-3.5 h-3.5 inline text-violet-500" />
          </span>
        </Component>
      )}
    </span>
  );
}

// ─── Inline Image / Media Quick Picker ────────────────────────
interface InlineMediaPickerProps {
  currentUrl?: string;
  mediaType?: "image" | "video";
  onUpdate: (data: { mediaType?: "image" | "video"; url: string; videoType?: "upload" | "url" | "embed"; embedHtml?: string }) => void;
  isEditMode: boolean;
  children: React.ReactNode;
  allowVideo?: boolean;
}

export function InlineMediaPicker({
  currentUrl,
  mediaType = "image",
  onUpdate,
  isEditMode,
  children,
  allowVideo = false,
}: InlineMediaPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<"image" | "video">(mediaType);
  const [url, setUrl] = useState(currentUrl || "");
  const [embedHtml, setEmbedHtml] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setSelectedType(mediaType);
    setUrl(currentUrl || "");
  }, [mediaType, currentUrl]);

  if (!isEditMode) {
    return <>{children}</>;
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
        setUrl(json.url);
        onUpdate({
          mediaType: selectedType,
          url: json.url,
          videoType: "upload",
        });
        setIsOpen(false);
      } else {
        alert("Erro no upload: " + (json.error || "Tente novamente."));
      }
    } catch {
      alert("Erro ao enviar arquivo.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveUrl = () => {
    if (selectedType === "video" && embedHtml) {
      onUpdate({
        mediaType: "video",
        url: url,
        videoType: "embed",
        embedHtml,
      });
    } else {
      onUpdate({
        mediaType: selectedType,
        url,
        videoType: selectedType === "video" ? "url" : undefined,
      });
    }
    setIsOpen(false);
  };

  return (
    <div className="relative group/media inline-block w-full">
      {children}

      {/* Botão de Troca Rápida no Hover */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center rounded-[3rem] z-30 cursor-pointer pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-zinc-900 font-bold text-xs shadow-2xl hover:scale-105 active:scale-95 transition-all border border-zinc-200"
        >
          {allowVideo ? (
            <>
              <Video className="w-4 h-4 text-fuchsia-600" />
              <span>Trocar Imagem ou Vídeo</span>
            </>
          ) : (
            <>
              <Camera className="w-4 h-4 text-violet-600" />
              <span>Trocar Imagem</span>
            </>
          )}
        </button>
      </div>

      {/* Modal Rápido de Alteração de Mídia */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-zinc-200 p-6 space-y-5 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h3 className="font-black text-base text-zinc-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-fuchsia-600" />
                Alterar Mídia do Bloco
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {allowVideo && (
              <div className="flex bg-zinc-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setSelectedType("image")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    selectedType === "image" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Foto / Imagem Mockup</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType("video")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    selectedType === "video" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-fuchsia-600" />
                  <span>Vídeo no Celular</span>
                </button>
              </div>
            )}

            {/* Opção 1: Upload do PC */}
            <div className="border-2 border-dashed border-violet-200 bg-violet-50/40 rounded-2xl p-5 text-center space-y-2">
              <Upload className="w-7 h-7 mx-auto text-violet-600" />
              <p className="font-bold text-xs text-zinc-800">
                {uploading ? "Enviando arquivo..." : "Subir arquivo direto do computador"}
              </p>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs cursor-pointer hover:bg-violet-700 transition-colors shadow-sm">
                <span>{uploading ? "Carregando..." : "Escolher Arquivo do PC"}</span>
                <input
                  type="file"
                  accept={selectedType === "video" ? "video/*" : "image/*"}
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {/* Opção 2: URL ou Link */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Ou cole a URL da Mídia ({selectedType === "video" ? "YouTube, Vimeo ou .mp4" : "Link da Imagem"})
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-violet-500 shadow-sm"
              />
            </div>

            {/* Opção 3: Embed (se for vídeo) */}
            {selectedType === "video" && (
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Ou código Embed HTML (VTurb / PandaVideo / Iframe)
                </label>
                <textarea
                  rows={3}
                  value={embedHtml}
                  onChange={(e) => setEmbedHtml(e.target.value)}
                  placeholder="<iframe src='...'></iframe>"
                  className="w-full bg-zinc-900 text-zinc-100 font-mono text-xs border border-zinc-700 rounded-xl p-3 outline-none resize-none focus:border-violet-500"
                />
              </div>
            )}

            {/* Ações */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveUrl}
                className="px-5 py-2 rounded-xl bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 shadow-sm flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Aplicar Mídia</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
