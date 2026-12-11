"use client";

import { encerrarSimulacao } from "@/app/admin/simulador-acoes";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, LogOut, Loader2, Sparkles, Settings, MessageSquare } from "lucide-react";
import { useState } from "react";
import { CampanhaSimplificadaModal } from "@/components/onboarding-corretor/CampanhaSimplificadaModal";

export function SimulatorBanner({ planName }: { planName: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);

  const handleEndSimulation = async () => {
    setIsLoading(true);
    await encerrarSimulacao();
    router.refresh();
    router.push("/admin");
  };

  return (
    <div className="bg-orange-600 flex items-center justify-between px-6 py-3 shrink-0 z-[100] shadow-lg shadow-orange-600/20">
       <div className="flex items-center gap-3">
         <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center">
           <AlertTriangle className="w-4 h-4 text-white" />
         </div>
         <div>
           <p className="text-white text-sm font-black uppercase tracking-widest leading-none">Simulador de Plano Ativo</p>
           <p className="text-orange-200 text-[10px] font-bold mt-1">
             Você está vendo o sistema como um usuário do plano: <span className="text-white bg-black/20 px-1.5 py-0.5 rounded ml-1">{planName}</span>
           </p>
         </div>
       </div>
       <div className="flex items-center gap-2">
         <Link
            href="/chat"
            className="bg-blue-600 hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)] border border-blue-400/50 text-white px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 flex items-center gap-2"
         >
            <MessageSquare className="w-4 h-4 text-white" />
            Inbox Social
         </Link>
         <Link
            href="/onboarding-corretor?campanha=true"
            className="bg-black/20 hover:bg-black/40 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2"
         >
            <Sparkles className="w-4 h-4 text-orange-400" />
            Criar Campanha
         </Link>
         <button 
            onClick={handleEndSimulation}
            disabled={isLoading}
            className="bg-black/20 hover:bg-black/40 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2"
         >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
            Encerrar Simulação
         </button>
       </div>

       <CampanhaSimplificadaModal 
         isOpen={isCampaignModalOpen}
         onClose={() => setIsCampaignModalOpen(false)}
       />
    </div>
  );
}
