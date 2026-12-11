"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { GitBranch, Trash2, ArrowRight, Percent } from 'lucide-react';

export const ABTestNode = memo(({ data }: any) => {
  return (
    <div className="glass-card min-w-[250px] rounded-2xl border border-purple-500/30 shadow-lg overflow-hidden group">
      {/* Header */}
      <div className="bg-purple-500/10 px-4 py-2 border-b border-purple-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-purple-500/20 rounded text-purple-400">
            <GitBranch className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">Teste A/B (Split)</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-purple-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="text-[11px] font-medium text-zinc-400 flex items-center gap-2">
           Distribuição de Tráfego:
        </div>
        
        <div className="flex flex-col gap-2">
           <div className="flex items-center justify-between p-2 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <span className="text-[10px] text-zinc-400 font-bold">Lado A</span>
              <span className="text-[10px] text-purple-400 font-black">{data.splitA || 50}%</span>
           </div>
           <div className="flex items-center justify-between p-2 bg-zinc-900/50 rounded-xl border border-zinc-800">
              <span className="text-[10px] text-zinc-400 font-bold">Lado B</span>
              <span className="text-[10px] text-zinc-500 font-black">{100 - (data.splitA || 50)}%</span>
           </div>
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-left-2 shadow-lg transition-transform hover:scale-125"
      />
      
      {/* Output Handles */}
      <div className="absolute right-0 h-full top-0 flex flex-col justify-end pb-8 gap-11">
        <Handle
          type="source"
          id="pathA"
          position={Position.Right}
          className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Caminho A"
        />
        <Handle
          type="source"
          id="pathB"
          position={Position.Right}
          className="!w-4 !h-4 !bg-zinc-700 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
          title="Caminho B"
        />
      </div>
    </div>
  );
});

ABTestNode.displayName = 'ABTestNode';
