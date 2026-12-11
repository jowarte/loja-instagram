"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { ShieldCheck, Trash2, ArrowRight, AlertCircle } from 'lucide-react';

export const ValidatorNode = memo(({ data }: any) => {
  return (
    <div className="glass-card min-w-[250px] rounded-2xl border border-cyan-500/30 shadow-lg overflow-hidden group">
      {/* Header */}
      <div className="bg-cyan-500/10 px-4 py-2 border-b border-cyan-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-cyan-500/20 rounded text-cyan-400">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Validador de Dados</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-cyan-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="text-[11px] font-medium text-zinc-400 flex items-center gap-2">
           Esperado: <span className="text-cyan-400 font-bold uppercase tracking-tighter">{data.validationType || 'E-mail'}</span>
        </div>
        
        <div className="flex flex-col gap-2">
           <div className="flex items-center justify-between text-[9px] font-bold text-emerald-400/80 uppercase">
              <span>Válido</span>
              <ArrowRight className="w-3 h-3" />
           </div>
           <div className="flex items-center justify-between text-[9px] font-bold text-red-400/80 uppercase">
              <span>Inválido</span>
              <ArrowRight className="w-3 h-3" />
           </div>
        </div>
        
        <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-900 flex items-start gap-2">
           <AlertCircle className="w-3 h-3 text-zinc-600 mt-0.5" />
           <p className="text-[9px] text-zinc-500 italic leading-tight">Repetir pergunta até 3 vezes em caso de erro.</p>
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-cyan-500 !border-4 !border-zinc-950 !-left-2 shadow-lg transition-transform hover:scale-125"
      />
      
      {/* Output Handles */}
      <div className="absolute right-0 h-full top-0 flex flex-col justify-end pb-8 gap-11">
        <Handle
          type="source"
          id="valid"
          position={Position.Right}
          className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Válido"
        />
        <Handle
          type="source"
          id="invalid"
          position={Position.Right}
          className="!w-4 !h-4 !bg-red-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Inválido"
        />
      </div>
    </div>
  );
});

ValidatorNode.displayName = 'ValidatorNode';
