"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Check, Sparkles, HelpCircle } from "lucide-react";
import {
  POPULAR_ICONS_CATALOG,
  BioIcon,
  PopularIconItem,
  BRAND_COLORS,
} from "./BioIcon";

interface IconPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentIcon?: string;
  buttonType?: string;
  onSelectIcon: (iconName: string) => void;
}

const CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "social", label: "Redes Sociais" },
  { id: "contact", label: "Contato" },
  { id: "commerce", label: "Vendas / Loja" },
  { id: "actions", label: "Ações" },
  { id: "general", label: "Geral" },
] as const;

export function IconPickerModal({
  isOpen,
  onClose,
  currentIcon = "",
  buttonType = "custom",
  onSelectIcon,
}: IconPickerModalProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showColored, setShowColored] = useState(true);
  const [customInput, setCustomInput] = useState(currentIcon);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return POPULAR_ICONS_CATALOG.filter((item) => {
      const matchCat = selectedCategory === "all" || item.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory]);

  if (!isOpen) return null;

  function handleChoose(iconId: string) {
    onSelectIcon(iconId);
    onClose();
  }

  function handleApplyCustom() {
    if (customInput.trim()) {
      onSelectIcon(customInput.trim());
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl border border-zinc-200 overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-600 shadow-sm">
              <BioIcon type={buttonType} icon={customInput || currentIcon} size={22} colored={showColored} />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 leading-tight">Escolher Ícone</h3>
              <p className="text-xs text-zinc-500">Selecione um ícone com cores oficiais da marca</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Ícones Coloridos */}
            <div className="flex items-center gap-1 bg-zinc-200/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setShowColored(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  showColored
                    ? "bg-white text-violet-700 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                🎨 Coloridos
              </button>
              <button
                type="button"
                onClick={() => setShowColored(false)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  !showColored
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                ⚪ Monocromático
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Categories */}
        <div className="p-4 border-b border-zinc-100 space-y-3 bg-white">
          {/* Search bar */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ícone (ex: instagram, whatsapp, carrinho, estrela, telefone)..."
              className="w-full bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-violet-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 shadow-inner font-semibold"
              autoFocus
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 text-zinc-400 hover:text-zinc-600 text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Icons Grid */}
        <div className="flex-1 overflow-y-auto p-4 min-h-[260px] max-h-[380px]">
          {filteredIcons.length === 0 ? (
            <div className="text-center py-10">
              <Sparkles className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-600">Nenhum ícone encontrado para &quot;{search}&quot;</p>
              <p className="text-xs text-zinc-400 mt-1">
                Você pode usar o campo abaixo para digitar qualquer nome de ícone do Lucide!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {filteredIcons.map((item) => {
                const isSelected =
                  (currentIcon && currentIcon.toLowerCase() === item.id.toLowerCase()) ||
                  (!currentIcon && buttonType.toLowerCase() === item.id.toLowerCase());

                const rawKey = item.id.toLowerCase().trim();
                const cleanKey = rawKey.replace(/[-_\s]+/g, "");
                const brandColor = showColored ? (BRAND_COLORS[rawKey] || BRAND_COLORS[cleanKey] || "#6366f1") : undefined;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleChoose(item.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center group ${
                      isSelected
                        ? "bg-violet-50 border-violet-400 text-violet-700 shadow-md ring-2 ring-violet-400/40"
                        : "bg-white hover:bg-zinc-50/80 border-zinc-200 hover:border-violet-300 text-zinc-700 hover:text-violet-600 shadow-xs"
                    }`}
                  >
                    <div 
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110 shadow-xs ${
                        isSelected 
                          ? "bg-violet-100 text-violet-700" 
                          : "bg-zinc-100 text-zinc-700 group-hover:bg-violet-100"
                      }`}
                      style={brandColor ? {
                        backgroundColor: `${brandColor}18`,
                        border: `1px solid ${brandColor}33`,
                      } : undefined}
                    >
                      <BioIcon icon={item.id} type={item.id} size={24} colored={showColored} />
                    </div>
                    <span className="text-[11px] font-black leading-tight line-clamp-1 truncate w-full px-1">
                      {item.name.split("/")[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Custom icon text input fallback */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50/80 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-zinc-600 flex items-center gap-1">
                Nome personalizado (Lucide)
              </label>
              <span className="text-[10px] text-zinc-400">ex: ShoppingCart, Sparkles, Heart</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white border border-zinc-300 flex items-center justify-center text-zinc-700 flex-shrink-0">
                <BioIcon icon={customInput || "Zap"} className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="ex: Star, Phone, Camera..."
                className="flex-1 bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-1.5 text-xs text-zinc-900 outline-none shadow-sm placeholder:text-zinc-400"
              />
            </div>
          </div>
          <button
            onClick={handleApplyCustom}
            disabled={!customInput.trim()}
            className="w-full sm:w-auto bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm self-end"
          >
            Aplicar
          </button>
        </div>
      </motion.div>
    </div>
  );
}
