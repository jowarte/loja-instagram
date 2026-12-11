"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { FileText, Music, Image as ImageIcon, Video, Trash2 } from "lucide-react";

const MediaNode = ({ data, selected }: NodeProps) => {
  const getIcon = () => {
    switch (data.mediaType) {
      case 'audio': return <Music className="w-5 h-5 text-pink-400" />;
      case 'video': return <Video className="w-5 h-5 text-orange-400" />;
      case 'image': return <ImageIcon className="w-5 h-5 text-emerald-400" />;
      default: return <FileText className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className={`px-4 py-3 shadow-2xl rounded-2xl bg-[#18181b] border-2 transition-all min-w-[220px] group ${selected ? "border-purple-500 shadow-purple-500/20" : "border-zinc-800"}`}>
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(168,85,247,0.5)] transition-transform hover:scale-125" 
      />
      
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
           <div className="p-1.5 bg-zinc-900 rounded-lg">
             {getIcon()}
           </div>
           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
             Mídia ({data.mediaType || 'Documento'})
           </span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
           <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] text-zinc-300 font-medium line-clamp-1 italic">
           {data.fileName || "Nenhum arquivo selecionado"}
        </div>
        
        {data.caption && (
          <div className="p-2 bg-black/40 rounded-lg text-[10px] text-zinc-500 max-w-[220px] whitespace-pre-wrap break-words">
            {data.caption}
          </div>
        )}
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(168,85,247,0.5)] transition-transform hover:scale-125" 
      />
    </div>
  );
};

export default memo(MediaNode);
