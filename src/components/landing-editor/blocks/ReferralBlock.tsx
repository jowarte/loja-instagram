"use client";

import React from "react";
import Link from "next/link";
import {
  Share2,
  Calendar,
  ShieldCheck,
  Gift,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Users,
  TrendingUp,
  MessageCircle,
  Copy,
  Award,
  Zap,
  HeartHandshake,
  Scissors,
  DollarSign,
} from "lucide-react";
import { ReferralBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";
import { ResizableMedia } from "../ResizableMedia";
import { MediaDropzone } from "../MediaDropzone";

const ICON_MAP: Record<string, any> = {
  Share2,
  Calendar,
  ShieldCheck,
  Gift,
  Sparkles,
  CheckCircle2,
  Users,
  TrendingUp,
  MessageCircle,
  Award,
  Zap,
  HeartHandshake,
};

interface ReferralBlockProps {
  data: ReferralBlockData & {
    mediaWidth?: number;
    mediaAlign?: "left" | "center" | "right";
    mediaOffset?: { x: number; y: number };
  };
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<ReferralBlockData>) => void;
}

export function ReferralBlock({ data, isEditMode = false, onUpdate }: ReferralBlockProps) {
  const {
    badge = "Máquina de Indicação Automática (Indique & Ganhe)",
    title = "Transforme cada cliente em um",
    highlightTitle = " divulgador fiel do seu negócio.",
    description = "Chega de depender apenas de anúncios caros para atrair clientes novos. Com o Link de Indicação Inteligente do Bio Flow, seu próprio cliente compartilha o link exclusivo dele no WhatsApp para amigos — e o sistema só libera o bônus quando a pessoa indicada agenda e você realmente faz o serviço!",
    calloutTitle = "Regra Anti-Fraude: Você só premia quando o dinheiro entra no caixa!",
    calloutText = "Ninguém ganha bônus apenas por clicar ou se cadastrar. O indicador só desbloqueia a recompensa depois que o amigo indicado comparece e você confirma o serviço realizado.",
    ctaText = "QUERO ATIVAR O LINK DE INDICAÇÃO NO MEU BIO SITE",
    ctaUrl = "/biosite/criar",
    theme = "dark",
    visualMode = "illustration",
    imageUrl = "",
    steps = [
      {
        icon: "Share2",
        stepLabel: "PASSO 01",
        title: "Seu cliente compartilha o Link Único",
        desc: "Dentro do seu Bio Site, o cliente pega o link exclusivo dele e envia com 1 toque no WhatsApp para amigos e familiares.",
        color: "fuchsia",
      },
      {
        icon: "Calendar",
        stepLabel: "PASSO 02",
        title: "O amigo indicado agenda o serviço",
        desc: "A pessoa indicada abre seu mini-site pelo link do amigo, escolhe o horário na agenda e já fica vinculada a quem indicou.",
        color: "cyan",
      },
      {
        icon: "ShieldCheck",
        stepLabel: "PASSO 03",
        title: "Você realiza o serviço no estabelecimento",
        desc: "O novo cliente comparece, faz o serviço e paga você normalmente. Você dá o check de 'Serviço Concluído' no painel.",
        color: "emerald",
      },
      {
        icon: "Gift",
        stepLabel: "PASSO 04",
        title: "Bônus liberado automaticamente!",
        desc: "Na mesma hora, quem indicou recebe um aviso automático de que ganhou o bônus ou desconto para voltar na próxima semana!",
        color: "amber",
      },
    ],
  } = data;

  const isLight = theme === "light" || (data as any).bgColor === "white" || (data as any).bgColor === "light";

  const handleFieldChange = (field: keyof ReferralBlockData, value: any) => {
    onUpdate?.({
      ...data,
      [field]: value,
    });
  };

  return (
    <section
      id="indicacao"
      className={`py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden transition-all duration-150 ${
        isLight
          ? "bg-gradient-to-b from-white via-fuchsia-50/30 to-white text-zinc-900 border-t border-zinc-100"
          : "bg-zinc-950 text-white border-t border-zinc-900"
      }`}
    >
      {/* Brilhos de Fundo */}
      <div
        className={`absolute top-12 left-1/4 w-[28rem] h-[28rem] rounded-full blur-[120px] pointer-events-none ${
          isLight ? "bg-fuchsia-400/15" : "bg-fuchsia-600/15"
        }`}
      />
      <div
        className={`absolute bottom-10 right-1/4 w-[28rem] h-[28rem] rounded-full blur-[120px] pointer-events-none ${
          isLight ? "bg-emerald-400/10" : "bg-emerald-500/10"
        }`}
      />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* COLUNA ESQUERDA: COPYWRITING & PASSO A PASSO */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 min-w-0">
            {/* Badge */}
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                isLight
                  ? "bg-fuchsia-50 border border-fuchsia-200 text-fuchsia-600 shadow-xs"
                  : "bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-400"
              }`}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <InlineText
                value={badge}
                onChange={(val) => handleFieldChange("badge", val)}
                isEditMode={isEditMode}
                placeholder="Badge de indicação..."
              />
            </div>

            {/* Título Principal */}
            <h2
              className={`text-3xl sm:text-4xl lg:text-5xl font-black leading-[1.12] tracking-tight break-words ${
                isLight ? "text-zinc-900" : "text-white"
              }`}
            >
              <InlineText
                value={title}
                onChange={(val) => handleFieldChange("title", val)}
                isEditMode={isEditMode}
                placeholder="Título principal..."
                as="span"
                className={isLight ? "text-zinc-900" : "text-white"}
              />{" "}
              <span
                className={
                  isLight
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 via-violet-600 to-emerald-600"
                    : "text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-violet-400 to-emerald-400"
                }
              >
                <InlineText
                  value={highlightTitle}
                  onChange={(val) => handleFieldChange("highlightTitle", val)}
                  isEditMode={isEditMode}
                  placeholder="Destaque..."
                  as="span"
                />
              </span>
            </h2>

            {/* Descrição Persuasiva */}
            <div
              className={`text-base sm:text-lg leading-relaxed break-words ${
                isLight ? "text-zinc-600 font-medium" : "text-zinc-300"
              }`}
            >
              <InlineText
                value={description}
                onChange={(val) => handleFieldChange("description", val)}
                isEditMode={isEditMode}
                placeholder="Descrição sobre o link de indicação..."
                as="p"
              />
            </div>

            {/* Grid dos 4 Passos */}
            <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
              {steps.map((step, idx) => {
                const IconComponent = ICON_MAP[step.icon] || Share2;
                const colorStyles: Record<string, { badge: string; icon: string }> = {
                  fuchsia: {
                    badge: isLight ? "text-fuchsia-600 bg-fuchsia-50 border-fuchsia-200" : "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20",
                    icon: isLight ? "bg-fuchsia-100 text-fuchsia-600 border-fuchsia-200" : "bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30",
                  },
                  cyan: {
                    badge: isLight ? "text-cyan-700 bg-cyan-50 border-cyan-200" : "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
                    icon: isLight ? "bg-cyan-100 text-cyan-700 border-cyan-200" : "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
                  },
                  emerald: {
                    badge: isLight ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                    icon: isLight ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
                  },
                  amber: {
                    badge: isLight ? "text-amber-700 bg-amber-50 border-amber-200" : "text-amber-400 bg-amber-500/10 border-amber-500/20",
                    icon: isLight ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-amber-500/15 text-amber-400 border-amber-500/30",
                  },
                };
                const palette = colorStyles[step.color] || colorStyles.fuchsia;

                return (
                  <div
                    key={idx}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all group/step ${
                      isLight
                        ? "bg-white border-zinc-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:border-fuchsia-300"
                        : "bg-zinc-900/80 border-zinc-800/90 hover:border-fuchsia-500/40 shadow-lg"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 group-hover/step:scale-105 transition-transform ${palette.icon}`}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="space-y-1 min-w-0 flex-1">
                        <span
                          className={`inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${palette.badge}`}
                        >
                          {step.stepLabel || `PASSO 0${idx + 1}`}
                        </span>
                        <h4
                          className={`font-black text-sm leading-snug pt-0.5 ${
                            isLight ? "text-zinc-900" : "text-white"
                          }`}
                        >
                          <InlineText
                            value={step.title}
                            onChange={(val) => {
                              const next = [...steps];
                              next[idx] = { ...next[idx], title: val };
                              handleFieldChange("steps", next);
                            }}
                            isEditMode={isEditMode}
                            placeholder="Título do passo..."
                          />
                        </h4>
                        <div
                          className={`text-xs leading-relaxed ${
                            isLight ? "text-zinc-600" : "text-zinc-400"
                          }`}
                        >
                          <InlineText
                            value={step.desc}
                            onChange={(val) => {
                              const next = [...steps];
                              next[idx] = { ...next[idx], desc: val };
                              handleFieldChange("steps", next);
                            }}
                            isEditMode={isEditMode}
                            placeholder="Explicação do passo..."
                            as="p"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Callout Anti-Fraude / Garantia do Comerciante */}
            <div
              className={`p-4 sm:p-5 rounded-2xl border flex items-start gap-3.5 ${
                isLight
                  ? "bg-emerald-50/90 border-emerald-200 text-emerald-950"
                  : "bg-gradient-to-r from-emerald-950/60 via-zinc-900/90 to-fuchsia-950/40 border-emerald-500/30 text-emerald-100"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-xs sm:text-sm">
                <div className={`font-black ${isLight ? "text-emerald-900" : "text-emerald-300"}`}>
                  <InlineText
                    value={calloutTitle}
                    onChange={(val) => handleFieldChange("calloutTitle", val)}
                    isEditMode={isEditMode}
                    placeholder="Título do destaque..."
                  />
                </div>
                <div className={isLight ? "text-emerald-800/90 leading-relaxed" : "text-zinc-300 leading-relaxed"}>
                  <InlineText
                    value={calloutText}
                    onChange={(val) => handleFieldChange("calloutText", val)}
                    isEditMode={isEditMode}
                    placeholder="Texto do destaque..."
                    as="p"
                  />
                </div>
              </div>
            </div>

            {/* Botão CTA Opcional */}
            {ctaText && (
              <div className="pt-1">
                <Link
                  href={isEditMode ? "#" : ctaUrl || "/biosite/criar"}
                  onClick={(e) => isEditMode && e.preventDefault()}
                  className="inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-fuchsia-600 hover:from-fuchsia-500 hover:to-violet-500 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_12px_35px_rgba(217,70,239,0.35)] hover:scale-[1.02] transition-all"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <InlineText
                    value={ctaText}
                    onChange={(val) => handleFieldChange("ctaText", val)}
                    isEditMode={isEditMode}
                    placeholder="Texto do botão..."
                  />
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            )}
          </div>

          {/* COLUNA DIREITA: ILUSTRAÇÃO INTERATIVA DO FLUXO DE INDICAÇÃO OU IMAGEM CUSTOMIZADA */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-w-0 w-full">
            {/* Seletor rápido de modo visual quando em Modo Edição */}
            {isEditMode && (
              <div className="mb-3 flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-700 p-1 rounded-xl text-[11px] font-bold z-20">
                <button
                  type="button"
                  onClick={() => handleFieldChange("visualMode", "illustration")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    visualMode !== "image"
                      ? "bg-fuchsia-600 text-white shadow"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  ✨ Ilustração Animada
                </button>
                <button
                  type="button"
                  onClick={() => handleFieldChange("visualMode", "image")}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    visualMode === "image"
                      ? "bg-fuchsia-600 text-white shadow"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🖼️ Imagem / Foto Prórpia
                </button>
              </div>
            )}

            {visualMode === "image" && (imageUrl || isEditMode) ? (
              <ResizableMedia
                src={imageUrl}
                width={(data as any).mediaWidth || 500}
                align={(data as any).mediaAlign || "center"}
                offset={(data as any).mediaOffset || { x: 0, y: 0 }}
                isEditMode={isEditMode}
                allowVideo={false}
                onUpdate={({ src, width: w, align: al, offset: off }) => {
                  const changes: any = { ...data };
                  if (src !== undefined) changes.imageUrl = src;
                  if (w !== undefined) changes.mediaWidth = w;
                  if (al !== undefined) changes.mediaAlign = al;
                  if (off !== undefined) changes.mediaOffset = off;
                  onUpdate?.(changes);
                }}
                onRemove={() => onUpdate?.({ ...data, imageUrl: "", visualMode: "illustration" })}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Link de Indicação"
                    className="rounded-[2.2rem] shadow-2xl w-full object-cover border border-zinc-800"
                  />
                ) : (
                  <MediaDropzone
                    acceptVideo={false}
                    onUploaded={(url) => onUpdate?.({ ...data, imageUrl: url, visualMode: "image" })}
                    className="aspect-[4/5] min-h-[340px] !rounded-[2.2rem]"
                  />
                )}
              </ResizableMedia>
            ) : (
              /* ─── ILUSTRAÇÃO VISUAL COMPLETA DO ECOSSISTEMA DE INDICAÇÃO ─── */
              <div className="w-full max-w-[460px] relative">
                {/* Glow de fundo da ilustração */}
                <div className="absolute -inset-3 bg-gradient-to-tr from-fuchsia-600/25 via-violet-600/20 to-emerald-500/25 rounded-[2.5rem] blur-2xl -z-10" />

                <div className="rounded-[2.2rem] bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800/90 p-5 sm:p-6 shadow-[0_25px_70px_rgba(0,0,0,0.65)] space-y-4 relative overflow-hidden">
                  {/* Topo do Mockup */}
                  <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center text-white shadow-md">
                        <Share2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-white tracking-tight">
                          Ciclo de Indicação Bio Flow
                        </p>
                        <p className="text-[10px] text-zinc-400">
                          Rastreamento automático ponta a ponta
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Ativo 24h
                    </span>
                  </div>

                  {/* ETAPA 1 DA ILUSTRAÇÃO: CLIENTE ENVIA O LINK */}
                  <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center text-white font-black text-xs shadow">
                          JU
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-white">Juliana (Sua Cliente)</span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300">
                              Indicadora
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400">
                            Compartilhou o link exclusivo no WhatsApp
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-fuchsia-400 bg-fuchsia-500/10 px-2 py-1 rounded-lg border border-fuchsia-500/20">
                        1º Passo
                      </span>
                    </div>

                    {/* Link copiável visual */}
                    <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="text-[11px] font-mono text-zinc-300 truncate">
                          biosite.com/seu-negocio<strong className="text-fuchsia-400">?ind=juliana</strong>
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-fuchsia-600 text-[10px] font-bold text-white flex items-center gap-1 shrink-0">
                        <Copy className="w-2.5 h-2.5" /> Enviado
                      </span>
                    </div>
                  </div>

                  {/* Seta Conectora 1 */}
                  <div className="flex items-center justify-center -my-1">
                    <div className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-cyan-400 flex items-center gap-1.5 shadow">
                      <Calendar className="w-3 h-3" />
                      <span>A amiga clica, agenda e comparece</span>
                    </div>
                  </div>

                  {/* ETAPA 2 DA ILUSTRAÇÃO: COMERCIANTE FAZ O SERVIÇO */}
                  <div className="rounded-2xl bg-gradient-to-r from-emerald-950/50 via-zinc-900 to-zinc-900 border border-emerald-500/30 p-4 space-y-2.5 relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black text-xs">
                          <Scissors className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-white">Camila (Amiga Indicada)</span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                              Nova Cliente
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-300">
                            Contratou e realizou o serviço com você!
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                        2º Passo
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-emerald-950/60 border border-emerald-500/30 rounded-xl px-3 py-2">
                      <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        Comerciante confirmou o serviço
                      </span>
                      <span className="text-xs font-black text-emerald-400">+ R$ 150 no Caixa</span>
                    </div>
                  </div>

                  {/* Seta Conectora 2 */}
                  <div className="flex items-center justify-center -my-1">
                    <div className="px-3 py-1 rounded-full bg-zinc-900 border border-amber-500/30 text-[10px] font-bold text-amber-400 flex items-center gap-1.5 shadow">
                      <Zap className="w-3 h-3" />
                      <span>Disparo automático de recompensa</span>
                    </div>
                  </div>

                  {/* ETAPA 3 DA ILUSTRAÇÃO: BÔNUS LIBERADO PARA QUEM INDICOU */}
                  <div className="rounded-2xl bg-gradient-to-br from-fuchsia-600/25 via-violet-600/20 to-amber-500/20 border-2 border-fuchsia-500/50 p-4 space-y-2.5 shadow-[0_10px_30px_rgba(217,70,239,0.2)]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-fuchsia-500 flex items-center justify-center text-white shadow-lg">
                          <Gift className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                            🎉 Bônus Desbloqueado!
                          </span>
                          <h5 className="text-xs sm:text-sm font-black text-white">
                            Juliana ganhou +1 Bônus de Indicação!
                          </h5>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-400 text-zinc-950 font-black text-[10px] uppercase shadow">
                        Liberado
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-200 leading-relaxed bg-zinc-950/70 rounded-xl p-2.5 border border-white/10">
                      💬 <em>&ldquo;Oi Juliana! Sua amiga Camila realizou o serviço hoje. Seu bônus de <strong>R$ 30 OFF / +1 Ponto VIP</strong> já está disponível para o seu próximo horário!&rdquo;</em>
                    </p>
                  </div>

                  {/* Barra de Resumo de Resultados */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 text-center">
                      <p className="text-sm font-black text-emerald-400">R$ 0,00</p>
                      <p className="text-[10px] text-zinc-400 font-medium">Custo c/ Anúncio</p>
                    </div>
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 text-center">
                      <p className="text-sm font-black text-fuchsia-400">100% Seguro</p>
                      <p className="text-[10px] text-zinc-400 font-medium">Paga só no Serviço</p>
                    </div>
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-2.5 text-center">
                      <p className="text-sm font-black text-amber-400">2x Vendas</p>
                      <p className="text-[10px] text-zinc-400 font-medium">Indicado + Indicador</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

