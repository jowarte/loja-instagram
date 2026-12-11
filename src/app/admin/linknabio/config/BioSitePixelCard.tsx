"use client";

import React, { useState, useEffect } from "react";
import { Globe, Save, Check, Loader2, ExternalLink } from "lucide-react";
import { getBioSitePixelAction, saveBioSitePixelAction } from "../actions";

export function BioSitePixelCard() {
  const [pixelId, setPixelId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getBioSitePixelAction().then((res) => {
      if (res.success && res.pixelId) {
        setPixelId(res.pixelId);
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await saveBioSitePixelAction(pixelId);
      if (res.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(res.error || "Erro ao salvar Pixel");
      }
    } catch (err: any) {
      setError(err.message || "Erro inesperado");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 hover:border-violet-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-violet-500/10 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
            <Globe className="w-6 h-6 text-violet-400" />
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase tracking-wider">
            Rastreamento /biosite
          </span>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Facebook Pixel da Página (/biosite)</h2>
        <p className="text-sm text-zinc-400 mb-4">
          Insira o ID do seu Pixel para rastrear visitas, acessos e conversões na página principal do Construtor de Mini-sites (/biosite).
        </p>

        {loading ? (
          <div className="py-4 flex items-center gap-2 text-zinc-500 text-xs">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Carregando configurações do Pixel...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">
                ID do Facebook Pixel
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={pixelId}
                  onChange={(e) => setPixelId(e.target.value)}
                  placeholder="Ex: 1116856220833635"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-600 font-mono outline-none transition-all"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : saved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Pixel Salvo com Sucesso!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Salvar ID do Pixel</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <div className="pt-4 mt-4 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
        <span>Dispara PageView no carregamento</span>
        <a
          href="/biosite"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-violet-400 hover:text-violet-300 font-bold transition-colors"
        >
          <span>Ver /biosite</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
