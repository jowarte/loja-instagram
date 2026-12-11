"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Bell, Trash2, Send, Mail, ShieldAlert } from 'lucide-react';

export const NotificationNode = memo(({ data }: any) => {
  const getIcon = () => {
    switch (data.channel) {
      case 'email': return <Mail className="w-3.5 h-3.5" />;
      case 'whatsapp_admin': return <Send className="w-3.5 h-3.5" />;
      default: return <Bell className="w-3.5 h-3.5" />;
    }
  };

  const getPriorityColor = () => {
    switch (data.priority) {
      case 'success': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 shadow-emerald-500/20';
      case 'error': return 'text-red-400 border-red-500/30 bg-red-500/10 shadow-red-500/20';
      default: return 'text-amber-400 border-amber-500/30 bg-amber-500/10 shadow-amber-500/20';
    }
  };

  const priorityClasses = getPriorityColor();

  return (
    <div className={`glass-card min-w-[250px] rounded-2xl border ${priorityClasses.split(' ')[1]} shadow-lg overflow-hidden group`}>
      {/* Header */}
      <div className={`px-4 py-2 border-b ${priorityClasses.split(' ')[1]} flex items-center justify-between ${priorityClasses.split(' ')[2]}`}>
        <div className="flex items-center gap-2">
          <div className={`p-1 px-1.5 rounded ${priorityClasses.split(' ')[0]} bg-white/5`}>
            {getIcon()}
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-wider ${priorityClasses.split(' ')[0]}`}>
            {data.channel === 'email' ? 'Notificação E-mail' : 'Alerta WhatsApp'}
          </span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            data.onDelete?.();
          }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
           <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="text-[11px] font-medium text-zinc-400 flex items-center gap-2">
           <ShieldAlert className="w-3 h-3 text-zinc-500" /> Destinatário: <span className="text-zinc-200">{data.recipient || 'Administrador'}</span>
        </div>
        <div className="bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800 text-[10px] text-zinc-300 italic max-w-[240px] whitespace-pre-wrap break-words">
          "{data.message || 'Nova venda realizada por {{lead_name}}!'}"
        </div>
        
        <div className="flex items-center gap-2 mt-2">
            <div className={`w-2 h-2 rounded-full ${data.priority === 'error' ? 'bg-red-500 animate-pulse' : (data.priority === 'success' ? 'bg-emerald-500' : 'bg-amber-500')}`} />
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter">Prioridade: {data.priority || 'Padrão'}</span>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-4 !h-4 !bg-amber-500 !border-4 !border-zinc-950 !-left-2 shadow-lg transition-transform hover:scale-125"
      />
      
      <Handle
        type="source"
        position={Position.Right}
        className="!w-4 !h-4 !bg-amber-500 !border-4 !border-zinc-950 !-right-2 shadow-lg transition-transform hover:scale-125"
      />
    </div>
  );
});

NotificationNode.displayName = 'NotificationNode';
