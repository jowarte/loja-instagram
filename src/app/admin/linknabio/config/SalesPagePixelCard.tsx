"use client";

import React, { useState, useEffect } from "react";
import { Globe, Save, Check, Loader2 } from "lucide-react";
import {
  listSalesPagesAction,
  saveLandingPagePixelAction,
  SalesPageSummary,
} from "@/app/linknabio/pg/actions";

export function SalesPagePixelCard() {
  const [pages, setPages] = useState<SalesPageSummary[]>([]);
  const [selectedPageId, setSelectedPageId] = useState("default");
  const [pixelId, setPixelId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const loadPages = async (keepSelectedId?: string) => {
    setLoading(true);
    const res = await listSalesPagesAction();
    if (res.success && res.pages.length > 0) {
      setPages(res.pages);
      const targetId = keepSelectedId || selectedPageId || "default";
      const found = res.pages.find((p) => p.id === targetId) || res.pages[0];
      setSelectedPageId(found.id);
      setPixelId(found.facebookPixelId || "");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPages("default");
  }, []);

  const handleSelectPage = (newPageId: string) => {
    setSelectedPageId(newPageId);
    const found = pages.find((p) => p.id === newPageId);
    setPixelId(found?.facebookPixelId || "");
    setSaved(false);
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await saveLandingPagePixelAction(pixelId, selectedPageId);
      if (res.success) {
        setSaved(true);
        setPages((prev) =>
          prev.map((p) => (p.id === selectedPageId ? { ...p, facebookPixelId: pixelId.trim() } : p))
        );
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

  const currentPage = pages.find((p) => p.id === selectedPageId);

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 hover:border-blue-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-blue-500/10 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <Globe className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wider">
            {currentPage?.url || "Rastreamento /pg"}
          </span>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Facebook Pixel da Página (/biosite/pg)</h2>
        <p className="text-sm text-zinc-400 mb-4">
          Escolha a página de vendas (principal ou duplicada) e insira o ID do Pixel exclusivo dela.
        </p>

        {loading ? (
          <div className="py-4 flex items-center gap-2 text-zinc-500 text-xs">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Carregando configurações do Pixel...</span>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            {pages.length > 1 && (
              <div>
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">
                  Selecionar Página de Vendas
                </label>
                <select
                  value={selectedPageId}
                  onChange={(e) => handleSelectPage(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.url})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">
                ID do Facebook Pixel ({currentPage?.url || "/biosite/pg"})
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={pixelId}
                  onChange={(e) => setPixelId(e.target.value)}
                  placeholder="Ex: 123456789012345"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-600 font-mono outline-none transition-all"
                />
              </div>
            </div>

            {error && <p className="text-xs text-red-400 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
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
    </div>
  );
}
