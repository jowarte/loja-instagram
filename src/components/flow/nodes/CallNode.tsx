"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { Phone, Trash2 } from "lucide-react";

const CallNode = ({ data, selected }: NodeProps) => {
  return (
    <div className={`px-4 py-3 shadow-2xl rounded-2xl bg-[#09090b] border-2 transition-all min-w-[220px] group ${selected ? "border-green-500 shadow-green-500/20" : "border-zinc-800"}`}>
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-4 !h-4 !bg-green-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(34,197,94,0.5)] transition-transform hover:scale-125" 
      />
      
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
           <div className="p-1.5 bg-green-500/10 rounded-lg">
             <Phone className="w-5 h-5 text-green-500" />
           </div>
           <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">
             Chamada Fake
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
           {data.audioUrl ? "Áudio configurado" : "Nenhum áudio selecionado"}
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className="!w-4 !h-4 !bg-green-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(34,197,94,0.5)] transition-transform hover:scale-125" 
      />
    </div>
  );
};

export default memo(CallNode);
