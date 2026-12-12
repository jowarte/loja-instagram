"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { NextAuthProvider } from "@/components/layout/NextAuthProvider";
import { useSidebarStore } from "@/store/sidebarStore";
import { Session } from "next-auth";
import { CommunityWidget } from "@/components/community/CommunityWidget";
import { SubscriptionGuard } from "./SubscriptionGuard";
import { ShieldAlert, LogOut, Loader2 } from "lucide-react";
import { signIn, signOut } from "next-auth/react";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { GuidedTour } from "@/components/onboarding/GuidedTour";
import { revertImpersonationAction } from "@/app/admin/clients/actions";
import { GlobalAdsDisplay } from "@/components/ads/GlobalAdsDisplay";
import { PartnerSupportFloatingWidget } from "@/components/partner/PartnerSupportFloatingWidget";

export function AppLayout({ 
  children,
  session,
  subscription
}: { 
  children: React.ReactNode;
  session?: Session | null;
  subscription?: any;
}) {
  const pathname = usePathname();
  const [isExitingSupport, setIsExitingSupport] = useState(false);

  const handleExitSupport = async () => {
    try {
      setIsExitingSupport(true);
      const token = await revertImpersonationAction();
      await signOut({ redirect: false });
      const res = await signIn("credentials", {
        impersonateToken: token,
        redirect: false
      });
      if (res?.error) {
        throw new Error(res.error);
      }
      window.location.href = "/admin/clients";
    } catch (error: any) {
      alert("Erro ao retornar para o painel admin: " + (error.message || error));
      setIsExitingSupport(false);
    }
  };
  const { isFloating, isAppMode, setAppMode } = useSidebarStore();
  const isAuthPage = pathname?.startsWith("/auth");
  const isAdminPage = pathname?.startsWith("/admin");
  const isLandingPage = pathname === "/";
  const isCadastroPage = pathname?.startsWith("/cadastro");
  const isCatalagoPage = pathname?.startsWith("/catalogo");
  const isManicurePage = pathname === "/manicure";
  const isTreinamentoPage = pathname?.startsWith("/treinamento");
  const isTreinamentosPage = pathname?.startsWith("/treinamentos");
  const isWebinarRoomPage = pathname?.startsWith("/webinar/");
  const isWebinarsPage = pathname?.startsWith("/webinars");
  const isFunilVendasPage = pathname?.startsWith("/funil-vendas");
  const isVendaMaisPage = pathname?.startsWith("/venda-mais") || pathname?.startsWith("/vendemais");
  const isPipelinesPage = pathname?.startsWith("/crm/pipelines");
  const isOnboardingPage = pathname?.startsWith("/onboarding");
  const isQuizFunnelPage = pathname?.startsWith("/quiz-funnel");
  const isQuizPublicPage = pathname?.startsWith("/quiz/");
  const isWpFakePage = pathname?.startsWith("/wpfak");
  const isSimuladorProPage = pathname?.startsWith("/simulador-pro");
  const isNicheSalesPage = pathname?.startsWith("/niche-sales");
  const isAgendarPage = pathname?.startsWith("/agendar");
  const isCorretoresPage = pathname?.startsWith("/corretores");
  const isNoeAgendaPage = pathname?.startsWith("/noe-agenda");
  const isPainelNoePage = pathname?.startsWith("/painel-noe");
  const isFidelidadePage = pathname?.startsWith("/fidelidade") || pathname?.startsWith("/appfidelidade");

  useEffect(() => {
    if (pathname !== "/vendemais") {
      setAppMode(false);
    }
  }, [pathname, setAppMode]);

  useEffect(() => {
    // Only force dark theme if it's not a /catalogo route
    if (!isCatalagoPage && !isOnboardingPage && !isNoeAgendaPage && !isPainelNoePage && !isFidelidadePage) {
      localStorage.setItem("theme", "dark");
      document.documentElement.classList.remove("light");
    }
  }, [pathname]);

  const hideSidebarRoutes = [
    "/auth", "/admin", "/cadastro", "/catalogo", "/treinamento", "/treinamentos",
    "/webinar/", "/webinars", "/venda-mais", "/vendemais",
    "/crm/pipelines", "/onboarding", "/quiz-funnel", "/quiz/", "/wpfak",
    "/simulador-pro", "/niche-sales", "/agendar", "/noe-agenda", "/painel-noe",
    "/corretores", "/linknabio", "/fidelidade", "/appfidelidade", "/biosite", "/criar",
    "/jogos-gamificados", "/iahibrida", "/nail-art", "/planos",
    "/parceiro/login", "/parceiro/cadastro", "/parceiro/convite",
    "/noepage",
    "/mine-app", "/mineapp"
  ];

  const hideSidebar = pathname === "/" || pathname === "/manicure" || (pathname?.split("/").filter(Boolean).length === 1) || hideSidebarRoutes.some(route => pathname?.startsWith(route));

  if (hideSidebar) {
    if (isQuizFunnelPage || isWpFakePage) {
      return <SubscriptionGuard subscription={subscription}>{children}</SubscriptionGuard>;
    }
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden relative flex-col">
      {/* Support Banner */}
      {(session?.user as any)?.originalAdminId && (
        <div className="bg-rose-600 flex items-center justify-between px-6 py-3 shrink-0 z-[100] shadow-lg shadow-rose-600/20">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
               <ShieldAlert className="w-4 h-4 text-white" />
             </div>
             <div>
               <p className="text-white text-sm font-black uppercase tracking-widest leading-none">Modo de Suporte Ativo</p>
               <p className="text-rose-200 text-[10px] font-bold mt-1">Você está acessando e modificando os dados reais deste cliente.</p>
             </div>
           </div>
           <button 
              onClick={handleExitSupport}
              disabled={isExitingSupport}
              className="bg-white text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2 disabled:opacity-70"
           >
              {isExitingSupport ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
              {isExitingSupport ? "Saindo..." : "Sair e Voltar p/ Admin"}
           </button>
        </div>
      )}
      
      <div className="flex flex-1 overflow-hidden relative">
        {!isAppMode && <Sidebar subscription={subscription} />}
        <main className="flex-1 relative overflow-y-auto custom-scrollbar bg-background text-foreground transition-colors duration-200">
          <SubscriptionGuard subscription={subscription}>
            <div className={(isFloating && (pathname === "/chat" || pathname?.startsWith("/chat/"))) ? "p-0 h-full" : `${isFloating ? "p-8 pt-20 lg:pt-8" : "p-8"} animate-in`}>{children}</div>
          </SubscriptionGuard>
          <CommunityWidget />
          <OnboardingWizard />
          <GuidedTour />
          <GlobalAdsDisplay placement={pathname?.includes("bot") || pathname?.includes("flow") ? "noeflow" : "dashboard"} />
          <PartnerSupportFloatingWidget />
        </main>
      </div>
    </div>
  );
}

