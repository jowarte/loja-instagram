"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Code2, Trash2, ArrowRight, Globe } from 'lucide-react';

export const APIRequestNode = memo(({ data }: any) => {
  return (
    <div className="glass-card min-w-[250px] rounded-2xl border border-zinc-500/30 shadow-lg overflow-hidden group">
      {/* Header */}
      <div className="bg-zinc-500/10 px-4 py-2 border-b border-zinc-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-zinc-500/20 rounded text-zinc-400">
            <Code2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Requisição API</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
           <div className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${data.method === 'GET' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {data.method || 'POST'}
           </div>
           <div className="text-[10px] text-zinc-500 font-mono truncate flex-1">
              {data.url || 'https://api.exemplo.com'}
           </div>
        </div>
        
        <div className="flex flex-col gap-2">
           <div className="flex items-center justify-between text-[9px] font-bold text-emerald-400/80 uppercase">
              <span>Sucesso (2xx)</span>
              <ArrowRight className="w-3 h-3" />
           </div>
           <div className="flex items-center justify-between text-[9px] font-bold text-red-400/80 uppercase">
              <span>Erro (4xx/5xx)</span>
              <ArrowRight className="w-3 h-3" />
           </div>
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-zinc-500 !border-4 !border-zinc-950 !-left-2 shadow-lg transition-transform hover:scale-125"
      />
      
      {/* Output Handles */}
      <div className="absolute right-0 h-full top-0 flex flex-col justify-end pb-8 gap-11">
        <Handle
          type="source"
          id="success"
          position={Position.Right}
          className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Sucesso"
        />
        <Handle
          type="source"
          id="error"
          position={Position.Right}
          className="!w-4 !h-4 !bg-red-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Erro"
        />
      </div>
    </div>
  );
});

APIRequestNode.displayName = 'APIRequestNode';
