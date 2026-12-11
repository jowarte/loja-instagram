"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Filter, Split, ArrowRight, Trash2 } from 'lucide-react';

export const ConditionalNode = memo(({ data }: any) => {
  return (
    <div className="glass-card relative min-w-[250px] rounded-2xl border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)] group">
      {/* Header */}
      <div className="bg-emerald-500/10 px-4 py-2 border-b border-emerald-500/20 flex items-center justify-between rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-emerald-500/20 rounded text-emerald-400">
            <Split className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Condicional (IF/ELSE)</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-emerald-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="text-[11px] font-medium text-zinc-400">Se a resposta contiver:</div>
        <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800 text-xs text-white font-mono">
          {data.condition || 'Valor da Condição...'}
        </div>
        
        <div className="flex flex-col gap-2 mt-4">
           <div className="relative flex items-center justify-between text-[9px] font-bold text-emerald-400/80 uppercase pr-4">
              <span>Sim (Verdadeiro)</span>
              <ArrowRight className="w-3 h-3" />
              <Handle
                type="source"
                id="true"
                position={Position.Right}
                className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !absolute !-right-[18px] shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
                title="Verdadeiro"
              />
           </div>
           <div className="relative flex items-center justify-between text-[9px] font-bold text-red-400/80 uppercase pr-4">
              <span>Não (Falso)</span>
              <ArrowRight className="w-3 h-3" />
              <Handle
                type="source"
                id="false"
                position={Position.Right}
                className="!w-4 !h-4 !bg-rose-500 !border-4 !border-zinc-950 !absolute !-right-[18px] shadow-[0_0_10px_rgba(244,63,94,0.5)] transition-transform hover:scale-125"
                title="Falso"
              />
           </div>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

ConditionalNode.displayName = 'ConditionalNode';
