import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Clock, Trash2, HelpCircle } from 'lucide-react';

export const AwaitingResponseNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-orange-600/50 shadow-[0_0_20px_rgba(234,88,12,0.2)] rounded-3xl min-w-[300px] group transition-all relative">
      {/* Header */}
      <div className="bg-orange-600/10 px-5 py-4 border-b border-orange-600/20 flex items-center justify-between rounded-t-3xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-600 rounded-xl shadow-lg shadow-orange-600/30">
            <HelpCircle className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-orange-500 text-sm uppercase tracking-wider">Aguardar Resposta</h3>
            <p className="text-[9px] text-orange-500/70 font-bold uppercase tracking-widest">Aguardar Lead</p>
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
        <div className="bg-orange-600/5 border border-orange-600/10 rounded-2xl p-3">
           <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Salvar em</span>
              <span className="text-xs font-mono font-bold text-orange-400">{data.saveField || 'resposta'}</span>
           </div>
           
           <div className="flex items-center gap-2 mt-3 pt-3 border-t border-orange-600/10">
              <Clock className="w-3 h-3 text-orange-500/70" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                 Timeout: {data.timeoutAmount || '30'} {data.timeoutUnit || 'Minutos'}
              </span>
           </div>
        </div>
        
        {data.preMessage && (
           <p className="text-[10px] text-zinc-400 font-mono bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/50 italic max-w-[280px] whitespace-pre-wrap break-words">
             "{data.preMessage}"
           </p>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-orange-600 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(234,88,12,0.5)] transition-transform hover:scale-125"
      />
      
      {/* Resposta principal */}
      <div className="absolute right-0 top-12">
        <Handle
          type="source"
          id="a"
          position={Position.Right}
          isConnectable={isConnectable}
          className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase text-emerald-500 tracking-widest whitespace-nowrap">Recebida</span>
      </div>
      
      {/* Fallback de Timeout */}
      <div className="absolute right-0 bottom-12">
        <Handle
          type="source"
          id="b"
          position={Position.Right}
          isConnectable={isConnectable}
          className="!w-4 !h-4 !bg-zinc-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_10px_rgba(113,113,122,0.5)] transition-transform hover:scale-125"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase text-zinc-500 tracking-widest whitespace-nowrap">Timeout</span>
      </div>
    </div>
  );
});

AwaitingResponseNode.displayName = 'AwaitingResponseNode';
