import React from "react";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import type { BioButton, CatalogGroup, CatalogItem } from "@/lib/bioflow/types";
import {
  Wifi, QrCode, CalendarDays, Send, Music,
  MessageCircle, Zap, MapPin, ExternalLink, ArrowRight, Star, Globe, Phone, Mail, EyeOff
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import { BioIcon } from "@/components/linknabio/BioIcon";
import { safeRgba } from "@/lib/bioflow/colorUtils";
import { ClientBookingButton } from "@/components/linknabio/ClientBookingButton";
import { ClientPixBlock } from "@/components/linknabio/ClientPixBlock";
import { ClientWifiBlock } from "@/components/linknabio/ClientWifiBlock";
import { ClientCatalogCarousel } from "@/components/linknabio/ClientCatalogCarousel";
import { ClientStorefrontCatalog } from "@/components/linknabio/ClientStorefrontCatalog";
import { parseStoreSettings } from "@/lib/bioflow/storeUtils";
import { ClientShareButton } from "@/components/linknabio/ClientShareButton";
import { ClientInstallAppButton } from "@/components/linknabio/ClientInstallAppButton";
import { ClientBioSitePopup } from "@/components/linknabio/ClientBioSitePopup";
import { BioSiteLeadOverlays } from "@/components/linknabio/BioSiteLeadOverlays";
import { getBioOnboardingConfig } from "@/lib/bioflow/onboardingConfig";

async function recordView(bioSiteId: string, deviceType: string) {
  try {
    await prisma.bioSiteView.create({ data: { bioSiteId, device: deviceType } });
  } catch {}
}

export default async function PublicBioSitePage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const autoBooking = searchParams?.agendar === "1";
  const noPopup = searchParams?.popup === "0" || searchParams?.in_frame === "1";
  const onboardingConfig = await getBioOnboardingConfig();

  // Preserva o código ?ref= do parceiro/afiliado para todos os botões de checkout e popups
  const refParam = searchParams?.ref ? `ref=${encodeURIComponent(String(searchParams.ref))}` : "";
  const rawCheckout = onboardingConfig.checkoutUrl || "/biosite/planos";
  const sep = rawCheckout.includes("?") ? "&" : "?";
  const trackedCheckoutUrl = refParam ? `${rawCheckout}${sep}${refParam}` : rawCheckout;
  const site = await prisma.bioSite.findUnique({
    where: { slug: params.slug },
    include: {
      vendor: true,
    },
  });

  if (!site) notFound();

  let isSitePaid = false;
  let isFreeOrTrial = true;

  // Se o plano do vendedor proíbe publicação pública (canPublish === false) ou mensalidade está vencida
  if (site.vendor) {
    const vendor = site.vendor as any;
    const [sub, paymentSetting] = await Promise.all([
      prisma.subscription.findUnique({ where: { vendorId: site.vendorId } }),
      prisma.vendorSetting.findUnique({
        where: { vendorId_key: { vendorId: site.vendorId, key: "onboarding_payment_status" } },
      }).catch(() => null),
    ]);
    const isMainVendor = vendor.uid === "vendor_main_01";
    const now = new Date();

    const trialValid = vendor.trialExpiresAt ? new Date(vendor.trialExpiresAt).getTime() > now.getTime() : false;
    const subActive = sub?.status === "active" || sub?.status === "active_subscriber" || sub?.status === "trial";
    const hasActiveSub = vendor.status === 1 && (subActive || trialValid || !sub);
    const isExpired = vendor.status === 0 || (!subActive && !trialValid && !!sub);

    let bioPlan = null;
    if (vendor.bioPlanId) {
      bioPlan = await prisma.bioPlan.findUnique({ where: { id: vendor.bioPlanId } });
    }

    const isPaidPlan = Boolean(
      isMainVendor ||
      paymentSetting?.value === "paid" ||
      (sub?.status === "active" || sub?.status === "active_subscriber") ||
      (bioPlan && !bioPlan.hasTrial && bioPlan.priceMonthly > 0)
    );

    isSitePaid = isPaidPlan || site.published;
    isFreeOrTrial = !isPaidPlan && (Boolean(bioPlan?.hasTrial) || !bioPlan || bioPlan.priceMonthly === 0 || !sub);

    if (!isMainVendor) {
      if (!bioPlan && (!hasActiveSub || isExpired)) {
        bioPlan = await prisma.bioPlan.findFirst({
          where: { hasTrial: true },
          orderBy: { order: "asc" },
        });
      }

      if (isExpired || (bioPlan && bioPlan.canPublish === false && !hasActiveSub)) {
        return (
          <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center text-white">
            <div className="bg-zinc-900/90 border border-amber-500/20 p-8 rounded-3xl max-w-md shadow-2xl space-y-4 backdrop-blur-sm">
              <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
                <Zap className="w-7 h-7" />
              </div>
              <h1 className="text-xl font-black tracking-tight">
                {isExpired ? "Mini-site Suspenso / Fatura Vencida" : "Mini-site em Modo de Teste"}
              </h1>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                {isExpired
                  ? "Este mini-site está temporariamente suspenso devido à mensalidade pendente. Faça a renovação da sua assinatura para reativá-lo."
                  : "Este mini-site foi criado no modo degustação. Para colocá-lo no ar e disponibilizá-lo na internet, faça o upgrade do seu plano."}
              </p>
              <a
                href={bioPlan?.paymentUrl || bioPlan?.buttonUrl || "/biosite/pg"}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-violet-500/20 border border-violet-400/20"
              >
                {isExpired ? "Pagar Fatura / Renovar" : "Assinar Plano Completo"}
              </a>
              <div className="pt-2 text-[10px] font-mono text-emerald-400/80 bg-emerald-950/40 border border-emerald-500/20 rounded-lg py-1 px-3 inline-block">
                🟢 DEPLOY SIGNAL: v2026.09.16 - ATUALIZADO
              </div>
            </div>
          </div>
        );
      }
    }
  }

  const isPreview = searchParams?.preview === "1" || searchParams?.preview === "true";

  if (!site.published) {
    if (!isPreview) {
      return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-3xl max-w-md shadow-2xl space-y-4 backdrop-blur-sm">
            <div className="w-14 h-14 bg-zinc-800 text-zinc-400 rounded-2xl flex items-center justify-center mx-auto border border-zinc-700 shadow-inner">
              <EyeOff className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black tracking-tight">Mini-site em Rascunho</h1>
            <p className="text-xs text-zinc-400 leading-relaxed font-medium">
              Este mini-site está em modo de rascunho e ainda não foi publicado na internet pelo proprietário.
            </p>
          </div>
        </div>
      );
    }
  }

  // Record view (best-effort) - using headers() sync for Next.js 14 compatibility
  try {
    const headersList = await headers() as any;
    const ua = (typeof headersList.get === "function" ? headersList.get("user-agent") : null) || "";
    const isMobile = /mobile|android|iphone|ipad/i.test(ua);
    recordView(site.id, isMobile ? "mobile" : "desktop");
  } catch {}

  const buttons: BioButton[] = JSON.parse(site.buttons || "[]");
  const catalogGroups: CatalogGroup[] = JSON.parse(site.catalogGroups || "[]");
  const services = await prisma.bioService.findMany({ where: { bioSiteId: site.id }, orderBy: { order: "asc" } });
  const professionals = await prisma.bioProfessional.findMany({ where: { bioSiteId: site.id } });
  const loyalty = await prisma.bioLoyaltyProgram.findUnique({ where: { bioSiteId: site.id } });

  const visibleButtons = buttons.filter((b) => b.visible !== false);
  const iconButtons = visibleButtons.filter((b) => b.display === "icon");
  const fullButtons = visibleButtons.filter((b) => b.display === "full" || !b.display || (b as any).isFull);

  const bgColor = site.bgColor;
  const primaryColor = site.primaryColor;
  const textColor = site.textColor;
  const font = site.font;

  function getBtnUrl(btn: BioButton): string {
    const raw = (btn.url || (btn as any).value || "").trim();
    if (!raw) return "#";
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return raw;
    }
    if (btn.type === "whatsapp") {
      const phone = raw.replace(/\D/g, "");
      const fullPhone = phone.startsWith("55") ? phone : `55${phone}`;
      return `https://wa.me/${fullPhone}`;
    }
    return `https://${raw}`;
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}:wght@400;700;900&display=swap');
        body { margin: 0; background: ${bgColor}; }
        * { box-sizing: border-box; }
        @keyframes pulse-btn { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 ${primaryColor}55; } 50% { transform: scale(1.015); box-shadow: 0 0 0 8px transparent; } }
        .btn-pulse { animation: pulse-btn 2s infinite; }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: `'${font}', sans-serif`,
          fontSize: site.fontSize || "16px",
          backgroundColor: bgColor,
          color: textColor,
          paddingBottom: 48,
        }}
      >
        {!site.published && (
          <div className="w-full bg-amber-500 text-black text-xs font-bold py-2.5 px-4 text-center flex items-center justify-center gap-2 sticky top-0 z-50 shadow-md">
            <EyeOff className="w-4 h-4 shrink-0 text-black" />
            <span>MODO RASCUNHO (PRÉ-VISUALIZAÇÃO): Este mini-site não está visível publicamente na internet.</span>
          </div>
        )}
        {!(catalogGroups.some((g) => g.storeMode) && visibleButtons.length === 0) && (
          <>
        {/* Cover */}
        <div style={{ width: "100%", height: 160, position: "relative", flexShrink: 0 }}>
          <ClientShareButton
            siteName={site.businessName || site.name}
            slug={site.slug}
            customDomain={site.customDomain}
            textColor={textColor}
            bgColor={bgColor}
            primaryColor={primaryColor}
          />
          {site.coverVideoUrl ? (
            <video
              src={site.coverVideoUrl}
              autoPlay muted loop playsInline
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : site.coverImageUrl ? (
            <img
              src={site.coverImageUrl}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, ${primaryColor}88, ${primaryColor}22)` }} />
          )}
        </div>

        {/* Logo */}
        <div style={{ position: "relative", zIndex: 10, marginTop: -48, marginBottom: 12, flexShrink: 0 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: site.logoShape === "square" ? 20 : "50%",
              border: `4px solid ${bgColor}`,
              backgroundColor: primaryColor + "33",
              overflow: "hidden",
              boxShadow: `0 8px 32px ${primaryColor}44`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {site.logoUrl ? (
              <img
                src={site.logoUrl}
                alt=""
                referrerPolicy="no-referrer"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span style={{ fontSize: "2.25em", fontWeight: 900, color: primaryColor }}>
                {(site.businessName || site.name || "B")[0]?.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* Name & Desc */}
        <div
          style={{
            textAlign: "center",
            padding: "0 24px",
            marginBottom: 24,
            width: "100%",
            maxWidth: 480,
            boxSizing: "border-box",
          }}
        >
          <h1
            style={{
              fontSize: "1.375em",
              fontWeight: 900,
              margin: "0 0 6px",
              color: textColor,
              wordBreak: "break-word",
            }}
          >
            {site.businessName || site.name}
          </h1>
          {site.description && (
            <p
              style={{
                fontSize: "0.8125em",
                opacity: 0.7,
                lineHeight: 1.6,
                margin: 0,
                whiteSpace: "pre-line",
                wordBreak: "break-word",
              }}
            >
              {site.description}
            </p>
          )}
        </div>
          </>
        )}

        {/* Content */}
        <div style={{ width: "100%", maxWidth: 480, padding: catalogGroups.some((g) => g.storeMode) && visibleButtons.length === 0 ? "8px 10px" : "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Icon buttons row */}
          {iconButtons.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
              {iconButtons.map((btn) => {
                const color = (btn.bgColor && btn.bgColor !== "padrão") ? btn.bgColor : primaryColor;
                const iconColor = (btn.textColor && btn.textColor !== "padrão") ? btn.textColor : color;
                
                if (btn.type === "schedule") {
                  return (
                    <ClientBookingButton 
                      key={btn.id} btn={btn} site={site} 
                      services={services} professionals={professionals}
                      color={color} isIconOnly
                    >
                      <BioIcon type={btn.type} icon={btn.icon} style={{ width: 22, height: 22, color: iconColor }} />
                    </ClientBookingButton>
                  );
                }

                return (
                  <a
                    key={btn.id}
                    href={getBtnUrl(btn)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={btn.label}
                    className={btn.pulse ? "btn-pulse" : ""}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 16,
                      backgroundColor: safeRgba(color, 0.15, primaryColor),
                      border: `1.5px solid ${safeRgba(color, 0.35, primaryColor)}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textDecoration: "none",
                      color: iconColor,
                      transition: "transform 0.15s, opacity 0.15s",
                    }}
                  >
                    <BioIcon type={btn.type} icon={btn.icon} style={{ width: 22, height: 22, color: iconColor }} />
                  </a>
                );
              })}
            </div>
          )}

          {/* Full buttons */}
          {fullButtons.map((btn) => {
            const color = (btn.bgColor && btn.bgColor !== "padrão") ? btn.bgColor : primaryColor;
            const txtColor = (btn.textColor && btn.textColor !== "padrão") ? btn.textColor : "#ffffff";
            const isNeon = !!btn.neon;
            const neonColor = btn.neonColor || color || "#06b6d4";
            const mode = btn.iconColorMode || "colored";
            
            const neonStyle: React.CSSProperties = isNeon ? {
              border: `2px solid ${neonColor}`,
              boxShadow: `0 0 14px ${neonColor}cc, 0 0 28px ${neonColor}55, inset 0 0 10px ${neonColor}33`,
            } : {
              boxShadow: `0 4px 20px ${safeRgba(color, 0.25, primaryColor)}`,
            };

            if (btn.type === "schedule") {
              return (
                <ClientBookingButton 
                  key={btn.id} btn={btn} site={site} 
                  services={services} professionals={professionals}
                  color={color} txtColor={txtColor}
                >
                  {mode === "badge" ? (
                    <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: txtColor, flexShrink: 0 }}>
                      <BioIcon type={btn.type} icon={btn.icon} size={20} style={{ color: txtColor }} />
                    </div>
                  ) : (
                    <BioIcon type={btn.type} icon={btn.icon} size={24} colored={mode === "colored"} style={{ color: mode === "colored" ? undefined : txtColor, flexShrink: 0 }} />
                  )}
                  <span style={{ fontWeight: 700, fontSize: "0.9375em", color: txtColor, flex: 1, textAlign: "left" }}>
                    {btn.label}
                  </span>
                </ClientBookingButton>
              );
            }

            return (
              <a
                key={btn.id}
                href={getBtnUrl(btn)}
                target="_blank"
                rel="noopener noreferrer"
                className={btn.pulse ? "btn-pulse" : ""}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 18px",
                  borderRadius: 20,
                  backgroundColor: color,
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "transform 0.15s, opacity 0.15s",
                  ...neonStyle,
                }}
              >
                {mode === "badge" ? (
                  <div style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center", color: txtColor, flexShrink: 0 }}>
                    <BioIcon type={btn.type} icon={btn.icon} size={22} style={{ color: txtColor }} />
                  </div>
                ) : mode === "colored" ? (
                  <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 3, boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }}>
                    <BioIcon type={btn.type} icon={btn.icon} size={24} colored={true} />
                  </div>
                ) : (
                  <div style={{ width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", color: txtColor, flexShrink: 0 }}>
                    <BioIcon type={btn.type} icon={btn.icon} size={26} style={{ color: txtColor }} />
                  </div>
                )}

                <span style={{ fontWeight: 700, fontSize: "0.9375em", color: txtColor, flex: 1, textAlign: "left" }}>
                  {btn.label}
                </span>
                <ArrowRight style={{ width: 16, height: 16, color: txtColor, opacity: 0.65, flexShrink: 0 }} />
              </a>
            );
          })}

          {/* Native Agenda Block */}
          {(site as any).agendaVisible !== false && services.length > 0 && (
            <div style={{ width: "100%", marginTop: 12, paddingBottom: 12, borderBottom: `1px solid ${textColor}22` }}>
              {(site as any).agendaTitleVisible !== false && (
                <h3 style={{ fontSize: "0.875em", fontWeight: 700, opacity: 0.8, marginBottom: 12, color: textColor, textAlign: "center" }}>
                  {(site as any).agendaTitle || "Agendamento Online"}
                </h3>
              )}

              {/* Chamada Persuasiva da Agenda (Gatilho para Lotar Agenda / Checkout) */}
              {isFreeOrTrial && onboardingConfig.showAgendaCallout !== false && (
                <a
                  href={trackedCheckoutUrl}
                  className="w-full mb-3 p-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 border border-amber-500/40 hover:border-amber-400 text-left transition-all hover:scale-[1.01] active:scale-[0.99] group shadow-md block"
                  style={{ textDecoration: "none" }}
                  title="Clique para finalizar seu plano e começar a lotar sua agenda"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/30 text-amber-300 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-400 group-hover:text-black transition-colors">
                      <CalendarDays style={{ width: 18, height: 18 }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                        👉 RECURSO AUTOMÁTICO
                      </span>
                      <p className="text-xs font-bold text-white leading-tight">
                        {onboardingConfig.agendaCalloutText || "Marque seus horários na sua agenda e comece a lotar sua agenda..."}
                      </p>
                    </div>
                    <div className="text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-amber-400 text-black shadow-sm flex-shrink-0 flex items-center gap-1 font-bold">
                      <span>Ver Como</span>
                      <ArrowRight style={{ width: 12, height: 12 }} />
                    </div>
                  </div>
                </a>
              )}

              <ClientBookingButton 
                btn={{ label: (site as any).agendaBtnText || "Agendar Horário", pulse: true }} 
                site={site} 
                services={services} 
                professionals={professionals}
                color={(site as any).agendaBtnColor || primaryColor} 
                txtColor={(site as any).agendaBtnTextColor || "#ffffff"}
                autoOpen={autoBooking}
              >
                <CalendarDays style={{ width: 20, height: 20, color: (site as any).agendaBtnTextColor || "#ffffff", flexShrink: 0 }} />
                <span style={{ fontWeight: 700, fontSize: "0.9375em", color: (site as any).agendaBtnTextColor || "#ffffff", flex: 1, textAlign: "left" }}>
                  {(site as any).agendaBtnText || "Agendar Horário"}
                </span>
              </ClientBookingButton>
            </div>
          )}


          {/* Fidelidade */}
          {loyalty?.isActive && (
            <a
              href={`/biosite/${site.slug}/fidelidade`}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 20px",
                borderRadius: 20,
                backgroundColor: "#f59e0b",
                cursor: "pointer",
                border: "none",
                textDecoration: "none",
                boxShadow: `0 4px 20px #f59e0b44`,
              }}
            >
              <Star style={{ width: 20, height: 20, color: "#ffffff", flexShrink: 0 }} />
              <span style={{ fontWeight: 700, fontSize: "0.9375em", color: "#ffffff", flex: 1, textAlign: "left" }}>
                {loyalty.btnText || "Clube Fidelidade"}
              </span>
            </a>
          )}

          {/* Pix */}
          {site.pixKey && site.pixType && (site as any).pixVisible !== false && (
            <ClientPixBlock 
              pixType={site.pixType} 
              pixKey={site.pixKey} 
              color={site.pixBtnColor || primaryColor} 
              textColor={site.pixBtnTextColor || textColor} 
            />
          )}

          {/* WiFi */}
          {site.wifiName && (site as any).wifiVisible !== false && (
            <ClientWifiBlock 
              wifiName={site.wifiName} 
              wifiPassword={site.wifiPassword} 
              color={site.wifiBtnColor || primaryColor} 
              textColor={site.wifiBtnTextColor || textColor} 
            />
          )}

          {/* Catálogos / Vitrines */}
          {catalogGroups.map((group) => {
            if (!group.items || group.items.length === 0) return null;
            if (group.storeMode) {
              const waBtnUrl = buttons.find((b) => b.type === "whatsapp")?.url || "";
              const fallbackWa = waBtnUrl.replace(/\D/g, "");
              return (
                <ClientStorefrontCatalog
                  key={group.id}
                  group={group}
                  siteName={site.businessName || site.name}
                  slug={site.slug}
                  primaryColor={site.primaryColor}
                  textColor={site.textColor}
                  pixKey={site.pixKey}
                  pixType={site.pixType}
                  fallbackWhatsapp={fallbackWa}
                  siteLogoUrl={site.logoUrl}
                  siteDescription={site.description}
                  storeSettings={parseStoreSettings((site as any).storeSettings)}
                />
              );
            }
            const layout = group.displayLayout || "carousel";

            const renderPublicCard = (item: CatalogItem, isCompactGrid = false) => {
              let aspectStyle: React.CSSProperties = { aspectRatio: "1/1" };
              if (item.aspect === "landscape") aspectStyle = { aspectRatio: "16/9" };
              if (item.aspect === "portrait") aspectStyle = { aspectRatio: "3/4" };
              if (item.aspect === "original") aspectStyle = { aspectRatio: "auto" };

              return (
                <div
                  key={item.id}
                  style={{
                    width: isCompactGrid ? "100%" : (layout === "carousel" ? "82%" : "100%"),
                    maxWidth: layout === "carousel" ? 320 : undefined,
                    flexShrink: 0,
                    borderRadius: 16,
                    backgroundColor: site.addressBgColor || "#ffffff",
                    overflow: "hidden",
                    scrollSnapAlign: "start",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ padding: isCompactGrid ? 12 : 16, textAlign: "center", display: "flex", flexDirection: "column", flex: 1 }}>
                    {item.mediaUrl && (
                      <div style={{ width: "100%", position: "relative", overflow: "hidden", borderRadius: 12, marginBottom: 10, ...aspectStyle }}>
                        {item.mediaType === "embed360" ? (
                          <iframe src={item.mediaUrl} style={{ width: "100%", height: "100%", border: 0 }} allowFullScreen allow="xr-spatial-tracking; gyroscope; accelerometer" />
                        ) : item.mediaType === "image" ? (
                          <img src={item.mediaUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <video src={item.mediaUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} autoPlay muted loop playsInline />
                        )}

                        {item.badge && (
                          <span 
                            style={{ 
                              position: "absolute", 
                              top: 8, 
                              left: 8, 
                              padding: "2px 8px", 
                              borderRadius: 6, 
                              fontSize: "0.625em", 
                              fontWeight: 900, 
                              color: "#ffffff", 
                              backgroundColor: item.badgeColor || "#7c3aed",
                              textTransform: "uppercase",
                              boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ textAlign: "left" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
                          <h4 style={{ fontSize: isCompactGrid ? "0.875em" : "1em", fontWeight: 700, color: item.textColor || site.addressTextColor || "#000000", margin: 0, flex: 1, lineHeight: 1.3 }}>
                            {item.title}
                          </h4>
                          {item.price && (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0 }}>
                              {item.oldPrice && (
                                <span style={{ fontSize: "0.65em", textDecoration: "line-through", opacity: 0.5, fontWeight: 600, color: item.textColor || site.addressTextColor || "#000000" }}>
                                  {item.oldPrice}
                                </span>
                              )}
                              <span 
                                style={{ 
                                  fontSize: "0.75em", 
                                  fontWeight: 900, 
                                  padding: "3px 7px", 
                                  borderRadius: 8, 
                                  color: item.priceColor || "#10b981",
                                  backgroundColor: item.priceColor ? `${item.priceColor}18` : "#10b98118",
                                  border: `1px solid ${item.priceColor ? `${item.priceColor}35` : "#10b98135"}`
                                }}
                              >
                                {item.price}
                              </span>
                            </div>
                          )}
                        </div>
                        {item.description && (
                          <p style={{ fontSize: isCompactGrid ? "0.72em" : "0.78em", opacity: 0.8, color: item.textColor || site.addressTextColor || "#000000", margin: 0, lineHeight: 1.4 }}>
                            {item.description}
                          </p>
                        )}
                      </div>

                      {item.linkUrl && (
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            width: "100%",
                            marginTop: 4,
                            padding: "10px 14px",
                            borderRadius: 12,
                            fontWeight: 700,
                            fontSize: isCompactGrid ? "0.78em" : "0.875em",
                            backgroundColor: item.buttonColor || site.addressBtnColor || primaryColor,
                            color: item.buttonTextColor || site.addressBtnTextColor || "#ffffff",
                            textDecoration: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: item.linkAlign === "left" ? "flex-start" : item.linkAlign === "right" ? "flex-end" : "center",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                          }}
                        >
                          {item.buttonText || "Acessar"}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            };

            return (
              <div key={group.id} style={{ width: "100%", marginTop: 12 }}>
                <h3 style={{ fontSize: "0.875em", fontWeight: 700, opacity: 0.8, marginBottom: 12, color: textColor }}>
                  {group.name}
                </h3>

                {layout === "grid" ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, width: "100%" }}>
                    {group.items.map((item) => renderPublicCard(item, true))}
                  </div>
                ) : layout === "list" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
                    {group.items.map((item) => renderPublicCard(item, false))}
                  </div>
                ) : (
                  <ClientCatalogCarousel>
                    {group.items.map((item) => renderPublicCard(item, false))}
                  </ClientCatalogCarousel>
                )}
              </div>
            );
          })}

          {/* Address */}
          {site.address && (
            <div style={{ width: "100%", marginTop: 12, borderRadius: 16, overflow: "hidden", backgroundColor: site.addressBgColor || "#ffffff", display: "flex", flexDirection: "column" }}>
              <div style={{ padding: 16, textAlign: "center" }}>
                <div style={{ width: "100%", height: 180, borderRadius: 12, marginBottom: 12, overflow: "hidden", position: "relative" }}>
                  <iframe 
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`} 
                    width="100%" 
                    height="100%" 
                    frameBorder="0" 
                    style={{ border: 0 }} 
                    allowFullScreen 
                    aria-hidden="false" 
                    tabIndex={0}
                  ></iframe>
                </div>
                <p style={{ fontSize: "0.75em", lineHeight: 1.5, marginBottom: 16, textAlign: "left", color: site.addressTextColor || "#000000" }}>{site.address}</p>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "14px 20px",
                    borderRadius: 12,
                    backgroundColor: site.addressBtnColor || primaryColor,
                    color: site.addressBtnTextColor || "#ffffff",
                    textDecoration: "none",
                    fontWeight: "bold",
                    fontSize: "0.875em"
                  }}
                >
                  <MapPin style={{ width: 16, height: 16 }} />
                  {site.addressBtnText || "Como chegar"}
                </a>
              </div>
            </div>
          )}

          {/* Business Footer */}
          <div style={{ width: "100%", marginTop: 32, paddingTop: 24, borderTop: `1px solid ${textColor}22`, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: 0.6 }}>
            <span style={{ fontSize: "0.875em", fontWeight: 700, color: textColor }}>{site.businessName || site.name}</span>
            <span style={{ fontSize: "0.75em", color: textColor }}>© {new Date().getFullYear()} Todos os direitos reservados.</span>
          </div>

        {/* Botão Baixar App da Loja */}
        <ClientInstallAppButton
          siteName={site.businessName || site.name}
          primaryColor={primaryColor}
          textColor={textColor}
          logoUrl={site.logoUrl}
        />

        {/* Agency Footer */}
        {site.agencyName && (
          <div style={{ marginTop: 32, display: "flex", alignItems: "center", gap: 8, opacity: 0.35 }}>
            {site.agencyLogo && (
              <img src={site.agencyLogo} alt="" style={{ width: 18, height: 18, borderRadius: "50%" }} />
            )}
            <span style={{ fontSize: "0.6875em" }}>Feito por {site.agencyName}</span>
          </div>
        )}
        </div>
      </div>

      {/* Gatilhos, Banner Topo e Barra Flutuante de Conversão */}
      <BioSiteLeadOverlays
        config={onboardingConfig}
        slug={site.slug}
        siteName={site.businessName || site.name}
        checkoutUrl={trackedCheckoutUrl}
        isFreeOrTrial={isFreeOrTrial}
      />

      {/* Pop-up Celebrativo / Conversão com Checkout e Botão X */}
      {!noPopup &&
        onboardingConfig.showInPublicPreview !== false &&
        (!site.published || isFreeOrTrial || onboardingConfig.targetAudience === "everyone") && (
          <ClientBioSitePopup
            slug={site.slug}
            siteName={site.businessName || site.name}
            userEmail={(site.vendor as any)?.email || ""}
            config={onboardingConfig}
          />
        )}
    </>
  );
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const site = await prisma.bioSite.findUnique({ where: { slug: params.slug } });
  const settings = parseStoreSettings((site as any)?.storeSettings);
  const title = settings.ogTitle || site?.businessName || site?.name || "Link na Bio";
  const description = settings.ogDescription || site?.description || "Confira nossos produtos e peça direto pelo WhatsApp ou PIX!";
  const previewImg = site?.logoUrl || site?.coverImageUrl || undefined;

  return {
    title,
    description,
    manifest: `/api/biosite/${params.slug}/manifest`,
    openGraph: {
      title,
      description,
      type: "website",
      ...(previewImg ? { images: [{ url: previewImg, width: 800, height: 800, alt: title }] } : {}),
    },
    twitter: {
      card: previewImg ? "summary_large_image" : "summary",
      title,
      description,
      ...(previewImg ? { images: [previewImg] } : {}),
    },
  };
}
