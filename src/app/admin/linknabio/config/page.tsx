"use client";

import React from "react";
import Link from "next/link";
import { Webhook, Gift, Link2, Eye, ExternalLink, ArrowLeft, AlertCircle } from "lucide-react";
import { WhatsAppConfigToggleCard } from "./WhatsAppConfigToggleCard";
import { SalesPagePixelCard } from "./SalesPagePixelCard";
import { BioSitePixelCard } from "./BioSitePixelCard";
import { OnboardingFunnelConfigCard } from "./OnboardingFunnelConfigCard";
import { BioSiteAdsCenterCard } from "./BioSiteAdsCenterCard";
import { SalesPagesManagerCard } from "./SalesPagesManagerCard";

// Error Boundary para evitar que o erro em um card derrube a página inteira
class SafeCardBoundary extends React.Component<
  { title: string; children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: "" };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error: error?.message || "Erro ao renderizar bloco" };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error(`Erro no card [${this.props.title}]:`, error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-zinc-900/60 border border-red-500/30 rounded-3xl p-6 flex flex-col justify-between h-full">
          <div>
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-4 text-red-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-white text-lg mb-1">{this.props.title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              {this.state.error || "Houve uma falha temporária ao carregar este módulo. Tente recarregar a página."}
            </p>
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: "" })}
            className="text-xs text-red-400 hover:text-red-300 font-bold underline text-left"
          >
            Tentar novamente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ConfigHubPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 pb-24 lg:pb-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Link
                href="/biosite"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-all text-xs font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar aos Mini-sites</span>
              </Link>
            </div>
            <h1 className="text-3xl font-black mb-2 tracking-tight">Painel de Integrações</h1>
            <p className="text-zinc-400 text-sm">
              Gerencie os webhooks, automação do WhatsApp, pixels de rastreamento e o funil da sua máquina de vendas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/clients"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-blue-500/50 text-white text-xs font-bold shadow-lg transition-all"
            >
              <span>Clientes</span>
            </Link>
            <Link
              href="/plans"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-emerald-500/50 text-white text-xs font-bold shadow-lg transition-all"
            >
              <span>Planos</span>
            </Link>
            <a
              href="/criar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-violet-500/50 text-white text-xs font-bold shadow-lg transition-all group"
              title="Abrir Página de Vendas (/criar)"
            >
              <Eye className="w-4 h-4 text-violet-400 group-hover:scale-110 transition-transform" />
              <span>Ver Página de Vendas</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card Central de Anúncios & Pop-ups do Bio Site */}
          <SafeCardBoundary title="Central de Anúncios (Bio Site)">
            <BioSiteAdsCenterCard />
          </SafeCardBoundary>

          {/* Card Funil Máquina de Vendas & Onboarding */}
          <SafeCardBoundary title="Funil Máquina de Vendas">
            <OnboardingFunnelConfigCard />
          </SafeCardBoundary>

          {/* Card Facebook Pixel da Página /biosite */}
          <SafeCardBoundary title="Facebook Pixel (/biosite)">
            <BioSitePixelCard />
          </SafeCardBoundary>

          {/* Card Facebook Pixel da Página de Vendas (/biosite/pg) */}
          <SafeCardBoundary title="Facebook Pixel (/biosite/pg)">
            <SalesPagePixelCard />
          </SafeCardBoundary>

          {/* Card Toggle Módulo WhatsApp */}
          <SafeCardBoundary title="Módulo de WhatsApp">
            <WhatsAppConfigToggleCard />
          </SafeCardBoundary>

          {/* Botão Webhooks do Mini Site */}
          <Link href="/admin/linknabio/webhooks" className="group">
            <div className="bg-zinc-900/50 border border-zinc-800 hover:border-yellow-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-yellow-500/10 h-full flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 mb-4 group-hover:bg-yellow-500/20 transition-colors">
                <Link2 className="w-6 h-6 text-yellow-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Webhooks do Mini Site</h2>
              <p className="text-sm text-zinc-400 mb-6 flex-1">
                Dispare automações quando o seu Link na Bio receber novas visitas, cliques ou envios de formulário.
              </p>
              <div className="flex items-center text-yellow-400 text-sm font-bold mt-auto group-hover:translate-x-1 transition-transform">
                <Webhook className="w-4 h-4 mr-2" />
                Gerenciar Webhooks
              </div>
            </div>
          </Link>

          {/* Botão Webhooks da Fidelidade */}
          <Link href="/fidelidade/webhooks" className="group">
            <div className="bg-zinc-900/50 border border-zinc-800 hover:border-violet-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-violet-500/10 h-full flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20 mb-4 group-hover:bg-violet-500/20 transition-colors">
                <Gift className="w-6 h-6 text-violet-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Webhooks de Fidelidade</h2>
              <p className="text-sm text-zinc-400 mb-6 flex-1">
                Integre o Clube de Fidelidade. Dispare webhooks quando um cliente ganhar selos, pontos ou resgatar prêmios.
              </p>
              <div className="flex items-center text-violet-400 text-sm font-bold mt-auto group-hover:translate-x-1 transition-transform">
                <Webhook className="w-4 h-4 mr-2" />
                Gerenciar Webhooks
              </div>
            </div>
          </Link>

          {/* Botão Planos & Assinaturas */}
          <Link href="/admin/linknabio/plans" className="group">
            <div className="bg-zinc-900/50 border border-zinc-800 hover:border-emerald-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-emerald-500/10 h-full flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mb-4 group-hover:bg-emerald-500/20 transition-colors">
                <Gift className="w-6 h-6 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Planos & Assinaturas</h2>
              <p className="text-sm text-zinc-400 mb-6 flex-1">
                Crie, edite e gerencie os planos, valores e limites dos seus clientes.
              </p>
              <div className="flex items-center text-emerald-400 text-sm font-bold mt-auto group-hover:translate-x-1 transition-transform">
                Gerenciar Planos →
              </div>
            </div>
          </Link>

          {/* Card Páginas de Vendas (Duplicar Página + Pixel Independente) */}
          <SafeCardBoundary title="Páginas de Vendas">
            <SalesPagesManagerCard />
          </SafeCardBoundary>

          {/* Card Nova Página de Vendas (/criar) */}
          <div className="bg-zinc-900/50 border border-cyan-500/30 hover:border-cyan-400/50 rounded-3xl p-6 transition-all h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                <Eye className="w-6 h-6 text-cyan-400" />
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px] font-bold uppercase tracking-wider">
                /criar
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Página de Vendas (/criar)</h2>
            <p className="text-sm text-zinc-400 mb-6 flex-1">
              Sua nova página de vendas oficial no endereço <code className="text-cyan-300">https://lojanabio.online/criar</code>.
            </p>
            <div className="flex items-center gap-2 mt-auto">
              <a
                href="/criar"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
              >
                <Eye className="w-4 h-4" />
                <span>Abrir Página (/criar)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
