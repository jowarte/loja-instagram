"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Sparkles,
  ArrowRight,
  X,
  CheckCircle2,
  Lock,
  Star,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { BioOnboardingConfig } from "@/lib/bioflow/onboardingConfig";

interface BioSiteLeadOverlaysProps {
  config: BioOnboardingConfig;
  slug: string;
  siteName: string;
  checkoutUrl: string;
  isFreeOrTrial: boolean;
}

export function BioSiteLeadOverlays({
  config,
  slug,
  siteName,
  checkoutUrl,
  isFreeOrTrial,
}: BioSiteLeadOverlaysProps) {
  const [showTopBanner, setShowTopBanner] = useState(true);
  const [isAgendaPopupOpen, setIsAgendaPopupOpen] = useState(false);
  const [isLoyaltyPopupOpen, setIsLoyaltyPopupOpen] = useState(false);

  if (!isFreeOrTrial) return null;

  const handleGoToCheckout = () => {
    window.location.href = checkoutUrl;
  };

  return (
    <>
      {/* ─── 1. BARRA SUPERIOR: FINALIZE SEU CADASTRO ──────────────── */}
      {config.showFinishRegistrationBanner !== false && showTopBanner && (
        <div className="fixed top-0 left-0 right-0 z-[9990] bg-gradient-to-r from-amber-600 via-pink-600 to-indigo-600 text-white px-3 py-2 text-xs font-bold shadow-lg flex items-center justify-between gap-2 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2 max-w-full overflow-hidden">
            <span className="flex h-2 w-2 relative flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
            </span>
            <span className="truncate text-[11px] sm:text-xs font-semibold">
              {config.finishRegistrationBannerText ||
                "⚠️ Seu Mini-Site está pronto! Finalize seu cadastro para começar a receber pedidos e clientes."}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleGoToCheckout}
              className="px-3 py-1 rounded-full bg-white text-zinc-950 hover:bg-amber-100 text-[10px] sm:text-xs font-black uppercase tracking-wide flex items-center gap-1 shadow-sm transition-transform active:scale-95"
            >
              <span>{config.finishRegistrationBannerBtnText || "Finalizar Compra / Ativar"}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setShowTopBanner(false)}
              className="text-white/80 hover:text-white p-1 rounded-md"
              title="Ocultar barra"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ─── 2. BARRA FLUTUANTE DE DEMONSTRAÇÃO NO RODAPÉ ──────────── */}
      {config.showFloatingLeadBar !== false && (
        <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-[9985] bg-zinc-950/95 border border-pink-500/40 rounded-2xl p-3 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center flex-shrink-0 text-pink-400">
              <Lock className="w-4 h-4" />
            </div>
            <div className="truncate">
              <p className="text-[11px] font-bold text-white truncate">
                {config.floatingLeadBarText || "Mini-site em modo demonstração"}
              </p>
              <p className="text-[10px] text-zinc-400">
                Ative todas as ferramentas 24h
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoToCheckout}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white font-black text-xs uppercase flex-shrink-0 shadow-lg shadow-pink-500/25 transition-transform active:scale-95"
          >
            {config.floatingLeadBarBtnText || "Ativar Agora"}
          </button>
        </div>
      )}

      {/* ─── 3. POP-UP EXCLUSIVO DA AGENDA (DOPAMINA / CONVERSÃO) ───── */}
      {isAgendaPopupOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-zinc-950 border border-fuchsia-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-white">
            <button
              type="button"
              onClick={() => setIsAgendaPopupOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 pt-2">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-fuchsia-600/30 to-amber-500/30 border border-fuchsia-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                <CalendarDays className="w-7 h-7" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider">
                ⚡ MÁQUINA DE AGENDAMENTO 24H
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">
                {config.agendaPopupTitle || "Finalize sua compra para começar a lotar a sua agenda"}
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                {config.agendaPopupDescription ||
                  "Desbloqueie o sistema de agendamento automático 24h integrado ao seu WhatsApp e receba agendamentos no piloto automático, mesmo enquanto dorme."}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span className="text-zinc-200 font-medium">Agendamento automático 24h sem você precisar responder</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span className="text-zinc-200 font-medium">Lembretes automáticos no WhatsApp que reduzem faltas a zero</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span className="text-zinc-200 font-medium">Integrado diretamente ao seu catálogo de serviços</span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleGoToCheckout}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-indigo-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-pink-500/25 flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <span>{config.agendaPopupBtnText || "Quero Lotar Minha Agenda (Ir para o Checkout)"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsAgendaPopupOpen(false)}
                className="w-full py-2 text-zinc-500 hover:text-zinc-300 text-[11px] font-bold text-center"
              >
                Voltar e continuar explorando o site
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 4. POP-UP DO CLUBE DE FIDELIDADE ───────────────────────── */}
      {isLoyaltyPopupOpen && (
        <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-zinc-950 border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-white">
            <button
              type="button"
              onClick={() => setIsLoyaltyPopupOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 pt-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                <Star className="w-7 h-7" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider">
                🎁 CLUBE DE FIDELIDADE DIGITAL
              </span>
              <h3 className="text-lg sm:text-xl font-black text-white">
                {config.loyaltyPopupTitle || "Desbloqueie o Clube de Fidelidade Digital"}
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                {config.loyaltyPopupDescription ||
                  "Crie cartões de fidelidade digitais com selos automáticos e transforme clientes avulsos em clientes fiéis que compram todo mês."}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleGoToCheckout}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <span>{config.loyaltyPopupBtnText || "Ativar Clube no Checkout"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsLoyaltyPopupOpen(false)}
                className="w-full py-2 text-zinc-500 hover:text-zinc-300 text-[11px] font-bold text-center"
              >
                Voltar e continuar explorando o site
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Chamada Persuasiva que aponta para a Agenda (exibida acima do botão de agendar horários)
 */
export function AgendaLeadCallout({
  text,
  onClick,
}: {
  text?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mb-2 p-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 border border-amber-500/40 hover:border-amber-400 text-left transition-all hover:scale-[1.01] active:scale-[0.99] group shadow-md"
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-500 group-hover:text-black transition-colors">
          <CalendarDays className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
            👉 RECURSO AUTOMÁTICO
          </span>
          <p className="text-xs font-bold text-white leading-tight">
            {text || "Marque seus horários na sua agenda e comece a lotar sua agenda..."}
          </p>
        </div>
        <div className="text-[10px] font-black uppercase px-2 py-1 rounded-md bg-amber-500 text-black shadow-sm flex-shrink-0 flex items-center gap-1">
          <span>Ver Como</span>
          <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </button>
  );
}
