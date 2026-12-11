"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  QrCode, 
  MessageSquare, 
  Send, 
  Users, 
  FileStack, 
  Bot, 
  UserPlus, 
  CreditCard, 
  Settings,
  HelpCircle,
  LayoutTemplate,
  ChevronLeft,
  ChevronRight,
  List,
  GitBranch,
  Brain,
  Inbox,
  Map,
  Rocket,
  Phone,
  Webhook,
  Tags,
  User,
  LogOut,
  Sun,
  Moon,
  Target,
  Gamepad2,
  Video,
  GraduationCap,
  Calendar,
  DollarSign,
  Package,
  FileText,
  Eye,
  Store,
  Smartphone,
  Network,
  Plus,
  Shield,
  MapPin,
  Activity,
  Sparkles,
  Loader2,
  Flame,
  FolderOpen,
  Gift,
  Lock,
  Timer,
  ShieldAlert
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/contexts/LanguageContext";
import { useSidebarStore } from "@/store/sidebarStore";
import { useSession, signIn, signOut } from "next-auth/react";
import { getGlobalSettingsAction } from "@/app/admin/settings/actions";
import { revertImpersonationAction } from "@/app/admin/clients/actions";
import { ToolUpgradeModal, triggerToolUpgrade } from "@/components/upgrade/ToolUpgradeModal";
import { parsePlanToolsPolicy } from "@/lib/noepage/planConfig";

const menuItems = [
  { id: "dashboard", name: "dashboard.title", icon: LayoutDashboard, href: "/dashboard", color: "text-cyan-400" },
  { 
    id: "settings",
    name: "Conexões", 
    icon: Network, 
    color: "text-zinc-400",
    href: "/settings/whatsapp",
    items: [
       { id: "settings-whatsapp", name: "sidebar.whatsapp", href: "/settings/whatsapp", icon: Phone, color: "text-emerald-400" },
       { id: "settings-webhooks", name: "sidebar.webhooks", href: "/settings/webhooks", icon: Webhook, color: "text-purple-400" },
       { id: "settings-ai", name: "Inteligência Artificial (IA)", href: "/settings/ai", icon: Brain, color: "text-blue-400" },
       { id: "settings-tags", name: "sidebar.tags", href: "/settings/tags", icon: Tags, color: "text-pink-400" },
       { id: "settings-profile", name: "sidebar.profile", href: "/settings/profile", icon: User, color: "text-amber-400" },
    ]
  },
  { 
    id: "bot",
    name: "dashboard.bot_replies", 
    icon: Bot, 
    color: "text-indigo-400",
    items: [
       { id: "bot-replies", name: "sidebar.list", href: "/bot-replies", icon: List, color: "text-emerald-400" },
       { id: "bot-flows", name: "sidebar.flows", href: "/bot-flows", icon: GitBranch, color: "text-blue-400" },
       { id: "iahibrida", name: "IA Híbrida", href: "/iahibrida", icon: Brain, color: "text-fuchsia-400" },
       { id: "ai-skills", name: "sidebar.ai_skills", href: "/bot-replies/ai-skills", icon: Brain, color: "text-purple-400" },
       { id: "whatsapp-groups", name: "sidebar.groups", href: "/whatsapp-groups", icon: Users, color: "text-orange-400" },
    ]
  },
  { 
    id: "funil-vendas", 
    name: "sidebar.sales_funnel", 
    icon: Map, 
    color: "text-emerald-500",
    items: [
      { id: "meus-funis", name: "Meus Funis", href: "/funil-2?meusFunis=1", icon: FolderOpen, color: "text-indigo-400" },
      { id: "funil-painel", name: "Painel do Funil", href: "/funil-2", icon: Map, color: "text-emerald-400" },
      { id: "funil-modelos", name: "Criar / Modelos de Funil", href: "/funil-vendas", icon: LayoutTemplate, color: "text-cyan-400" },
    ]
  },
  {
    id: "noepage",
    name: "Construtor de Páginas",
    icon: LayoutTemplate,
    href: "/noepage",
    color: "text-violet-400",
    items: [
      { id: "noepage-builder", name: "Abrir Construtor", href: "/noepage?edit=true", icon: LayoutTemplate, color: "text-violet-400" },
      { id: "noepage-pages", name: "Minhas Páginas (/noepage)", href: "/noepage?pages=1", icon: FolderOpen, color: "text-fuchsia-400" },
    ]
  },
  { id: "maturador", name: "Maturador de Chips", icon: Flame, href: "/maturador", color: "text-amber-500" },
  { id: "chat", name: "sidebar.inbox", icon: MessageSquare, href: "/chat", color: "text-blue-400" },
  { id: "campaigns", name: "sidebar.campaigns", icon: Send, href: "/campaigns", color: "text-purple-400" },
  { id: "contacts", name: "sidebar.contacts", icon: Users, href: "/contacts", color: "text-amber-400" },
  { 
    id: "crm", 
    name: "sidebar.crm", 
    icon: Target, 
    color: "text-indigo-400",
    href: "/crm",
    items: [
       { id: "crm-home", name: "sidebar.crm", href: "/crm", icon: Target, color: "text-indigo-400" },
       { id: "pipelines", name: "sidebar.pipelines", href: "/crm/pipelines", icon: GitBranch, color: "text-blue-500" },
       { id: "financeiro", name: "sidebar.financial", href: "/financeiro", icon: DollarSign, color: "text-emerald-500" },
       { id: "catalogo", name: "sidebar.catalog", href: "/crm/produtos-servicos", icon: Package, color: "text-amber-500" },
       { id: "orcamentos", name: "sidebar.quotes", href: "/crm/orcamentos", icon: FileText, color: "text-rose-500" },
       { id: "settings-activity", name: "Rastreamento", href: "/settings/activity", icon: Activity, color: "text-cyan-400" },
    ]
  },
  { id: "agenda", name: "Agenda", icon: Calendar, href: "/agenda", color: "text-teal-400" },
  { id: "venda-mais", name: "Vende Mais", icon: Rocket, href: "/venda-mais", color: "text-amber-500" },
  { id: "onboarding-corretor", name: "Guia do Corretor", icon: Sparkles, href: "/onboarding-corretor", color: "text-orange-400" },
  { id: "topomap", name: "TopoMap SEO", icon: MapPin, href: "/topomap", color: "text-[#00FF00]" },
  { id: "treinamentos", name: "Meus Cursos", icon: GraduationCap, href: "/treinamentos", color: "text-pink-500" },
  { id: "webinars", name: "webinar.title", icon: Video, href: "/webinars", color: "text-blue-400" },
  { id: "wpfak", name: "Simulador Wpp", icon: Smartphone, href: "/wpfak", color: "text-[#25D366]" },
  { id: "quiz-funnel", name: "Quiz Funnel", icon: Gamepad2, href: "/quiz-funnel", color: "text-pink-400" },
  { id: "qr-code", name: "sidebar.qr_code", icon: QrCode, href: "/qr-code", color: "text-emerald-400" },

  { id: "templates", name: "sidebar.templates", icon: LayoutTemplate, href: "/templates", color: "text-rose-400" },
  { id: "media", name: "sidebar.media", icon: FileStack, href: "/media", color: "text-slate-400" },
  { id: "community", name: "sidebar.community", icon: Users, href: "/community", color: "text-indigo-400" },
  { id: "instructions", name: "sidebar.instructions", icon: LayoutTemplate, href: "/instructions", color: "text-blue-400" },
  { id: "team", name: "sidebar.team", icon: UserPlus, href: "/team", color: "text-pink-400" },
  { id: "ajuda", name: "Central de Ajuda", icon: HelpCircle, href: "/dashboard/ajuda", color: "text-indigo-400" },
  { id: "subscription", name: "sidebar.subscription", icon: CreditCard, href: "/dashboard/subscription", color: "text-yellow-400" },
];

export function Sidebar({ subscription }: { subscription?: any }) {
  const [mounted, setMounted] = useState(false);
  const [isTourRunning, setIsTourRunning] = useState(false);

  useEffect(() => {
    const handleStorage = () => {
      setIsTourRunning(localStorage.getItem('tour_running') === 'true');
    };
    handleStorage();
    window.addEventListener('start-tour', handleStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('start-tour', handleStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const pathname = usePathname();
  const { isFloating, setFloating, isCollapsed, setCollapsed, isAppMode } = useSidebarStore();
  const { language, setLanguage, t } = useTranslation();
  const { data: session } = useSession();
  
  const userRole = (session?.user as any)?.role;
  const userPermsRaw = (session?.user as any)?.permissions;
  let userPerms: string[] | null = null;
  
  if (userPermsRaw && userPermsRaw !== "null") {
    try {
      userPerms = JSON.parse(userPermsRaw);
    } catch(e) {}
  }

  const isImpersonating = !!(session?.user as any)?.originalAdminId;
  const isParceiroExpansao = 
    (userPerms !== null && Array.isArray(userPerms) && userPerms.includes("parceiro-expansao")) ||
    userRole === "parceiro_expansao" ||
    userRole === "parceiro" ||
    subscription?.plan?.category === "PARCEIRO";
  const isAdmin = !isParceiroExpansao && session?.user && (
    userRole === "superadmin" ||
    (userRole === "admin" && (session.user as any).vendorUid === "vendor_main_01") ||
    isImpersonating
  );

  const [isExitingSupport, setIsExitingSupport] = useState(false);

  const handleExitSupport = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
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

  const [visibilitySettings, setVisibilitySettings] = useState({
    showVendeMais: true,
    showMeusCursos: true,
    showFunilVendas: true,
    showWebinarios: true
  });

  React.useEffect(() => {
    setMounted(true);
    localStorage.setItem('theme', 'dark');
    document.documentElement.classList.remove('light');
    
    getGlobalSettingsAction().then(settings => {
      setVisibilitySettings({
        showVendeMais: settings["show_vende_mais"] !== "false",
        showMeusCursos: settings["show_meus_cursos"] !== "false",
        showFunilVendas: settings["show_funil_vendas"] !== "false",
        showWebinarios: settings["show_webinarios"] !== "false",
      });
    });
  }, []);

  React.useEffect(() => {
    if (['/vendemais', '/bot-flows', '/qr-code', '/quiz-funnel'].some(route => pathname?.startsWith(route))) {
      setFloating(true);
    }
  }, [pathname, setFloating]);

  if (!mounted) {
    return (
      <aside className={cn(
        "relative flex flex-col h-screen bg-card border-r border-border transition-all duration-300 ease-in-out p-4 transition-colors duration-200",
        isCollapsed ? "w-20" : "w-72"
      )} />
    );
  }

  if (isFloating) {
    return (
      <div className="fixed top-4 left-4 z-[100] flex flex-row items-center gap-2 bg-black/60 backdrop-blur-lg p-1.5 rounded-full border border-white/10 shadow-xl">
        {/* Abrir Menu (Only Admins) */}
        {isAdmin && (
          <div className="group relative">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFloating(false)}
              className="w-10 h-10 rounded-full bg-[#09090b] flex items-center justify-center border border-white/10 transition-all overflow-hidden p-0.5"
            >
              <div className="w-full h-full bg-transparent rounded-full flex items-center justify-center overflow-hidden">
                <img src="/noe-logo.png" alt="NOÉ" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bot"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>'; }} />
              </div>
            </motion.button>
            <div className="absolute left-0 top-12 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
               {t('sidebar.open_menu')}
            </div>
          </div>
        )}

        {/* Voltar ao App */}
        {session?.user && isAppMode && (
          <Link href="/vendemais" className="group relative">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-full bg-amber-500 shadow-lg shadow-amber-500/20 flex items-center justify-center text-black hover:bg-amber-400 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <div className="absolute left-10 top-12 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
               Voltar ao App
            </div>
          </Link>
        )}
      </div>
    );
  }

  const partnerMenuItem = { 
    id: "parceiro-expansao", 
    name: isParceiroExpansao ? "⭐ Painel de Parceiro" : "Parceiros de Expansão", 
    icon: Gift, 
    href: "/parceiro/dashboard", 
    color: "text-fuchsia-400" 
  };

  const menuItemsWithPartner = [
    menuItems[0], // Dashboard
    partnerMenuItem,
    ...menuItems.slice(1),
  ];

  // Filter menu items based on permissions and active plan features
  const filteredMenuItems = menuItemsWithPartner.map(item => {
    if (item.id === "parceiro-expansao") return item;
    
    // Se for usuário parceiro_expansao, o acesso é controlado pelo Plano de Parceiro (PARCEIRO) ou pelas permissões explícitas dele
    const plan = subscription?.plan;
    const hasPartnerPlanAssigned = isParceiroExpansao && !!plan;
    const hasAccessToMain = isParceiroExpansao
      ? hasPartnerPlanAssigned || (userPerms ?? []).includes(item.id)
      : userPerms === null || userPerms.includes(item.id) || userRole === "superadmin" || userRole === "admin";
    
    const isSimulating = !!subscription?.isSimulated || !!(session?.user as any)?.originalAdminId;
    
    // Bypass limits only if it's a real superadmin NOT simulating a plan
    const bypassLimits = userRole === "superadmin" && !isSimulating;
    
    // Extra meta limits/flags from plan.description
    let extraMeta: any = {};
    if (plan?.description && typeof plan.description === "string" && plan.description.startsWith("{")) {
      try {
        extraMeta = JSON.parse(plan.description);
      } catch (e) {}
    }

    // Parse hiddenFeatures from plan
    let hiddenFeatures: string[] = [];
    if (plan?.hiddenFeatures) {
       try {
          hiddenFeatures = JSON.parse(plan.hiddenFeatures);
       } catch(e) {}
    }
    
    // Check if the current item is in hiddenFeatures
    // We map sidebar IDs to pricing features or hide them directly
    const featureKeyMap: Record<string, string[]> = {
      "noepage": ["hasNoePageBuilder", "noepage"],
      "wpfak": ["hasWpFake", "wpfak"],
      "quiz-funnel": ["hasGamifiedQuizzes", "quiz-funnel"],
      "crm": ["hasCRM", "hasAppCatalog", "crm"],
      "contacts": ["hasCRM", "contacts"],
      "webinars": ["hasWebinars", "webinars"],
      "topomap": ["hasTopoMap", "topomap"],
      "venda-mais": ["hasAppVendeMais", "venda-mais"],
      "funil-vendas": ["hasFunnelAndCRM", "funil-vendas"],
      "campaigns": ["hasMassCampaigns", "campaigns"],
      "agenda": ["hasAppAgenda", "agenda"],
      "bot": ["hasNoeFlow", "hasAIFlow", "bot"],
      "chat": ["hasInboxSocial", "chat"],
      "maturador": ["hasAntiBlock", "hasRotation", "maturador"],
    };

    const keysToCheck = featureKeyMap[item.id] || [item.id];
    if (!bypassLimits && keysToCheck.some(k => hiddenFeatures.includes(k))) {
       return null;
    }

    if (isParceiroExpansao && !hasPartnerPlanAssigned) {
      // Se você ainda não criou nenhum Plano de Parceiro (PARCEIRO), só mostra o que estiver explicitamente em userPerms
      if (!(userPerms ?? []).includes(item.id)) return null;
    }

    if (isParceiroExpansao && hasPartnerPlanAssigned) {
      // Para parceiros com Plano PARCEIRO ativo, oculta menus administrativos padrão se não tiverem ferramentas ligadas
      if (["team", "subscription", "onboarding-corretor"].includes(item.id)) return null;
    }

    const toolsPolicy = parsePlanToolsPolicy(plan?.description, plan);
    const itemToToolId: Record<string, string> = {
      "noepage": "noePage",
      "wpfak": "wpFake",
      "quiz-funnel": "gamifiedQuiz",
      "webinars": "webinars",
      "crm": "crm",
      "contacts": "crm",
      "funil-vendas": "salesFunnelPipelines",
      "campaigns": "massCampaigns",
      "bot": "noeFlow",
      "maturador": "antiBlock",
      "chat": "aiChat",
      "venda-mais": "onboardingMachine",
    };

    const targetToolId = itemToToolId[item.id];
    let isItemLocked = false;
    let trialBadge: string | null = null;
    let sandboxBadge: string | null = null;

    if (!bypassLimits && targetToolId && toolsPolicy[targetToolId]) {
      const mode = toolsPolicy[targetToolId].mode;
      if (mode === "LOCKED_UPGRADE") {
        isItemLocked = true;
      } else if (mode === "TRIAL_DAYS") {
        trialBadge = `${toolsPolicy[targetToolId].trialDays || 7}d`;
      } else if (mode === "SANDBOX_NO_PUBLISH") {
        sandboxBadge = "Teste";
      }
    }

    if (!bypassLimits) {
      // Construtor NoePage
      const hasNoePage = plan?.hasNoePageBuilder ?? extraMeta?.hasNoePageBuilder ?? (plan ? true : false);
      if (item.id === "noepage" && !hasNoePage && !isItemLocked) return null;

      if (item.id === "wpfak" && !plan?.hasWpFake && !isItemLocked) return null;
      if (item.id === "quiz-funnel" && !plan?.hasGamifiedQuizzes && !isItemLocked) return null;
      if (item.id === "crm" && !plan?.hasCRM && !plan?.hasAppCatalog && !isItemLocked) return null;
      if (item.id === "contacts" && !plan?.hasCRM && !isItemLocked) return null;
      if (item.id === "webinars" && !plan?.hasWebinars && !isItemLocked) return null;
      if (item.id === "topomap" && !plan?.hasTopoMap && !isItemLocked) return null;
      if (item.id === "venda-mais" && !plan?.hasAppVendeMais && !isItemLocked) return null;
      if (item.id === "funil-vendas" && !plan?.hasFunnelAndCRM && !isItemLocked) return null;
      if (item.id === "campaigns" && !plan?.hasMassCampaigns && !isItemLocked) return null;
      if (item.id === "agenda" && !plan?.hasAppAgenda && !isItemLocked) return null;
      if (item.id === "bot" && !plan?.hasNoeFlow && !plan?.hasAIFlow && !isItemLocked) return null;
      
      // Onboarding corretor only for CORRETOR category or corretor role
      if (item.id === "onboarding-corretor" && plan?.category !== "CORRETOR" && userRole !== "corretor") return null;

      // Inbox Social: only visible if hasInboxSocial is enabled on the plan
      if (item.id === "chat" && !plan?.hasInboxSocial && !plan?.hasCRM && !isItemLocked) return null;
      
      // QR Code is needed for any plan that connects to WhatsApp in any way
      const needsConnection = plan?.hasCRM || plan?.hasNoeFlow || plan?.hasAIFlow || plan?.hasMassCampaigns
        || plan?.hasInboxSocial || plan?.hasRotation || plan?.hasAntiBlock || plan?.hasGroupExtraction;
      if (item.id === "qr-code" && !needsConnection) return null;
      
      const hasAnyWhatsappFeature = plan?.hasCRM || plan?.hasNoeFlow || plan?.hasAIFlow || plan?.hasMassCampaigns || plan?.hasWpFake
        || plan?.hasInboxSocial || plan?.hasRotation || plan?.hasAntiBlock;
      
      // Maturador de chips is only for plans that have WhatsApp features
      if (item.id === "maturador" && !hasAnyWhatsappFeature && !isItemLocked) return null;

      // Groups and templates are for CRM or Mass Campaigns
      if (item.id === "whatsapp-groups" && !plan?.hasCRM && !plan?.hasMassCampaigns && !plan?.hasGroupExtraction) return null;
      if (item.id === "templates" && !plan?.hasCRM && !plan?.hasMassCampaigns) return null;
      
      // If it's a pure webinar plan, maybe they shouldn't see courses either (unless they have venda-mais or CRM)
      if (item.id === "treinamentos" && !plan?.hasAppVendeMais && !hasAnyWhatsappFeature) return null;
    }

    const enhancedItem = {
      ...item,
      isLocked: isItemLocked,
      lockToolId: targetToolId || item.id,
      trialBadge,
      sandboxBadge,
    };

    if ('items' in item && Array.isArray((item as any).items)) {
      const subItems = (item as any).items as any[];
      if (item.id === "funil-vendas" && !visibilitySettings.showFunilVendas) return null;
      // Se for um menu com subitens (bot, settings, crm, funil-vendas, noepage)
      if (item.id === "bot" || item.id === "crm" || item.id === "settings" || item.id === "funil-vendas" || item.id === "noepage") {
        let filteredSubs = subItems.filter((sub: any) => {
          if (!bypassLimits && hiddenFeatures.includes(sub.id)) return false;
          if (item.id === "funil-vendas" || item.id === "noepage") return true;
          return hasPartnerPlanAssigned || userPerms === null || userPerms.includes(sub.id) || userRole === "superadmin";
        });
        
        if (!bypassLimits && item.id === "settings") {
           const needsConnection = plan?.hasCRM || plan?.hasNoeFlow || plan?.hasAIFlow || plan?.hasMassCampaigns
             || plan?.hasInboxSocial || plan?.hasRotation || plan?.hasAntiBlock || plan?.hasGroupExtraction;
           if (!needsConnection) {
              filteredSubs = filteredSubs.filter((sub: any) => sub.id !== "settings-whatsapp");
           }
        }

        if (filteredSubs.length > 0) return { ...enhancedItem, items: filteredSubs };
        return null;
      }
      return null;
    }
    
    if (item.id === "venda-mais" && !visibilitySettings.showVendeMais) return null;
    if (item.id === "treinamentos" && !visibilitySettings.showMeusCursos) return null;
    if (item.id === "funil-vendas" && !visibilitySettings.showFunilVendas) return null;
    if (item.id === "webinars" && !visibilitySettings.showWebinarios) return null;

    return hasAccessToMain ? enhancedItem : null;
  }).filter(Boolean) as typeof menuItems;

  return (
    <aside 
      className={cn(
        "relative flex flex-col h-screen bg-card border-r border-border transition-all duration-300 ease-in-out p-4 transition-colors duration-200",
        isCollapsed ? "w-20" : "w-72"
      )}
    >
      {/* Logo Section */}
      <div className="flex items-center gap-3 px-2 mb-10 h-10 overflow-hidden">
        <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center bg-transparent p-0 overflow-hidden shadow-lg shadow-white/5 border border-white/10">
            <img src="/noe-logo.png" alt="NOÉ" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bot"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>'; }} />
        </div>
        {!isCollapsed && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-black text-white tracking-tight"
          >
            Noé
          </motion.span>
        )}
      </div>

      {/* Admin Quick Access */}
      {isAdmin && !isCollapsed && (
        <div className="px-3 mb-6">
          {isImpersonating ? (
            <button 
              onClick={handleExitSupport}
              disabled={isExitingSupport}
              className="w-full text-left flex items-center gap-3 px-3 py-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all group disabled:opacity-70"
            >
              {isExitingSupport ? <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" /> : <Shield className="w-5 h-5 flex-shrink-0" />}
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Painel Admin</span>
                <span className="text-[9px] text-indigo-300 font-bold">{isExitingSupport ? "Saindo..." : "Voltar ao Admin"}</span>
              </div>
            </button>
          ) : (
            <Link href="/admin">
              <div className="flex items-center gap-3 px-3 py-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all group">
                <Shield className="w-5 h-5 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Painel Admin</span>
                  <span className="text-[9px] text-zinc-500 font-bold">Gerenciar Sistema</span>
                </div>
              </div>
            </Link>
          )}
        </div>
      )}
      {isAdmin && isCollapsed && (
        <div className="flex justify-center mb-6">
           {isImpersonating ? (
             <button 
               onClick={handleExitSupport} 
               disabled={isExitingSupport}
               className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all disabled:opacity-70" 
               title="Voltar ao Admin"
             >
                {isExitingSupport ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
             </button>
           ) : (
             <Link href="/admin" className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all">
                <Shield className="w-5 h-5" />
             </Link>
           )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
        {filteredMenuItems.map((item) => {
          const hasSubItems = !!item.items;
          const isActive = pathname === item.href || (hasSubItems && item.items?.some(sub => pathname === sub.href?.split("?")[0]));
          const isHovered = hoveredItemId === item.id;
          
          return (
            <div 
              key={item.name} 
              className="space-y-1"
              onMouseEnter={() => hasSubItems && setHoveredItemId(item.id)}
              onMouseLeave={() => hasSubItems && setHoveredItemId(null)}
            >
              {hasSubItems ? (
                <div className="space-y-1">
                  {item.href ? (
                    <Link 
                      href={item.href} 
                      className="block"
                      onClick={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                    >
                      <div 
                        className={cn(
                          "flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group relative cursor-pointer",
                          isActive 
                            ? "bg-primary/10 text-primary" 
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className={cn(
                             "w-5 h-5 flex-shrink-0 transition-colors", 
                             isActive ? item.color : cn("text-muted-foreground/60 group-hover:", item.color)
                          )} />
                          {!isCollapsed && (
                            <motion.span 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="font-medium whitespace-nowrap"
                            >
                              {t(item.name)}
                            </motion.span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ) : (
                    <div 
                      onClick={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative cursor-pointer",
                        isActive 
                          ? "bg-primary/10 text-primary" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                        item.id === "bot" ? "tour-sidebar-bot" : ""
                      )}
                    >
                      <item.icon className={cn(
                         "w-5 h-5 flex-shrink-0 transition-colors", 
                         isActive ? item.color : cn("text-muted-foreground/60 group-hover:", item.color)
                      )} />
                      {!isCollapsed && (
                        <motion.span 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="font-medium whitespace-nowrap"
                        >
                          {t(item.name)}
                        </motion.span>
                      )}
                      {/* TOOLTIP NATIVO PARA O MENU BOT */}
                      {pathname === "/dashboard" && isTourRunning && item.id === "bot" && !expandedItems[item.id] && !isCollapsed && (
                        <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 w-64 bg-blue-600 text-white p-3 rounded-xl shadow-2xl shadow-blue-600/50 z-50 animate-in fade-in zoom-in slide-in-from-left-2 duration-300 pointer-events-none border border-blue-400/30">
                          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rotate-45 border-l border-b border-blue-400/30"></div>
                          <p className="text-xs font-bold leading-relaxed relative z-10">
                            Crie seu primeiro fluxo de automação! Clique aqui em "Respostas do Robô".
                          </p>
                        </div>
                      )}
                      {pathname === "/dashboard" && isTourRunning && item.id === "bot" && !expandedItems[item.id] && (
                        <>
                          <div className="absolute inset-0 border-2 border-blue-500 rounded-xl animate-pulse pointer-events-none"></div>
                          <div className="absolute top-2 right-2 w-3 h-3 bg-[#00FF00] rounded-full animate-pulse shadow-[0_0_8px_#00FF00] z-10 border border-black/20"></div>
                        </>
                      )}
                    </div>
                  )}
                  
                  {/* Submenu animado e exibido no hover, clique ou se a rota de um subitem estiver ativa */}
                  {!isCollapsed && (isHovered || isActive || expandedItems[item.id]) && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="pl-9 space-y-1 pt-1 pb-2 overflow-hidden relative"
                    >
                      {item.items?.map(sub => (
                        <div key={sub.name} className="relative">
                          <Link 
                            href={sub.href!}
                            onClick={() => {
                              // Não removemos o tour_running aqui para que o tour continue na tela bot-flows
                              if (sub.href!.includes('bot-flows') || sub.href!.includes('bot-replies')) {
                                setFloating(true);
                              }
                              if (sub.id === "meus-funis" && typeof window !== "undefined") {
                                window.dispatchEvent(new CustomEvent("open-meus-funis"));
                              }
                            }}
                            className="block"
                          >
                            <div className={cn(
                              "flex items-center gap-2.5 py-2 px-3 text-sm transition-all font-medium rounded-lg group relative",
                              pathname === sub.href ? "text-foreground font-bold bg-foreground/5" : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                              sub.id === "bot-flows" ? "tour-sidebar-bot-flows" : ""
                            )}>
                              {/* Render sub-item icon if it exists */}
                              {sub.icon && (
                                <sub.icon className={cn(
                                  "w-4 h-4 transition-colors", 
                                  pathname === sub.href ? sub.color : `opacity-40 group-hover:opacity-100 ${sub.color}`
                                )} />
                              )}
                              {t(sub.name)}
                              
                              {/* TOOLTIP NATIVO PARA O SUB-MENU BOT FLOWS */}
                              {pathname === "/dashboard" && isTourRunning && sub.id === "bot-flows" && !isCollapsed && (
                                <>
                                  <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 w-56 bg-blue-600 text-white p-3 rounded-xl shadow-2xl shadow-blue-600/50 z-50 animate-in fade-in zoom-in slide-in-from-left-2 duration-300 pointer-events-none border border-blue-400/30">
                                    <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rotate-45 border-l border-b border-blue-400/30"></div>
                                    <p className="text-xs font-bold leading-relaxed relative z-10">
                                      Agora clique em "Fluxos" para começarmos!
                                    </p>
                                  </div>
                                  <div className="absolute inset-0 border-2 border-blue-500 rounded-lg animate-pulse pointer-events-none"></div>
                                  <div className="absolute top-2 right-2 w-3 h-3 bg-[#00FF00] rounded-full animate-pulse shadow-[0_0_8px_#00FF00] z-10 border border-black/20"></div>
                                </>
                              )}
                            </div>
                          </Link>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ) : (
                (item as any).isLocked ? (
                  <div 
                    onClick={() => triggerToolUpgrade({
                      toolId: (item as any).lockToolId || item.id,
                      toolName: t(item.name),
                      reason: "LOCKED",
                    })}
                    className="block cursor-pointer"
                  >
                    <div 
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative opacity-75 hover:opacity-100 hover:bg-zinc-800/40"
                      )}
                    >
                      <item.icon className={cn(
                         "w-5 h-5 flex-shrink-0 transition-colors opacity-50 group-hover:opacity-100", 
                         item.color
                      )} />
                      {!isCollapsed && (
                        <div className="flex items-center justify-between flex-1 min-w-0 pr-1">
                          <span className="font-medium whitespace-nowrap text-zinc-400 group-hover:text-zinc-200 text-sm">
                            {t(item.name)}
                          </span>
                          <span className="flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <Lock className="w-2.5 h-2.5" /> Upgrade
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                <Link href={item.href || "#"} className="block">
                  <div 
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <item.icon className={cn(
                       "w-5 h-5 flex-shrink-0 transition-colors", 
                       isActive ? item.color : cn("text-zinc-500 group-hover:", item.color)
                    )} />
                    {!isCollapsed && (
                      <div className="flex items-center justify-between flex-1 min-w-0 pr-1">
                        <motion.span 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="font-medium whitespace-nowrap"
                        >
                          {t(item.name)}
                        </motion.span>
                        {(item as any).trialBadge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                            ⏳ {(item as any).trialBadge}
                          </span>
                        )}
                        {(item as any).sandboxBadge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30">
                            🛠️ Teste
                          </span>
                        )}
                      </div>
                    )}
                    
                    {isActive && (
                      <motion.div 
                        layoutId="active-pill"
                        className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                      />
                    )}
                  </div>
                </Link>
                )
              )}
            </div>
          );
        })}
      </nav>

      {/* Fullscreen Tooltip / Info */}
      {!isCollapsed && (
        <div className="px-3 mb-4">
           <button 
             onClick={() => setFloating(true)}
             className="w-full py-3 bg-muted/40 border border-border rounded-xl text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:border-primary/50 hover:text-primary transition-all flex items-center justify-center gap-2"
           >
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                 ✨ 100% Tela Cheia
              </motion.div>
           </button>
        </div>
      )}

      {/* Footer / Language & Logout */}
      <div className="mt-auto pt-4 border-t border-border space-y-4">
        {/* Language Selector & Theme Toggle */}
        <div className={cn("flex items-center justify-between px-3 py-2", isCollapsed ? "flex-col gap-3 justify-center" : "flex-row justify-between")}>
           <div className="flex items-center gap-2">
              <button onClick={() => setLanguage('pt')} className={cn("w-6 h-4 rounded-sm transition-all overflow-hidden border", language === 'pt' ? "border-foreground scale-110" : "border-transparent opacity-40 grayscale")}>
                <img src="https://flagcdn.com/w40/br.png" alt="PT" className="w-full h-full object-cover" />
              </button>
              <button onClick={() => setLanguage('en')} className={cn("w-6 h-4 rounded-sm transition-all overflow-hidden border", language === 'en' ? "border-foreground scale-110" : "border-transparent opacity-40 grayscale")}>
                <img src="https://flagcdn.com/w40/us.png" alt="EN" className="w-full h-full object-cover" />
              </button>
              <button onClick={() => setLanguage('es')} className={cn("w-6 h-4 rounded-sm transition-all overflow-hidden border", language === 'es' ? "border-foreground scale-110" : "border-transparent opacity-40 grayscale")}>
                <img src="https://flagcdn.com/w40/es.png" alt="ES" className="w-full h-full object-cover" />
              </button>
           </div>


        </div>
 
        <button 
          onClick={async () => {
            await signOut({ redirect: false });
            window.location.href = "/";
          }}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-muted-foreground hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          {!isCollapsed && <span className="font-medium">{t('sidebar.logout')}</span>}
        </button>
      </div>
 
      {/* Collapse Toggle */}
      <button 
        onClick={() => setCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-border bg-card text-muted-foreground flex items-center justify-center hover:text-foreground hover:border-primary transition-colors"
      >
        {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>

      <ToolUpgradeModal />
    </aside>
  );
}
