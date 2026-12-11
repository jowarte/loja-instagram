"use client";

import React, { useState, useRef } from "react";
import { Upload } from "lucide-react";

interface MediaDropzoneProps {
  /** Accepts both image and video? */
  acceptVideo?: boolean;
  /** Called when upload succeeds with the URL and file type */
  onUploaded: (url: string, fileType: "image" | "video") => void;
  /** Optional class overrides */
  className?: string;
}

/**
 * 🖼️ DROPZONE INTERATIVO
 * Aceita drag & drop e clique para subir arquivos.
 * Usado como placeholder em blocos sem imagem/vídeo.
 */
export function MediaDropzone({ acceptVideo = true, onUploaded, className }: MediaDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (json.url) {
        const isVideo = file.type.startsWith("video/");
        onUploaded(json.url, isVideo ? "video" : "image");
      } else {
        alert("Erro no upload: " + (json.error || "Tente novamente."));
      }
    } catch {
      alert("Erro ao enviar arquivo.");
    } finally {
      setUploading(false);
    }
  };

  const acceptTypes = acceptVideo ? "image/*,video/*" : "image/*";
  const formatLabel = acceptVideo ? "PNG, JPG, WEBP, MP4, WEBM" : "PNG, JPG, WEBP";

  return (
    <div
      className={`w-full aspect-[4/5] max-h-[500px] min-h-[260px] rounded-[3rem] border-4 border-dashed flex flex-col items-center justify-center gap-4 p-6 text-center cursor-pointer transition-all duration-200 ${
        dragging
          ? "border-violet-600 bg-violet-100 scale-[1.02]"
          : "border-violet-300 bg-violet-50/80 hover:border-violet-500 hover:bg-violet-100/60"
      } ${className || ""}`}
      onClick={() => fileInputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(false); }}
      onDrop={(e) => {
        e.preventDefault(); e.stopPropagation(); setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        if (file.type.startsWith("image/") || (acceptVideo && file.type.startsWith("video/"))) {
          handleUpload(file);
        } else {
          alert(acceptVideo ? "Arraste uma imagem ou vídeo." : "Arraste uma imagem.");
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
      {uploading ? (
        <>
          <div className="w-12 h-12 border-4 border-violet-400 border-t-transparent rounded-full animate-spin" />
          <p className="font-extrabold text-sm text-zinc-800">Enviando arquivo...</p>
        </>
      ) : (
        <>
          <Upload className="w-12 h-12 text-violet-500" />
          <p className="font-extrabold text-sm text-zinc-800">
            {dragging ? "Solte o arquivo aqui!" : "Clique ou arraste para enviar"}
          </p>
          <p className="text-xs text-violet-500 font-medium">{formatLabel}</p>
        </>
      )}
    </div>
  );
}
