import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppLayout } from "@/components/layout/AppLayout";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ActivityTracker } from "@/components/tracking/ActivityTracker";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import prisma from "@/lib/prisma";
import { NextAuthProvider } from "@/components/layout/NextAuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  let title = "APP-LINCK";
  let description = "Sistema de automação SaaS para WhatsApp com Inteligência Artificial";
  let keywords = "";

  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: "sales_page_config" }
    });
    if (setting) {
      const config = JSON.parse(setting.value);
      if (config.seoTitle) title = config.seoTitle;
      if (config.seoDescription) description = config.seoDescription;
      if (config.seoKeywords) keywords = config.seoKeywords;
    }
  } catch (e) {}

  return {
    title,
    description,
    keywords,
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      title: "VendeMais",
      statusBarStyle: "black-translucent",
    },
  };
}

export const viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import { cookies } from "next/headers";
import { SimulatorBanner } from "@/components/admin/SimulatorBanner";
import { SearchHelpBubble } from "@/components/common/SearchHelpBubble";
import { SupportFloatingButton } from "@/components/common/SupportFloatingButton";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  let subscription: any = null;
  let simulatedPlanName = null;

  if (session && (session.user as any)?.vendorId) {
    try {
    const isSuperAdmin = (session.user as any).role === "superadmin" || ((session.user as any).role === "admin" && (session.user as any).vendorUid === "vendor_main_01");
    let userPerms: string[] = [];
    try {
      userPerms = JSON.parse((session.user as any)?.permissions || "[]");
      if (!Array.isArray(userPerms)) userPerms = [];
    } catch (e) {}
    const isPartnerUser = userPerms.includes("parceiro-expansao");

    const cookieStore = await cookies();
    const simulatedPlanId = cookieStore.get("admin_simulated_plan_id")?.value;

    // Se o usuário for um Parceiro de Expansão, aplica automaticamente o Plano da categoria PARCEIRO
    if (isPartnerUser && !isSuperAdmin) {
      const explicitPlanPerm = userPerms.find((p) => p.startsWith("partner-plan:"));
      const explicitPlanId = explicitPlanPerm ? explicitPlanPerm.replace("partner-plan:", "") : "";
      let partnerPlan = explicitPlanId
        ? await prisma.plan.findUnique({ where: { id: explicitPlanId } })
        : null;
      if (!partnerPlan) {
        partnerPlan = await prisma.plan.findFirst({
          where: { category: "PARCEIRO" },
          orderBy: { updatedAt: "desc" },
        });
      }
      if (partnerPlan) {
        subscription = {
          status: "active",
          planId: partnerPlan.id,
          plan: partnerPlan,
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
        };
      }
    } else if (isSuperAdmin && simulatedPlanId) {
      if (simulatedPlanId.startsWith("mock_")) {
        let mockPlan: any = {
          id: simulatedPlanId,
          title: "Simulação",
          hasManagedAI: true,
          hasCustomAI: false,
          hasCatalog: true,
          hasNoeIa: true,
          hasFunilVendas: true,
          hasWpFake: true,
          hasGamifiedQuizzes: true,
          hasCRM: true,
          hasNoeFlow: true,
          hasAIFlow: true,
          hasMassCampaigns: true,
          priceMonthly: 0,
        };
        
        if (simulatedPlanId === "mock_no_ai") {
          mockPlan.title = "Simulação sem IA";
          mockPlan.hasManagedAI = false;
          mockPlan.hasCustomAI = false;
          mockPlan.hasNoeIa = false;
        } else if (simulatedPlanId === "mock_no_managed_ai") {
          mockPlan.title = "Simulação sem Custear IA";
          mockPlan.hasManagedAI = false;
          mockPlan.hasCustomAI = true; // Necessita chave própria
        } else if (simulatedPlanId === "mock_new_client") {
          mockPlan.title = "Simulação Novo Cliente";
          // Para "Novo Cliente", o mock apenas seta o nome para visualização
          // O status de WhatsApp desconectado é tratado pelas rotas se precisarem ler do db
          // ou podemos adicionar uma flag customizada se necessário.
        } else if (simulatedPlanId === "mock_with_ai") {
          mockPlan.title = "Simulação IA Inclusa";
          mockPlan.hasManagedAI = true;
          mockPlan.hasCustomAI = false;
        } else if (simulatedPlanId === "mock_corretor") {
          mockPlan.title = "Simulação Corretor PRO";
          mockPlan.category = "CORRETOR";
          mockPlan.hasWpFake = false;
          mockPlan.hasGamifiedQuizzes = false;
          mockPlan.hasAppVendeMais = false;
          mockPlan.hasTopoMap = false;
        } else if (simulatedPlanId === "mock_corretor_onboarding") {
          mockPlan.title = "Simulação Corretor (Onboarding)";
          mockPlan.category = "CORRETOR";
          mockPlan.hasWpFake = false;
          mockPlan.hasGamifiedQuizzes = false;
          mockPlan.hasAppVendeMais = false;
          mockPlan.hasTopoMap = false;
        }

        simulatedPlanName = mockPlan.title;
        subscription = {
          status: "active",
          planId: mockPlan.id,
          plan: mockPlan,
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
          isSimulated: true
        };
      } else {
        const plan = await prisma.plan.findUnique({ where: { id: simulatedPlanId } });
        if (plan) {
          simulatedPlanName = (plan as any).title || "Simulado";
          subscription = {
            status: "active",
            planId: plan.id,
            plan: plan,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
            isSimulated: true
          };
        } else {
          subscription = await prisma.subscription.findUnique({
            where: { vendorId: (session.user as any).vendorId }
          });
          if (subscription && subscription.planId) {
            const planData = await prisma.plan.findUnique({ where: { id: subscription.planId } });
            (subscription as any).plan = planData;
          }
        }
      }
    } else {
      subscription = await prisma.subscription.findUnique({
        where: { vendorId: (session.user as any).vendorId }
      });
      if (subscription && subscription.planId) {
        const planData = await prisma.plan.findUnique({ where: { id: subscription.planId } });
        (subscription as any).plan = planData;
      }
    }
    } catch (e) {}
  }

  let metaPixelId = "";
  try {
    const setting = await prisma.globalSetting.findUnique({
      where: { key: "sales_page_config" }
    });
    if (setting) {
      const config = JSON.parse(setting.value);
      if (config.facebookPixelId && config.facebookPixelId.trim()) {
        const digits = config.facebookPixelId.replace(/[^0-9]/g, "");
        if (digits) metaPixelId = digits;
      }
    }
  } catch (e) {}

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {Boolean(metaPixelId) ? (
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        ) : null}
      </head>
      <body
        className="h-full bg-background text-foreground selection:bg-primary/30 flex flex-col"
        suppressHydrationWarning
      >
        <NextAuthProvider session={session}>
          <LanguageProvider>
            {simulatedPlanName && <SimulatorBanner planName={simulatedPlanName} />}
            <ActivityTracker />
            <SupportFloatingButton />
            <AppLayout session={session} subscription={subscription}>{children}</AppLayout>
          </LanguageProvider>
        </NextAuthProvider>
        {Boolean(metaPixelId) && (
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(!f.fbq){n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                window.fbq('init', '${metaPixelId}');
                window.fbq('track', 'PageView');
              `
            }}
          />
        )}
      </body>
    </html>
  );
}
