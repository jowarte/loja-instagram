import React from "react";
import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  Check,
  Star,
  Sparkles,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  Zap,
  HelpCircle,
  ExternalLink,
  MessageCircle,
  Link2,
  Calendar,
  ShoppingBag,
  Gift,
  Globe,
  Lock
} from "lucide-react";
import { Metadata } from "next";
import PlansClient from "./PlansClient";

export const metadata: Metadata = {
  title: "Planos e Preços — Mini Sites & Link na Bio",
  description: "Escolha o plano ideal para criar seus mini sites profissionais, catálogos digitais e sistema de agendamento online.",
};

export const revalidate = 60; // ISR 1 min

export default async function PublicPlansPage() {
  let plans: any[] = [];
  try {
    plans = await prisma.bioPlan.findMany({
      where: { isVisible: true },
      orderBy: { order: "asc" },
    });
  } catch (e) {
    plans = [];
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white selection:bg-violet-500 selection:text-white">
      {/* Background Decorativo */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-violet-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Navbar Simples */}
        <div className="flex justify-between items-center mb-12 sm:mb-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <Link2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-white tracking-tight">Mini Sites</span>
          </div>
          <Link 
            href="/biosite/login" 
            className="text-xs font-bold text-white bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-full transition-colors flex items-center gap-1.5"
          >
            Acessar Painel <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Header da Página de Planos */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-black uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Tabela de Planos & Assinaturas</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Escolha o Plano Ideal para seu <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">Negócio</span>
          </h1>

          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Sem contratos longos, cancele a qualquer momento. Tenha acesso a mini-sites ilimitados, catálogos, agendamentos e clube de fidelidade.
          </p>
        </div>

        {/* Componente Cliente para o Grid de Planos e Toggle Anual/Mensal */}
        <PlansClient plans={plans} />

        {/* Garantia & Segurança */}
        <div className="mt-16 sm:mt-24 p-8 bg-zinc-900/40 border border-zinc-800 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Garantia Incondicional de Satisfação</h4>
              <p className="text-xs text-zinc-400">Ativação instantânea no seu e-mail logo após a confirmação do pagamento.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" /> Checkout 100% Seguro
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
