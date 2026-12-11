"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Globe,
  Users,
  CreditCard,
  Settings,
  Eye,
  Calendar,
  MessageCircle,
  Gift,
  Check,
  Loader2,
  ExternalLink,
  Sparkles,
  LayoutDashboard,
  Webhook,
} from "lucide-react";
import {
  AppLinckModulesConfig,
  getAppLinckModulesConfigAction,
  saveAppLinckModulesConfigAction,
  getSuperAdminDashboardStatsAction,
} from "./actions";

export default function AppLinckSuperAdminPage() {
  const [modulesConfig, setModulesConfig] = useState<AppLinckModulesConfig>({
    hideAgenda: false,
    hideWhatsApp: false,
    hideFidelity: false,
  });
  const [stats, setStats] = useState({
    totalSites: 0,
    publishedSites: 0,
    totalClients: 0,
    totalPlans: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      getAppLinckModulesConfigAction(),
      getSuperAdminDashboardStatsAction(),
    ]).then(([cfg, st]) => {
      setModulesConfig(cfg);
      setStats(st);
      setLoading(false);
    });
  }, []);

  const handleToggle = async (key: keyof AppLinckModulesConfig) => {
    const updated = {
      ...modulesConfig,
      [key]: !modulesConfig[key],
    };
    setModulesConfig(updated);
    setSaving(true);
    setSaved(false);
    const res = await saveAppLinckModulesConfigAction(updated);
    setSaving(false);
    if (res.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-violet-950/60 via-zinc-900 to-indigo-950/50 border border-violet-500/30 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-black uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Painel Super Admin • APP-LINCK</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Central de Controle de Mini-Sites
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Gerencie seus clientes, planos, máquina de vendas e controle quais módulos ficam visíveis ou ocultos para os usuários.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/biosite"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-2"
            >
              <Globe className="w-4 h-4" />
              <span>Meus Mini-Sites</span>
            </Link>
            <a
              href="/biosite/pg"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold flex items-center gap-2"
            >
              <Eye className="w-4 h-4 text-violet-400" />
              <span>Ver Página de Vendas</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
            </a>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Mini-Sites Criados</p>
            <p className="text-3xl font-black text-white mt-2">{stats.totalSites}</p>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Publicados</p>
            <p className="text-3xl font-black text-emerald-400 mt-2">{stats.publishedSites}</p>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Clientes / Contas</p>
            <p className="text-3xl font-black text-indigo-400 mt-2">{stats.totalClients}</p>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Planos Visíveis</p>
            <p className="text-3xl font-black text-fuchsia-400 mt-2">{stats.totalPlans}</p>
          </div>
        </div>

        {/* Controle de Módulos (Ocultar Agenda, WhatsApp e Clube de Fidelidade) */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Visibilidade dos Módulos (Ocultar / Exibir)</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Ative as chaves abaixo para ocultar a <strong>Agenda</strong>, o <strong>WhatsApp</strong> ou o <strong>Clube de Fidelidade</strong> do painel dos clientes.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              {saving && (
                <span className="text-zinc-400 flex items-center gap-1.5">
                  <Loader2 className="w-4 h-4 animate-spin" /> Salvando...
                </span>
              )}
              {saved && (
                <span className="text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                  <Check className="w-4 h-4" /> Configuração salva!
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-8 flex items-center justify-center text-zinc-400 text-sm gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
              <span>Carregando configurações...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Toggle Agenda */}
              <div
                onClick={() => handleToggle("hideAgenda")}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                  modulesConfig.hideAgenda
                    ? "bg-red-500/10 border-red-500/40"
                    : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Calendar className={`w-5 h-5 ${modulesConfig.hideAgenda ? "text-red-400" : "text-emerald-400"}`} />
                    <span className="font-bold text-sm text-white">Ocultar Agenda</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {modulesConfig.hideAgenda
                      ? "Aba e recursos de Agendamento estão OCULTOS."
                      : "Agendamento está VISÍVEL para os clientes."}
                  </p>
                </div>
                <div
                  className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 ${
                    modulesConfig.hideAgenda ? "bg-red-500" : "bg-zinc-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      modulesConfig.hideAgenda ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>
              </div>

              {/* Toggle WhatsApp */}
              <div
                onClick={() => handleToggle("hideWhatsApp")}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                  modulesConfig.hideWhatsApp
                    ? "bg-red-500/10 border-red-500/40"
                    : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <MessageCircle className={`w-5 h-5 ${modulesConfig.hideWhatsApp ? "text-red-400" : "text-emerald-400"}`} />
                    <span className="font-bold text-sm text-white">Ocultar WhatsApp</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {modulesConfig.hideWhatsApp
                      ? "Aba e conexões de WhatsApp estão OCULTOS."
                      : "WhatsApp está VISÍVEL para os clientes."}
                  </p>
                </div>
                <div
                  className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 ${
                    modulesConfig.hideWhatsApp ? "bg-red-500" : "bg-zinc-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      modulesConfig.hideWhatsApp ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>
              </div>

              {/* Toggle Clube de Fidelidade */}
              <div
                onClick={() => handleToggle("hideFidelity")}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-4 ${
                  modulesConfig.hideFidelity
                    ? "bg-red-500/10 border-red-500/40"
                    : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Gift className={`w-5 h-5 ${modulesConfig.hideFidelity ? "text-red-400" : "text-emerald-400"}`} />
                    <span className="font-bold text-sm text-white">Ocultar Clube de Fidelidade</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {modulesConfig.hideFidelity
                      ? "Clube de Fidelidade está OCULTO."
                      : "Clube de Fidelidade está VISÍVEL para os clientes."}
                  </p>
                </div>
                <div
                  className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 ${
                    modulesConfig.hideFidelity ? "bg-red-500" : "bg-zinc-700"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      modulesConfig.hideFidelity ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Atalhos de Gestão */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/admin/linknabio"
            className="bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-violet-500/40 rounded-2xl p-5 transition-all space-y-2"
          >
            <LayoutDashboard className="w-6 h-6 text-violet-400" />
            <h3 className="font-bold text-white">Mini-Sites (Link na Bio)</h3>
            <p className="text-xs text-zinc-400">Criar, editar e visualizar mini-sites.</p>
          </Link>

          <Link
            href="/admin/linknabio/plans"
            className="bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-fuchsia-500/40 rounded-2xl p-5 transition-all space-y-2"
          >
            <CreditCard className="w-6 h-6 text-fuchsia-400" />
            <h3 className="font-bold text-white">Planos</h3>
            <p className="text-xs text-zinc-400">Configurar planos e links de checkout.</p>
          </Link>

          <Link
            href="/admin/linknabio/clients"
            className="bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500/40 rounded-2xl p-5 transition-all space-y-2"
          >
            <Users className="w-6 h-6 text-indigo-400" />
            <h3 className="font-bold text-white">Clientes</h3>
            <p className="text-xs text-zinc-400">Assinantes, trial e liberação manual.</p>
          </Link>

          <Link
            href="/admin/linknabio/config"
            className="bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 rounded-2xl p-5 transition-all space-y-2"
          >
            <Settings className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-white">Configurações</h3>
            <p className="text-xs text-zinc-400">Pixel, pop-ups, funil e máquina de vendas.</p>
          </Link>

          <Link
            href="/admin/linknabio/webhooks"
            className="bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all space-y-2"
          >
            <Webhook className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-white">Webhooks</h3>
            <p className="text-xs text-zinc-400">Logs e integrações de webhooks.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
