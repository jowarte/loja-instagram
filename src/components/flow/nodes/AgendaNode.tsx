import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { CalendarClock, Trash2, Link as LinkIcon, Brain } from 'lucide-react';

export const AgendaNode = memo(({ data, isConnectable }: any) => {
  const isLinkMode = data.mode === 'link';

  return (
    <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-fuchsia-500/50 shadow-[0_0_20px_rgba(217,70,239,0.2)] rounded-3xl min-w-[280px] overflow-hidden group transition-all">
      {/* Header */}
      <div className="bg-fuchsia-500/10 px-5 py-4 border-b border-fuchsia-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-fuchsia-500 rounded-xl shadow-lg shadow-fuchsia-500/30">
            <CalendarClock className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-fuchsia-400 text-sm uppercase tracking-wider">Agendamento</h3>
            <p className="text-[9px] text-fuchsia-500/70 font-bold uppercase tracking-widest">
              {isLinkMode ? 'Modo Link (Bot)' : 'Modo Inteligência Artificial'}
            </p>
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
           <div className="flex-1 bg-fuchsia-500/5 border border-fuchsia-500/10 rounded-2xl p-3 flex flex-col items-center justify-center group-hover:bg-fuchsia-500/10 transition-colors">
              {isLinkMode ? (
                <LinkIcon className="w-6 h-6 text-fuchsia-400 mb-1" />
              ) : (
                <Brain className="w-6 h-6 text-fuchsia-400 mb-1" />
              )}
              <span className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-tighter text-center">
                {isLinkMode ? 'Envia Link' : 'Negocia Horário'}
              </span>
           </div>
        </div>
        <div className="px-3 py-2 bg-zinc-950 rounded-xl border border-zinc-800/50">
           <p className="text-[9px] text-zinc-500 leading-relaxed italic line-clamp-2">
              {data.initialMessage || (isLinkMode ? 'Para agendar, acesse nosso calendário...' : 'Ótimo! Qual dia e horário você prefere?')}
           </p>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-fuchsia-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(217,70,239,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-fuchsia-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(217,70,239,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

AgendaNode.displayName = 'AgendaNode';
