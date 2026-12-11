"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { X, ArrowRight, MessageCircle, Clock, Sparkles, Star, Lock } from "lucide-react";

export interface ClientBioSitePopupProps {
  slug: string;
  siteName: string;
  userEmail?: string;
  config: {
    enablePopup?: boolean;
    popupTitle?: string;
    popupDescription?: string;
    popupBadgeText?: string;
    popupMediaType?: "none" | "image" | "video";
    popupMediaUrl?: string;
    checkoutButtonText?: string;
    checkoutUrl?: string;
    checkoutButtons?: {
      id: string;
      text: string;
      subtext?: string;
      url: string;
      isHighlighted?: boolean;
      badgeText?: string;
      styleType?: "annual_gold" | "primary" | "secondary" | "outline";
    }[];
    enableWhatsappSupport?: boolean;
    whatsappSupportNumber?: string;
    whatsappSupportText?: string;
    enableCountdown?: boolean;
    countdownMinutes?: number;
    initialDelaySeconds?: number;
    closeButtonDelaySeconds?: number;
    allowClosePopup?: boolean;
    reopenAfterCloseSeconds?: number;
    enableFloatingPromoBar?: boolean;
    floatingPromoButtonText?: string;
  };
  forceOpen?: boolean;
  isWelcome?: boolean;
  externalOpenTrigger?: number;
}

export function ClientBioSitePopup({
  slug,
  siteName,
  userEmail = "",
  config,
  forceOpen = false,
  isWelcome = false,
  externalOpenTrigger = 0,
}: ClientBioSitePopupProps) {
  // Se o pop-up estiver desativado na configuração e não for forceOpen/isWelcome, não renderiza
  if (config.enablePopup === false && !forceOpen && !isWelcome) {
    return null;
  }

  const initialDelay =
    forceOpen || isWelcome ? 0 : Math.max(0, Number(config.initialDelaySeconds || 0));
  const closeWaitConfig =
    config.allowClosePopup === false
      ? 999999
      : Math.max(0, Number(config.closeButtonDelaySeconds ?? 5));
  const allowClose = config.allowClosePopup !== false;
  const reopenSeconds = Math.max(0, Number(config.reopenAfterCloseSeconds ?? 60));

  const [isOpen, setIsOpen] = useState(initialDelay === 0);
  const [closeWaitRemaining, setCloseWaitRemaining] = useState(closeWaitConfig);
  const [countdownSeconds, setCountdownSeconds] = useState(
    (config.countdownMinutes || 15) * 60
  );

  const fireConfetti = () => {
    try {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"],
      });
    } catch {}
  };

  // Delay inicial para abrir o pop-up
  useEffect(() => {
    if (initialDelay > 0 && !forceOpen && !isWelcome) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        setCloseWaitRemaining(closeWaitConfig);
      }, initialDelay * 1000);
      return () => clearTimeout(timer);
    }
  }, [initialDelay, forceOpen, isWelcome, closeWaitConfig]);

  // Dispara confetes quando vem do cadastro (welcome)
  useEffect(() => {
    if (isWelcome && isOpen) {
      fireConfetti();
    }
  }, [isWelcome]);

  // Reabre quando acionado externamente (ex: troca de aba no editor)
  useEffect(() => {
    if (externalOpenTrigger > 0 && !isOpen) {
      setIsOpen(true);
      setCloseWaitRemaining(closeWaitConfig);
    }
  }, [externalOpenTrigger]);

  // Contador regressivo para liberar o botão "X" (tempo de permanência obrigatório)
  useEffect(() => {
    if (!isOpen || !allowClose || closeWaitRemaining <= 0) return;
    const interval = setInterval(() => {
      setCloseWaitRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, allowClose, closeWaitRemaining]);

  // Contador de reabertura automática após fechar no "X"
  useEffect(() => {
    if (isOpen || reopenSeconds <= 0) return;
    const reopenTimer = setTimeout(() => {
      setIsOpen(true);
      setCloseWaitRemaining(closeWaitConfig);
    }, reopenSeconds * 1000);
    return () => clearTimeout(reopenTimer);
  }, [isOpen, reopenSeconds, closeWaitConfig]);

  // Efeito do Contador de Escassez
  useEffect(() => {
    if (!config.enableCountdown) return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [config.enableCountdown]);

  const formatCountdown = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleClose = () => {
    if (!allowClose || closeWaitRemaining > 0) return;
    setIsOpen(false);
  };

  const handleReopenManual = () => {
    setIsOpen(true);
    setCloseWaitRemaining(0); // Se clicou manualmente para ver oferta, já deixa fechar quando quiser
  };

  // Prepara a lista de botões (de 1 a 4 botões)
  const buttonsToRender =
    config.checkoutButtons && config.checkoutButtons.length > 0
      ? config.checkoutButtons.slice(0, 4)
      : [
          {
            id: "btn-default",
            text: config.checkoutButtonText || "Publicar meu Mini-Site",
            subtext: "",
            url: config.checkoutUrl || "/biosite/planos",
            isHighlighted: true,
            badgeText: "MAIS VENDIDO",
            styleType: "primary" as const,
          },
        ];

  const buildCheckoutUrl = (rawUrl: string) => {
    const cleanUrl = rawUrl?.trim() || "/biosite/planos";
    const sep = cleanUrl.includes("?") ? "&" : "?";
    const params = new URLSearchParams();
    if (slug) params.set("slug", slug);
    if (userEmail) params.set("email", userEmail);
    const qs = params.toString();
    return qs ? `${cleanUrl}${sep}${qs}` : cleanUrl;
  };

  const trackInitiateCheckout = (buttonLabel: string) => {
    try {
      const w = window as any;
      if (w.fbq) {
        w.fbq("track", "InitiateCheckout", {
          content_name: buttonLabel || "Plano Mini-Site",
        });
      }
    } catch {}
  };

  return (
    <>
      {/* Botão flutuante para reabrir caso o usuário tenha fechado pelo "X" */}
      {!isOpen && config.enableFloatingPromoBar !== false && (
        <button
          type="button"
          onClick={handleReopenManual}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 text-white text-xs font-black shadow-2xl shadow-fuchsia-500/40 hover:scale-105 active:scale-95 transition-all border border-white/20 animate-bounce"
          title="Ver oferta de ativação do Mini-Site"
        >
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{config.floatingPromoButtonText || "🔥 Finalizar Compra / Publicar Site"}</span>
          {config.enableCountdown && (
            <span className="px-2 py-0.5 rounded-full bg-black/30 text-amber-300 font-mono text-[11px]">
              {formatCountdown(countdownSeconds)}
            </span>
          )}
        </button>
      )}

      {/* Modal Pop-up Principal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300">
          <div className="relative w-full max-w-lg max-h-[92vh] my-auto flex flex-col bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-950 border-2 border-fuchsia-500/40 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 text-center shadow-[0_0_80px_rgba(217,70,239,0.35)] overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Botão X ou Contador de Permanência Obrigatória no topo superior direito */}
            {allowClose && (
              <div className="absolute top-3.5 right-3.5 z-20">
                {closeWaitRemaining > 0 ? (
                  <div
                    className="px-2.5 py-1 rounded-full bg-zinc-900/95 text-zinc-400 text-[11px] font-bold flex items-center gap-1.5 border border-zinc-700/80 shadow-lg select-none"
                    title={`Aguarde ${closeWaitRemaining}s para fechar`}
                  >
                    <Clock className="w-3 h-3 text-fuchsia-400 animate-spin" />
                    <span>{closeWaitRemaining}s</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-8 h-8 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-all border border-zinc-700/60 shadow-lg hover:scale-105"
                    title="Fechar pop-up (X)"
                    aria-label="Fechar pop-up"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Conteúdo rolável interno */}
            <div className="overflow-y-auto pr-1 -mr-1 space-y-3.5 sm:space-y-4 max-h-full py-1">
              {/* Badge de Destaque Superior */}
              {config.popupBadgeText && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-300 text-[10px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-fuchsia-400" />
                  <span>{config.popupBadgeText}</span>
                </div>
              )}

              {/* Mídia do Anúncio (Imagem ou Vídeo) ou Ícone Celebrativo */}
              {config.popupMediaType === "image" && config.popupMediaUrl ? (
                <div className="w-full rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 max-h-48 flex items-center justify-center">
                  <img
                    src={config.popupMediaUrl}
                    alt="Oferta"
                    className="w-full h-full object-cover max-h-48"
                  />
                </div>
              ) : config.popupMediaType === "video" && config.popupMediaUrl ? (
                <div className="w-full rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video">
                  {config.popupMediaUrl.includes("youtube.com") ||
                  config.popupMediaUrl.includes("youtu.be") ||
                  config.popupMediaUrl.includes("vimeo.com") ? (
                    <iframe
                      src={config.popupMediaUrl}
                      className="w-full h-full border-0"
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                      title="Vídeo da Oferta"
                    />
                  ) : (
                    <video
                      src={config.popupMediaUrl}
                      controls
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ) : (
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-fuchsia-600 via-pink-600 to-amber-500 p-0.5 mx-auto shadow-lg shadow-fuchsia-500/30 shrink-0">
                  <div className="w-full h-full bg-zinc-950 rounded-[14px] sm:rounded-[22px] flex items-center justify-center text-2xl sm:text-3xl">
                    🎉
                  </div>
                </div>
              )}

              {/* Textos Principais */}
              <div className="space-y-1.5 sm:space-y-2">
                <h2 className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-100 to-zinc-300 leading-snug">
                  {config.popupTitle || "🎉 PARABÉNS! Sua máquina de vendas está pronta!"}
                </h2>
                <p className="text-zinc-300 text-xs sm:text-sm font-medium leading-relaxed max-w-md mx-auto">
                  {config.popupDescription ||
                    "Agora você pode captar clientes de forma automática e faturar mais todo mês, mesmo enquanto dorme."}
                </p>
              </div>

              {/* Contador de Escassez */}
              {config.enableCountdown && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  <span>
                    Seu link exclusivo está reservado por:{" "}
                    <span className="font-mono text-sm font-black text-amber-300">
                      {formatCountdown(countdownSeconds)}
                    </span>
                  </span>
                </div>
              )}

              {/* Botões de Ação */}
              <div className="space-y-2.5 pt-1">
                {buttonsToRender.map((btn, index) => {
                  const url = buildCheckoutUrl(btn.url);
                  const styleType = btn.styleType || (btn.isHighlighted ? "primary" : "secondary");
                  const showBadge = Boolean(btn.isHighlighted || btn.badgeText);
                  const badgeLabel =
                    btn.badgeText || (styleType === "annual_gold" ? "MELHOR VALOR" : "MAIS VENDIDO");

                  if (styleType === "annual_gold") {
                    return (
                      <div key={btn.id || index} className="relative w-full pt-1.5">
                        {showBadge && (
                          <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-950 text-amber-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-xl border border-amber-400/80">
                            <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                            <span>{badgeLabel}</span>
                          </div>
                        )}
                        <a
                          href={url}
                          onClick={() => trackInitiateCheckout(btn.text || "Assinar Plano Anual")}
                          className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-zinc-950 font-black shadow-lg shadow-amber-500/25 ring-2 ring-amber-300/90 hover:scale-[1.01] hover:shadow-amber-500/40"
                        >
                          <div className="flex flex-col text-left">
                            <span className="text-xs sm:text-sm font-black tracking-tight text-zinc-950 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 fill-zinc-950 text-zinc-950 shrink-0" />
                              <span>{btn.text || "Assinar Plano Anual"}</span>
                            </span>
                            {btn.subtext && (
                              <span className="text-[10px] sm:text-[11px] font-bold text-zinc-900/85 mt-0.5">
                                {btn.subtext}
                              </span>
                            )}
                          </div>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-950/15 flex items-center justify-center text-zinc-950 shrink-0 group-hover:translate-x-1 group-hover:bg-zinc-950 group-hover:text-amber-300 transition-all">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </a>
                      </div>
                    );
                  }

                  if (styleType === "primary") {
                    return (
                      <div key={btn.id || index} className="relative w-full pt-1.5">
                        {showBadge && (
                          <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-lg shadow-amber-500/30 border border-amber-300">
                            <Sparkles className="w-3 h-3 fill-black text-black" />
                            <span>{badgeLabel}</span>
                          </div>
                        )}
                        <a
                          href={url}
                          onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                          className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 hover:opacity-95 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-fuchsia-500/30 ring-2 ring-fuchsia-400/50 hover:scale-[1.01]"
                        >
                          <div className="flex flex-col text-left">
                            <span className="text-xs sm:text-sm font-black text-white">
                              {btn.text || `Opção ${index + 1}`}
                            </span>
                            {btn.subtext && (
                              <span className="text-[10px] sm:text-[11px] font-medium text-pink-100/90 mt-0.5">
                                {btn.subtext}
                              </span>
                            )}
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                        </a>
                      </div>
                    );
                  }

                  if (styleType === "outline") {
                    return (
                      <div key={btn.id || index} className="relative w-full pt-1.5">
                        {showBadge && (
                          <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[9px] font-black uppercase tracking-wider border border-zinc-700">
                            <span>{badgeLabel}</span>
                          </div>
                        )}
                        <a
                          href={url}
                          onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                          className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-transparent hover:bg-zinc-850/50 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium text-xs sm:text-sm hover:scale-[1.01]"
                        >
                          <div className="flex flex-col text-left">
                            <span className="text-xs sm:text-sm font-medium">
                              {btn.text || `Opção ${index + 1}`}
                            </span>
                            {btn.subtext && (
                              <span className="text-[10px] text-zinc-500 mt-0.5">{btn.subtext}</span>
                            )}
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-1 transition-transform" />
                        </a>
                      </div>
                    );
                  }

                  // Default: secondary
                  return (
                    <div key={btn.id || index} className="relative w-full pt-1.5">
                      {showBadge && (
                        <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[9px] font-black uppercase tracking-wider border border-zinc-700">
                          <span>{badgeLabel}</span>
                        </div>
                      )}
                      <a
                        href={url}
                        onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                        className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-zinc-900/90 hover:bg-zinc-850 border border-zinc-700/80 hover:border-zinc-500 text-zinc-200 hover:text-white font-bold text-xs sm:text-sm shadow-md hover:scale-[1.01]"
                      >
                        <div className="flex flex-col text-left">
                          <span className="text-xs sm:text-sm font-bold text-zinc-200 group-hover:text-white">
                            {btn.text || `Opção ${index + 1}`}
                          </span>
                          {btn.subtext && (
                            <span className="text-[10px] sm:text-[11px] font-medium text-zinc-400 mt-0.5">
                              {btn.subtext}
                            </span>
                          )}
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-zinc-400 group-hover:text-white group-hover:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  );
                })}

                {/* Botão 2: Falar no WhatsApp com o Suporte */}
                {config.enableWhatsappSupport !== false &&
                  Boolean(config.whatsappSupportNumber?.trim()) && (
                    <a
                      href={`https://wa.me/${(config.whatsappSupportNumber || "").replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Olá! Estou no painel do meu mini-site (${siteName}) no Bio Flow e gostaria de tirar uma dúvida para finalizar minha assinatura. (Link: /biosite/${slug})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{config.whatsappSupportText || "Tirar dúvidas no WhatsApp"}</span>
                    </a>
                  )}

                {/* Botão 3: Fechar e Explorar o Painel / Mini-Site */}
                {allowClose && (
                  <button
                    type="button"
                    disabled={closeWaitRemaining > 0}
                    onClick={handleClose}
                    className={`w-full text-center text-xs font-semibold transition-colors pt-1 pb-0.5 ${
                      closeWaitRemaining > 0
                        ? "text-zinc-600 cursor-not-allowed"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {closeWaitRemaining > 0
                      ? `⏳ Aguarde ${closeWaitRemaining}s para explorar o painel primeiro`
                      : "👁️ Quero explorar meu painel do Bio Site primeiro"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
