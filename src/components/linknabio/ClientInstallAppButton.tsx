"use client";

import { useEffect, useState } from "react";
import { Smartphone, X, Share, PlusSquare } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface ClientInstallAppButtonProps {
  siteName: string;
  primaryColor?: string | null;
  textColor?: string | null;
  logoUrl?: string | null;
}

export function ClientInstallAppButton({
  siteName,
  primaryColor,
  textColor,
  logoUrl,
}: ClientInstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (isStandalone) return null;

  const accent = primaryColor || "#16a34a";

  async function handleInstallClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowInstructions(true);
  }

  return (
    <>
      <div className="mt-6 w-full flex justify-center">
        <button
          type="button"
          onClick={handleInstallClick}
          style={{
            borderColor: `${accent}40`,
            color: textColor || "#111827",
          }}
          className="flex items-center gap-2.5 rounded-2xl border bg-white/80 px-4 py-2.5 text-xs font-bold shadow-sm backdrop-blur-sm transition hover:scale-[1.02] active:scale-[0.98]"
        >
          {logoUrl ? (
            <img src={logoUrl} alt="" className="h-6 w-6 rounded-lg object-cover" />
          ) : (
            <span
              style={{ backgroundColor: accent }}
              className="flex h-6 w-6 items-center justify-center rounded-lg text-white"
            >
              <Smartphone className="h-3.5 w-3.5" />
            </span>
          )}
          <span>Baixar App {siteName} no celular</span>
        </button>
      </div>

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowInstructions(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              aria-label="Fechar"
              className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              {logoUrl ? (
                <img src={logoUrl} alt={siteName} className="h-12 w-12 rounded-2xl object-cover border border-zinc-200" />
              ) : (
                <div
                  style={{ backgroundColor: accent }}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-white"
                >
                  <Smartphone className="h-6 w-6" />
                </div>
              )}
              <div>
                <h3 className="text-base font-black leading-tight">Instalar App {siteName}</h3>
                <p className="text-xs text-zinc-500">Acesse a loja direto da tela do celular</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 text-xs text-zinc-700">
              <div className="flex items-start gap-2.5 rounded-xl bg-zinc-50 p-3">
                <Share className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <p>
                  <strong>1.</strong> No navegador do celular, toque no botão{" "}
                  <strong>Compartilhar</strong> (iPhone) ou nos <strong>3 pontinhos (⋮)</strong> (Android).
                </p>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-zinc-50 p-3">
                <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>
                  <strong>2.</strong> Escolha <strong>&ldquo;Adicionar à Tela de Início&rdquo;</strong> ou{" "}
                  <strong>&ldquo;Instalar aplicativo&rdquo;</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              style={{ backgroundColor: accent }}
              className="mt-5 w-full rounded-xl py-2.5 text-xs font-extrabold text-white"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
