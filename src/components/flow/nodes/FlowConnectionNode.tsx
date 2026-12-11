import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Share2, Trash2, ExternalLink } from 'lucide-react';

export const FlowConnectionNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-indigo-600/50 shadow-[0_0_20px_rgba(79,70,229,0.2)] rounded-3xl min-w-[280px] overflow-hidden group transition-all">
      {/* Header */}
      <div className="bg-indigo-600/10 px-5 py-4 border-b border-indigo-600/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/30">
            <Share2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-indigo-400 text-sm uppercase tracking-wider">Conectar Fluxo</h3>
            <p className="text-[9px] text-indigo-400/70 font-bold uppercase tracking-widest">Salto de Lógica</p>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded-xl transition-all group-hover:opacity-100 opacity-0"
        >
           <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="bg-indigo-600/5 border border-indigo-600/10 rounded-2xl p-4 flex flex-col items-center gap-2 text-center">
           <ExternalLink className="w-5 h-5 text-indigo-500/50" />
           <div>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Ir para o Fluxo</p>
              <p className="text-xs font-bold text-white uppercase truncate max-w-[200px]">
                 {data.targetFlowName || 'Nenhum fluxo selecionado'}
              </p>
           </div>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-indigo-600 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-transform hover:scale-125"
      />

      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-indigo-600 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-transform hover:scale-125"
      />
      
      <div className="absolute -bottom-6 left-0 w-full text-center">
         <p className="text-[9px] font-bold text-indigo-500/50 uppercase tracking-widest animate-pulse">Salto Ativo</p>
      </div>
    </div>
  );
});

FlowConnectionNode.displayName = 'FlowConnectionNode';
