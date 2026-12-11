"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { iniciarSimulacao, getPlanosSimulacao } from "@/app/admin/simulador-acoes";
import { CreditCard, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SimulatorSelector({ isCollapsed }: { isCollapsed?: boolean }) {
  const router = useRouter();
  const [plans, setPlans] = useState<{id: string, title: string}[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    getPlanosSimulacao().then(setPlans);
  }, []);

  if (plans.length === 0) return null;

  const handleSimulate = async (planId: string) => {
    setIsLoading(true);
    try {
      await iniciarSimulacao(planId);
      router.refresh();
      if (planId === "mock_corretor_onboarding") {
        router.push("/onboarding-corretor");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Erro ao iniciar simulação:", error);
    } finally {
      setIsLoading(false);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative group px-3 mb-4">
      {!isCollapsed ? (
        <div className="relative">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center justify-between w-full px-3 py-3 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 transition-all"
          >
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 flex-shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 text-orange-400">Simulador</span>
                <span className="text-[9px] text-zinc-500 font-bold">Testar como cliente</span>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 transition-transform", isOpen && "rotate-90")} />
          </button>

          {isOpen && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-[#09090b] border border-orange-500/30 rounded-xl overflow-hidden z-50 shadow-xl shadow-orange-500/10">
              <div className="p-2 space-y-1 max-h-96 overflow-y-auto custom-scrollbar">
                {plans.filter(p => !p.id.startsWith("mock_")).map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => handleSimulate(plan.id)}
                    disabled={isLoading}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-zinc-300 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors flex items-center justify-between"
                  >
                    {plan.title}
                    {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  </button>
                ))}

                <div className="px-2 py-1 mt-2 text-[9px] uppercase font-black tracking-widest text-orange-500/50 mb-1 border-b border-zinc-800 pb-2">
                  Simulação Visual
                </div>
                {plans.filter(p => p.id.startsWith("mock_")).map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => handleSimulate(plan.id)}
                    disabled={isLoading}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-zinc-300 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors flex items-center justify-between"
                  >
                    {plan.title}
                    {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex justify-center w-full p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 hover:bg-orange-500/20 transition-all relative"
        >
          <CreditCard className="w-5 h-5" />
          
          {isOpen && (
            <div className="absolute left-full ml-4 top-0 w-48 bg-[#09090b] border border-orange-500/30 rounded-xl overflow-hidden z-50 shadow-xl shadow-orange-500/10">
              <div className="p-2 space-y-1 max-h-96 overflow-y-auto custom-scrollbar">
                <div className="px-2 py-1 text-[10px] uppercase font-black tracking-widest text-orange-500/50 mb-2 border-b border-zinc-800 pb-2">
                  Simular Plano
                </div>
                {plans.filter(p => !p.id.startsWith("mock_")).map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => handleSimulate(plan.id)}
                    disabled={isLoading}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-zinc-300 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors flex items-center justify-between"
                  >
                    {plan.title}
                    {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  </button>
                ))}

                <div className="px-2 py-1 mt-2 text-[10px] uppercase font-black tracking-widest text-orange-500/50 mb-1 border-b border-zinc-800 pb-2">
                  Simulação Visual
                </div>
                {plans.filter(p => p.id.startsWith("mock_")).map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => handleSimulate(plan.id)}
                    disabled={isLoading}
                    className="w-full text-left px-3 py-2 text-xs font-bold text-zinc-300 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors flex items-center justify-between"
                  >
                    {plan.title}
                    {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </button>
      )}
    </div>
  );
}
