"use client";

import React from "react";
import { GalleryHorizontalEnd, LayoutGrid, X, ImagePlus, Sparkles } from "lucide-react";
import { GalleryBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { MediaDropzone } from "../MediaDropzone";

interface GalleryBlockProps {
  data: GalleryBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<GalleryBlockData>) => void;
}

export function GalleryBlock({ data, isEditMode = false, onUpdate }: GalleryBlockProps) {
  const {
    badge = "Nossa Galeria",
    title = "Momentos Únicos",
    subtitle = "Confira em detalhes a qualidade que entregamos para nossos clientes todos os dias.",
    images = [],
    columns = 3,
    theme = "light",
    bgColor = "transparent",
  } = data;

  const isLight = theme === "light" || bgColor === "white" || bgColor === "light" || bgColor === "transparent";

  const handleFieldChange = (field: keyof GalleryBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  const addImage = (url: string) => {
    onUpdate?.({
      ...data,
      images: [...images, { url, caption: "" }]
    });
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onUpdate?.({ ...data, images: newImages });
  };

  const updateCaption = (index: number, caption: string) => {
    const newImages = [...images];
    newImages[index].caption = caption;
    onUpdate?.({ ...data, images: newImages });
  };

  const gridColsClass = 
    columns === 1 ? "grid-cols-1 max-w-2xl mx-auto" :
    columns === 2 ? "grid-cols-1 sm:grid-cols-2" :
    columns === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" :
    "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section
      className={`py-16 sm:py-24 px-4 sm:px-8 relative overflow-hidden transition-all duration-300 ${
        isLight ? "bg-gradient-to-b from-white to-zinc-50/50 text-zinc-900" : "bg-zinc-950 text-white"
      }`}
      style={{ backgroundColor: bgColor !== "transparent" ? bgColor : undefined }}
    >
      {/* Elementos Decorativos de Fundo */}
      <div className={`absolute top-0 right-1/3 w-[500px] h-[500px] rounded-full blur-[100px] pointer-events-none ${isLight ? "bg-violet-100/50" : "bg-violet-900/10"}`} />
      <div className={`absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full blur-[100px] pointer-events-none ${isLight ? "bg-fuchsia-100/50" : "bg-fuchsia-900/10"}`} />

      <div className="max-w-7xl mx-auto flex flex-col items-center gap-14 relative z-10">
        
        {/* Cabecalho Premium */}
        <div className="flex flex-col items-center text-center gap-5 max-w-3xl w-full">
          {(badge || isEditMode) && (
            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest backdrop-blur-sm ${
              isLight 
                ? "bg-violet-50 border border-violet-100 text-violet-600 shadow-sm" 
                : "bg-violet-500/10 border border-violet-500/20 text-violet-400"
            }`}>
              <Sparkles className="w-3.5 h-3.5" />
              <InlineText
                value={badge}
                onChange={(val) => handleFieldChange("badge", val)}
                isEditMode={isEditMode}
                placeholder="Destaque..."
              />
            </div>
          )}

          <h2 className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight ${
            isLight ? "text-zinc-900" : "text-white"
          }`}>
            <InlineText
              value={title}
              onChange={(val) => handleFieldChange("title", val)}
              isEditMode={isEditMode}
              placeholder="Título grandioso..."
              as="h2"
            />
          </h2>

          <div className={`text-lg sm:text-xl font-medium leading-relaxed max-w-2xl ${
            isLight ? "text-zinc-500" : "text-zinc-400"
          }`}>
            <InlineText
              value={subtitle}
              onChange={(val) => handleFieldChange("subtitle", val)}
              isEditMode={isEditMode}
              placeholder="Descrição impactante da galeria..."
              as="p"
            />
          </div>
          
          {isEditMode && (
            <div className="flex gap-4 mt-6 justify-center items-center bg-zinc-900/90 backdrop-blur-md px-6 py-3 rounded-full border border-zinc-800 shadow-2xl animate-in slide-in-from-bottom-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Colunas:</span>
              {[1, 2, 3, 4].map(c => (
                <button
                  key={c}
                  onClick={() => handleFieldChange("columns", c)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black transition-all ${
                    columns === c 
                      ? "bg-gradient-to-tr from-violet-600 to-fuchsia-600 text-white shadow-lg scale-110" 
                      : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Grid de Imagens Bento/Masonry Vibe */}
        <div className={`w-full grid gap-4 sm:gap-6 ${gridColsClass}`}>
          {images.map((img, i) => (
            <div 
              key={i} 
              className="group relative flex flex-col aspect-[4/5] rounded-[2rem] overflow-hidden shadow-xl bg-zinc-900/5 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1"
            >
              {/* Imagem com Efeito de Zoom */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img 
                  src={img.url} 
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
                  alt={img.caption || `Imagem ${i+1}`} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
              </div>
              
              {/* Conteúdo Overlay (Legenda) */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col justify-end pointer-events-auto">
                <div className="translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  {(img.caption || isEditMode) && (
                    <div className="text-white text-base sm:text-lg font-bold leading-snug drop-shadow-md">
                      <InlineText
                        value={img.caption || ""}
                        onChange={(val) => updateCaption(i, val)}
                        isEditMode={isEditMode}
                        placeholder="Adicionar legenda descritiva..."
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Botão de Excluir */}
              {isEditMode && (
                <button 
                  onClick={() => removeImage(i)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-red-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-500 hover:scale-110 shadow-lg backdrop-blur-md z-20"
                  title="Remover imagem"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
          
          {/* Dropzone Premium */}
          {isEditMode && (
            <div className={`relative aspect-[4/5] w-full rounded-[2rem] overflow-hidden border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-4 group/drop ${
              isLight 
                ? "border-violet-300 bg-violet-50/50 hover:bg-violet-100 hover:border-violet-400" 
                : "border-violet-500/30 bg-violet-500/5 hover:bg-violet-500/10 hover:border-violet-400/60"
            }`}>
              <MediaDropzone
                acceptVideo={false}
                onUploaded={addImage}
                className="absolute inset-0 opacity-0 cursor-pointer h-full w-full z-20"
              />
              <div className="w-16 h-16 rounded-full bg-violet-500/10 flex items-center justify-center group-hover/drop:scale-110 group-hover/drop:bg-violet-500/20 transition-all duration-300 relative z-10">
                <ImagePlus className="w-8 h-8 text-violet-500" />
              </div>
              <div className="text-center relative z-10">
                <span className="block text-sm font-black uppercase tracking-widest text-violet-600">
                  Adicionar Foto
                </span>
                <span className="block text-[10px] font-medium text-violet-500/70 mt-1 px-4">
                  Clique ou arraste uma imagem
                </span>
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
