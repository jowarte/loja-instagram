"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { MessageSquare, Trash2, Image, Zap } from 'lucide-react';

export const TextNode = memo(({ data }: any) => {
  return (
    <div className="glass-card relative min-w-[250px] max-w-[420px] rounded-2xl border border-zinc-800 shadow-2xl group transition-all">
      {/* Header */}
      <div className="bg-zinc-800/50 px-4 py-2 border-b border-zinc-800 flex items-center justify-between rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="p-1 px-1.5 bg-blue-500/20 rounded text-blue-400">
            <MessageSquare className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 uppercase">Mensagem de Texto</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-50"
          title="Excluir Bloco"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2">
        {data.items && data.items.length > 0 ? (
          <div className="space-y-2">
            {data.items.slice(0, 3).map((item: any, i: number) => (
              <div key={item.id || i} className="text-[13px] text-white leading-relaxed bg-zinc-900/80 p-3 rounded-xl border border-zinc-700/50 flex items-start gap-3 shadow-lg">
                <div className="mt-1 shrink-0">
                  {item.type === 'text' && <MessageSquare className="w-4 h-4 text-blue-400" />}
                  {item.type === 'media' && <Image className="w-4 h-4 text-purple-400" />}
                  {item.type === 'interval' && <Zap className="w-4 h-4 text-amber-500" />}
                </div>
                <span className="whitespace-pre-wrap break-words flex-1 font-medium">
                  {item.type === 'text' ? (item.content || '...') : 
                   item.type === 'media' ? (item.fileName || 'Mídia Selecionada') : 
                   `Aguardar ${item.min}-${item.max}s`}
                </span>
              </div>
            ))}
            {data.items.length > 3 && (
              <p className="text-[9px] text-zinc-500 text-center font-bold uppercase tracking-widest">+ {data.items.length - 3} itens</p>
            )}
          </div>
        ) : (
          <div className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/50 p-3 rounded-xl border border-zinc-800/50 italic max-w-[280px] max-h-[180px] overflow-y-auto custom-scrollbar whitespace-pre-wrap break-words">
            {data.text || data.label || 'Digite sua mensagem aqui...'}
          </div>
        )}
        
        {/* Simple preview of data tags if any */}
        {data.variables && (
           <div className="flex flex-wrap gap-1">
             {data.variables.map((v: string) => (
               <span key={v} className="text-[9px] px-1.5 py-0.5 bg-zinc-800 text-zinc-500 rounded">@{v}</span>
             ))}
           </div>
        )}

        {/* Indicator if message is set to be deleted */}
        {data.isDeleted && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-red-400 font-medium bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20 w-fit">
            <Trash2 className="w-3 h-3" />
            Apaga após {data.deletedDelay || 5}s
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-lime-400 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(163,230,53,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-4 !h-4 !bg-lime-400 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(163,230,53,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

TextNode.displayName = 'TextNode';
