"use client";

import React, { useState } from "react";
import {
  X, Upload, Image as ImageIcon, Link2, Plus, Trash2, ArrowUp,
  ArrowDown, Sparkles, ExternalLink, Palette, Check, Layout,
  Sliders, ShieldCheck, Eye, EyeOff, Layers, Type
} from "lucide-react";
import { NavbarConfig, NavLinkItem } from "@/lib/bioflow/landingPageTypes";

interface NavbarEditDrawerProps {
  config: NavbarConfig;
  isOpen: boolean;
  onClose: () => void;
  onUpdateConfig: (newConfig: NavbarConfig) => void;
}

export function NavbarEditDrawer({
  config,
  isOpen,
  onClose,
  onUpdateConfig,
}: NavbarEditDrawerProps) {
  const [activeTab, setActiveTab] = useState<"logo" | "links" | "ctas" | "style">("logo");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  if (!isOpen) return null;

  const handleChange = <K extends keyof NavbarConfig>(key: K, value: NavbarConfig[K]) => {
    onUpdateConfig({
      ...config,
      [key]: value,
    });
  };

  // Upload de Imagem do Logo
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(`Enviando ${file.name}...`);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (json.url) {
        onUpdateConfig({
          ...config,
          logoType: "image",
          logoUrl: json.url,
        });
        setUploadProgress("Logo atualizado com sucesso!");
        setTimeout(() => setUploadProgress(""), 3000);
      } else {
        alert("Erro no upload: " + (json.error || "Tente novamente."));
        setUploadProgress("");
      }
    } catch (err: any) {
      console.error(err);
      alert("Erro ao enviar imagem.");
      setUploadProgress("");
    } finally {
      setUploading(false);
    }
  };

  // Manipulação de Links
  const handleAddLink = () => {
    const newLink: NavLinkItem = {
      id: `link-${Date.now()}`,
      label: "Novo Link",
      url: "#",
      isExternal: false,
    };
    handleChange("links", [...(config.links || []), newLink]);
  };

  const handleUpdateLink = (id: string, updatedFields: Partial<NavLinkItem>) => {
    const updated = (config.links || []).map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    handleChange("links", updated);
  };

  const handleDeleteLink = (id: string) => {
    handleChange(
      "links",
      (config.links || []).filter((item) => item.id !== id)
    );
  };

  const handleMoveLink = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= config.links.length) return;

    const next = [...config.links];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    handleChange("links", next);
  };

  return (
    <div className="fixed top-0 right-0 bottom-0 z-[99999] flex justify-end pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-xl bg-white/98 backdrop-blur-xl text-zinc-900 h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 border-l border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header do Drawer */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center text-white font-bold shadow-md shadow-fuchsia-500/20">
              <Layout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-zinc-900 leading-tight">
                Personalizar Menu & Navbar
              </h3>
              <p className="text-xs text-zinc-500">Altere logo, links de navegação, botões e cores</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas de Navegação do Drawer */}
        <div className="flex items-center border-b border-zinc-200 bg-zinc-100/70 p-1.5 gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab("logo")}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "logo"
                ? "bg-white text-violet-700 shadow-sm font-black"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-white/50"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Marca & Logo</span>
          </button>

          <button
            onClick={() => setActiveTab("links")}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "links"
                ? "bg-white text-violet-700 shadow-sm font-black"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-white/50"
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Links ({config.links.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("ctas")}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "ctas"
                ? "bg-white text-violet-700 shadow-sm font-black"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-white/50"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Botões CTA</span>
          </button>

          <button
            onClick={() => setActiveTab("style")}
            className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "style"
                ? "bg-white text-violet-700 shadow-sm font-black"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-white/50"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Estilo</span>
          </button>
        </div>

        {/* Conteúdo das Abas */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* ═══════════════════ ABA 1: MARCA & LOGO ═══════════════════ */}
          {activeTab === "logo" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Formato do Logo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  Tipo de Logo / Identidade
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "icon", label: "Ícone + Texto", icon: Sparkles },
                    { id: "image", label: "Imagem / Logo", icon: ImageIcon },
                    { id: "text", label: "Apenas Texto", icon: Type },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleChange("logoType", t.id as any)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1.5 ${
                        config.logoType === t.id
                          ? "bg-violet-600 text-white border-violet-600 shadow-md"
                          : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload de Imagem de Logo */}
              {config.logoType === "image" && (
                <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                  <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                    🖼️ Imagem do Logo
                  </label>

                  {/* Preview do Logo */}
                  {config.logoUrl ? (
                    <div className="p-4 bg-zinc-900 rounded-xl flex items-center justify-between">
                      <img
                        src={config.logoUrl}
                        alt="Logo Preview"
                        style={{ height: `${config.logoHeight || 32}px` }}
                        className="object-contain max-w-[200px]"
                      />
                      <button
                        type="button"
                        onClick={() => handleChange("logoUrl", "")}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500 italic">Nenhuma imagem de logo carregada ainda.</p>
                  )}

                  {/* Botão de Upload */}
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      disabled={uploading}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                    />
                    <div className="w-full py-4 border-2 border-dashed border-violet-300 hover:border-violet-500 bg-violet-50/50 hover:bg-violet-50 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer">
                      <Upload className="w-5 h-5 text-violet-600" />
                      <span className="text-xs font-bold text-violet-700">
                        {uploading ? uploadProgress : "Clique para selecionar a imagem do logo"}
                      </span>
                      <span className="text-[10px] text-zinc-500">PNG, SVG, JPG ou WebP</span>
                    </div>
                  </div>

                  {/* Campo URL Direta */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-zinc-600">Ou cole a URL direta da imagem:</label>
                    <input
                      type="text"
                      placeholder="https://exemplo.com/logo.png"
                      value={config.logoUrl || ""}
                      onChange={(e) => handleChange("logoUrl", e.target.value)}
                      className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-mono shadow-sm"
                    />
                  </div>

                  {/* Altura da Imagem */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-zinc-700">
                      <span>Altura do Logo:</span>
                      <span className="font-mono font-bold text-violet-600">{config.logoHeight || 32}px</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={80}
                      step={2}
                      value={config.logoHeight || 32}
                      onChange={(e) => handleChange("logoHeight", Number(e.target.value))}
                      className="w-full accent-violet-600 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Nome da Marca / Texto do Logo */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-800">
                  Nome da Marca / Texto do Logo
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bio Flow"
                  value={config.logoText}
                  onChange={(e) => handleChange("logoText", e.target.value)}
                  className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-zinc-900"
                />
              </div>

              {/* Link do Logo */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-800">
                  Link de Redirecionamento do Logo
                </label>
                <input
                  type="text"
                  placeholder="Ex: / ou https://..."
                  value={config.logoLink || "/"}
                  onChange={(e) => handleChange("logoLink", e.target.value)}
                  className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-mono text-zinc-700"
                />
              </div>
            </div>
          )}

          {/* ═══════════════════ ABA 2: LINKS DE NAVEGAÇÃO ═══════════════════ */}
          {activeTab === "links" && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                    Itens do Menu ({config.links.length})
                  </h4>
                  <p className="text-[11px] text-zinc-500">Links exibidos no centro do cabeçalho</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Link</span>
                </button>
              </div>

              {/* Atalhos Rápidos para Seções da Landing Page */}
              <div className="bg-violet-50/60 p-3 rounded-2xl border border-violet-100 space-y-1.5">
                <span className="text-[10px] font-bold text-violet-800 uppercase tracking-wider block">
                  ⚡ Inserir Atalho Rápido de Seção:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "Funcionalidades", url: "#features" },
                    { label: "Fidelidade", url: "#fidelidade" },
                    { label: "Planos & Preços", url: "#planos" },
                    { label: "Exemplos", url: "#exemplos" },
                    { label: "FAQ / Dúvidas", url: "#faq" },
                    { label: "Contato WhatsApp", url: "https://wa.me/5511999999999" },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        const newLink: NavLinkItem = {
                          id: `link-${Date.now()}`,
                          label: preset.label,
                          url: preset.url,
                          isExternal: preset.url.startsWith("http"),
                        };
                        handleChange("links", [...config.links, newLink]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-violet-600 hover:text-white text-violet-700 text-[11px] font-bold border border-violet-200 transition-colors shadow-2xs"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lista Dinâmica de Links */}
              <div className="space-y-3">
                {config.links.map((link, idx) => (
                  <div
                    key={link.id}
                    className="p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200 hover:border-violet-300 transition-all space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-zinc-200 text-zinc-600 text-[10px] font-black flex items-center justify-center font-mono">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-zinc-800">
                          {link.label || "Link sem nome"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Mover para Cima */}
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveLink(idx, "up")}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 disabled:opacity-20 transition-colors"
                          title="Mover para a esquerda/cima"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>

                        {/* Mover para Baixo */}
                        <button
                          type="button"
                          disabled={idx === config.links.length - 1}
                          onClick={() => handleMoveLink(idx, "down")}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 disabled:opacity-20 transition-colors"
                          title="Mover para a direita/baixo"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        {/* Excluir Link */}
                        <button
                          type="button"
                          onClick={() => handleDeleteLink(link.id)}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Excluir este link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-600 mb-0.5">Texto do Link</label>
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) => handleUpdateLink(link.id, { label: e.target.value })}
                          className="w-full bg-white border border-zinc-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-zinc-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-600 mb-0.5">Destino (URL ou #âncora)</label>
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) => handleUpdateLink(link.id, { url: e.target.value })}
                          className="w-full bg-white border border-zinc-300 rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-700"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer pt-0.5">
                      <input
                        type="checkbox"
                        checked={!!link.isExternal}
                        onChange={(e) => handleUpdateLink(link.id, { isExternal: e.target.checked })}
                        className="rounded text-violet-600 focus:ring-violet-500"
                      />
                      <span className="text-[11px] text-zinc-600 font-medium">Abrir em nova aba (target="_blank")</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════ ABA 3: BOTÕES DE AÇÃO (CTA) ═══════════════════ */}
          {activeTab === "ctas" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Botão Primário de Destaque (ex: Criar Conta) */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-fuchsia-500" />
                    <span>Botão Principal de Destaque</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.primaryCta.visible}
                      onChange={(e) =>
                        handleChange("primaryCta", {
                          ...config.primaryCta,
                          visible: e.target.checked,
                        })
                      }
                      className="rounded text-violet-600 focus:ring-violet-500"
                    />
                    <span className="text-xs font-bold text-zinc-700">Exibir</span>
                  </label>
                </div>

                {config.primaryCta.visible && (
                  <div className="space-y-3 pt-2 border-t border-zinc-200">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Texto do Botão</label>
                        <input
                          type="text"
                          value={config.primaryCta.text}
                          onChange={(e) =>
                            handleChange("primaryCta", {
                              ...config.primaryCta,
                              text: e.target.value,
                            })
                          }
                          className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-700 mb-1">Destino (URL)</label>
                        <input
                          type="text"
                          value={config.primaryCta.url}
                          onChange={(e) =>
                            handleChange("primaryCta", {
                              ...config.primaryCta,
                              url: e.target.value,
                            })
                          }
                          className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Estilo e Cor do Botão */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-zinc-700">Cor do Botão:</label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: "Preto / Escuro", bg: "#18181b", text: "#ffffff" },
                          { label: "Roxo / Gradiente", bg: "linear-gradient(to right, #d946ef, #8b5cf6)", text: "#ffffff" },
                          { label: "Violeta Vibrante", bg: "#7c3aed", text: "#ffffff" },
                          { label: "Verde Esmeralda", bg: "#059669", text: "#ffffff" },
                          { label: "Azul Real", bg: "#2563eb", text: "#ffffff" },
                          { label: "Branco / Borda", bg: "#ffffff", text: "#18181b" },
                        ].map((c) => (
                          <button
                            key={c.label}
                            type="button"
                            onClick={() =>
                              handleChange("primaryCta", {
                                ...config.primaryCta,
                                bgColor: c.bg,
                                textColor: c.text,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl border border-zinc-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:scale-105 transition-all"
                            style={{
                              background: c.bg,
                              color: c.text,
                            }}
                          >
                            {config.primaryCta.bgColor === c.bg && <Check className="w-3 h-3" />}
                            <span>{c.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Botão Secundário (ex: Entrar / Login) */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-zinc-600" />
                    <span>Botão Secundário (ex: Entrar)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.secondaryCta.visible}
                      onChange={(e) =>
                        handleChange("secondaryCta", {
                          ...config.secondaryCta,
                          visible: e.target.checked,
                        })
                      }
                      className="rounded text-violet-600 focus:ring-violet-500"
                    />
                    <span className="text-xs font-bold text-zinc-700">Exibir</span>
                  </label>
                </div>

                {config.secondaryCta.visible && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200">
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">Texto</label>
                      <input
                        type="text"
                        value={config.secondaryCta.text}
                        onChange={(e) =>
                          handleChange("secondaryCta", {
                            ...config.secondaryCta,
                            text: e.target.value,
                          })
                        }
                        className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-700 mb-1">Destino (URL)</label>
                      <input
                        type="text"
                        value={config.secondaryCta.url}
                        onChange={(e) =>
                          handleChange("secondaryCta", {
                            ...config.secondaryCta,
                            url: e.target.value,
                          })
                        }
                        className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════ ABA 4: ESTILO & APARÊNCIA ═══════════════════ */}
          {activeTab === "style" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Tema de Fundo */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  Tema & Fundo do Menu
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "glass", label: "Translúcido / Blur", desc: "Efeito de vidro moderno", bg: "bg-white/70" },
                    { id: "white", label: "Branco Sólido", desc: "Fundo branco clássico", bg: "bg-white" },
                    { id: "dark", label: "Escuro / Dark", desc: "Fundo preto moderno", bg: "bg-zinc-950 text-white" },
                    { id: "transparent", label: "Transparente", desc: "Integrado com o Hero", bg: "bg-transparent" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        handleChange("style", {
                          ...config.style,
                          theme: t.id as any,
                        })
                      }
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex flex-col gap-0.5 ${
                        config.style.theme === t.id
                          ? "bg-violet-600 text-white border-violet-600 shadow-md"
                          : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <span className="font-black text-xs">{t.label}</span>
                      <span className={`text-[10px] ${config.style.theme === t.id ? "text-violet-100" : "text-zinc-500"}`}>
                        {t.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Opções de Comportamento */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-3">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  Comportamento & Estrutura
                </label>

                {/* Fixo no Topo */}
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <div>
                    <span className="text-xs font-bold text-zinc-800 block">Fixar no Topo da Página (Sticky)</span>
                    <span className="text-[11px] text-zinc-500">O menu permanece visível ao rolar para baixo</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.style.sticky}
                    onChange={(e) =>
                      handleChange("style", {
                        ...config.style,
                        sticky: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500"
                  />
                </label>

                {/* Borda Inferior */}
                <label className="flex items-center justify-between cursor-pointer py-1 border-t border-zinc-200 pt-2">
                  <div>
                    <span className="text-xs font-bold text-zinc-800 block">Borda Inferior Sutil</span>
                    <span className="text-[11px] text-zinc-500">Linha divisória separando o menu do conteúdo</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.style.borderBottom !== false}
                    onChange={(e) =>
                      handleChange("style", {
                        ...config.style,
                        borderBottom: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500"
                  />
                </label>
              </div>
            </div>
          )}

        </div>

        {/* Footer do Drawer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-200/70 transition-colors"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Pronto / Concluir</span>
          </button>
        </div>
      </div>
    </div>
  );
}
