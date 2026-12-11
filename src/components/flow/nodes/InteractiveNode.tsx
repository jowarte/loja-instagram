"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { List, MousePointer2, Trash2 } from 'lucide-react';

export const InteractiveNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="group transition-all">
      <div className="bg-[#18181b]/95 backdrop-blur-md border-2 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.2)] rounded-3xl min-w-[280px] transition-all relative">
        {/* Header */}
        <div className="bg-indigo-500/10 px-5 py-4 border-b border-indigo-500/20 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20">
              <MousePointer2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Botões / Lista</h3>
              <p className="text-[10px] text-indigo-300 font-medium">Resposta Interativa</p>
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
        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Pergunta / Título</p>
            <div className="bg-zinc-900/50 rounded-xl p-3 border border-zinc-800 max-h-[180px] overflow-y-auto custom-scrollbar">
               <p className="text-xs text-zinc-300 leading-relaxed italic max-w-[260px] whitespace-pre-wrap break-words">
                 {data.title || "Escolha uma opção..."}
               </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Botões Configurados</p>
            <div className="grid grid-cols-1 gap-2">
                {(data.buttons || ['Botão 1', 'Botão 2']).map((btn: any, i: number) => {
                  const label = typeof btn === 'string' ? btn : btn.text;
                  const hasUrl = typeof btn !== 'string' && btn.url;
                  
                  return (
                    <div key={i} className={`relative border rounded-xl px-3 py-3 flex items-center justify-between transition-all ${hasUrl ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-500/5 border-indigo-500/20'}`}>
                       <span className={`text-[11px] font-bold ${hasUrl ? 'text-indigo-300' : 'text-indigo-400'}`}>
                         {label}
                       </span>
                       <Handle
                          type="source"
                          position={Position.Right}
                          id={`btn-${i}`}
                          className="!w-4 !h-4 !bg-indigo-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-transform hover:scale-125"
                       />
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Action Label */}
        <div className="px-5 py-3 bg-zinc-900/30 border-t border-zinc-800 flex justify-center">
           <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-tighter">Arraste de cada botão para o próximo passo</span>
        </div>

        {/* Input Handle */}
        <Handle
          type="target"
          position={Position.Left}
          isConnectable={isConnectable}
          className="!w-4 !h-4 !bg-indigo-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-transform hover:scale-125"
        />
      </div>
    </div>
  );
});

InteractiveNode.displayName = 'InteractiveNode';
