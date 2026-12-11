"use client";

import React, { useState } from "react";
import {
  X, Upload, Video, Code, Smartphone, Check, Sparkles,
  Link2, Trash2, Eye, EyeOff, Layout, Type, Palette, Play,
  MoveVertical, Maximize2, Sliders
} from "lucide-react";
import { LandingBlock } from "@/lib/bioflow/landingPageTypes";
import { ExtraBlocksEditor, EXTRA_BLOCK_TYPES } from "./ExtraBlocksEditor";

interface BlockEditDrawerProps {
  block: LandingBlock | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBlock: (blockId: string, updatedData: any) => void;
  onDeleteBlock: (blockId: string) => void;
}

export function BlockEditDrawer({
  block,
  isOpen,
  onClose,
  onUpdateBlock,
  onDeleteBlock,
}: BlockEditDrawerProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  if (!isOpen || !block) return null;

  const data = block.data || {};

  const handleChange = (key: string, value: any) => {
    onUpdateBlock(block.id, {
      ...data,
      [key]: value,
    });
  };

  // Upload de Vídeo ou Imagem do Computador
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, targetField: string) => {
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
        handleChange(targetField, json.url);
        setUploadProgress("Upload concluído com sucesso!");
        setTimeout(() => setUploadProgress(""), 3000);
      } else {
        alert("Erro no upload: " + (json.error || "Tente novamente."));
        setUploadProgress("");
      }
    } catch (err: any) {
      console.error(err);
      alert("Erro ao enviar arquivo.");
      setUploadProgress("");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed top-0 right-0 bottom-0 z-[9999] flex justify-end pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-lg bg-white/95 backdrop-blur-md text-zinc-900 h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 border-l border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-600 font-bold shadow-sm">
              {block.type === "video" ? <Video className="w-5 h-5" /> : block.type === "html" ? <Code className="w-5 h-5" /> : <Layout className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-black text-base text-zinc-900 leading-tight">
                Configurar Bloco: {block.type.toUpperCase()}
              </h3>
              <p className="text-xs text-zinc-500">ID: {block.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onDeleteBlock(block.id)}
              className="p-2 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Excluir este bloco"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Form */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* ═══════════════════ DIMENSÕES & ESPAÇAMENTO DO BLOCO ═══════════════════ */}
          <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-1.5">
                <MoveVertical className="w-4 h-4 text-violet-600" />
                <span>Altura & Espaçamento Vertical</span>
              </label>
              <span className="text-[10px] font-mono text-zinc-500 font-bold">
                +{typeof data.paddingBottom === "number" ? data.paddingBottom : 0}px extra
              </span>
            </div>

            {/* Presets Rápidos de Altura */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-zinc-600 block">Presets Rápidos de Altura:</span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "Padrão", val: 0 },
                  { label: "Médio", val: 60 },
                  { label: "Grande", val: 140 },
                  { label: "Extra", val: 240 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleChange("paddingBottom", preset.val)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border ${
                      (data.paddingBottom || 0) === preset.val
                        ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider de Altura Extra / Espaçamento Inferior */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-700">
                <span>Espaçamento Inferior (Esticar para Baixo):</span>
                <span className="font-mono font-bold text-violet-600">{data.paddingBottom || 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={600}
                step={10}
                value={typeof data.paddingBottom === "number" ? data.paddingBottom : 0}
                onChange={(e) => handleChange("paddingBottom", Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            {/* Slider de Espaçamento Superior */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-700">
                <span>Espaçamento Superior (Topo):</span>
                <span className="font-mono font-bold text-violet-600">{data.paddingTop || 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={400}
                step={10}
                value={typeof data.paddingTop === "number" ? data.paddingTop : 0}
                onChange={(e) => handleChange("paddingTop", Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            {/* Largura da Seção */}
            <div className="space-y-1.5 pt-1 border-t border-zinc-200">
              <span className="text-[11px] font-bold text-zinc-600 block">Largura da Seção:</span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: "narrow", label: "Estreito" },
                  { id: "default", label: "Padrão" },
                  { id: "wide", label: "Amplo" },
                  { id: "full", label: "100%" },
                ].map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleChange("containerWidth", w.id)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border ${
                      (data.containerWidth || "default") === w.id
                        ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ═══════════════════ BLOCO DE VÍDEO ═══════════════════ */}
          {block.type === "video" && (
            <div className="space-y-6">
              {/* Formato do Vídeo */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-3">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  📱 Formato do Vídeo & Moldura
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("format", "mobile");
                      handleChange("showPhoneFrame", true);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                      data.format === "mobile" && data.showPhoneFrame
                        ? "bg-violet-600 text-white border-violet-600 shadow-md"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Moldura de Celular (9:16)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("format", "landscape");
                      handleChange("showPhoneFrame", false);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                      data.format === "landscape"
                        ? "bg-violet-600 text-white border-violet-600 shadow-md"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>Cinema / Widescreen (16:9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("format", "mobile");
                      handleChange("showPhoneFrame", false);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                      data.format === "mobile" && !data.showPhoneFrame
                        ? "bg-violet-600 text-white border-violet-600 shadow-md"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Vertical Sem Moldura</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("format", "square");
                      handleChange("showPhoneFrame", false);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                      data.format === "square"
                        ? "bg-violet-600 text-white border-violet-600 shadow-md"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    <Layout className="w-4 h-4" />
                    <span>Quadrado (1:1)</span>
                  </button>
                </div>

                {data.showPhoneFrame && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-bold text-zinc-600 mb-1">
                      Cor da Moldura do Smartphone
                    </label>
                    <div className="flex gap-2">
                      {[
                        { id: "black", label: "Grafite / Preto", color: "bg-zinc-900 text-white" },
                        { id: "silver", label: "Prata", color: "bg-zinc-200 text-zinc-800" },
                        { id: "gold", label: "Dourado", color: "bg-amber-100 text-amber-900" },
                        { id: "purple", label: "Roxo Titanium", color: "bg-purple-900 text-white" },
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleChange("phoneColor", c.id)}
                          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${c.color} ${
                            data.phoneColor === c.id ? "ring-2 ring-violet-500 scale-105" : "border-zinc-300 opacity-80"
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Origem do Vídeo */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  🎬 Origem do Vídeo
                </label>
                <div className="flex bg-zinc-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => handleChange("videoType", "upload")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      data.videoType === "upload" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                    }`}
                  >
                    Subir do PC
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("videoType", "url")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      data.videoType === "url" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                    }`}
                  >
                    Link / YouTube / Vimeo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("videoType", "embed")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      data.videoType === "embed" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                    }`}
                  >
                    Código Embed / HTML
                  </button>
                </div>

                {data.videoType === "upload" && (
                  <div className="border-2 border-dashed border-violet-200 bg-violet-50/50 rounded-2xl p-6 text-center space-y-3">
                    <Upload className="w-8 h-8 mx-auto text-violet-600" />
                    <div>
                      <p className="font-bold text-sm text-zinc-800">
                        {data.videoUrl ? "Vídeo carregado!" : "Selecione ou arraste um vídeo do seu PC"}
                      </p>
                      <p className="text-xs text-zinc-500 mt-1">MP4, WebM, MOV até 100MB</p>
                    </div>

                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs cursor-pointer hover:bg-violet-700 transition-colors shadow-sm">
                      <span>{uploading ? "Enviando..." : "Escolher arquivo do computador"}</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleFileUpload(e, "videoUrl")}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>

                    {uploadProgress && (
                      <p className="text-xs font-bold text-violet-700 animate-pulse">{uploadProgress}</p>
                    )}

                    {data.videoUrl && (
                      <div className="text-[11px] text-zinc-500 font-mono break-all bg-white p-2 rounded-xl border border-zinc-200">
                        {data.videoUrl}
                      </div>
                    )}
                  </div>
                )}

                {data.videoType === "url" && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      URL do Vídeo (YouTube, Vimeo ou link direto .mp4)
                    </label>
                    <input
                      type="text"
                      value={data.videoUrl || ""}
                      onChange={(e) => handleChange("videoUrl", e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none transition-colors shadow-sm"
                    />
                  </div>
                )}

                {data.videoType === "embed" && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Código HTML / Iframe / VTurb / PandaVideo
                    </label>
                    <textarea
                      rows={5}
                      value={data.embedHtml || ""}
                      onChange={(e) => handleChange("embedHtml", e.target.value)}
                      placeholder="<iframe src='...' allow='autoplay'></iframe>"
                      className="w-full bg-zinc-900 text-zinc-100 font-mono text-xs border border-zinc-700 rounded-xl p-3 outline-none resize-none focus:border-violet-500 shadow-inner"
                    />
                  </div>
                )}
              </div>

              {/* Títulos e Textos */}
              <div className="space-y-3 pt-4 border-t border-zinc-200">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  ✍️ Textos do Bloco
                </label>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 mb-1">Badge Superior (Opcional)</label>
                  <input
                    type="text"
                    value={data.badge || ""}
                    onChange={(e) => handleChange("badge", e.target.value)}
                    placeholder="Ex: Demonstração Rápida"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 mb-1">Título Principal</label>
                  <input
                    type="text"
                    value={data.title || ""}
                    onChange={(e) => handleChange("title", e.target.value)}
                    placeholder="Ex: Veja como funciona na prática"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2 text-xs text-zinc-900 font-bold outline-none shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-600 mb-1">Subtítulo / Descrição</label>
                  <textarea
                    rows={2}
                    value={data.subtitle || ""}
                    onChange={(e) => handleChange("subtitle", e.target.value)}
                    placeholder="Ex: Uma experiência simples que converte seguidores em clientes."
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none resize-none shadow-sm"
                  />
                </div>
              </div>

              {/* Botão de Ação CTA (Abaixo do Vídeo) */}
              <div className="space-y-3 pt-4 border-t border-zinc-200">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  🔘 Botão de Ação (CTA)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 mb-1">Texto do Botão</label>
                    <input
                      type="text"
                      value={data.buttonText || ""}
                      onChange={(e) => handleChange("buttonText", e.target.value)}
                      placeholder="Ex: Quero Testar Agora"
                      className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 mb-1">Link de Destino</label>
                    <input
                      type="text"
                      value={data.buttonUrl || ""}
                      onChange={(e) => handleChange("buttonUrl", e.target.value)}
                      placeholder="/register ou https://..."
                      className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.buttonPulse !== false}
                      onChange={(e) => handleChange("buttonPulse", e.target.checked)}
                      className="w-4 h-4 rounded text-violet-600"
                    />
                    <span className="text-xs font-bold text-zinc-700">Efeito Pulsar no Botão</span>
                  </label>
                </div>
              </div>

              {/* Controles de Reprodução */}
              <div className="space-y-2 pt-4 border-t border-zinc-200">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider mb-2">
                  ⚙️ Reprodução & Controles
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.autoplay || false}
                      onChange={(e) => handleChange("autoplay", e.target.checked)}
                      className="w-4 h-4 rounded text-violet-600"
                    />
                    <span>Autoplay</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.muted !== false}
                      onChange={(e) => handleChange("muted", e.target.checked)}
                      className="w-4 h-4 rounded text-violet-600"
                    />
                    <span>Mudo Automático</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.loop !== false}
                      onChange={(e) => handleChange("loop", e.target.checked)}
                      className="w-4 h-4 rounded text-violet-600"
                    />
                    <span>Repetir (Loop)</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.controls !== false}
                      onChange={(e) => handleChange("controls", e.target.checked)}
                      className="w-4 h-4 rounded text-violet-600"
                    />
                    <span>Barra de Controles</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════ BLOCO DE CÓDIGO HTML ═══════════════════ */}
          {block.type === "html" && (() => {
            const currentEmbedUrl =
              data.embedUrl !== undefined
                ? data.embedUrl
                : (data.htmlCode?.match(/src=["']([^"']+)["']/i)?.[1] || "");
            const currentEmbedHeight = data.embedHeight || "950px";

            const buildIframe = (url: string, height: string = "950px") => {
              if (!url) return "";
              return `<iframe\n  src="${url}"\n  width="100%"\n  height="${height}"\n  frameborder="0"\n  style="border: none; border-radius: 24px; min-height: 850px; width: 100%; box-shadow: 0 20px 50px rgba(0,0,0,0.3);"\n  allow="clipboard-write"\n></iframe>`;
            };

            const handleUrlUpdate = (newUrl: string, height: string = currentEmbedHeight) => {
              const cleanUrl = newUrl.trim();
              const newCode = cleanUrl ? buildIframe(cleanUrl, height) : data.htmlCode;
              onUpdateBlock(block.id, {
                ...data,
                embedUrl: newUrl,
                embedHeight: height,
                htmlCode: newUrl ? newCode : data.htmlCode,
                containerWidth: data.containerWidth === "narrow" ? "wide" : (data.containerWidth || "wide"),
              });
            };

            return (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                      Título da Seção (Opcional)
                    </label>
                    <span className="text-[10px] text-zinc-500">Aparece acima do conteúdo</span>
                  </div>
                  <input
                    type="text"
                    value={data.title || ""}
                    onChange={(e) => handleChange("title", e.target.value)}
                    placeholder="Ex: Integração / Formulário de Inscrição"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none shadow-sm focus:border-violet-500 font-semibold"
                  />
                  {/* Seletor de Cor do Título */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2 bg-zinc-100/80 p-2 rounded-xl border border-zinc-200">
                    <span className="text-[10px] font-bold text-zinc-700 mr-1">Cor do Título:</span>
                    {[
                      { label: "⚪ Branco (Fundo Escuro)", val: "#ffffff" },
                      { label: "⚫ Escuro", val: "#18181b" },
                      { label: "🟣 Roxo", val: "#a855f7" },
                      { label: "🟡 Dourado", val: "#facc15" },
                      { label: "🌸 Rosa", val: "#ec4899" },
                    ].map((c) => (
                      <button
                        key={c.val}
                        type="button"
                        onClick={() => handleChange("titleColor", c.val)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                          (data.titleColor || "#ffffff") === c.val
                            ? "bg-violet-600 text-white border-violet-600 shadow-xs"
                            : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                    <div className="flex items-center gap-1 ml-auto">
                      <span className="text-[10px] text-zinc-500">Outra:</span>
                      <input
                        type="color"
                        value={data.titleColor || "#ffffff"}
                        onChange={(e) => handleChange("titleColor", e.target.value)}
                        className="w-6 h-6 rounded-lg cursor-pointer border border-zinc-300"
                        title="Escolher cor personalizada para o título"
                      />
                    </div>
                  </div>
                </div>

                {/* Subtítulo Opcional */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider mb-1">
                    Subtítulo da Seção (Opcional)
                  </label>
                  <input
                    type="text"
                    value={data.subtitle || ""}
                    onChange={(e) => handleChange("subtitle", e.target.value)}
                    placeholder="Ex: Conecte seu sistema em poucos passos"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none shadow-sm focus:border-violet-500"
                  />
                </div>

                {/* Badge / Etiqueta Opcional */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider mb-1">
                    Etiqueta / Badge Superior (Opcional)
                  </label>
                  <input
                    type="text"
                    value={data.badge || ""}
                    onChange={(e) => handleChange("badge", e.target.value)}
                    placeholder="Ex: ⚡ Integração 100% Automática"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 outline-none shadow-sm focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider mb-1">
                    Largura do Contêiner
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "narrow", label: "Estreito" },
                      { id: "default", label: "Padrão" },
                      { id: "wide", label: "Amplo" },
                      { id: "full", label: "100%" },
                    ].map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => handleChange("containerWidth", w.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                          (data.containerWidth || "default") === w.id
                            ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                            : "bg-white text-zinc-700 border-zinc-200"
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campo Dedicado: URL do Formulário / Embed Direto */}
                <div className="p-4 bg-gradient-to-br from-violet-50/95 via-fuchsia-50/60 to-white border-2 border-violet-300/80 rounded-2xl space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-violet-950 uppercase tracking-wider flex items-center gap-1.5">
                      <Link2 className="w-4 h-4 text-violet-600" />
                      <span>URL do Formulário / Funil</span>
                    </label>
                    <span className="text-[10px] font-black text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full border border-violet-200">
                      ⚡ Puxa Direto pro Bloco
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        type="text"
                        value={currentEmbedUrl}
                        onChange={(e) => handleUrlUpdate(e.target.value)}
                        placeholder="Digite ou cole a URL: ex: /biosite/criar ou https://..."
                        className="w-full bg-white border border-violet-300 focus:border-violet-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 font-medium outline-none shadow-sm transition-all"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUrlUpdate("/biosite/criar")}
                        className="px-2.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-black flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                        <span>Preencher com Funil Bio Flow (/biosite/criar)</span>
                      </button>

                      {currentEmbedUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateBlock(block.id, {
                              ...data,
                              embedUrl: "",
                              htmlCode: "",
                            });
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-red-50 text-zinc-600 hover:text-red-600 text-[11px] font-bold transition-all border border-zinc-200"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Altura da Moldura */}
                  <div className="pt-2 border-t border-violet-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-700 text-[11px]">Altura do Formulário:</span>
                    <div className="flex items-center gap-1.5">
                      {["700px", "850px", "950px", "1100px"].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => {
                            const url = currentEmbedUrl || "/biosite/criar";
                            handleUrlUpdate(url, h);
                          }}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                            currentEmbedHeight === h
                              ? "bg-violet-600 text-white shadow-xs"
                              : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                      Código HTML / Embed Gerado
                    </label>
                    <span className="text-[10px] text-zinc-500 font-medium">
                      (Edite livremente ou use os atalhos)
                    </span>
                  </div>

                  {/* Atalhos para adicionar elementos dentro deste bloco */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-2 bg-zinc-100/70 p-2 rounded-xl border border-zinc-200">
                    <span className="text-[10px] font-bold text-zinc-600 mr-1">Inserir no Bloco:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const snippet = '\n<p style="text-align:center; font-size:16px; color:#ffffff; margin: 16px 0;">Digite seu texto personalizado aqui...</p>';
                        handleChange("htmlCode", (data.htmlCode || "") + snippet);
                      }}
                      className="px-2 py-1 rounded-lg bg-white hover:bg-emerald-50 text-zinc-700 hover:text-emerald-700 text-[10px] font-bold border border-zinc-200 transition-all flex items-center gap-1 shadow-xs"
                    >
                      <Type className="w-3 h-3 text-emerald-600" />
                      <span>+ Texto</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const snippet = '\n<div style="text-align:center; margin: 20px 0;"><img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800" alt="Imagem" style="max-width:100%; border-radius:16px; box-shadow:0 10px 30px rgba(0,0,0,0.3);" /></div>';
                        handleChange("htmlCode", (data.htmlCode || "") + snippet);
                      }}
                      className="px-2 py-1 rounded-lg bg-white hover:bg-teal-50 text-zinc-700 hover:text-teal-700 text-[10px] font-bold border border-zinc-200 transition-all flex items-center gap-1 shadow-xs"
                    >
                      <Upload className="w-3 h-3 text-teal-600" />
                      <span>+ Imagem</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const snippet = '\n<div style="text-align:center; margin: 20px 0;"><a href="/biosite/criar" style="display:inline-block; padding:12px 28px; background:linear-gradient(135deg, #a855f7, #ec4899); color:#fff; font-weight:bold; border-radius:999px; text-decoration:none; box-shadow: 0 10px 25px rgba(236,72,153,0.3);">Clique Aqui</a></div>';
                        handleChange("htmlCode", (data.htmlCode || "") + snippet);
                      }}
                      className="px-2 py-1 rounded-lg bg-white hover:bg-violet-50 text-zinc-700 hover:text-violet-700 text-[10px] font-bold border border-zinc-200 transition-all flex items-center gap-1 shadow-xs"
                    >
                      <Sparkles className="w-3 h-3 text-violet-600" />
                      <span>+ Botão</span>
                    </button>
                  </div>

                  <textarea
                    rows={8}
                    value={data.htmlCode || ""}
                    onChange={(e) => handleChange("htmlCode", e.target.value)}
                    placeholder="<div>Seu código HTML aqui</div>"
                    className="w-full bg-zinc-900 text-emerald-400 font-mono text-xs border border-zinc-800 rounded-2xl p-4 outline-none resize-none focus:border-violet-500 shadow-inner"
                  />
                </div>
              </div>
            );
          })()}

          {/* ═══════════════════ BLOCO HERO ═══════════════════ */}
          {block.type === "hero" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Badge</label>
                <input
                  type="text"
                  value={data.badge || ""}
                  onChange={(e) => handleChange("badge", e.target.value)}
                  className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Título</label>
                <input
                  type="text"
                  value={data.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold focus:border-violet-500 focus:outline-none shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Título Destacado (Gradiente)</label>
                <input
                  type="text"
                  value={data.highlightTitle || ""}
                  onChange={(e) => handleChange("highlightTitle", e.target.value)}
                  className="w-full bg-white text-fuchsia-600 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold focus:border-violet-500 focus:outline-none shadow-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={data.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                  className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium resize-none focus:border-violet-500 focus:outline-none shadow-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Texto CTA Primário</label>
                  <input
                    type="text"
                    value={data.primaryCtaText || ""}
                    onChange={(e) => handleChange("primaryCtaText", e.target.value)}
                    className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Link CTA Primário</label>
                  <input
                    type="text"
                    value={data.primaryCtaUrl || ""}
                    onChange={(e) => handleChange("primaryCtaUrl", e.target.value)}
                    className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
              </div>
              {/* Mídia do Hero (Imagem ou Vídeo no Celular) */}
              <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 space-y-4">
                <label className="block text-xs font-bold text-zinc-800 uppercase tracking-wider">
                  📱 Mídia do Hero (Imagem ou Vídeo no Celular)
                </label>

                {/* Alternador Imagem vs Vídeo */}
                <div className="flex bg-zinc-200/80 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => handleChange("mediaType", "image")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      (data.mediaType || "image") === "image" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"
                    }`}
                  >
                    Imagem / Mockup
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("mediaType", "video")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      data.mediaType === "video" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"
                    }`}
                  >
                    🎬 Vídeo no Celular (3D)
                  </button>
                </div>

                {(data.mediaType || "image") === "image" ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-zinc-700">URL da Imagem do Mockup</label>
                    <input
                      type="text"
                      value={data.heroImageUrl || ""}
                      onChange={(e) => handleChange("heroImageUrl", e.target.value)}
                      className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                    />
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs cursor-pointer hover:bg-violet-700 shadow-sm transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir Imagem do PC</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, "heroImageUrl")}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Origem do Vídeo */}
                    <div className="flex bg-zinc-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => handleChange("videoType", "upload")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                          data.videoType === "upload" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                        }`}
                      >
                        Subir do PC
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChange("videoType", "url")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                          (data.videoType || "url") === "url" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                        }`}
                      >
                        Link / YouTube
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChange("videoType", "embed")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                          data.videoType === "embed" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                        }`}
                      >
                        Embed HTML
                      </button>
                    </div>

                    {data.videoType === "upload" && (
                      <div className="border-2 border-dashed border-violet-200 bg-violet-50/50 rounded-2xl p-4 text-center space-y-2">
                        <Upload className="w-7 h-7 mx-auto text-violet-600" />
                        <p className="font-bold text-xs text-zinc-800">
                          {data.videoUrl ? "Vídeo carregado!" : "Selecione um vídeo do PC"}
                        </p>
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs cursor-pointer hover:bg-violet-700 transition-colors shadow-sm">
                          <span>{uploading ? "Enviando..." : "Escolher vídeo do PC"}</span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleFileUpload(e, "videoUrl")}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                    )}

                    {(data.videoType || "url") === "url" && (
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">URL do Vídeo (YouTube / Vimeo / MP4)</label>
                        <input
                          type="text"
                          value={data.videoUrl || ""}
                          onChange={(e) => handleChange("videoUrl", e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none shadow-sm"
                        />
                      </div>
                    )}

                    {data.videoType === "embed" && (
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Código Embed / Iframe</label>
                        <textarea
                          rows={3}
                          value={data.embedHtml || ""}
                          onChange={(e) => handleChange("embedHtml", e.target.value)}
                          placeholder="<iframe src='...'></iframe>"
                          className="w-full bg-zinc-900 text-zinc-100 font-mono text-xs border border-zinc-700 rounded-xl p-3 outline-none resize-none"
                        />
                      </div>
                    )}

                    {/* Cor da Moldura do Smartphone */}
                    <div>
                      <label className="block text-[11px] font-bold text-zinc-600 mb-1">Cor da Moldura do Smartphone</label>
                      <div className="flex gap-2">
                        {[
                          { id: "black", label: "Preto", color: "bg-zinc-900 text-white" },
                          { id: "silver", label: "Prata", color: "bg-zinc-200 text-zinc-800" },
                          { id: "gold", label: "Dourado", color: "bg-amber-100 text-amber-900" },
                          { id: "purple", label: "Roxo", color: "bg-purple-900 text-white" },
                        ].map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleChange("phoneColor", c.id)}
                            className={`flex-1 py-1 px-1.5 rounded-lg text-[11px] font-bold border transition-all ${c.color} ${
                              (data.phoneColor || "black") === c.id ? "ring-2 ring-violet-500 scale-105" : "border-zinc-300 opacity-80"
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════════ BLOCOS GENÉRICOS (IMPACT, FEATURES, FAQ, CTA, etc.) ═══════════════════ */}
          {["impact", "features", "examples", "fidelity", "referral", "plans", "analytics", "faq", "cta", "customText"].includes(block.type) && (
            <div className="space-y-4">
              {data.badge !== undefined && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Badge</label>
                  <input
                    type="text"
                    value={data.badge || ""}
                    onChange={(e) => handleChange("badge", e.target.value)}
                    className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
              )}
              {data.title !== undefined && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Título</label>
                  <input
                    type="text"
                    value={data.title || ""}
                    onChange={(e) => handleChange("title", e.target.value)}
                    className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
              )}
              {data.highlightTitle !== undefined && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Título Destacado</label>
                  <input
                    type="text"
                    value={data.highlightTitle || ""}
                    onChange={(e) => handleChange("highlightTitle", e.target.value)}
                    className="w-full bg-white text-fuchsia-600 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
              )}
              {data.description !== undefined && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Descrição</label>
                  <textarea
                    rows={3}
                    value={data.description || ""}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium resize-none focus:border-violet-500 focus:outline-none shadow-sm"
                  />
                </div>
              )}
              {data.buttonText !== undefined && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Texto do Botão</label>
                    <input
                      type="text"
                      value={data.buttonText || ""}
                      onChange={(e) => handleChange("buttonText", e.target.value)}
                      className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Link do Botão</label>
                    <input
                      type="text"
                      value={data.buttonUrl || ""}
                      onChange={(e) => handleChange("buttonUrl", e.target.value)}
                      className="w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════ NOVOS BLOCOS (Depoimentos, Contador, Formulário, WhatsApp, Colunas) ═══════════════════ */}
          {EXTRA_BLOCK_TYPES.includes(block.type) && (
            <ExtraBlocksEditor block={block} data={data} onChange={handleChange} />
          )}

        </div>

        {/* Footer */}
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
            className="px-6 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Concluir Edição</span>
          </button>
        </div>
      </div>
    </div>
  );
}
