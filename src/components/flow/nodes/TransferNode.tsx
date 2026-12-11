"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { UserCheck, Trash2, ArrowRightLeft, Users, User } from 'lucide-react';

export const TransferNode = memo(({ data, isConnectable }: any) => {
  const getTransferInfo = () => {
    const type = data.transferType || 'department'; // 'department' | 'agent'
    const mode = data.distributionMode || 'queue'; // 'queue' | 'round_robin'
    
    if (type === 'agent') {
      return {
        label: 'Atendente Direto',
        detail: data.agentName || 'Atendente não selecionado',
        icon: User,
        color: 'text-purple-400',
        bg: 'bg-purple-500/10'
      };
    }

    // Setor
    const modeLabel = mode === 'round_robin' ? 'Rodízio (Round-Robin)' : 'Fila Geral do Setor';
    return {
      label: `Setor: ${data.departmentName || 'Geral/Não selecionado'}`,
      detail: modeLabel,
      icon: Users,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10'
    };
  };

  const info = getTransferInfo();

  return (
    <div className="bg-[#18181b] border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)] rounded-2xl min-w-[280px] overflow-hidden group">
      {/* Header */}
      <div className="bg-indigo-500/10 px-4 py-3 border-b border-indigo-500/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500 rounded-lg shadow-lg shadow-indigo-500/30">
            <UserCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-indigo-400 text-sm">Transbordo Humano</h3>
            <p className="text-[10px] text-indigo-500/70 font-mono uppercase tracking-wider">Transferir p/ Atendimento</p>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-indigo-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 bg-zinc-900 space-y-3">
        <div className="flex items-center gap-2.5 p-3 bg-zinc-950 rounded-xl border border-zinc-800/80">
          <div className={`p-2 ${info.bg} rounded-lg shrink-0`}>
            <info.icon className={`w-4 h-4 ${info.color}`} />
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs font-bold text-white truncate">{info.label}</p>
            <p className="text-[10px] text-zinc-500 font-medium truncate mt-0.5">{info.detail}</p>
          </div>
        </div>

        {data.transferMessage ? (
          <div className="p-2.5 bg-zinc-950/40 rounded-lg border border-zinc-800/50 text-[11px] text-zinc-400 leading-normal line-clamp-2 italic">
            "{data.transferMessage}"
          </div>
        ) : (
          <div className="p-2.5 bg-zinc-950/40 rounded-lg border border-zinc-800/50 text-[11px] text-zinc-600 leading-normal italic">
            Sem mensagem de transição
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-indigo-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-transform hover:scale-125"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="!w-4 !h-4 !bg-indigo-500 !border-4 !border-zinc-950 !-right-2 shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-transform hover:scale-125"
      />
    </div>
  );
});

TransferNode.displayName = 'TransferNode';
