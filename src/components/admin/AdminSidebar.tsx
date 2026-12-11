"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings,
  ShieldCheck,
  History,
  MessageSquare,
  Globe,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  ShieldAlert,
  Zap,
  BookOpen,
  LayoutTemplate,
  Layout,
  Dna,
  GitMerge,
  Bot,
  Smartphone,
  GraduationCap,
  Gamepad2,
  Eye,
  Video,
  Activity,
  Calendar,
  UserSquare2,
  BrainCircuit,
  Sparkles,
  Wrench,
  Gift,
  Workflow
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import { SimulatorSelector } from "./SimulatorSelector";

const adminMenuItems = [
  { id: "dashboard", name: "Dashboard", icon: LayoutDashboard, href: "/admin", color: "text-cyan-400" },
  { id: "plans", name: "Planos & Assinaturas", icon: CreditCard, href: "/admin/plans", color: "text-purple-400" },
  { id: "staff", name: "Equipe", icon: UserCheck, href: "/admin/staff", color: "text-indigo-400" },
  { id: "afiliados-equipe", name: "Parceiros de Expansão", icon: Gift, href: "/admin/afiliados-equipe", color: "text-fuchsia-400" },
  { id: "utilities", name: "Utilitários", icon: Wrench, href: "/admin/utilities", color: "text-yellow-500" },
  { id: "corretores", name: "Corretores", icon: UserSquare2, href: "/admin/corretores", color: "text-orange-400" },
  { id: "noe-agenda", name: "Noé-Agenda", icon: Calendar, href: "/admin/noe-agenda", color: "text-amber-400" },
  { id: "noe-flow", name: "Noé Flow", icon: Workflow, href: "/admin/noe-flow", color: "text-cyan-400" },
  { id: "noe-page", name: "Noé Page", icon: Layout, href: "/admin/noe-page", color: "text-blue-400" },
  { id: "mine-apps", name: "Mine-APPs", icon: Smartphone, href: "/admin/mine-apps", color: "text-violet-400" },
  { id: "clients", name: "Clientes", icon: Users, href: "/admin/clients", color: "text-emerald-400" },
  { id: "fidelidade", name: "Fidelidade", icon: Gift, href: "/fidelidade", color: "text-violet-400" },
  { id: "app-settings", name: "APP", icon: Eye, href: "/admin/settings/app", color: "text-indigo-400" },
  { id: "quiz-gamificados", name: "Gameficado Interativo", icon: Gamepad2, href: "/admin/quiz-gamificados", color: "text-pink-500" },
  { id: "simulador-wpp", name: "Simulador WPP", icon: Smartphone, href: "/wpfak", color: "text-[#25D366]" },
  { id: "webinars", name: "Webinários", icon: Video, href: "/admin/webinars", color: "text-blue-400" },
  { id: "departments", name: "Departamentos (Setores)", icon: Users, href: "/admin/settings/departments", color: "text-indigo-400" },
  { id: "instances", name: "Instâncias", icon: Smartphone, href: "/admin/instances", color: "text-emerald-400" },
  { id: "support", name: "Suporte (Tickets)", icon: MessageSquare, href: "/admin/support", color: "text-blue-400" },
  { id: "instructions", name: "Instruções", icon: BookOpen, href: "/instructions", color: "text-blue-500" },
  { id: "training", name: "Treinamentos", icon: GraduationCap, href: "/admin/treinamentos", color: "text-pink-400" },
  { id: "whitelabel", name: "Whitelabel", icon: Globe, href: "/admin/whitelabel", color: "text-amber-400" },
  { id: "sales-page", name: "Página de Vendas", icon: LayoutTemplate, href: "/admin/sales-page", color: "text-emerald-400" },
  { id: "funnel", name: "Funil", icon: GitMerge, href: "/admin/funnel", color: "text-rose-400" },
  { id: "community", name: "Comunidade", icon: Users, href: "/community", color: "text-indigo-400" },
  { id: "notifications", name: "Notificações", icon: Bell, href: "/admin/notifications", color: "text-rose-400" },
  { id: "webhooks", name: "Webhooks", icon: Zap, href: "/admin/webhooks", color: "text-amber-400" },
  { id: "logs", name: "Logs & Audit", icon: ShieldAlert, href: "/admin/logs", color: "text-zinc-400" },
  { id: "noe", name: "NOÉ Inteligência", icon: Dna, href: "/admin/noe", color: "text-fuchsia-400" },
  { id: "user-tracking", name: "Rastreamento", icon: Activity, href: "/admin/user-tracking", color: "text-cyan-400" },
  { id: "topomap-seo", name: "TopoMap-seo", icon: Globe, href: "/admin/topomap-seo", color: "text-blue-400" },
  { id: "ai-agents", name: "Agentes de IA", icon: BrainCircuit, href: "/admin/ai-agents", color: "text-violet-400" },
  { id: "settings", name: "Configurações", icon: Settings, href: "/admin/settings", color: "text-slate-400" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Filtra o menu com base nas permissões (apenas após hidratação no cliente para evitar mismatch SSR/Client)
  const role = mounted ? (session?.user as any)?.role : undefined;
  const vendorUid = mounted ? (session?.user as any)?.vendorUid : undefined;
  let perms: string[] = [];
  if (mounted) {
    try {
      perms = JSON.parse((session?.user as any)?.permissions || "[]");
    } catch (e) {}
  }

  const isSuperadmin =
    role === "superadmin" || (role === "admin" && vendorUid === "vendor_main_01");

  const canAccessModoCliente = mounted && (isSuperadmin || perms.includes("clients"));

  const visibleMenuItems = adminMenuItems.filter(item => {
     if (!mounted) return item.id === "dashboard"; // Determinístico no SSR e 1º render do cliente
     if (isSuperadmin) return true; // Super admin vê tudo
     if (item.id === "dashboard") return true; // Dashboard liberado
     if (item.id === "noe-flow" || item.id === "noe-page" || item.id === "mine-apps") return true; // Noé Flow, Noé Page e Mine-APPs sempre visíveis no painel admin
     if (item.id === "staff" || item.id === "app-settings" || item.id === "departments") return false; // Somente superadmin vê Equipe, APP e Departamentos
     return perms.includes(item.id);
  });

  return (
    <aside 
      className={cn(
        "relative flex flex-col h-screen bg-[#09090b] border-r border-zinc-800/50 transition-all duration-300 ease-in-out p-4 z-50",
        isCollapsed ? "w-20" : "w-72"
      )}
    >
      {/* Super Admin Badge */}
      <div className="flex items-center gap-3 px-2 mb-10 h-10 overflow-hidden">
        <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center bg-[#09090b] p-1 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <Bot className="w-6 h-6 text-indigo-400" />
        </div>
        {!isCollapsed && (
          <div className="flex flex-col">
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-black text-white leading-tight"
            >
              SUPER ADMIN
            </motion.span>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Painel SaaS</span>
          </div>
        )}
      </div>

      {/* View Client Dashboard */}
      {canAccessModoCliente && !isCollapsed && (
        <div className="px-3 mb-6">
          <Link href="/dashboard">
            <div className="flex items-center gap-3 px-3 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all group">
              <Zap className="w-5 h-5 flex-shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 text-emerald-400">Modo Cliente</span>
                <span className="text-[9px] text-zinc-500 font-bold">Ver o que o usuário vê</span>
              </div>
            </div>
          </Link>
        </div>
      )}
      {canAccessModoCliente && isCollapsed && (
        <div className="flex justify-center mb-6">
           <Link href="/dashboard" className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all">
              <Zap className="w-5 h-5" />
           </Link>
        </div>
      )}

      {/* Simulator Selector */}
      {role === "superadmin" && (
        <SimulatorSelector isCollapsed={isCollapsed} />
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar">
        {visibleMenuItems.map((item) => {
          const isActive = pathname === item.href;
          
          return (
            <div key={item.name} className="relative group">
              <Link href={item.href} className="block">
                <div 
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-2xl transition-all relative",
                    isActive 
                      ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50 border border-transparent"
                  )}
                >
                  <item.icon className={cn(
                     "w-5 h-5 flex-shrink-0 transition-colors", 
                     isActive ? item.color : "text-zinc-500 group-hover:text-white"
                  )} />
                  {!isCollapsed && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-bold text-sm flex items-center"
                    >
                      <span className="whitespace-nowrap">{item.name}</span>
                    </motion.div>
                  )}
                  
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill-admin"
                      className="absolute -left-1 w-1.5 h-8 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                    />
                  )}

                </div>
              </Link>

              {item.id === "utilities" && !isCollapsed && (
                <div className="hidden group-hover:flex flex-col ml-9 mt-1 mb-1 space-y-1 relative z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="absolute left-0 top-0 bottom-4 w-px bg-zinc-800" />
                  <Link href="/admin/linknabio" className="text-[11px] font-bold text-zinc-400 hover:text-yellow-400 py-2 px-3 rounded-xl hover:bg-yellow-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-yellow-500/50" />
                    Link na Bio
                  </Link>
                  <Link href="/admin/linknabio/config" className="text-[11px] font-bold text-zinc-400 hover:text-yellow-400 py-2 px-3 rounded-xl hover:bg-yellow-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-yellow-500/50" />
                    Configuração
                  </Link>
                  <Link href="/admin/linknabio/plans" className="text-[11px] font-bold text-zinc-400 hover:text-yellow-400 py-2 px-3 rounded-xl hover:bg-yellow-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-yellow-500/50" />
                    Planos
                  </Link>
                  <Link href="/admin/linknabio/clients" className="text-[11px] font-bold text-zinc-400 hover:text-yellow-400 py-2 px-3 rounded-xl hover:bg-yellow-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-yellow-500/50" />
                    Clientes
                  </Link>
                </div>
              )}

              {item.id === "sales-page" && !isCollapsed && (
                <div className="hidden group-hover:flex flex-col ml-9 mt-1 mb-1 space-y-1 relative z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="absolute left-0 top-0 bottom-4 w-px bg-zinc-800" />
                  <Link href="/admin/niche-sales" className="text-[11px] font-bold text-zinc-400 hover:text-emerald-400 py-2 px-3 rounded-xl hover:bg-emerald-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-emerald-500/50" />
                    Páginas de Nicho
                  </Link>
                </div>
              )}

              {item.id === "funnel" && !isCollapsed && (
                <div className="hidden group-hover:flex flex-col ml-9 mt-1 mb-1 space-y-1 relative z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="absolute left-0 top-0 bottom-4 w-px bg-zinc-800" />
                  <Link href="/admin/funnel" className="text-[11px] font-bold text-zinc-400 hover:text-rose-400 py-2 px-3 rounded-xl hover:bg-rose-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-rose-500/50" />
                    Funil (Padrão)
                  </Link>
                  <Link href="/admin/meu-negocio" className="text-[11px] font-bold text-zinc-400 hover:text-rose-400 py-2 px-3 rounded-xl hover:bg-rose-500/10 transition-colors flex items-center gap-2 relative ml-3">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-px bg-zinc-800" />
                    <div className="w-1 h-1 rounded-full bg-rose-500/50" />
                    Meu Negócio
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer / Impersonate Exit & Logout */}
      <div className="mt-auto pt-4 border-t border-zinc-800/50 space-y-2">
        <button 
          onClick={async () => {
            await signOut({ redirect: false });
            window.location.href = "/";
          }}
          className="flex items-center gap-3 px-3 py-3 w-full text-zinc-500 hover:text-red-400 hover:bg-red-400/5 rounded-2xl transition-all group"
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span className="font-bold text-sm">Sair do Painel</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-zinc-800 bg-[#09090b] text-zinc-400 flex items-center justify-center hover:text-white hover:border-indigo-500 transition-colors shadow-lg"
      >
        {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
