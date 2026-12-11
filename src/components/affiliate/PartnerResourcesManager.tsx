"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  FolderOpen,
  Plus,
  Trash2,
  Upload,
  PlayCircle,
  Video,
  Image as ImageIcon,
  FileText,
  Loader2,
  Check,
  Copy,
  ExternalLink,
  Download,
} from "lucide-react";
import {
  getPartnerResourcesAction,
  savePartnerResourcesAction,
  PartnerTrainingItem,
  PartnerPromoMaterialItem,
} from "@/app/admin/afiliados-equipe/actions";

export function toYoutubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  return null;
}

export function PartnerResourcesManager() {
  const [trainings, setTrainings] = useState<PartnerTrainingItem[]>([]);
  const [materials, setMaterials] = useState<PartnerPromoMaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form Novo Treinamento
  const [showAddTraining, setShowAddTraining] = useState(false);
  const [tTitle, setTTitle] = useState("");
  const [tModule, setTModule] = useState("Módulo 1 • Boas-vindas");
  const [tDesc, setTDesc] = useState("");
  const [tVideoType, setTVideoType] = useState<"youtube" | "upload">("youtube");
  const [tVideoUrl, setTVideoUrl] = useState("");
  const [uploadingTrainingVideo, setUploadingTrainingVideo] = useState(false);
  const trainingFileRef = useRef<HTMLInputElement>(null);

  // Form Novo Material de Divulgação
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [mTitle, setMTitle] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mType, setMType] = useState<"image" | "video" | "script">("image");
  const [mMediaUrl, setMMediaUrl] = useState("");
  const [mCopyText, setMCopyText] = useState("");
  const [uploadingMaterialFile, setUploadingMaterialFile] = useState(false);
  const materialFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    setLoading(true);
    const res = await getPartnerResourcesAction();
    if (res.success) {
      setTrainings(res.trainings || []);
      setMaterials(res.materials || []);
    }
    setLoading(false);
  };

  const persistResources = async (
    nextTrainings: PartnerTrainingItem[],
    nextMaterials: PartnerPromoMaterialItem[]
  ) => {
    setSaving(true);
    setTrainings(nextTrainings);
    setMaterials(nextMaterials);
    await savePartnerResourcesAction({
      trainings: nextTrainings,
      materials: nextMaterials,
    });
    setSaving(false);
  };

  const handleFileUpload = async (
    file: File,
    onDone: (url: string) => void,
    setBusy: (b: boolean) => void
  ) => {
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert(data.error || "Erro ao enviar arquivo do computador.");
      } else if (data.url) {
        onDone(data.url);
      }
    } catch (e: any) {
      alert("Erro no upload: " + (e.message || "Falha de conexão"));
    } finally {
      setBusy(false);
    }
  };

  const handleCreateTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim() || !tVideoUrl.trim()) {
      alert("Informe o título da aula e o link/vídeo.");
      return;
    }
    const item: PartnerTrainingItem = {
      id: `trn_${Date.now()}`,
      title: tTitle.trim(),
      moduleName: tModule.trim() || "Treinamento Geral",
      description: tDesc.trim(),
      videoType: tVideoType,
      videoUrl: tVideoUrl.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [...trainings, item];
    await persistResources(next, materials);
    setTTitle("");
    setTDesc("");
    setTVideoUrl("");
    setShowAddTraining(false);
  };

  const handleDeleteTraining = async (id: string) => {
    if (!confirm("Remover esta aula de treinamento?")) return;
    const next = trainings.filter((t) => t.id !== id);
    await persistResources(next, materials);
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) {
      alert("Informe um título para o material.");
      return;
    }
    const item: PartnerPromoMaterialItem = {
      id: `mat_${Date.now()}`,
      title: mTitle.trim(),
      description: mDesc.trim(),
      type: mType,
      mediaUrl: mMediaUrl.trim(),
      copyText: mCopyText.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [...materials, item];
    await persistResources(trainings, next);
    setMTitle("");
    setMDesc("");
    setMMediaUrl("");
    setMCopyText("");
    setShowAddMaterial(false);
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm("Remover este material de divulgação?")) return;
    const next = materials.filter((m) => m.id !== id);
    await persistResources(trainings, next);
  };

  return (
    <div className="space-y-8">
      {/* ═══════════════════════════════════════════════════════════════════
          SEÇÃO 1: ACADEMIA DE TREINAMENTO DOS PARCEIROS (YOUTUBE OU UPLOAD PC)
         ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-fuchsia-400" />
              <h2 className="text-xl font-black text-white">
                Treinamento de Parceiros (Vídeos do YouTube ou Subir do PC)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30">
                {trainings.length} {trainings.length === 1 ? "Aula" : "Aulas"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Adicione aulas em vídeo (link do YouTube ou arquivo MP4 enviado direto do seu computador). Elas aparecem imediatamente dentro do painel <code>/parceiro/dashboard</code>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddTraining(!showAddTraining)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>+ Adicionar Aula / Vídeo</span>
          </button>
        </div>

        {/* FORMULÁRIO DE NOVA AULA */}
        {showAddTraining && (
          <form
            onSubmit={handleCreateTraining}
            className="p-5 rounded-2xl bg-zinc-950/90 border border-fuchsia-500/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-fuchsia-300 flex items-center gap-2">
                <Video className="w-4 h-4" />
                Nova Aula para Parceiros
              </h4>
              <button
                type="button"
                onClick={() => setShowAddTraining(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Fechar ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                  Título da Aula
                </label>
                <input
                  type="text"
                  required
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  placeholder="Ex: Como abordar clientes e fechar vendas todos os dias"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                  Módulo / Categoria
                </label>
                <input
                  type="text"
                  value={tModule}
                  onChange={(e) => setTModule(e.target.value)}
                  placeholder="Ex: Módulo 1 • Primeiros Passos"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white"
                />
              </div>
            </div>

            {/* ESCOLHA DA ORIGEM DO VÍDEO: YOUTUBE OU UPLOAD DO PC */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase">
                Origem do Vídeo
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTVideoType("youtube")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                    tVideoType === "youtube"
                      ? "bg-red-600/20 border-red-500 text-red-300"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400"
                  }`}
                >
                  <PlayCircle className="w-4 h-4 text-red-500" />
                  <span>Link do YouTube</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTVideoType("upload")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                    tVideoType === "upload"
                      ? "bg-fuchsia-600/20 border-fuchsia-500 text-fuchsia-300"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400"
                  }`}
                >
                  <Upload className="w-4 h-4 text-fuchsia-400" />
                  <span>Subir Vídeo do PC (.mp4 / .webm)</span>
                </button>
              </div>

              {tVideoType === "youtube" ? (
                <div>
                  <input
                    type="text"
                    value={tVideoUrl}
                    onChange={(e) => setTVideoUrl(e.target.value)}
                    placeholder="Cole aqui o link do YouTube (ex: https://www.youtube.com/watch?v=...)"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                  />
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    ref={trainingFileRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, setTVideoUrl, setUploadingTrainingVideo);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingTrainingVideo}
                    onClick={() => trainingFileRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-2"
                  >
                    {uploadingTrainingVideo ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-fuchsia-400" />
                        <span>Enviando vídeo do PC...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-fuchsia-400" />
                        <span>Escolher Vídeo no Computador (até 64MB)</span>
                      </>
                    )}
                  </button>
                  <input
                    type="text"
                    value={tVideoUrl}
                    onChange={(e) => setTVideoUrl(e.target.value)}
                    placeholder="Ou cole a URL direta do vídeo (.mp4)"
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                Resumo / Instruções abaixo da aula (opcional)
              </label>
              <textarea
                rows={2}
                value={tDesc}
                onChange={(e) => setTDesc(e.target.value)}
                placeholder="Explique o que o parceiro vai aprender nesta aula..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || uploadingTrainingVideo}
                className="px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>Salvar Aula no Painel do Parceiro</span>
              </button>
            </div>
          </form>
        )}

        {/* LISTA DE AULAS CADASTRADAS */}
        {loading ? (
          <div className="py-8 flex items-center justify-center text-zinc-400 gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-fuchsia-400" />
            <span>Carregando treinamentos...</span>
          </div>
        ) : trainings.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-zinc-800 text-center text-zinc-500 text-xs">
            Nenhuma aula adicionada ainda. Clique em <strong>+ Adicionar Aula / Vídeo</strong> para enviar vídeos do YouTube ou do seu PC.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainings.map((t) => {
              const ytEmbed = t.videoType === "youtube" ? toYoutubeEmbedUrl(t.videoUrl) : null;
              return (
                <div
                  key={t.id}
                  className="rounded-2xl bg-zinc-950/80 border border-zinc-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-video bg-black relative">
                      {ytEmbed ? (
                        <iframe
                          src={ytEmbed}
                          title={t.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video src={t.videoUrl} controls className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="p-4 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-fuchsia-400">
                        {t.moduleName || "Treinamento"}
                      </span>
                      <h4 className="font-black text-sm text-white leading-snug">{t.title}</h4>
                      {t.description && (
                        <p className="text-xs text-zinc-400 line-clamp-2">{t.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-zinc-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase">
                      {t.videoType === "youtube" ? "YouTube" : "Vídeo do PC"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteTraining(t.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"
                      title="Excluir aula"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          SEÇÃO 2: MATERIAIS DE DIVULGAÇÃO (CRIATIVOS, VÍDEOS, IMAGENS E COPIES)
         ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FolderOpen className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-black text-white">
                Materiais de Divulgação para Parceiros (Banners, Vídeos e Textos)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {materials.length} {materials.length === 1 ? "Material" : "Materiais"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Suba artes, vídeos criativos para Reels/Status ou textos prontos de WhatsApp para o parceiro baixar e copiar com 1 clique.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddMaterial(!showAddMaterial)}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>+ Adicionar Material de Divulgação</span>
          </button>
        </div>

        {/* FORMULÁRIO DE NOVO MATERIAL */}
        {showAddMaterial && (
          <form
            onSubmit={handleCreateMaterial}
            className="p-5 rounded-2xl bg-zinc-950/90 border border-emerald-500/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-300 flex items-center gap-2">
                <FolderOpen className="w-4 h-4" />
                Novo Material para Divulgação
              </h4>
              <button
                type="button"
                onClick={() => setShowAddMaterial(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Fechar ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                  Título do Material
                </label>
                <input
                  type="text"
                  required
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  placeholder="Ex: Criativo Reels Salão de Beleza + Script WhatsApp"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                  Tipo de Material
                </label>
                <select
                  value={mType}
                  onChange={(e) => setMType(e.target.value as any)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white"
                >
                  <option value="image">🖼️ Imagem / Banner Criativo (Subir do PC ou URL)</option>
                  <option value="video">🎬 Vídeo Criativo p/ Reels/Status (Subir do PC ou YouTube)</option>
                  <option value="script">💬 Script / Texto Pronto de Abordagem (WhatsApp)</option>
                </select>
              </div>
            </div>

            {mType !== "script" && (
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase">
                  Arquivo de Mídia (Subir do PC ou colar link)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    ref={materialFileRef}
                    type="file"
                    accept={mType === "image" ? "image/*" : "video/*"}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, setMMediaUrl, setUploadingMaterialFile);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingMaterialFile}
                    onClick={() => materialFileRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-2"
                  >
                    {uploadingMaterialFile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        <span>Enviando arquivo...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>Subir {mType === "image" ? "Imagem" : "Vídeo"} do Computador</span>
                      </>
                    )}
                  </button>
                  <input
                    type="text"
                    value={mMediaUrl}
                    onChange={(e) => setMMediaUrl(e.target.value)}
                    placeholder="Ou cole o link da imagem/vídeo aqui"
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                Texto de Legenda / Script de Abordagem para o Parceiro Copiar (Opcional)
              </label>
              <textarea
                rows={3}
                value={mCopyText}
                onChange={(e) => setMCopyText(e.target.value)}
                placeholder="Digite o texto pronto que o parceiro poderá copiar com 1 clique para enviar no WhatsApp ou postar junto com o criativo..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving || uploadingMaterialFile}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>Disponibilizar Material para Parceiros</span>
              </button>
            </div>
          </form>
        )}

        {/* LISTA DE MATERIAIS */}
        {materials.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-zinc-800 text-center text-zinc-500 text-xs">
            Nenhum material de divulgação cadastrado ainda. Clique em <strong>+ Adicionar Material de Divulgação</strong> para subir banners, vídeos ou scripts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {materials.map((m) => {
              const ytEmbed = m.type === "video" && m.mediaUrl ? toYoutubeEmbedUrl(m.mediaUrl) : null;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl bg-zinc-950/80 border border-zinc-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {m.type === "image" && m.mediaUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.mediaUrl} alt={m.title} className="w-full h-44 object-cover bg-black" />
                    )}
                    {m.type === "video" && m.mediaUrl && (
                      <div className="aspect-video bg-black">
                        {ytEmbed ? (
                          <iframe src={ytEmbed} title={m.title} className="w-full h-full" allowFullScreen />
                        ) : (
                          <video src={m.mediaUrl} controls className="w-full h-full object-cover" />
                        )}
                      </div>
                    )}
                    <div className="p-4 space-y-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-400">
                        {m.type === "image" ? (
                          <>
                            <ImageIcon className="w-3 h-3" /> Criativo / Imagem
                          </>
                        ) : m.type === "video" ? (
                          <>
                            <Video className="w-3 h-3" /> Vídeo p/ Divulgação
                          </>
                        ) : (
                          <>
                            <FileText className="w-3 h-3" /> Script Pronto
                          </>
                        )}
                      </span>
                      <h4 className="font-black text-sm text-white">{m.title}</h4>
                      {m.copyText && (
                        <p className="text-xs text-zinc-400 bg-zinc-900 p-2.5 rounded-xl border border-zinc-800 whitespace-pre-line line-clamp-4">
                          {m.copyText}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-zinc-800/80 flex items-center justify-between">
                    {m.mediaUrl ? (
                      <a
                        href={m.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Abrir / Baixar
                      </a>
                    ) : (
                      <span className="text-[10px] text-zinc-500">Texto copiável</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMaterial(m.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"
                      title="Remover material"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
