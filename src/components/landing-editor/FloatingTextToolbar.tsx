"use client";

import React, { useState } from "react";
import {
  AlignLeft, AlignCenter, AlignRight, Bold, Type, Palette,
  Minus, Plus, Check, Sparkles, X, Move, RotateCcw
} from "lucide-react";

export interface TextStyle {
  color?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
  offset?: { x: number; y: number };
}

interface FloatingTextToolbarProps {
  style: TextStyle;
  onChangeStyle: (newStyle: TextStyle) => void;
  onClose: () => void;
  onDragStart?: (e: React.MouseEvent) => void;
  onResetPosition?: (e: React.MouseEvent) => void;
  position?: { top: number; left: number };
}

const FONT_OPTIONS = [
  { label: "Padrão (Inter)", value: "Inter, sans-serif" },
  { label: "Poppins (Moderna)", value: "'Poppins', sans-serif" },
  { label: "Outfit (Tech / SaaS)", value: "'Outfit', sans-serif" },
  { label: "Montserrat (Forte)", value: "'Montserrat', sans-serif" },
  { label: "Roboto (Clean)", value: "'Roboto', sans-serif" },
  { label: "Playfair (Elegante)", value: "'Playfair Display', serif" },
];

const PRESET_COLORS = [
  "#ffffff", // Branco
  "#09090b", // Preto
  "#7c3aed", // Roxo / Violet
  "#d946ef", // Fuchsia
  "#ec4899", // Rosa
  "#3b82f6", // Azul
  "#06b6d4", // Ciano
  "#10b981", // Verde
  "#f59e0b", // Laranja / Ouro
  "#ef4444", // Vermelho
  "#71717a", // Cinza
];

export function FloatingTextToolbar({
  style,
  onChangeStyle,
  onClose,
  onDragStart,
  onResetPosition,
}: FloatingTextToolbarProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);

  const currentSize = parseInt(style.fontSize || "16", 10) || 16;

  const handleSizeChange = (delta: number) => {
    const newSize = Math.max(10, Math.min(96, currentSize + delta));
    onChangeStyle({ ...style, fontSize: `${newSize}px` });
  };

  const handleWeightToggle = () => {
    const isBold = style.fontWeight === "bold" || style.fontWeight === "700" || style.fontWeight === "900";
    onChangeStyle({ ...style, fontWeight: isBold ? "normal" : "bold" });
  };

  const hasOffset = Boolean(style.offset && (style.offset.x !== 0 || style.offset.y !== 0));

  return (
    <div
      className="absolute -top-14 left-1/2 -translate-x-1/2 z-[999999] flex items-center gap-1.5 bg-zinc-950/95 text-white p-1.5 px-2.5 rounded-2xl shadow-2xl border border-zinc-700/80 backdrop-blur-xl animate-in zoom-in-95 duration-150 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* ⠿ Botão Arrastar Posição do Texto */}
      {onDragStart && (
        <div
          onMouseDown={onDragStart}
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-sm cursor-grab active:cursor-grabbing select-none"
          title="Clique e arraste com o mouse para mover livremente este texto"
        >
          <Move className="w-3.5 h-3.5 text-violet-200" />
          <span className="text-[11px]">Arrastar</span>
        </div>
      )}

      {/* ↺ Resetar Posição */}
      {hasOffset && onResetPosition && (
        <button
          type="button"
          onClick={onResetPosition}
          className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          title="Resetar posição original"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}

      {/* 🔤 Seletor de Fonte */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowFontPicker(!showFontPicker);
            setShowColorPicker(false);
          }}
          className="flex items-center gap-1 px-2 py-1 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-xs font-bold text-zinc-200 transition-colors"
          title="Alterar Família da Fonte"
        >
          <Type className="w-3.5 h-3.5 text-violet-400" />
          <span className="max-w-[70px] truncate text-[11px]">
            {FONT_OPTIONS.find((f) => f.value === style.fontFamily)?.label.split(" ")[0] || "Fonte"}
          </span>
        </button>

        {showFontPicker && (
          <div className="absolute top-9 left-0 w-44 bg-zinc-900 border border-zinc-700 rounded-2xl p-1.5 shadow-2xl space-y-0.5 z-50 animate-in fade-in duration-150">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  onChangeStyle({ ...style, fontFamily: f.value });
                  setShowFontPicker(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                  style.fontFamily === f.value ? "bg-violet-600 text-white" : "text-zinc-300 hover:bg-zinc-800"
                }`}
                style={{ fontFamily: f.value }}
              >
                <span>{f.label}</span>
                {style.fontFamily === f.value && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 📏 Tamanho do Texto */}
      <div className="flex items-center bg-zinc-900 rounded-xl px-1 border border-zinc-800">
        <button
          type="button"
          onClick={() => handleSizeChange(-2)}
          className="p-1 hover:text-violet-400 transition-colors"
          title="Diminuir tamanho da fonte"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-[11px] font-mono px-1 font-bold min-w-[28px] text-center text-zinc-300">
          {currentSize}
        </span>
        <button
          type="button"
          onClick={() => handleSizeChange(2)}
          className="p-1 hover:text-violet-400 transition-colors"
          title="Aumentar tamanho da fonte"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* 🖋️ Negrito */}
      <button
        type="button"
        onClick={handleWeightToggle}
        className={`p-1.5 rounded-xl text-xs font-bold transition-colors ${
          style.fontWeight === "bold" || style.fontWeight === "700" || style.fontWeight === "900"
            ? "bg-violet-600 text-white"
            : "hover:bg-zinc-800 text-zinc-300"
        }`}
        title="Alternar Negrito"
      >
        <Bold className="w-3.5 h-3.5" />
      </button>

      {/* 🎨 Seletor de Cor */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setShowColorPicker(!showColorPicker);
            setShowFontPicker(false);
          }}
          className="flex items-center gap-1 p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 transition-colors"
          title="Escolher Cor do Texto"
        >
          <div
            className="w-4 h-4 rounded-full border border-white/60 shadow-sm transition-transform hover:scale-110"
            style={{ backgroundColor: style.color || "#ffffff" }}
          />
        </button>

        {showColorPicker && (
          <div className="absolute top-9 left-1/2 -translate-x-1/2 w-48 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 shadow-2xl space-y-2 z-50 animate-in fade-in duration-150">
            <div className="grid grid-cols-6 gap-1.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    onChangeStyle({ ...style, color: c });
                    setShowColorPicker(false);
                  }}
                  className={`w-5 h-5 rounded-full border hover:scale-125 transition-transform ${
                    c === "#ffffff" ? "border-white ring-1 ring-zinc-400" : "border-zinc-700"
                  }`}
                  style={{ backgroundColor: c }}
                  title={c === "#ffffff" ? "Branco" : c === "#09090b" ? "Preto" : c}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-zinc-800">
              <input
                type="color"
                value={style.color || "#ffffff"}
                onChange={(e) => onChangeStyle({ ...style, color: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="text-[10px] text-zinc-400 font-mono">{style.color || "#ffffff"}</span>
            </div>
          </div>
        )}
      </div>

      {/* 📐 Alinhamento */}
      <div className="flex items-center gap-0.5 bg-zinc-900 rounded-xl p-0.5 border border-zinc-800">
        <button
          type="button"
          onClick={() => onChangeStyle({ ...style, textAlign: "left" })}
          className={`p-1 rounded-lg transition-colors ${
            style.textAlign === "left" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
          }`}
          title="Alinhar à Esquerda"
        >
          <AlignLeft className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={() => onChangeStyle({ ...style, textAlign: "center" })}
          className={`p-1 rounded-lg transition-colors ${
            style.textAlign === "center" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
          }`}
          title="Centralizar Texto"
        >
          <AlignCenter className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={() => onChangeStyle({ ...style, textAlign: "right" })}
          className={`p-1 rounded-lg transition-colors ${
            style.textAlign === "right" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
          }`}
          title="Alinhar à Direita"
        >
          <AlignRight className="w-3 h-3" />
        </button>
      </div>

      {/* Fechar */}
      <button
        type="button"
        onClick={onClose}
        className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors ml-1"
        title="Fechar barra de formatação"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
