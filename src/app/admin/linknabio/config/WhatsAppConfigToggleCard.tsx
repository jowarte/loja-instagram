"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle, CheckCircle2, XCircle, Loader2, Zap } from "lucide-react";
import { getGlobalWhatsAppConfigAction, toggleGlobalWhatsAppConfigAction } from "./actions";

export function WhatsAppConfigToggleCard() {
  const [enabled, setEnabled] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);

  useEffect(() => {
    loadStatus();
  }, []);

  async function loadStatus() {
    setLoading(true);
    const res = await getGlobalWhatsAppConfigAction();
    if (res.success) {
      setEnabled(res.enabled);
    }
    setLoading(false);
  }

  async function handleToggle() {
    setUpdating(true);
    const nextState = !enabled;
    const res = await toggleGlobalWhatsAppConfigAction(nextState);
    if (res.success) {
      setEnabled(nextState);
    }
    setUpdating(false);
  }

  return (
    <div className={`rounded-3xl p-6 transition-all border shadow-xl flex flex-col justify-between h-full ${
      enabled 
        ? "bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-950 border-emerald-500/30 hover:border-emerald-500/50" 
        : "bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 border-zinc-800 hover:border-zinc-700"
    }`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-colors ${
            enabled ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-zinc-800 border-zinc-700 text-zinc-500"
          }`}>
            <MessageCircle className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
              enabled 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"
            }`}>
              {enabled ? "Módulo Ativo" : "Módulo Oculto"}
            </span>
          </div>
        </div>

        <h2 className="text-xl font-black text-white mb-2 flex items-center gap-2">
          Automação de WhatsApp
        </h2>

        <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
          Ative ou desative o módulo do WhatsApp. Quando desabilitado, as opções de envio e QR code na lateral, leads e agenda ficam completamente ocultas.
        </p>
      </div>

      <div className="pt-4 border-t border-zinc-800/60 flex items-center justify-between gap-4 mt-auto">
        <div className="flex items-center gap-2">
          {enabled ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Visível nos painéis</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-bold">
              <XCircle className="w-4 h-4" />
              <span>Ocultado em todo o app</span>
            </div>
          )}
        </div>

        <button
          onClick={handleToggle}
          disabled={loading || updating}
          className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            enabled ? "bg-emerald-500" : "bg-zinc-700"
          } ${updating ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <span className="sr-only">Habilitar WhatsApp</span>
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
              enabled ? "translate-x-7" : "translate-x-0"
            }`}
          >
            {updating && <Loader2 className="w-3.5 h-3.5 text-zinc-900 animate-spin" />}
          </span>
        </button>
      </div>
    </div>
  );
}
