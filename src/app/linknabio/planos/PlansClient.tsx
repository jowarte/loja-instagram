"use client";

import React, { useState } from "react";
import {
  Check,
  Star,
  CreditCard,
  ArrowRight,
  Link2,
  ShoppingBag,
  Calendar,
  Gift,
  Users,
  Webhook,
  QrCode,
  FileText,
  BarChart3,
  Globe,
} from "lucide-react";

export default function PlansClient({ plans }: { plans: any[] }) {
  const [isAnnual, setIsAnnual] = useState(false);
  const [affiliateRef, setAffiliateRef] = useState<string>("");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const ref = (params.get("ref") || params.get("src") || "").trim();
        if (ref) {
          setAffiliateRef(ref);
          sessionStorage.setItem("noe_partner_ref", ref);
        } else {
          const stored = sessionStorage.getItem("noe_partner_ref");
          if (stored) setAffiliateRef(stored);
        }
      } catch (e) {}
    }
  }, []);

  if (plans.length === 0) {
    return (
      <div className="text-center py-16 bg-zinc-900/40 border border-zinc-800 rounded-3xl p-8 max-w-md mx-auto mt-8">
        <CreditCard className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-white mb-1">Nenhum plano disponível no momento</h3>
        <p className="text-xs text-zinc-500">Entre em contato para solicitar uma proposta personalizada.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Toggle Anual/Mensal em Destaque */}
      <div className="flex justify-center items-center mb-16 relative z-20">
        <div className="bg-zinc-900/80 p-1.5 rounded-full border border-violet-500/50 flex items-center relative shadow-[0_0_30px_-5px_rgba(139,92,246,0.4)] backdrop-blur-md">
          {/* Fundo dinâmico do toggle */}
          <div
            className={`absolute top-1.5 bottom-1.5 w-[140px] sm:w-[160px] bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full transition-transform duration-300 ease-in-out shadow-lg ${
              isAnnual ? "translate-x-full" : "translate-x-0"
            }`}
          />
          
          <button
            onClick={() => setIsAnnual(false)}
            className={`relative w-[140px] sm:w-[160px] py-3 text-sm sm:text-base font-bold rounded-full transition-colors z-10 ${
              !isAnnual ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Mensal
          </button>
          
          <button
            onClick={() => setIsAnnual(true)}
            className={`relative w-[140px] sm:w-[160px] py-3 text-sm sm:text-base font-bold rounded-full transition-colors z-10 flex flex-col items-center justify-center leading-none ${
              isAnnual ? "text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span className="mb-1">Anual</span>
            <span className={`text-[10px] uppercase tracking-wider font-black ${isAnnual ? "text-emerald-200" : "text-emerald-500"}`}>
              Economize 20%
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch relative z-10">
        {plans.map((plan) => {
          const externalUrl = (isAnnual && plan.buttonUrlYearly) ? plan.buttonUrlYearly : (plan.paymentUrl || plan.buttonUrl || null);
          const baseCheckoutUrl = externalUrl || `/biosite/cadastro?plan=${plan.id}`;
          const partnerParam = affiliateRef
            ? `${baseCheckoutUrl.includes("?") ? "&" : "?"}ref=${encodeURIComponent(affiliateRef)}&src=${encodeURIComponent(affiliateRef)}`
            : "";
          const checkoutUrl = `${baseCheckoutUrl}${partnerParam}`;

          const isPopular = plan.isPopular;

          const priceToShow = isAnnual && plan.priceYearly ? plan.priceYearly / 12 : plan.priceMonthly;
          const isYearlyMode = isAnnual && plan.priceYearly;

          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl transition-all duration-300 flex flex-col justify-between ${
                isPopular
                  ? "bg-gradient-to-b from-violet-900/40 via-zinc-900/90 to-zinc-950 border-2 border-violet-500 shadow-2xl shadow-violet-500/20 scale-[1.02] z-10"
                  : "bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700 shadow-xl"
              } p-6 sm:p-8`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[11px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                  <Star className="w-3 h-3 fill-white" />
                  <span>Mais Escolhido</span>
                </div>
              )}

              <div>
                <div className="mb-6">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-xl font-black text-white">{plan.name}</h3>
                    {plan.hasTrial && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {plan.trialDays || 7}d Grátis
                      </span>
                    )}
                  </div>
                  {plan.description && (
                    <p className="text-sm text-zinc-300 min-h-[36px] line-clamp-2">
                      {plan.description}
                    </p>
                  )}
                </div>

                <div className="mb-6 pb-6 border-b border-zinc-800 min-h-[90px]">
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs text-zinc-400 font-bold">R$</span>
                    <span className="text-4xl font-black text-white">
                      {isYearlyMode ? plan.priceYearly.toFixed(2).replace(".", ",") : plan.priceMonthly.toFixed(2).replace(".", ",")}
                    </span>
                    <span className="text-xs text-zinc-400 font-bold">
                      {isYearlyMode ? "/ano" : "/mês"}
                    </span>
                  </div>
                  {isYearlyMode && (
                     <span className="text-[11px] font-bold text-emerald-400 block mt-2 bg-emerald-500/10 inline-block px-2.5 py-1 rounded-full border border-emerald-500/20">
                       equivalente a R$ {(plan.priceYearly / 12).toFixed(2).replace(".", ",")} /mês
                     </span>
                  )}
                  {!isYearlyMode && plan.priceYearly && (
                    <span className="text-xs text-zinc-400 block mt-2">
                      ou R$ {plan.priceYearly.toFixed(2).replace(".", ",")} no plano anual
                    </span>
                  )}
                </div>

                <div className="space-y-3 mb-8">
                  <span className="text-xs font-black uppercase text-zinc-400 tracking-wider block">
                    O que está incluso:
                  </span>
                  <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                    <div className="w-5 h-5 rounded-md bg-violet-500/20 text-violet-400 flex items-center justify-center shrink-0">
                      <Link2 className="w-3.5 h-3.5" />
                    </div>
                    <span>Até <strong>{plan.maxBioSites} Mini-site{plan.maxBioSites > 1 ? "s" : ""}</strong> ativos</span>
                  </div>
                  {plan.hasCatalog && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </div>
                      <span>Catálogo Digital de Produtos & Pedidos</span>
                    </div>
                  )}
                  {plan.hasAgenda && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                      <span>Sistema de Agendamento Online</span>
                    </div>
                  )}
                  {plan.hasFidelidade && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
                        <Gift className="w-3.5 h-3.5" />
                      </div>
                      <span>Clube de Fidelidade com Selos e Prêmios</span>
                    </div>
                  )}
                  {plan.hasCRM && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <Users className="w-3.5 h-3.5" />
                      </div>
                      <span>CRM de Clientes</span>
                    </div>
                  )}
                  {plan.hasWebhooks && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                        <Webhook className="w-3.5 h-3.5" />
                      </div>
                      <span>Webhooks Integrados</span>
                    </div>
                  )}
                  {plan.hasCustomDomain && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <span>Domínio Próprio Personalizado</span>
                    </div>
                  )}
                  {plan.hasAnalytics && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                        <BarChart3 className="w-3.5 h-3.5" />
                      </div>
                      <span>Métricas e Estatísticas em Tempo Real</span>
                    </div>
                  )}
                  {plan.hasQRCode && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                        <QrCode className="w-3.5 h-3.5" />
                      </div>
                      <span>QR Code de Compartilhamento Dinâmico</span>
                    </div>
                  )}
                  {plan.hasForms && (
                    <div className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <div className="w-5 h-5 rounded-md bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <span>Formulários de Contato</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <a
                  href={checkoutUrl}
                  target={checkoutUrl.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={`w-full py-4 rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isPopular
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-violet-500/25"
                      : "bg-white hover:bg-zinc-200 text-zinc-950"
                  }`}
                >
                  <span>{plan.buttonText || (plan.hasTrial ? "Iniciar Teste Grátis" : "Contratar Agora")}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
