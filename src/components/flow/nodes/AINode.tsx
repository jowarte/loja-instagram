"use client";

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Sparkles, Brain, Zap, Trash2, FileCheck, Globe } from 'lucide-react';

export const AINode = memo(({ data }: any) => {
  const isGPT = data.provider === 'openai';
  const isMeta = data.provider === 'meta';
  const isCustom = data.provider === 'custom';

  const providerName = isGPT
    ? (data.model === 'gpt-4o' ? 'OpenAI GPT-4o' : 'OpenAI GPT-4o Mini')
    : isMeta
    ? (data.model === 'llama-3.1-8b-instant' ? 'Meta Llama 3.1 8B' : data.model === 'meta-llama/llama-4-scout-17b-16e-instruct' ? 'Meta Llama 4 Scout' : 'Meta Llama 3.3 70B')
    : isCustom
    ? `Custom: ${data.model || 'personalizado'}`
    : (data.model === 'gemini-2.5-pro' || data.model === 'gemini-1.5-pro' ? 'Google Gemini Pro 2.5' : 'Google Gemini Flash 2.5');

  const borderColor = isGPT ? 'border-orange-500/30' : isMeta ? 'border-blue-500/30' : isCustom ? 'border-emerald-500/30' : 'border-purple-500/30';
  const gradientBg = isGPT ? 'from-orange-600/20 to-red-600/20' : isMeta ? 'from-blue-600/20 to-cyan-600/20' : isCustom ? 'from-emerald-600/20 to-teal-600/20' : 'from-purple-600/20 to-blue-600/20';
  const headerBorder = isGPT ? 'border-orange-500/20' : isMeta ? 'border-blue-500/20' : isCustom ? 'border-emerald-500/20' : 'border-purple-500/20';
  const iconChipBg = isGPT ? 'bg-orange-500/20 text-orange-400' : isMeta ? 'bg-blue-500/20 text-blue-400' : isCustom ? 'bg-emerald-500/20 text-emerald-400' : 'bg-purple-500/20 text-purple-400';
  const headerLabel = isGPT ? 'OpenAI GPT' : isMeta ? 'Meta Llama (Groq)' : isCustom ? 'API Geral / Custom' : 'Inteligência Artificial';
  const headerTextColor = isGPT ? 'text-orange-300' : isMeta ? 'text-blue-300' : isCustom ? 'text-emerald-300' : 'text-purple-300';
  const innerIconBg = isGPT ? 'bg-orange-500/10 border-orange-500/20' : isMeta ? 'bg-blue-500/10 border-blue-500/20' : isCustom ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-purple-500/10 border-purple-500/40';
  const innerIconColor = isGPT ? 'text-orange-400' : isMeta ? 'text-blue-400' : isCustom ? 'text-emerald-400' : 'text-purple-400';
  const barColor = isGPT ? 'bg-orange-500' : isMeta ? 'bg-blue-500' : isCustom ? 'bg-emerald-500' : 'bg-purple-500';

  const hasAiConditions = data.aiConditions && data.aiConditions.length > 0;
  
  return (
    <div className={`glass-card relative min-w-[280px] rounded-2xl border ${borderColor} shadow-[0_0_20px_rgba(168,85,247,0.15)] group`}>
      {/* Animated Gradient Header */}
      <div className={`bg-gradient-to-r ${gradientBg} px-4 py-2 border-b ${headerBorder} flex items-center justify-between rounded-t-2xl`}>
        <div className="flex items-center gap-2">
          <div className={`p-1 px-1.5 ${iconChipBg} rounded`}>
            {isGPT ? <Zap className="w-3.5 h-3.5" /> : isMeta ? <Brain className="w-3.5 h-3.5" /> : isCustom ? <Globe className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 animate-pulse" />}
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-wider ${headerTextColor}`}>
            {headerLabel}
          </span>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); data.onDelete?.(); }}
          className="p-1 px-1.5 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 rounded transition-all group-hover:opacity-100 opacity-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
           <div className={`w-10 h-10 rounded-xl ${innerIconBg} flex items-center justify-center border shadow-inner`}>
              {isGPT ? <Zap className={`w-5 h-5 ${innerIconColor}`} /> : isMeta ? <Brain className={`w-5 h-5 ${innerIconColor}`} /> : isCustom ? <Globe className={`w-5 h-5 ${innerIconColor}`} /> : <Brain className={`w-5 h-5 ${innerIconColor}`} />}
           </div>
           <div>
              <p className="text-[11px] font-semibold text-zinc-200">{data.label || 'Mente do Bot'}</p>
              <p className="text-[9px] text-zinc-500 font-mono">{providerName}</p>
           </div>
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap gap-1">
           {data.canVision && <span className="px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[8px] font-bold text-blue-400 uppercase">Visão (IMG/PDF)</span>}
           {data.detectReceipt && <span className="px-1.5 py-0.5 bg-red-500/10 border border-red-500/20 rounded text-[8px] font-bold text-red-400 flex items-center gap-1"><FileCheck className="w-2.5 h-2.5" /> Comprovante</span>}
        </div>

        <div className="space-y-2">
           <div className="flex items-center justify-between text-[10px]">
              <span className="text-zinc-500">Decisões de Fluxo</span>
              <span className={`font-bold ${hasAiConditions ? 'text-purple-400' : 'text-emerald-400'}`}>{hasAiConditions ? `${data.aiConditions.length} SAÍDAS` : 'SAÍDA ÚNICA'}</span>
           </div>
           <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
              <div className={`${barColor} h-full w-[85%] animate-pulse`} />
           </div>
        </div>
      </div>

      {/* Handles */}
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-left-2 shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-transform hover:scale-125" 
      />
      
      {/* Dynamic/Fixed Source Handles */}
      <div className="flex flex-col items-end gap-4 px-3 pb-5 mt-2">
        {data.detectReceipt ? (
          <div className="w-full flex flex-col gap-3">
            <div className="relative flex items-center justify-end gap-3 group">
              <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest italic drop-shadow-[0_0_5px_rgba(16,185,129,0.3)]">Comprovante Válido</span>
              <Handle 
                type="source" 
                id="receipt_success" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-transform hover:scale-125" 
              />
            </div>
            <div className="relative flex items-center justify-end gap-3 group">
              <span className="text-[9px] font-bold text-orange-400 uppercase tracking-widest italic">Não Identificado</span>
              <Handle 
                type="source" 
                id="receipt_fallback" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-orange-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(249,115,22,0.5)] transition-transform hover:scale-125" 
              />
            </div>
            <div className="relative flex items-center justify-end gap-3 group border-t border-zinc-800/50 pt-3 mt-1">
              <span className="text-[9px] font-bold text-red-500/70 uppercase tracking-widest">Erro / Falha</span>
              <Handle 
                type="source" 
                id="error" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-red-500/50 !border-4 !border-zinc-950 !-right-5 transition-transform hover:scale-125" 
              />
            </div>
          </div>
        ) : !hasAiConditions ? (
          <div className="w-full flex flex-col gap-3">
            <div className="relative flex items-center justify-end gap-3 group">
              <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Sucesso</span>
              <Handle 
                type="source" 
                id="success" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-emerald-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-transform hover:scale-125" 
              />
            </div>
            <div className="relative flex items-center justify-end gap-3 group">
              <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest">Falha/Erro</span>
              <Handle 
                type="source" 
                id="error" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-red-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(239,68,68,0.5)] transition-transform hover:scale-125" 
              />
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-3">
            {data.aiConditions.map((cond: string, idx: number) => (
              <div key={idx} className="relative flex items-center justify-end gap-3 group">
                <span className="text-[9px] font-bold text-purple-400 uppercase tracking-widest max-w-[120px] truncate text-right">
                   {cond || `Saída ${idx + 1}`}
                </span>
                <Handle 
                   type="source" 
                   id={`cond-${idx}`} 
                   position={Position.Right} 
                   className="!w-4 !h-4 !bg-purple-500 !border-4 !border-zinc-950 !-right-5 shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-transform hover:scale-125" 
                />
              </div>
            ))}
            <div className="relative flex items-center justify-end gap-3 group border-t border-zinc-800 pt-3 mt-1">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Nenhuma</span>
              <Handle 
                type="source" 
                id="none" 
                position={Position.Right} 
                className="!w-4 !h-4 !bg-zinc-700 !border-4 !border-zinc-950 !-right-5 transition-transform hover:scale-125" 
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

AINode.displayName = 'AINode';
