import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { MousePointerClick, ArrowRight, Trash2, Target, Globe } from 'lucide-react';

export const PixelNode = memo(({ data, isConnectable }: any) => {
  const isFacebook = data.pixelType === 'facebook';

  return (
    <div className={`bg-[#18181b]/95 backdrop-blur-md border-2 rounded-3xl min-w-[280px] overflow-hidden group transition-all ${isFacebook ? 'border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'border-fuchsia-500/50 shadow-[0_0_20px_rgba(217,70,239,0.2)]'}`}>
      {/* Header */}
      <div className={`px-5 py-4 border-b flex items-center justify-between ${isFacebook ? 'bg-blue-500/10 border-blue-500/20' : 'bg-fuchsia-500/10 border-fuchsia-500/20'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl shadow-lg ${isFacebook ? 'bg-blue-600 shadow-blue-600/20' : 'bg-fuchsia-600 shadow-fuchsia-600/20'}`}>
            {isFacebook ? (
              <span className="text-sm font-black text-white italic px-1">f</span>
            ) : (
              <Target className="w-4 h-4 text-white" />
            )}
          </div>
          <div>
            <h3 className={`font-bold text-sm uppercase tracking-wider ${isFacebook ? 'text-blue-400' : 'text-fuchsia-400'}`}>
              {isFacebook ? 'Facebook' : 'Pixel / Webhook'}
            </h3>
            <p className={`text-[9px] font-bold uppercase tracking-widest ${isFacebook ? 'text-blue-500/70' : 'text-fuchsia-500/70'}`}>
              {isFacebook ? 'CONVERSIONS API' : 'TRACKING EXTERNO'}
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
        {isFacebook ? (
          <div className="space-y-2">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Pixel ID</span>
                <span className="text-[10px] font-mono text-blue-400 font-bold">{data.fbPixelId || 'Não Config.'}</span>
             </div>
             <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-3 flex items-center justify-between group-hover:bg-blue-500/10 transition-colors">
                <span className="text-[11px] font-black text-white uppercase tracking-tighter">{data.fbEventName || 'Purchase'}</span>
                <div className="px-2 py-0.5 bg-blue-500/20 rounded text-[9px] font-bold text-blue-400">ACTIVE</div>
             </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
               <span className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-[9px] font-black text-white italic">{data.method || 'POST'}</span>
               <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Enviar Webhook</span>
            </div>
            <p className="text-[10px] text-zinc-400 font-mono line-clamp-1 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/50">
              {data.url || 'https://sua-api.com/webhook'}
            </p>
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className={`!w-4 !h-4 !border-4 !border-zinc-950 !-left-2 transition-transform hover:scale-125 ${isFacebook ? '!bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : '!bg-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.5)]'}`}
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className={`!w-4 !h-4 !border-4 !border-zinc-950 !-right-2 transition-transform hover:scale-125 ${isFacebook ? '!bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : '!bg-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.5)]'}`}
      />
    </div>
  );
});

PixelNode.displayName = 'PixelNode';
