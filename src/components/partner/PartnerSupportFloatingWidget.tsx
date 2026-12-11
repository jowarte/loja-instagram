"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle, X, Headphones, Sparkles, ExternalLink } from "lucide-react";
import { usePathname } from "next/navigation";
import { getClientPartnerSupportWidgetDataAction } from "@/app/parceiro/actions";

export function PartnerSupportFloatingWidget() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<{
    showWidget: boolean;
    whatsappNumber?: string;
    consultantName?: string;
    welcomeMessage?: string;
  } | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function checkPartnerSupport() {
      try {
        const res = await getClientPartnerSupportWidgetDataAction();
        if (res && res.showWidget) {
          setData(res);
        }
      } catch (e) {
        // Silencioso se não houver parceiro
      }
    }
    checkPartnerSupport();
  }, [pathname]);

  if (!mounted || !data || !data.showWidget || dismissed) {
    return null;
  }

  // Não renderiza em páginas públicas de autenticação, login de parceiro ou rotas de checkout externo
  if (
    pathname?.startsWith("/mine-app") ||
    pathname?.startsWith("/mineapp") ||
    pathname?.startsWith("/parceiro/") ||
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/cadastro") ||
    pathname === "/"
  ) {
    return null;
  }

  const cleanPhone = (data.whatsappNumber || "").replace(/\D/g, "");
  const defaultText =
    data.welcomeMessage ||
    `Olá ${data.consultantName || "Consultor"}! Sou cliente cadastrado pelo seu link no Noé Flow e gostaria de tirar uma dúvida sobre a plataforma.`;

  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(defaultText)}`;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
      {/* Balão de Dica Expandido (opcional) */}
      {expanded && (
        <div className="bg-zinc-900 border border-fuchsia-500/40 rounded-2xl p-4 shadow-2xl max-w-xs w-full space-y-3 animate-in fade-in slide-in-from-bottom-2 text-white text-xs">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="font-black text-fuchsia-400 text-[10px] uppercase tracking-wider flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5" />
              <span>Seu Consultor Parceiro</span>
            </span>
            <button
              onClick={() => setExpanded(false)}
              className="text-zinc-400 hover:text-white p-0.5 rounded-lg"
            >
              ✕
            </button>
          </div>
          <p className="text-zinc-300 leading-relaxed text-[11px]">
            Precisa de ajuda para configurar suas páginas, conectar seu WhatsApp ou montar seus robôs? Fale diretamente com <strong>{data.consultantName || "seu consultor"}</strong>!
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chamar no WhatsApp</span>
          </a>
        </div>
      )}

      {/* Botão Flutuante Principal */}
      <div className="flex items-center gap-2">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setExpanded(true)}
          className="group flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs px-4 py-3 rounded-full shadow-2xl shadow-emerald-950/60 transition-all hover:scale-105 border border-emerald-400/40"
          title={`Falar com ${data.consultantName || "Consultor Parceiro"}`}
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
          <span className="hidden sm:inline">
            Suporte Parceiro: {data.consultantName ? data.consultantName.split(" ")[0] : "WhatsApp"}
          </span>
          <span className="sm:hidden">Suporte</span>
        </a>

        <button
          onClick={() => setDismissed(true)}
          className="w-6 h-6 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center text-[10px] transition-all"
          title="Ocultar botão"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

