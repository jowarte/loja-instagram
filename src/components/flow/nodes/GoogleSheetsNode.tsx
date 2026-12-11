"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Table, Trash2, ArrowRight, Save } from 'lucide-react';

export const GoogleSheetsNode = memo(({ data }: any) => {
  return (
    <div className="glass-card min-w-[250px] rounded-2xl border border-emerald-500/30 shadow-lg overflow-hidden group">
      {/* Header */}
      <div className="bg-emerald-500/10 px-4 py-2 border-b border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-emerald-500/20 rounded text-emerald-400">
            <Table className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Google Sheets</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-emerald-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="text-[11px] font-medium text-zinc-400 flex items-center gap-2">
           Ação: <span className="text-emerald-400 font-bold">{data.action === 'update' ? 'Atualizar Linha' : 'Inserir Nova Linha'}</span>
        </div>
        <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800 text-[10px] text-zinc-300 font-mono truncate">
          {data.spreadsheetName || 'Selecionar Planilha...'}
        </div>
        <div className="flex items-center gap-1.5 text-[9px] text-zinc-500 italic">
           <Save className="w-3 h-3" /> {data.mappingCount || 0} campos mapeados
        </div>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-left-2 shadow-lg transition-transform hover:scale-125"
      />
      
      <Handle
        type="source"
        position={Position.Right}
        className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
      />
    </div>
  );
});

GoogleSheetsNode.displayName = 'GoogleSheetsNode';
