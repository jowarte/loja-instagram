"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Music, Sparkles, Disc3, Radio, KeyRound, Globe, Trash2, ArrowRight, Scissors } from 'lucide-react';

export const MusicNode = memo(({ data }: any) => {
  const hasGptKey = Boolean(data.openaiApiKey?.trim());
  const hasSunoKey = Boolean(data.sunoApiKey?.trim());
  const sunoModel = data.sunoModel || 'V3_5';
  const gptModel = data.openaiModel || 'gpt-4o-mini';
  const stylePreview = data.sunoStyle || 'Pop / Emocionante';

  return (
    <div className="glass-card relative min-w-[300px] max-w-[340px] rounded-2xl border border-violet-500/30 shadow-[0_0_25px_rgba(139,92,246,0.2)] group transition-all">
      {/* Target Handle (Entrada do fluxo) */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-violet-400 !border-2 !border-zinc-900 !-left-1.5 transition-transform hover:scale-125"
      />

      {/* Header com gradiente Violeta/Fúcsia */}
      <div className="bg-gradient-to-r from-violet-600/30 via-fuchsia-600/20 to-purple-600/30 px-4 py-2.5 border-b border-violet-500/20 flex items-center justify-between rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-violet-500/20 text-violet-400 rounded-lg border border-violet-500/30">
            <Disc3 className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-violet-200 block leading-tight">
              Música IA (Suno)
            </span>
            <span className="text-[9px] text-violet-400/80 font-mono">
              SunoAPI.org + GPT
            </span>
          </div>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); data.onDelete?.(); }}
          className="p-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded-lg transition-all group-hover:opacity-100 opacity-0"
          title="Excluir Bloco"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Corpo do Bloco */}
      <div className="p-4 space-y-3 bg-[#0d0d12]/90 rounded-b-2xl">
        {/* Badges de Status das Chaves Exclusivas */}
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-2 rounded-xl border flex items-center gap-2 ${
            hasGptKey 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
              : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
          }`}>
            <KeyRound className="w-3.5 h-3.5 flex-shrink-0" />
            <div className="overflow-hidden">
              <p className="text-[9px] font-bold uppercase tracking-wider leading-none">GPT API</p>
              <p className="text-[8px] opacity-75 truncate">{hasGptKey ? 'Exclusiva ✅' : 'Global / Pendente'}</p>
            </div>
          </div>

          <div className={`p-2 rounded-xl border flex items-center gap-2 ${
            hasSunoKey 
              ? 'bg-violet-500/10 border-violet-500/20 text-violet-300' 
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}>
            <Radio className="w-3.5 h-3.5 flex-shrink-0" />
            <div className="overflow-hidden">
              <p className="text-[9px] font-bold uppercase tracking-wider leading-none">Suno API</p>
              <p className="text-[8px] opacity-75 truncate">{hasSunoKey ? 'Exclusiva ✅' : 'Falta Configurar'}</p>
            </div>
          </div>
        </div>

        {/* Detalhes de Produção */}
        <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-zinc-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-violet-400" /> Estilo:
            </span>
            <span className="text-zinc-200 font-medium truncate max-w-[140px] text-right">
              {stylePreview}
            </span>
          </div>

          <div className="flex items-center justify-between text-[10px]">
            <span className="text-zinc-400 flex items-center gap-1">
              <Music className="w-3 h-3 text-fuchsia-400" /> Modelo:
            </span>
            <span className="text-zinc-300 font-mono text-[9px]">
              {gptModel} ➔ {sunoModel}
            </span>
          </div>

          {Boolean(data.trimAudio) && (
            <div className="flex items-center justify-between text-[10px] px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-300">
              <span className="flex items-center gap-1 font-semibold">
                <Scissors className="w-3 h-3 text-amber-400" /> Prévia Ativa:
              </span>
              <span className="font-mono font-bold text-amber-200">
                {data.previewSeconds || 35}s
              </span>
            </div>
          )}

          {data.webhookUrl && (
            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-zinc-800">
              <span className="text-cyan-400 flex items-center gap-1">
                <Globe className="w-3 h-3" /> Webhook:
              </span>
              <span className="text-cyan-300/80 font-mono text-[9px] truncate max-w-[140px]">
                {data.webhookUrl.replace('https://', '')}
              </span>
            </div>
          )}
        </div>

        {/* Informação de Envio WhatsApp */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Envio WhatsApp: {data.sendAudioDirectly !== false ? 'Áudio Automático' : 'Apenas Salvar'}
          </span>
          <span className="text-[9px] text-violet-400 font-semibold uppercase tracking-wider">
            {data.audioFormat === 'ptt' ? 'Voz (PTT)' : 'MP3 Player'}
          </span>
        </div>
      </div>

      {/* Output Handle: Sucesso / Próximo Passo */}
      <Handle
        type="source"
        position={Position.Right}
        id="success"
        className="!w-3 !h-3 !bg-violet-400 !border-2 !border-zinc-900 !-right-1.5 transition-transform hover:scale-125"
      />
    </div>
  );
});

MusicNode.displayName = 'MusicNode';
