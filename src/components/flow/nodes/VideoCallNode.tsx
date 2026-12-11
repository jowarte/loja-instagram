"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Video, Trash2 } from "lucide-react";

const VideoCallNode = ({ data, selected }: NodeProps) => {
  return (
    <div className={`px-4 py-3 shadow-2xl rounded-2xl bg-[#09090b] border-2 transition-all min-w-[220px] group ${selected ? "border-green-400 shadow-green-400/20" : "border-zinc-800"}`}>
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-4 !h-4 !bg-green-400 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(74,222,128,0.5)] transition-transform hover:scale-125" 
      />
      
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
           <div className="p-1.5 bg-green-400/10 rounded-lg">
             <Video className="w-5 h-5 text-green-400" />
           </div>
           <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest">
             Vídeo Chamada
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
           {data.videoUrl ? "Vídeo configurado" : "Nenhum vídeo selecionado"}
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className="!w-4 !h-4 !bg-green-400 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(74,222,128,0.5)] transition-transform hover:scale-125" 
      />
    </div>
  );
};

export default memo(VideoCallNode);
