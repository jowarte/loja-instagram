"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  FolderOpen,
  Download,
  Copy,
  Check,
  Image as ImageIcon,
  Video,
  FileText,
} from "lucide-react";
import {
  getPartnerResourcesAction,
  PartnerTrainingItem,
  PartnerPromoMaterialItem,
} from "@/app/admin/afiliados-equipe/actions";
import { toYoutubeEmbedUrl } from "./PartnerResourcesManager";

export function PartnerResourcesViewer() {
  const [trainings, setTrainings] = useState<PartnerTrainingItem[]>([]);
  const [materials, setMaterials] = useState<PartnerPromoMaterialItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    getPartnerResourcesAction().then((res) => {
      if (res.success) {
        setTrainings(res.trainings || []);
        setMaterials(res.materials || []);
      }
    });
  }, []);

  const copyScript = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (trainings.length === 0 && materials.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* TREINAMENTOS EM VÍDEO */}
      {trainings.length > 0 && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">
                Treinamento Oficial de Parceiros
              </h3>
              <p className="text-xs text-zinc-400">
                Assista às aulas práticas para acelerar suas indicações e vendas recorrentes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trainings.map((t) => {
              const ytEmbed = t.videoType === "youtube" ? toYoutubeEmbedUrl(t.videoUrl) : null;
              return (
                <div
                  key={t.id}
                  className="rounded-2xl bg-zinc-950/90 border border-zinc-800 overflow-hidden flex flex-col"
                >
                  <div className="aspect-video bg-black">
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
                      {t.moduleName || "Aula"}
                    </span>
                    <h4 className="font-black text-sm text-white leading-snug">{t.title}</h4>
                    {t.description && (
                      <p className="text-xs text-zinc-400 leading-relaxed">{t.description}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MATERIAIS DE DIVULGAÇÃO */}
      {materials.length > 0 && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">
                Materiais Prontos para Divulgação
              </h3>
              <p className="text-xs text-zinc-400">
                Baixe os criativos em vídeo/imagem e copie os scripts prontos para abordar clientes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {materials.map((m) => {
              const ytEmbed = m.type === "video" && m.mediaUrl ? toYoutubeEmbedUrl(m.mediaUrl) : null;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl bg-zinc-950/90 border border-zinc-800 overflow-hidden flex flex-col justify-between"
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
                            <ImageIcon className="w-3 h-3" /> Imagem / Criativo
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
                        <p className="text-xs text-zinc-300 bg-zinc-900 p-3 rounded-xl border border-zinc-800 whitespace-pre-line">
                          {m.copyText}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-zinc-800/80 flex items-center gap-2">
                    {m.mediaUrl && (
                      <a
                        href={m.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar Arquivo</span>
                      </a>
                    )}
                    {m.copyText && (
                      <button
                        type="button"
                        onClick={() => copyScript(m.copyText!, m.id)}
                        className="flex-1 py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Texto Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar Texto</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

