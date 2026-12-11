import React from "react";
import Script from "next/script";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { DEFAULT_LANDING_BLOCKS, DEFAULT_NAVBAR_CONFIG, LandingBlock, NavbarConfig } from "@/lib/bioflow/landingPageTypes";
import { LandingPageVisualEditor } from "@/components/landing-editor/LandingPageVisualEditor";

export const dynamic = "force-dynamic";

export default async function LandingPage(props?: {
  searchParams?: Promise<{ ref?: string; edit?: string }> | { ref?: string; edit?: string };
}) {
  const resolvedSearchParams = props?.searchParams ? await Promise.resolve(props.searchParams) : {};
  const refCode = (resolvedSearchParams?.ref || "").trim();
  const isEditing = resolvedSearchParams?.edit === "true";

  // 1. Verifica se o usuário atual é Super Admin / Admin
  let isAdmin = false;
  try {
    const session = await getServerSession(authOptions);
    if (session && session.user) {
      const role = (session.user as any).role;
      isAdmin = role === "ADMIN" || role === "SUPERADMIN" || !!(session.user as any).vendorId;
    }
  } catch (e) {
    isAdmin = false;
  }

  // 2. Busca os planos ativos cadastrados no banco
  let plans: any[] = [];
  try {
    plans = await prisma.bioPlan.findMany({
      where: { isVisible: true },
      orderBy: { order: "asc" },
    });
  } catch (e) {
    plans = [];
  }

  // 3. Busca a configuração de blocos, menu e facebookPixelId salva no banco
  let blocks: LandingBlock[] = DEFAULT_LANDING_BLOCKS;
  let navbarConfig: NavbarConfig = DEFAULT_NAVBAR_CONFIG;
  let facebookPixelId = "";

  try {
    const savedPage = await prisma.bioLandingPage.findUnique({
      where: { id: "default" },
    });
    if (savedPage && savedPage.blocks) {
      const parsed = JSON.parse(savedPage.blocks);
      if (Array.isArray(parsed) && parsed.length > 0) {
        blocks = parsed;
      } else if (parsed && typeof parsed === "object") {
        if (Array.isArray(parsed.blocks) && parsed.blocks.length > 0) {
          blocks = parsed.blocks;
        }
        if (parsed.navbarConfig) {
          navbarConfig = parsed.navbarConfig;
        }
        if (parsed.facebookPixelId) {
          facebookPixelId = parsed.facebookPixelId;
        }
      }
      // Garante que o novo bloco de Link de Indicação apareça abaixo do bloco de UX caso ainda não exista
      const hasReferralBlock = blocks.some((b) => b.type === "referral" || b.id === "block-referral");
      const defaultReferral = DEFAULT_LANDING_BLOCKS.find((b) => b.id === "block-referral");
      if (!hasReferralBlock && defaultReferral) {
        const uxIdx = blocks.findIndex((b) => b.id === "block-features" || b.type === "features");
        if (uxIdx !== -1) {
          blocks = [
            ...blocks.slice(0, uxIdx + 1),
            defaultReferral,
            ...blocks.slice(uxIdx + 1),
          ];
        } else {
          blocks = [...blocks, defaultReferral];
        }
      }
    }
  } catch (e) {
    blocks = DEFAULT_LANDING_BLOCKS;
    navbarConfig = DEFAULT_NAVBAR_CONFIG;
    facebookPixelId = "";
  }

  // Se o visitante acessou com link de indicação do parceiro (?ref=...) e NÃO está em modo de edição admin:
  // 1. Remove APENAS o vídeo para os visitantes do parceiro (a página original do admin continua intacta com seu vídeo)
  // 2. Conecta o link de rastreio (?ref=...) aos botões de ação e checkout
  // 3. Mantém formulário de perguntas, blocos ocultos, textos e layouts 100% idênticos
  if (refCode && (!isAdmin || !isEditing)) {
    blocks = blocks.map((b) => {
      const cloned = { ...b, data: { ...b.data } };
      if (cloned.type === "hero" || cloned.id === "block-hero") {
        cloned.data.videoUrl = "";
        cloned.data.embedHtml = "";
        cloned.data.mediaType = "image";
        if (cloned.data.primaryCtaUrl && !cloned.data.primaryCtaUrl.startsWith("#")) {
          const sep = cloned.data.primaryCtaUrl.includes("?") ? "&" : "?";
          if (!cloned.data.primaryCtaUrl.includes("ref=")) {
            cloned.data.primaryCtaUrl = `${cloned.data.primaryCtaUrl}${sep}ref=${encodeURIComponent(refCode)}`;
          }
        }
      } else if (cloned.type === "video") {
        cloned.visible = false;
      } else if (cloned.type === "cta" || cloned.id === "block-cta") {
        if (cloned.data.buttonUrl && !cloned.data.buttonUrl.startsWith("#")) {
          const sep = cloned.data.buttonUrl.includes("?") ? "&" : "?";
          if (!cloned.data.buttonUrl.includes("ref=")) {
            cloned.data.buttonUrl = `${cloned.data.buttonUrl}${sep}ref=${encodeURIComponent(refCode)}`;
          }
        }
      } else if (cloned.type === "plans" || cloned.id === "block-plans") {
        if (cloned.data && Array.isArray(cloned.data.plans)) {
          cloned.data.plans = cloned.data.plans.map((p: any) => ({
            ...p,
            ctaUrl: p.ctaUrl && !p.ctaUrl.startsWith("#")
              ? (p.ctaUrl.includes("ref=") ? p.ctaUrl : `${p.ctaUrl}${p.ctaUrl.includes("?") ? "&" : "?"}ref=${encodeURIComponent(refCode)}`)
              : p.ctaUrl,
          }));
        }
      }
      return cloned;
    });

    if (navbarConfig?.primaryCta?.url && !navbarConfig.primaryCta.url.startsWith("#")) {
      const sep = navbarConfig.primaryCta.url.includes("?") ? "&" : "?";
      if (!navbarConfig.primaryCta.url.includes("ref=")) {
        navbarConfig = {
          ...navbarConfig,
          primaryCta: {
            ...navbarConfig.primaryCta,
            url: `${navbarConfig.primaryCta.url}${sep}ref=${encodeURIComponent(refCode)}`,
          },
        };
      }
    }

    if (plans && plans.length > 0) {
      plans = plans.map((p) => {
        if (p.checkoutUrl && !p.checkoutUrl.startsWith("#")) {
          const sep = p.checkoutUrl.includes("?") ? "&" : "?";
          return {
            ...p,
            checkoutUrl: p.checkoutUrl.includes("ref=")
              ? p.checkoutUrl
              : `${p.checkoutUrl}${sep}ref=${encodeURIComponent(refCode)}`,
          };
        }
        return p;
      });
    }
  }

  if (!facebookPixelId) {
    try {
      const setting = await prisma.globalSetting.findUnique({
        where: { key: "sales_page_config" }
      });
      if (setting) {
        const config = JSON.parse(setting.value);
        if (config.facebookPixelId && config.facebookPixelId.trim()) {
          facebookPixelId = config.facebookPixelId;
        }
      }
    } catch (e) {}
  }

  const cleanPixelId = facebookPixelId ? facebookPixelId.replace(/[^0-9]/g, "") : "";

  return (
    <>
      {cleanPixelId ? (
        <Script
          id="fb-pixel-pg"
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
              window.fbq('init', '${cleanPixelId}');
              window.fbq('track', 'PageView');
            `,
          }}
        />
      ) : null}
      <LandingPageVisualEditor
        initialBlocks={blocks}
        initialNavbarConfig={navbarConfig}
        initialFacebookPixelId={facebookPixelId}
        isAdmin={isAdmin}
        plans={plans}
      />
    </>
  );
}
