"use client";

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { MousePointer2, Trash2, Key } from 'lucide-react';

const InputNode = ({ data, selected }: NodeProps) => {
  return (
    <div className={`px-4 py-3 shadow-2xl rounded-2xl bg-[#09090b] border-2 transition-all min-w-[250px] group ${selected ? 'border-amber-500 shadow-amber-500/20' : 'border-zinc-800'}`}>
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-amber-500/20 rounded text-amber-500">
            <MousePointer2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Captura de Dados</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2">
         <p className="text-[10px] text-amber-500 font-medium italic">Pausa o fluxo até o usuário responder.</p>
         <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-[11px] text-zinc-300">
            <Key className="w-3.5 h-3.5 text-zinc-500" />
            <span className="font-bold truncate">Salvar em: @{data.variableName || 'variavel'}</span>
         </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-amber-400 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(251,191,36,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-4 !h-4 !bg-amber-400 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(251,191,36,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
};

export default memo(InputNode);
