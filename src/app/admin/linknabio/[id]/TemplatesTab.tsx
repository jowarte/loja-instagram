"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, ShoppingBag, Link2 } from "lucide-react";
import {
  BIO_TEMPLATES,
  STORE_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type BioSiteTemplate,
  type TemplateCategory,
  getCategoryDefaults,
} from "@/lib/bioflow/bio-templates";
import type { BioButton, BioSiteData, CatalogGroup } from "@/lib/bioflow/types";

interface TemplatesTabProps {
  site: BioSiteData;
  onApply: (partial: Partial<BioSiteData>) => void;
  onNavigateTab?: (tab: any) => void;
}

function TemplateMiniPreview({ template }: { template: BioSiteTemplate }) {
  if (template.templateType === "store") {
    const items = (template.catalogGroups?.[0]?.items || []).slice(0, 3);
    const st = template.storeSettings || {};
    return (
      <div className="w-full aspect-[9/14] rounded-xl overflow-hidden flex flex-col bg-white border border-zinc-200 p-2 justify-between text-zinc-900">
        {/* Mini App Header */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" style={{ color: template.primaryColor }} />
            <p className="text-[8px] font-black truncate">{template.name.split("—")[0]}</p>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 text-[6px] text-white font-black flex items-center justify-center">2</span>
        </div>
        {/* Search + Pills */}
        <div className="h-3.5 rounded-full bg-zinc-100 px-1.5 flex items-center text-[6px] text-zinc-400">Buscar produtos...</div>
        {/* Mini Banner */}
        <div className="rounded-lg p-1.5 flex items-center justify-between gap-1" style={{ background: "linear-gradient(135deg, #e5f9b8 0%, #b5ea5c 100%)" }}>
          <div className="space-y-0.5">
            <p className="text-[6px] font-black text-emerald-950 leading-none">{st.bannerTitle || "OFERTA DA"}</p>
            <span className="inline-block px-1 py-0.2 rounded text-[6px] font-black text-white" style={{ backgroundColor: template.primaryColor }}>
              {st.bannerBadge || "SEMANA"}
            </span>
          </div>
          {st.bannerImageUrl && <img src={st.bannerImageUrl} alt="" className="w-8 h-8 rounded object-cover" />}
        </div>
        {/* 3 Mini Product Cards */}
        <div className="grid grid-cols-3 gap-1">
          {items.map((item, idx) => (
            <div key={idx} className="rounded-md border border-zinc-200 p-1 flex flex-col justify-between bg-white">
              <div className="w-full aspect-square rounded bg-zinc-50 overflow-hidden mb-0.5">
                {item.mediaUrl && <img src={item.mediaUrl} alt="" className="w-full h-full object-cover" />}
              </div>
              <p className="text-[6px] font-bold truncate text-zinc-800">{item.title}</p>
              <p className="text-[6px] font-black" style={{ color: template.primaryColor }}>{item.price}</p>
              <div className="mt-0.5 w-full py-0.5 rounded-full text-[5px] font-black text-white text-center" style={{ backgroundColor: template.primaryColor }}>
                + Adicionar
              </div>
            </div>
          ))}
        </div>
        {/* Mini Bottom Nav */}
        <div className="border-t border-zinc-100 pt-1 grid grid-cols-5 text-[5px] text-center text-zinc-400 font-bold">
          <span style={{ color: template.primaryColor }}>Início</span>
          <span>Categ.</span>
          <span>Favor.</span>
          <span>Pedidos</span>
          <span>Perfil</span>
        </div>
      </div>
    );
  }

  // We'll render a true miniature representation of the site
  return (
    <div
      className="w-full aspect-[9/14] rounded-xl overflow-hidden flex flex-col relative border border-zinc-200"
      style={{ backgroundColor: template.bgColor }}
    >
      {/* Cover / Thumbnail */}
      <div className="w-full h-[35%] relative flex-shrink-0">
        {template.thumbnailUrl ? (
          <img src={template.thumbnailUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${template.primaryColor}88, ${template.primaryColor}22)` }} />
        )}
      </div>

      {/* Logo */}
      <div className="relative -mt-5 mb-1 flex justify-center z-10 flex-shrink-0">
        <div
          className={`w-10 h-10 border-2 overflow-hidden ${template.logoShape === 'square' ? 'rounded-lg' : 'rounded-full'}`}
          style={{ borderColor: template.bgColor, backgroundColor: template.primaryColor + '33' }}
        >
          <div className="w-full h-full flex items-center justify-center text-sm font-black" style={{ color: template.primaryColor }}>
            {template.name[0]}
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center px-2 mb-3">
        <p className="text-[10px] font-bold truncate leading-tight" style={{ color: template.textColor, fontFamily: template.font }}>
          {template.name}
        </p>
      </div>

      {/* Buttons Preview */}
      <div className="px-3 flex flex-col gap-1.5 overflow-hidden flex-1 pb-2">
        {template.buttons.filter(b => b.display === "full").slice(0, 4).map((btn, idx) => {
          const bg = btn.bgColor && btn.bgColor !== 'padrão' ? btn.bgColor : template.primaryColor;
          const tc = btn.textColor && btn.textColor !== 'padrão' ? btn.textColor : '#fff';
          return (
            <div
              key={idx}
              className="w-full h-6 rounded-md flex items-center px-2 flex-shrink-0 shadow-sm"
              style={{ backgroundColor: bg }}
            >
              <div className="w-10 h-1.5 rounded-full opacity-80" style={{ backgroundColor: tc }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TemplatesTab({ site, onApply, onNavigateTab }: TemplatesTabProps) {
  const [templateMode, setTemplateMode] = useState<"buttons" | "store">("store");
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>("Todos");
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const sourceList = templateMode === "store" ? STORE_TEMPLATES : BIO_TEMPLATES;
  const filtered =
    activeCategory === "Todos"
      ? sourceList
      : sourceList.filter((t) => t.category === activeCategory);

  function handleApply(template: BioSiteTemplate) {
    if (confirmId !== template.id) {
      setConfirmId(template.id);
      return;
    }

    // Gerar botões com IDs únicos
    const newButtons: BioButton[] = template.buttons.map((b, i) => ({
      ...b,
      id: crypto.randomUUID(),
      order: i,
      // Preservar URLs de botões existentes do mesmo tipo
      url:
        site.buttons.find((existing) => existing.type === b.type)?.url ||
        b.url,
    }));

    let nextCatalogGroups: CatalogGroup[] = [];
    let defaultServices: any[] = [];

    if (template.catalogGroups && template.catalogGroups.length > 0) {
      nextCatalogGroups = template.catalogGroups.map((g) => ({
        ...g,
        id: crypto.randomUUID(),
        items: g.items.map((it) => ({ ...it, id: crypto.randomUUID() })),
      }));
    } else {
      const defaults = getCategoryDefaults(template.category, site.businessName || template.name);
      nextCatalogGroups = defaults.catalogGroups;
      defaultServices = defaults.services;
    }

    onApply({
      primaryColor: template.primaryColor,
      textColor: template.textColor,
      bgColor: template.bgColor,
      font: template.font,
      logoShape: template.logoShape,
      ...(template.slogan ? { description: template.slogan } : {}),
      ...(template.storeSettings ? { storeSettings: template.storeSettings } : {}),
      buttons: newButtons,
      catalogGroups: nextCatalogGroups,
      defaultServices,
      ...(template.templateType === "store" ? { agendaVisible: false } : {}),
    } as any);

    setAppliedId(template.id);
    setConfirmId(null);
    setTimeout(() => setAppliedId(null), 2500);
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-black text-zinc-900">Templates prontos</h3>
        <p className="text-xs text-zinc-500 mt-1">
          Ao aplicar um template de <strong>Loja</strong>, ele já vem com <strong>banner no topo + 5 a 6 produtos de exemplo</strong> prontos para você só trocar pelos seus.
        </p>
      </div>

      {/* Guia Passo a Passo para trocar os itens do template */}
      {templateMode === "store" && (
        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-black text-emerald-900 uppercase tracking-wide">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Guia Rápido: Como colocar sua loja no ar depois de escolher o template
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button type="button" onClick={() => onNavigateTab?.("titles")} className="text-left p-2.5 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 transition cursor-pointer">
              <p className="font-black text-zinc-900">1. Nome, Logo e Slogan</p>
              <p className="text-[11px] text-zinc-500">Troque "Minha Loja" e suba sua logo →</p>
            </button>
            <button type="button" onClick={() => onNavigateTab?.("store")} className="text-left p-2.5 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 transition cursor-pointer">
              <p className="font-black text-zinc-900">2. Banner do Topo (Opcional)</p>
              <p className="text-[11px] text-zinc-500">Troque texto/foto em Cupons & Regras ou desligue →</p>
            </button>
            <button type="button" onClick={() => onNavigateTab?.("catalog")} className="text-left p-2.5 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 transition cursor-pointer">
              <p className="font-black text-zinc-900">3. Trocar os Produtos de Exemplo</p>
              <p className="text-[11px] text-zinc-500">Edite ou substitua os produtos na aba Catálogo →</p>
            </button>
            <button type="button" onClick={() => onNavigateTab?.("store")} className="text-left p-2.5 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 transition cursor-pointer">
              <p className="font-black text-zinc-900">4. PIX, Frete CEP e Pagamentos</p>
              <p className="text-[11px] text-zinc-500">Ative PIX, Mercado Pago, InfinitePay e CEP →</p>
            </button>
          </div>
        </div>
      )}

      {/* Seletor: Templates com Botões vs Templates de Loja */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 rounded-2xl border border-zinc-200">
        <button
          type="button"
          onClick={() => {
            setTemplateMode("buttons");
            setActiveCategory("Todos");
            setConfirmId(null);
          }}
          className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
            templateMode === "buttons"
              ? "bg-white text-violet-700 shadow-sm border border-violet-200"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>Com Botões ({BIO_TEMPLATES.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTemplateMode("store");
            setActiveCategory("Todos");
            setConfirmId(null);
          }}
          className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
            templateMode === "store"
              ? "bg-gradient-to-r from-violet-600 to-emerald-600 text-white shadow-sm"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>De Loja ({STORE_TEMPLATES.length})</span>
        </button>
      </div>

      {/* Categorias */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
        {TEMPLATE_CATEGORIES.map((cat) => {
          const count =
            cat === "Todos"
              ? sourceList.length
              : sourceList.filter((t) => t.category === cat).length;
          if (templateMode === "store" && count === 0) return null;
          return (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setConfirmId(null);
              }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap shadow-sm ${
                activeCategory === cat
                  ? "bg-violet-50 border-violet-200 text-violet-700"
                  : "bg-white border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:border-zinc-300"
              }`}
            >
              {cat}{" "}
              <span className="opacity-50 ml-0.5 text-[10px]">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Grid de Templates */}
      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((template) => (
            <motion.div
              key={template.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="group"
            >
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl overflow-hidden hover:border-zinc-300 transition-all shadow-sm">
                {/* Mini Preview */}
                <div className="p-2.5 pb-0">
                  <TemplateMiniPreview template={template} />
                </div>

                {/* Info + Apply */}
                <div className="p-3 pt-2.5">
                  <p className="text-xs font-bold text-zinc-900 truncate">
                    {template.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1">
                    {template.description}
                  </p>

                  <button
                    onClick={() => handleApply(template)}
                    className={`w-full mt-2.5 py-2 rounded-xl text-[11px] font-bold transition-all border shadow-sm ${
                      appliedId === template.id
                        ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                        : confirmId === template.id
                        ? "bg-amber-50 border-amber-200 text-amber-700 animate-pulse"
                        : "bg-violet-600 hover:bg-violet-500 text-white"
                    }`}
                  >
                    {appliedId === template.id ? (
                      <span className="flex items-center justify-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        Aplicado!
                      </span>
                    ) : confirmId === template.id ? (
                      "Confirmar aplicação?"
                    ) : (
                      <span className="flex items-center justify-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Aplicar
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
