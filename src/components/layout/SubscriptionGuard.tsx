"use client";

import { motion } from "framer-motion";
import { Lock, Rocket, CreditCard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { parsePlanToolsPolicy } from "@/lib/noepage/planConfig";

export function SubscriptionGuard({ 
  children, 
  subscription 
}: { 
  children: React.ReactNode, 
  subscription: any 
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isPlanosPage = pathname === "/planos";

  const isExpired = subscription && subscription.expiresAt && new Date(subscription.expiresAt) < new Date();
  const hasActivePlan = subscription && (subscription.status === "active" || subscription.status === "trial") && !isExpired;

  const isSaaSAdmin = session?.user && (
    (session.user as any).role === "superadmin" ||
    ((session.user as any).role === "admin" && (session.user as any).vendorUid === "vendor_main_01")
  );

  // Lista de rotas ativas protegidas que requerem assinatura
  const protectedPaths = [
    "/bot-flows",
    "/qr-code",
    "/settings/whatsapp",
    "/campaigns",
    "/contacts",
    "/whatsapp-groups",
    "/chat",
    "/bot-replies",
    "/media",
    "/templates",
    "/quiz-funnel",
    "/wpfak"
  ];

  const isProtected = protectedPaths.some(path => pathname.startsWith(path));
  
  const isSimulating = subscription?.isSimulated === true;

  let isFeatureAllowed = true;
  if (hasActivePlan) {
    const plan = subscription.plan;
    const toolsPolicy = parsePlanToolsPolicy(plan?.description, plan);

    const pathToToolMap: Record<string, string> = {
      "/wpfak": "wpFake",
      "/quiz-funnel": "gamifiedQuiz",
      "/webinars": "webinars",
      "/crm": "crm",
      "/bot-flows": "noeFlow",
      "/campaigns": "massCampaigns",
      "/maturador": "antiBlock",
    };

    for (const [pathPrefix, toolId] of Object.entries(pathToToolMap)) {
      if (pathname.startsWith(pathPrefix)) {
        const policy = toolsPolicy[toolId];
        if (policy?.mode === "LOCKED_UPGRADE") {
          isFeatureAllowed = false;
        }
      }
    }

    if (pathname.startsWith("/wpfak") && !plan?.hasWpFake) isFeatureAllowed = false;
    if (pathname.startsWith("/quiz-funnel") && !plan?.hasGamifiedQuizzes) isFeatureAllowed = false;
    if (pathname.startsWith("/crm") && !plan?.hasCRM) isFeatureAllowed = false;
    
    const hasRealWhatsappFeature = plan?.hasCRM || plan?.hasNoeFlow || plan?.hasAIFlow || plan?.hasMassCampaigns;
    const realWhatsappPaths = ["/qr-code", "/chat", "/whatsapp-groups", "/templates", "/bot-flows", "/bot-replies"];
    if (realWhatsappPaths.some(p => pathname.startsWith(p)) && !hasRealWhatsappFeature) {
      isFeatureAllowed = false;
    }
  }

  // Se for superadmin (não simulando), tiver plano ativo E a funcionalidade for permitida, ou estiver na página de planos ou a rota não for protegida, libera o acesso normalmente
  if ((isSaaSAdmin && !isSimulating) || (hasActivePlan && isFeatureAllowed) || isPlanosPage || !isProtected) {
    return <>{children}</>;
  }

  // Se for uma rota protegida e não tiver plano ativo, exibe o overlay de bloqueio
  return (
    <div className="relative w-full h-full">
      {/* O conteúdo por baixo fica desfocado */}
      <div className="absolute inset-0 blur-md pointer-events-none opacity-50 z-0">
        {children}
      </div>

      {/* O overlay de bloqueio */}
      <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-zinc-950/80 border border-zinc-800 rounded-[40px] p-10 max-w-lg w-full text-center shadow-2xl shadow-blue-900/20 backdrop-blur-xl"
        >
          <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
            <Lock className="w-10 h-10 text-blue-500" />
          </div>
          
          <h2 className="text-3xl font-black text-white mb-4">Recurso Premium</h2>
          
          <p className="text-zinc-400 mb-8 leading-relaxed">
            Para começar a criar seus robôs de automação, conectar números do WhatsApp e impulsionar suas vendas, escolha um plano ativo.
          </p>

          <Link 
            href="/planos"
            className="flex items-center justify-center gap-3 w-full py-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-black rounded-3xl hover:brightness-110 transition-all shadow-xl shadow-blue-500/20 active:scale-95 group"
          >
            <Rocket className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            ESCOLHER MEU PLANO
          </Link>
          
          <div className="mt-6 text-[10px] text-zinc-600 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
            <CreditCard className="w-3 h-3" />
            Pagamento Seguro via PIX ou Cartão
          </div>
        </motion.div>
      </div>
    </div>
  );
}
