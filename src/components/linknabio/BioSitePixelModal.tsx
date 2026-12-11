"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Globe, Check, Loader2, Save, ExternalLink, Activity, Info
} from "lucide-react";
import { saveBioSitePixelAction } from "@/app/admin/linknabio/actions";

interface BioSitePixelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPixelId: string;
  onSaved: (pixelId: string) => void;
}

export function BioSitePixelModal({
  isOpen,
  onClose,
  currentPixelId,
  onSaved,
}: BioSitePixelModalProps) {
  const [mounted, setMounted] = useState(false);
  const [pixelId, setPixelId] = useState(currentPixelId || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setPixelId(currentPixelId || "");
  }, [currentPixelId]);

  if (!isOpen || !mounted) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await saveBioSitePixelAction(pixelId);
      if (res.success) {
        setSaved(true);
        onSaved(res.pixelId || "");
        setTimeout(() => {
          setSaved(false);
          onClose();
        }, 1500);
      } else {
        setError(res.error || "Erro ao salvar Pixel");
      }
    } catch (err: any) {
      setError(err.message || "Erro inesperado ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const isActive = Boolean(pixelId && pixelId.trim());

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-7 shadow-2xl z-10 space-y-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-zinc-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600/20 to-blue-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white">Facebook Pixel (/biosite)</h3>
                  {isActive ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Ativo
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400">
                      Inativo
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">Rastreamento de acessos no Construtor de Mini-sites</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-zinc-500 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-black text-zinc-300 uppercase tracking-widest mb-1.5">
                ID do Facebook Pixel
              </label>
              <input
                type="text"
                value={pixelId}
                onChange={(e) => setPixelId(e.target.value)}
                placeholder="Ex: 1116856220833635"
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 font-mono outline-none transition-colors"
                autoFocus
              />
              <p className="text-[11px] text-zinc-500 mt-1.5">
                Cole o identificador numérico gerado no seu Gerenciador de Eventos da Meta.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold">
                {error}
              </div>
            )}

            {/* Info Box */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 space-y-2 text-xs text-zinc-300">
              <div className="flex items-center gap-2 text-violet-400 font-bold">
                <Activity className="w-4 h-4" />
                <span>O que é rastreado automaticamente?</span>
              </div>
              <p className="text-zinc-400 leading-relaxed text-[11px]">
                Ao salvar, a tag do Meta Pixel é injetada nesta página <span className="text-white font-mono">/biosite</span>, disparando o evento <span className="text-white font-mono">PageView</span> para acompanhar o tráfego dos seus anúncios e campanhas.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <a
                href="/biosite/config"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors py-2"
              >
                <span>Abrir Painel de Integrações</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
              </a>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer w-full sm:w-auto"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-violet-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer w-full sm:w-auto"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : saved ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Salvo com Sucesso!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Salvar Pixel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
