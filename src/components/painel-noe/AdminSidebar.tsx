"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, Share2, Gift, Users, Calendar, Globe, Clock, Receipt, 
  TrendingUp, DollarSign, Award, Package, Ticket, Briefcase, 
  MessageCircle, Star, UserSquare2, Settings, LogOut 
} from "lucide-react";
import { Playball } from "next/font/google";

const playball = Playball({ weight: '400', subsets: ['latin'] });

const navItems = [
  { name: "Dashboard", href: "/painel-noe", icon: Home },
  { name: "Corretores", href: "/painel-noe/corretores", icon: UserSquare2 },
  { name: "Indicações", href: "/painel-noe/indicacoes", icon: Share2 },
  { name: "Fidelização", href: "/painel-noe/fidelizacao", icon: Gift },
  { name: "Clientes", href: "/painel-noe/clientes", icon: Users },
  { name: "Agenda", href: "/painel-noe/agenda", icon: Calendar },
  { name: "Agenda Pública", href: "/painel-noe/agenda-publica", icon: Globe },
  { name: "Fila de Espera", href: "/painel-noe/fila-espera", icon: Clock },
  { name: "Comandas e Vendas", href: "/painel-noe/comandas", icon: Receipt },
  { name: "Fluxo de Caixa", href: "/painel-noe/fluxo-caixa", icon: TrendingUp },
  { name: "Financeiro", href: "/painel-noe/financeiro", icon: DollarSign },
  { name: "Assinatura", href: "/painel-noe/assinatura", icon: Award },
  { name: "Produtos", href: "/painel-noe/produtos", icon: Package },
  { name: "Cupons", href: "/painel-noe/cupons", icon: Ticket },
  { name: "Serviços", href: "/painel-noe/servicos", icon: Briefcase },
  { name: "Mensagens", href: "/painel-noe/mensagens", icon: MessageCircle },
  { name: "Avaliações", href: "/painel-noe/avaliacoes", icon: Star },
  { name: "Profissionais", href: "/painel-noe/profissionais", icon: UserSquare2 },
  { name: "Configurações", href: "/painel-noe/configuracoes", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[280px] h-[calc(100vh-40px)] my-[20px] ml-[20px] bg-white rounded-[32px] flex flex-col fixed left-0 top-0 overflow-y-auto z-40 pb-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] custom-scrollbar">
      {/* Logo */}
      <div className="p-10 flex items-center justify-center gap-1">
        <span className={`${playball.className} text-4xl text-[#3d3835]`}>Live</span>
        <span className="text-2xl font-bold tracking-tight text-[#6a5f57] mt-2">
          base
        </span>
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-6 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-semibold transition-all ${
                isActive 
                  ? "bg-[#f9f2ef] text-[#e04523]" 
                  : "text-[#8a817c] hover:bg-[#faf9f7] hover:text-[#e04523]"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-[#e04523]" : "text-[#d1c8c3] group-hover:text-[#e04523]"}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Sair */}
      <div className="px-6 mt-8">
        <button className="w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors">
          <LogOut className="w-5 h-5 text-red-400" />
          Sair
        </button>
      </div>
    </aside>
  );
}
