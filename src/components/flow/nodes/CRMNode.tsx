import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Database, Trash2, Users } from 'lucide-react';

export const CRMNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-emerald-600/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] rounded-3xl min-w-[280px] group transition-all relative">
      {/* Header */}
      <div className="bg-emerald-600/10 px-5 py-4 border-b border-emerald-600/20 flex items-center justify-between rounded-t-3xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600 rounded-xl shadow-lg shadow-emerald-600/30">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-emerald-500 text-sm uppercase tracking-wider">Salvar no CRM</h3>
            <p className="text-[9px] text-emerald-500/70 font-bold uppercase tracking-widest">Captura de Lead</p>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded-xl transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
           <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        <div className="bg-emerald-600/5 border border-emerald-600/10 rounded-2xl p-3 flex items-center justify-center gap-2">
            <Database className="w-4 h-4 text-emerald-500/70" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
               Envia variáveis coletadas ao BD
            </span>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-emerald-600 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-emerald-600 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

CRMNode.displayName = 'CRMNode';
