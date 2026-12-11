"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, Link2, ShoppingBag, Calendar, Gift, Users, Webhook, QrCode, FileText, BarChart3, Globe } from "lucide-react";
import { PlansBlockData } from "@/lib/bioflow/landingPageTypes";

const FEATURE_MAP: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  hasLinkNaBio: { label: "Link na Bio", icon: Link2, color: "text-violet-500", bg: "bg-violet-500/10" },
  hasCatalog: { label: "Catálogo de Produtos", icon: ShoppingBag, color: "text-amber-500", bg: "bg-amber-500/10" },
  hasAgenda: { label: "Agenda / Agendamentos", icon: Calendar, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  hasFidelidade: { label: "Clube de Fidelidade", icon: Gift, color: "text-pink-500", bg: "bg-pink-500/10" },
  hasCRM: { label: "CRM Inteligente", icon: Users, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  hasWebhooks: { label: "Webhooks", icon: Webhook, color: "text-orange-500", bg: "bg-orange-500/10" },
  hasQRCode: { label: "QR Code / Scanner", icon: QrCode, color: "text-blue-500", bg: "bg-blue-500/10" },
  hasForms: { label: "Formulários de Contato", icon: FileText, color: "text-teal-500", bg: "bg-teal-500/10" },
  hasAnalytics: { label: "Métricas / Analytics", icon: BarChart3, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  hasCustomDomain: { label: "Domínio Personalizado", icon: Globe, color: "text-rose-500", bg: "bg-rose-500/10" },
  // Campos da tabela Plan (Noé Flow / Parceiros de Expansão)
  hasRotation: { label: "Rodízio de Números", icon: Sparkles, color: "text-amber-500", bg: "bg-amber-500/10" },
  hasFunnelAndCRM: { label: "Funil + CRM", icon: BarChart3, color: "text-rose-500", bg: "bg-rose-500/10" },
  hasMassCampaigns: { label: "Campanhas em Massa", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
  hasAutoTags: { label: "Etiquetas Automáticas", icon: FileText, color: "text-purple-500", bg: "bg-purple-500/10" },
  hasNoeFlow: { label: "Fluxo NOÉ", icon: Sparkles, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10" },
  hasAIFlow: { label: "Fluxo com IA", icon: Sparkles, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  hasSpintaxAI: { label: "Spintax com IA", icon: Sparkles, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  hasWhitelabel: { label: "Whitelabel", icon: Globe, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  hasGamifiedQuizzes: { label: "Gameficado Interativo", icon: Gift, color: "text-pink-500", bg: "bg-pink-500/10" },
  hasWpFake: { label: "Simulador WhatsApp", icon: QrCode, color: "text-green-500", bg: "bg-green-500/10" },
  hasNoeIa: { label: "NOÉ Inteligência IA", icon: Sparkles, color: "text-orange-500", bg: "bg-orange-500/10" },
  hasWebinars: { label: "Construtor de Webinários", icon: BarChart3, color: "text-blue-500", bg: "bg-blue-500/10" },
  hasTopoMap: { label: "TopoMap SEO", icon: Globe, color: "text-emerald-500", bg: "bg-emerald-500/10" },
};

const FEATURE_KEYS = Object.keys(FEATURE_MAP);

interface PlansBlockProps {
  data: PlansBlockData;
  plans?: any[];
}

export function PlansBlock({ data, plans = [] }: PlansBlockProps) {
  const [isYearly, setIsYearly] = useState(false);
  const {
    badge = "Planos & Preços",
    title = "Escolha o plano ideal para o",
    highlightTitle = "seu negócio.",
    description = "Comece grátis e faça upgrade quando precisar. Sem contratos.",
  } = data;

  if (!plans || plans.length === 0) return null;

  return (
    <section
      id="planos"
      className="py-14 sm:py-24 bg-white px-4 sm:px-6 transition-all duration-150"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 space-y-3 sm:space-y-4">
          {badge && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-xs font-bold uppercase tracking-wider mx-auto">
              <Sparkles className="w-3.5 h-3.5" />
              {badge}
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 tracking-tight">
            {title}{" "}
            {highlightTitle && (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-violet-500">
                {highlightTitle}
              </span>
            )}
          </h2>
          {description && (
            <p className="text-sm sm:text-base text-zinc-500 font-medium">
              {description}
            </p>
          )}
        </div>

        {/* Toggle Mensal / Anual */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-16">
          <span className={`text-sm font-bold ${!isYearly ? "text-zinc-900" : "text-zinc-500"}`}>Mensal</span>
          
          <button
            type="button"
            onClick={() => setIsYearly(!isYearly)}
            className={`relative w-14 h-8 rounded-full transition-colors duration-300 ease-in-out focus:outline-none shadow-inner ${
              isYearly ? "bg-violet-600" : "bg-zinc-300"
            }`}
          >
            <span
              className={`absolute top-1 bg-white w-6 h-6 rounded-full shadow-md transition-all duration-300 ease-in-out flex items-center justify-center ${
                isYearly ? "left-7" : "left-1"
              }`}
            />
          </button>
          
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold ${isYearly ? "text-zinc-900" : "text-zinc-500"}`}>Anual</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
              Desconto
            </span>
          </div>
        </div>

        <div className={`grid gap-6 sm:gap-8 mx-auto ${
          plans.length === 1 ? "max-w-md grid-cols-1" :
          plans.length === 2 ? "max-w-3xl grid-cols-1 md:grid-cols-2" :
          "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        }`}>
          {plans.map((plan: any) => {
            const enabledFeatures = FEATURE_KEYS.filter((k) => plan[k]);
            const isPopular = Boolean(plan.isPopular || plan.popular);
            const planTitle = plan.name || plan.title || "Plano";
            const isPartnerPlan = plan.category === "PARCEIRO";
            let priceMonthlyNum = Number(plan.priceMonthly) || 0;
            if (!priceMonthlyNum && typeof plan.price === "string") {
              const parsed = parseFloat(plan.price.replace(/[^\d,.-]/g, "").replace(",", "."));
              if (!isNaN(parsed)) priceMonthlyNum = parsed;
            }
            const priceYearlyNum = Number(plan.priceYearly) || 0;
            const barColor = plan.color && plan.color.startsWith("#") ? plan.color : "#7c3aed";
            
            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-6 sm:p-8 flex flex-col transition-all duration-300 hover:shadow-2xl ${
                  isPopular
                    ? "bg-zinc-900 text-white shadow-xl shadow-zinc-900/20 ring-2 ring-fuchsia-500/50 md:scale-[1.02]"
                    : "bg-white border border-zinc-200 text-zinc-900 hover:shadow-zinc-200/50"
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-fuchsia-500/30">
                    ⭐ Mais Popular
                  </div>
                )}

                <div className="w-12 h-1.5 rounded-full mb-6" style={{ backgroundColor: barColor }} />

                <h3 className="text-2xl font-black mb-1">{planTitle}</h3>
                {(plan.hasTrial || plan.isTrial7Days || plan.isTrial15Days) && (
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500/20 text-amber-400 border border-amber-500/30 mb-2 self-start">
                    <Sparkles className="w-3 h-3" />
                    Teste Grátis de {plan.trialDays || (plan.isTrial15Days ? 15 : 7)} Dias
                  </div>
                )}
                {plan.description && (
                  <p className={`text-sm mb-6 ${isPopular ? "text-zinc-400" : "text-zinc-500"}`}>
                    {plan.description}
                  </p>
                )}

                <div className="mb-8">
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-3xl sm:text-5xl font-black">
                      {plan.isFree || (priceMonthlyNum === 0 && !priceYearlyNum)
                        ? "Grátis"
                        : `R$ ${
                            isYearly && priceYearlyNum
                              ? priceYearlyNum.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                              : priceMonthlyNum.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                          }`}
                    </span>
                    {!(plan.isFree || (priceMonthlyNum === 0 && !priceYearlyNum)) && (
                      <span className={`text-sm font-bold ${isPopular ? "text-zinc-400" : "text-zinc-500"}`}>
                        {isYearly && priceYearlyNum ? "/ano" : "/mês"}
                      </span>
                    )}
                  </div>
                  {isYearly && priceYearlyNum ? (
                    <p className={`text-xs mt-1 ${isPopular ? "text-zinc-500" : "text-zinc-400"}`}>
                      equivalente a R$ {(priceYearlyNum / 12).toFixed(2).replace(".", ",")} /mês
                    </p>
                  ) : priceYearlyNum ? (
                    <p className={`text-xs mt-1 ${isPopular ? "text-zinc-500" : "text-zinc-400"}`}>
                      ou R$ {priceYearlyNum.toFixed(2).replace(".", ",")} /ano
                    </p>
                  ) : null}
                </div>

                <ul className="space-y-3 flex-1 mb-8">
                  {isPartnerPlan && (
                    <>
                      <li className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-md flex items-center justify-center bg-fuchsia-500/15">
                          <CheckCircle2 className="w-3.5 h-3.5 text-fuchsia-500" />
                        </div>
                        <span className={`text-sm font-bold ${isPopular ? "text-white" : "text-zinc-800"}`}>
                          Painel Exclusivo de Parceiro + Links Rastreáveis (?ref=)
                        </span>
                      </li>
                      <li className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-md flex items-center justify-center bg-emerald-500/15">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <span className={`text-sm font-bold ${isPopular ? "text-white" : "text-zinc-800"}`}>
                          Comissão no Front (1ª Venda) + Recorrência Mensal
                        </span>
                      </li>
                    </>
                  )}
                  {enabledFeatures.map((key) => {
                    const Icon = FEATURE_MAP[key]?.icon || CheckCircle2;
                    return (
                      <li key={key} className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${
                        FEATURE_MAP[key]?.bg || "bg-zinc-100"
                      }`}>
                        <Icon className={`w-3.5 h-3.5 ${FEATURE_MAP[key]?.color || "text-zinc-700"}`} />
                      </div>
                        <span className={`text-sm font-medium ${isPopular ? "text-zinc-300" : "text-zinc-600"}`}>
                          {FEATURE_MAP[key]?.label || key}
                        </span>
                      </li>
                    );
                  })}
                  {plan.maxBioSites > 1 && (
                    <li className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                        isPopular ? "bg-fuchsia-500/20" : "bg-fuchsia-50"
                      }`}>
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isPopular ? "text-fuchsia-400" : "text-fuchsia-600"}`} />
                      </div>
                      <span className={`text-sm font-medium ${isPopular ? "text-zinc-300" : "text-zinc-600"}`}>
                        Até {plan.maxBioSites} mini-sites
                      </span>
                    </li>
                  )}
                </ul>

                {(() => {
                  const defaultCtaUrl = isPartnerPlan ? "/parceiro/cadastro" : "/linknabio/cadastro";
                  const defaultCtaText = isPartnerPlan
                    ? "QUERO ME CADASTRAR NESTE PLANO"
                    : plan.paymentUrl || plan.buttonUrl
                    ? "Assinar Agora"
                    : "Começar Grátis";
                  const text = plan.buttonText?.trim() || defaultCtaText;
                  let targetUrl =
                    isYearly && plan.buttonUrlYearly
                      ? plan.buttonUrlYearly
                      : plan.buttonUrl || plan.paymentUrl || defaultCtaUrl;
                  const isExternal = targetUrl.startsWith("http://") || targetUrl.startsWith("https://");

                  // Para URLs internas, sempre inclui o plan ID como query param
                  if (!isExternal && plan.id) {
                    const separator = targetUrl.includes("?") ? "&" : "?";
                    targetUrl = `${targetUrl}${separator}plan=${plan.id}`;
                  }

                  const customStyle = plan.buttonColor ? { backgroundColor: plan.buttonColor } : undefined;
                  const customClass = plan.buttonColor
                    ? "text-white hover:opacity-90 shadow-md"
                    : isPopular
                    ? "bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white hover:opacity-90 shadow-lg shadow-fuchsia-500/20"
                    : "bg-zinc-900 text-white hover:bg-zinc-800";

                  if (isExternal) {
                    return (
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={customStyle}
                        className={`w-full py-4 rounded-2xl text-center font-bold text-sm transition-all block ${customClass}`}
                      >
                        {text}
                      </a>
                    );
                  }

                  return (
                    <Link
                      href={targetUrl}
                      style={customStyle}
                      className={`w-full py-4 rounded-2xl text-center font-bold text-sm transition-all block ${customClass}`}
                    >
                      {text}
                    </Link>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
