import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { QrCode, ArrowRight, Trash2 } from 'lucide-react';

export const PixNode = memo(({ data, isConnectable }: any) => {
  return (
    <div className="bg-[#18181b] border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)] rounded-2xl min-w-[280px] overflow-hidden group">
      {/* Header */}
      <div className="bg-cyan-500/10 px-4 py-3 border-b border-cyan-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-500 rounded-lg shadow-lg shadow-cyan-500/30">
            <QrCode className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-cyan-400 text-sm">Cobrança PIX</h3>
            <p className="text-[10px] text-cyan-500/70 font-mono uppercase tracking-wider">Gateway Automático</p>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-cyan-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 bg-zinc-900 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-400">{data.value ? `Valor: R$ ${data.value}` : 'R$ 37,00'}</span>
          {data.pixKey ? (
            <span className="px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[9px] font-mono text-cyan-400">Chave Definida</span>
          ) : (
            <span className="px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded text-[9px] font-mono text-amber-400">Sem Chave</span>
          )}
        </div>
        <div className="p-2 bg-zinc-950 rounded-lg border border-zinc-800 text-[11px] text-zinc-300 font-mono flex items-center justify-between line-clamp-1">
          {data.pixKey ? `PIX: ${data.pixKey}` : (data.title || 'Descrição do PIX')}
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-cyan-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-transform hover:scale-125"
      />
      
      {/* Right Direct Handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="success"
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-cyan-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-transform hover:scale-125"
      />
      
      {/* 2 Success/Fail branches */}
      <div className="flex bg-zinc-950 border-t border-zinc-800 rounded-b-2xl">
         <div className="relative flex-1 text-center py-3 text-[10px] font-black text-emerald-500 uppercase flex items-center justify-center gap-1 border-r border-zinc-800 group/paid">
            Pago
            <Handle
               type="source"
               position={Position.Bottom}
               id="paid"
               isConnectable={isConnectable}
               className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-bottom-2 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-transform hover:scale-125"
            />
         </div>
         <div className="relative flex-1 text-center py-3 text-[10px] font-black text-rose-500 uppercase flex items-center justify-center gap-1 group/expired">
            Expirou
            <Handle
               type="source"
               position={Position.Bottom}
               id="expired"
               isConnectable={isConnectable}
               className="!w-4 !h-4 !bg-rose-500 !border-4 !border-zinc-950 !-bottom-2 shadow-[0_0_10px_rgba(244,63,94,0.5)] transition-transform hover:scale-125"
            />
         </div>
      </div>
    </div>
  );
});

PixNode.displayName = 'PixNode';
