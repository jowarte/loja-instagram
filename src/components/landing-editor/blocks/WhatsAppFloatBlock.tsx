"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { WhatsAppFloatBlockData } from "@/lib/bioflow/landingPageTypes";

interface WhatsAppFloatBlockProps {
  data: WhatsAppFloatBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<WhatsAppFloatBlockData>) => void;
}

export function WhatsAppFloatBlock({ data, isEditMode = false }: WhatsAppFloatBlockProps) {
  const {
    phone = "",
    message = "Olá! Vim pela página e gostaria de mais informações.",
    label = "Fale conosco",
    position = "right",
    color = "#25D366",
    showLabel = true,
    pulse = true,
    appendRef = true,
  } = data;

  const buildHref = () => {
    const digits = (phone || "").replace(/\D/g, "");
    let text = message;
    if (appendRef && typeof window !== "undefined") {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) text += ` (Indicação: ${ref})`;
    }
    return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : "#";
  };

  const button = (
    <a
      href={isEditMode ? "#" : buildHref()}
      onClick={(e) => isEditMode && e.preventDefault()}
      target={isEditMode ? undefined : "_blank"}
      rel="noopener noreferrer"
      style={{ backgroundColor: color }}
      className="relative inline-flex items-center gap-2.5 px-4 py-3.5 rounded-full text-white font-bold text-sm shadow-2xl hover:scale-105 transition-transform"
    >
      {pulse && <span style={{ backgroundColor: color }} className="absolute inset-0 rounded-full opacity-40 animate-ping" />}
      <MessageCircle className="relative w-6 h-6" />
      {showLabel && label && <span className="relative pr-1">{label}</span>}
    </a>
  );

  // No editor: mostra um aviso + prévia do botão (sem ficar flutuando por cima do conteúdo)
  if (isEditMode) {
    return (
      <section className="py-8 px-4 bg-emerald-50 border-y border-dashed border-emerald-300">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-sm font-black text-emerald-700">💬 Botão flutuante do WhatsApp</p>
            <p className="text-xs text-emerald-700/70">
              Fica fixo no canto {position === "left" ? "inferior esquerdo" : "inferior direito"} da página pública.
              {!phone && " ⚠️ Defina o número em “Configurar”."}
            </p>
          </div>
          {button}
        </div>
      </section>
    );
  }

  return (
    <div
      style={{ position: "fixed", bottom: 20, [position === "left" ? "left" : "right"]: 20, zIndex: 9990 }}
    >
      {button}
    </div>
  );
}

