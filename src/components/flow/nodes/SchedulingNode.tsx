import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { CalendarClock, ArrowRight, Trash2, Clock, Hourglass } from 'lucide-react';

export const SchedulingNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.2)] rounded-3xl min-w-[280px] overflow-hidden group transition-all">
      {/* Header */}
      <div className="bg-orange-500/10 px-5 py-4 border-b border-orange-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500 rounded-xl shadow-lg shadow-orange-500/30">
            <Hourglass className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-orange-400 text-sm uppercase tracking-wider">Agendamento</h3>
            <p className="text-[9px] text-orange-500/70 font-bold uppercase tracking-widest">Atraso Programado</p>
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
        <div className="flex items-center gap-3">
           <div className="flex-1 bg-orange-500/5 border border-orange-500/10 rounded-2xl p-3 flex flex-col items-center justify-center group-hover:bg-orange-500/10 transition-colors">
              <span className="text-xl font-black text-white italic leading-none">
                {data.delayAmount || '0'}
              </span>
              <span className="text-[10px] font-bold text-orange-400 uppercase tracking-tighter">
                {data.delayUnit || 'minutos'}
              </span>
           </div>
           <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">Status</span>
              <span className="text-xs text-zinc-300 font-medium">Aguardando...</span>
           </div>
        </div>
        <div className="px-3 py-2 bg-zinc-950 rounded-xl border border-zinc-800/50">
           <p className="text-[9px] text-zinc-500 leading-relaxed italic">
              {data.actionType === 'until_date' ? 'Espera até uma data exata no calendário.' : 'O bot irá aguardar este tempo antes de enviar a próxima mensagem.'}
           </p>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-orange-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(249,115,22,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-orange-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(249,115,22,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

SchedulingNode.displayName = 'SchedulingNode';
