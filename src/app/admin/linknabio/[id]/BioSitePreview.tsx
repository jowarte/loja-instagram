"use client";

import React from "react";
import type { BioSiteData, BioButton, CatalogItem } from "@/lib/bioflow/types";
import { ClientBookingButton } from "@/components/linknabio/ClientBookingButton";
import { ClientPixBlock } from "@/components/linknabio/ClientPixBlock";
import { ClientWifiBlock } from "@/components/linknabio/ClientWifiBlock";
import { ClientCatalogCarousel } from "@/components/linknabio/ClientCatalogCarousel";
import { ClientStorefrontCatalog } from "@/components/linknabio/ClientStorefrontCatalog";
import { parseStoreSettings } from "@/lib/bioflow/storeUtils";
import { ClientShareButton } from "@/components/linknabio/ClientShareButton";
import {
  Wifi, QrCode, CalendarDays, Send, Music,
  MessageCircle, Zap, MapPin, ArrowRight, Star, Globe, Phone, Mail, ExternalLink
} from "lucide-react";
import { BioIcon } from "@/components/linknabio/BioIcon";
import { safeRgba } from "@/lib/bioflow/colorUtils";

function BioButtonEl({ btn, primaryColor, onElementClick }: { btn: BioButton; primaryColor: string; onElementClick?: (type: string, id: string) => void }) {
  const bg = btn.bgColor && btn.bgColor !== "padrão" ? btn.bgColor : primaryColor;
  const tc = btn.textColor && btn.textColor !== "padrão" ? btn.textColor : "#ffffff";
  const iconColor = btn.textColor && btn.textColor !== "padrão" ? btn.textColor : (btn.bgColor && btn.bgColor !== "padrão" ? btn.bgColor : primaryColor);
  
  const isNeon = !!btn.neon;
  const neonColor = btn.neonColor || bg || "#06b6d4";
  const mode = btn.iconColorMode || "colored";

  if (!btn.visible) return null;

  const handleClick = (e: React.MouseEvent) => {
    if (onElementClick) {
      e.preventDefault();
      onElementClick("button", btn.id);
    }
  };

  const neonStyle: React.CSSProperties = isNeon ? {
    border: `2px solid ${neonColor}`,
    boxShadow: `0 0 14px ${neonColor}cc, 0 0 28px ${neonColor}55, inset 0 0 10px ${neonColor}33`,
  } : {
    boxShadow: `0 4px 16px ${safeRgba(bg, 0.25, primaryColor)}`,
  };

  const targetUrl = btn.url || (btn as any).value || "#";

  if (btn.display === "icon") {
    return (
      <a
        href={targetUrl}
        onClick={handleClick}
        className={`w-13 h-13 rounded-2xl flex items-center justify-center cursor-pointer flex-shrink-0 transition-all hover:scale-110 active:scale-95 ${btn.pulse ? "animate-pulse" : ""}`}
        style={{
          backgroundColor: safeRgba(bg, 0.2, primaryColor),
          border: isNeon ? `2px solid ${neonColor}` : `1.5px solid ${safeRgba(bg, 0.4, primaryColor)}`,
          ...(isNeon ? { boxShadow: `0 0 14px ${neonColor}bb` } : {}),
          color: iconColor,
        }}
        title={btn.label}
      >
        <BioIcon 
          type={btn.type} 
          icon={btn.icon} 
          size={24}
          colored={mode === "colored"} 
          style={{ color: mode === "colored" ? undefined : iconColor }} 
        />
      </a>
    );
  }

  return (
    <a
      href={targetUrl}
      onClick={handleClick}
      className={`w-full flex items-center gap-3.5 px-4.5 py-3.5 rounded-2xl cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 ${btn.pulse ? "animate-pulse" : ""}`}
      style={{ 
        backgroundColor: bg,
        ...neonStyle
      }}
    >
      {/* Icon Container / Badge */}
      {mode === "badge" ? (
        <div 
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-white/20 border border-white/30 backdrop-blur-xs shadow-xs"
          style={{ color: tc }}
        >
          <BioIcon type={btn.type} icon={btn.icon} size={22} colored={false} style={{ color: tc }} />
        </div>
      ) : mode === "colored" ? (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-white shadow-xs p-1">
          <BioIcon type={btn.type} icon={btn.icon} size={24} colored={true} />
        </div>
      ) : (
        <div className="w-7 h-7 flex items-center justify-center flex-shrink-0" style={{ color: tc }}>
          <BioIcon type={btn.type} icon={btn.icon} size={24} colored={false} style={{ color: tc }} />
        </div>
      )}

      <span className="font-bold text-sm flex-1 truncate" style={{ color: tc }}>
        {btn.label}
      </span>

      <ArrowRight className="w-4 h-4 opacity-70 flex-shrink-0" style={{ color: tc }} />
    </a>
  );
}

// Collect icon-only buttons for the icon row
function renderButtons(buttons: BioButton[], primaryColor: string, onElementClick?: (type: string, id: string) => void) {
  const iconBtns = buttons.filter((b) => b.visible !== false && b.display === "icon");
  const fullBtns = buttons.filter((b) => b.visible !== false && (b.display === "full" || !b.display || (b as any).isFull));

  return (
    <div className="w-full space-y-3 px-6 relative">
      {iconBtns.length > 0 && (
        <div className="flex justify-center gap-3 flex-wrap">
          {iconBtns.map((b) => <BioButtonEl key={b.id} btn={b} primaryColor={primaryColor} onElementClick={onElementClick} />)}
        </div>
      )}
      {fullBtns.map((b) => <BioButtonEl key={b.id} btn={b} primaryColor={primaryColor} onElementClick={onElementClick} />)}
    </div>
  );
}

export interface BioSitePreviewProps {
  site: BioSiteData;
  services?: any[];
  professionals?: any[];
  onElementClick?: (type: string, elementId?: string) => void;
}

export function BioSitePreview({ site, services = [], professionals = [], onElementClick }: BioSitePreviewProps) {
  if (!site) return null;
  const hasPix = site.pixKey && site.pixType && site.pixVisible !== false;
  const hasWifi = site.wifiName && site.wifiVisible !== false;
  const hasAddress = site.address;
  const isPureStoreApp = Boolean(
    site.catalogGroups?.some((g) => g.storeMode) &&
    (!site.buttons || site.buttons.filter((b) => b.visible).length === 0)
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=${(site.font || "Inter").replace(/ /g, '+')}&display=swap');
      `}</style>
      <div
        className="min-h-full w-full flex flex-col items-center pb-10"
        style={{
          backgroundColor: site.bgColor,
          fontFamily: `'${site.font || "Inter"}', sans-serif`,
          fontSize: site.fontSize || "16px",
          color: site.textColor,
        }}
      >
      {!isPureStoreApp && (
        <>
      {/* Cover */}
      <div
        onClick={() => onElementClick?.("appearance")}
        className="w-full h-36 flex-shrink-0 relative cursor-pointer hover:brightness-95 transition-all"
        style={{
          background: site.coverVideoUrl || site.coverImageUrl
            ? undefined
            : `linear-gradient(135deg, ${site.primaryColor}66, ${site.primaryColor}22)`,
        }}
      >
        <ClientShareButton
          siteName={site.businessName || site.name}
          slug={site.slug}
          customDomain={site.customDomain}
          textColor={site.textColor}
          bgColor={site.bgColor}
          primaryColor={site.primaryColor}
        />
        {site.coverImageUrl && !site.coverVideoUrl && (
          <img src={site.coverImageUrl} alt="" className="w-full h-full object-cover" />
        )}
        {site.coverVideoUrl && (
          <video src={site.coverVideoUrl} autoPlay muted loop playsInline className="w-full h-full object-cover" />
        )}
      </div>

      {/* Logo */}
      <div 
        onClick={() => onElementClick?.("appearance")}
        className="relative -mt-10 mb-3 flex-shrink-0 z-10 cursor-pointer hover:scale-105 transition-all"
      >
        <div
          className={`w-20 h-20 border-4 overflow-hidden shadow-xl ${site.logoShape === "square" ? "rounded-2xl" : "rounded-full"}`}
          style={{ borderColor: site.bgColor, backgroundColor: site.primaryColor + "33" }}
        >
          {site.logoUrl ? (
            <img src={site.logoUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-black" style={{ color: site.primaryColor, fontSize: "1.5em" }}>
              {(site.businessName || site.name || "B")[0]?.toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* Name & Description */}
      <div 
        onClick={() => onElementClick?.("titles")}
        className="text-center px-6 mb-6 cursor-pointer hover:opacity-80 transition-all w-full max-w-[480px] mx-auto box-border"
      >
        <h1 className="font-black leading-tight break-words" style={{ color: site.textColor, fontSize: "1.375em" }}>
          {site.businessName || site.name}
        </h1>
        {site.description && (
          <p className="mt-1 opacity-70 leading-relaxed whitespace-pre-line break-words" style={{ fontSize: "0.875em" }}>{site.description}</p>
        )}
      </div>
        </>
      )}

      {/* Buttons */}
      {site.buttons?.length > 0 && renderButtons(site.buttons, site.primaryColor, onElementClick)}


      {/* Native Agenda Block */}
      {site.agendaVisible !== false && services && services.length > 0 && (
        <div 
          onClick={(e) => {
            if (onElementClick) {
              e.preventDefault();
              e.stopPropagation();
              onElementClick("agenda");
            }
          }}
          style={{ width: "100%", padding: "0 24px", marginTop: 12, paddingBottom: 12, borderBottom: `1px solid ${site.textColor}22` }}
          className="cursor-pointer hover:opacity-90 transition-all"
        >
          {site.agendaTitleVisible !== false && (
            <h3 style={{ fontSize: 14, fontWeight: 700, opacity: 0.8, marginBottom: 12, color: site.textColor, textAlign: "center" }}>
              {site.agendaTitle || "Agendamento Online"}
            </h3>
          )}
          <ClientBookingButton 
            btn={{ label: site.agendaBtnText || "Agendar Horário", pulse: true }} 
            site={site} 
            services={services} 
            professionals={professionals}
            color={site.agendaBtnColor || site.primaryColor} 
            txtColor={site.agendaBtnTextColor || "#ffffff"}
          >
            <CalendarDays style={{ width: 20, height: 20, color: site.agendaBtnTextColor || "#ffffff", flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: 15, color: site.agendaBtnTextColor || "#ffffff", flex: 1, textAlign: "left" }}>
              {site.agendaBtnText || "Agendar Horário"}
            </span>
          </ClientBookingButton>
        </div>
      )}

      {/* Fidelidade */}
      {(site as any).loyaltyProgram?.isActive && (
        <div 
          onClick={(e) => {
            if (onElementClick) {
              e.preventDefault();
              e.stopPropagation();
              onElementClick("loyalty");
            }
          }}
          style={{ width: "100%", padding: "0 24px", marginTop: 12 }}
          className="cursor-pointer hover:opacity-90 transition-all"
        >
          <a
            href={`/biosite/${site.slug}/fidelidade`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 20px",
              borderRadius: 20,
              backgroundColor: site.loyaltyBtnColor || "#f59e0b",
              cursor: "pointer",
              border: "none",
              textDecoration: "none",
              boxShadow: `0 4px 20px ${(site.loyaltyBtnColor || "#f59e0b")}44`,
            }}
          >
            <Star style={{ width: 20, height: 20, color: site.loyaltyBtnTextColor || "#ffffff", flexShrink: 0 }} />
            <span style={{ fontWeight: 700, fontSize: 15, color: site.loyaltyBtnTextColor || "#ffffff", flex: 1, textAlign: "left" }}>
              {(site as any).loyaltyProgram?.btnText || "Clube Fidelidade"}
            </span>
          </a>
        </div>
      )}

      {/* Pix */}
      {hasPix && (
        <div 
          onClick={(e) => {
            if (onElementClick) {
              e.preventDefault();
              e.stopPropagation();
              onElementClick("pix");
            }
          }}
          className="w-full cursor-pointer hover:opacity-90 transition-all"
        >
          <ClientPixBlock 
            pixType={site.pixType} 
            pixKey={site.pixKey} 
            color={site.pixBtnColor || site.primaryColor} 
            textColor={site.pixBtnTextColor || site.textColor} 
          />
        </div>
      )}

      {/* WiFi */}
      {hasWifi && (
        <div 
          onClick={(e) => {
            if (onElementClick) {
              e.preventDefault();
              e.stopPropagation();
              onElementClick("wifi");
            }
          }}
          className="w-full cursor-pointer hover:opacity-90 transition-all"
        >
          <ClientWifiBlock 
            wifiName={site.wifiName} 
            wifiPassword={site.wifiPassword} 
            color={site.wifiBtnColor || site.primaryColor} 
            textColor={site.wifiBtnTextColor || site.textColor} 
          />
        </div>
      )}

      {/* Catálogos / Vitrines */}
      {site.catalogGroups?.map((group) => {
        if (!group.items || group.items.length === 0) return null;
        if (group.storeMode) {
          const waBtnUrl = site.buttons?.find((b) => b.type === "whatsapp")?.url || "";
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

        const renderItemCard = (item: CatalogItem, isCompactGrid = false) => {
          let aspectStyle: React.CSSProperties = { aspectRatio: "1/1" };
          if (item.aspect === "landscape") aspectStyle = { aspectRatio: "16/9" };
          if (item.aspect === "portrait") aspectStyle = { aspectRatio: "3/4" };
          if (item.aspect === "original") aspectStyle = { aspectRatio: "auto" };

          return (
            <div
              key={item.id}
              className={`rounded-2xl overflow-hidden flex flex-col shadow-sm transition-all ${
                layout === "carousel" ? "flex-shrink-0 snap-start w-[82%] max-w-[320px]" : "w-full"
              }`}
              style={{
                backgroundColor: site.addressBgColor || "#ffffff",
              }}
            >
              <div className={`${isCompactGrid ? "p-3" : "p-4"} text-center flex flex-col flex-1`}>
                {item.mediaUrl && (
                  <div className="w-full rounded-xl mb-2.5 relative overflow-hidden flex-shrink-0" style={aspectStyle}>
                    {item.mediaType === "embed360" ? (
                      <iframe src={item.mediaUrl} className="w-full h-full object-cover border-0" allowFullScreen allow="xr-spatial-tracking; gyroscope; accelerometer" />
                    ) : item.mediaType === "image" ? (
                      <img src={item.mediaUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={item.mediaUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                    )}

                    {item.badge && (
                      <span 
                        className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black text-white uppercase shadow-md z-10"
                        style={{ backgroundColor: item.badgeColor || "#7c3aed" }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
                
                <div className="flex-1 flex flex-col justify-between gap-2">
                  <div className="text-left space-y-1">
                    <div className="flex items-start justify-between gap-1.5">
                      <h4 
                        className="font-bold leading-snug flex-1" 
                        style={{ 
                          color: item.textColor || site.addressTextColor || "#000000", 
                          fontSize: isCompactGrid ? "0.85em" : "1em" 
                        }}
                      >
                        {item.title}
                      </h4>

                      {item.price && (
                        <div className="flex flex-col items-end flex-shrink-0">
                          {item.oldPrice && (
                            <span 
                              className="text-[9px] line-through opacity-50 font-semibold"
                              style={{ color: item.textColor || site.addressTextColor || "#000000" }}
                            >
                              {item.oldPrice}
                            </span>
                          )}
                          <span 
                            className="font-black px-2 py-0.5 rounded-lg inline-flex items-center text-[11px] shadow-xs"
                            style={{ 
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
                      <p 
                        className="opacity-80 line-clamp-2 leading-relaxed" 
                        style={{ 
                          color: item.textColor || site.addressTextColor || "#000000", 
                          fontSize: isCompactGrid ? "0.72em" : "0.78em" 
                        }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      onClick={(e) => {
                        if (onElementClick) {
                          e.preventDefault();
                          e.stopPropagation();
                          onElementClick("catalog", group.id);
                        }
                      }}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full mt-1 py-2.5 rounded-xl font-bold transition-all hover:opacity-90 flex items-center justify-center shadow-xs"
                      style={{ 
                        backgroundColor: item.buttonColor || site.addressBtnColor || site.primaryColor, 
                        color: item.buttonTextColor || site.addressBtnTextColor || "#ffffff", 
                        fontSize: isCompactGrid ? "0.78em" : "0.875em",
                        justifyContent: item.linkAlign === "left" ? "flex-start" : item.linkAlign === "right" ? "flex-end" : "center",
                        paddingLeft: item.linkAlign === "left" ? "12px" : undefined,
                        paddingRight: item.linkAlign === "right" ? "12px" : undefined,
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
          <div 
            key={group.id} 
            onClick={() => onElementClick?.("catalog", group.id)}
            className="w-full px-6 mt-6 cursor-pointer hover:opacity-90 transition-all"
          >
            <h3 className="font-bold mb-3 opacity-80" style={{ color: site.textColor, fontSize: "0.875em" }}>
              {group.name}
            </h3>

            {layout === "grid" ? (
              <div className="grid grid-cols-2 gap-3 w-full">
                {group.items.map((item) => renderItemCard(item, true))}
              </div>
            ) : layout === "list" ? (
              <div className="flex flex-col gap-3 w-full">
                {group.items.map((item) => renderItemCard(item, false))}
              </div>
            ) : (
              <ClientCatalogCarousel>
                {group.items.map((item) => renderItemCard(item, false))}
              </ClientCatalogCarousel>
            )}
          </div>
        );
      })}

      {/* Address */}
      {hasAddress && (
        <div 
          onClick={(e) => {
            if (onElementClick) {
              e.preventDefault();
              e.stopPropagation();
              onElementClick("address");
            }
          }}
          className="w-full px-6 mt-3 cursor-pointer hover:opacity-90 transition-all"
        >
          <div className="w-full rounded-2xl overflow-hidden shadow-sm" style={{ backgroundColor: site.addressBgColor || "#ffffff" }}>
            <div className="p-4 text-center">
              <div className="w-full h-32 rounded-xl mb-3 overflow-hidden relative">
                <iframe 
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address || "")}&t=&z=15&ie=UTF8&iwloc=&output=embed`} 
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  aria-hidden="false" 
                  tabIndex={0}
                ></iframe>
              </div>
              <p className="leading-relaxed mb-4 text-left" style={{ color: site.addressTextColor || "#000000", fontSize: "0.75em" }}>{site.address}</p>
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address || "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-xl font-bold transition-all hover:opacity-90 flex items-center justify-center gap-2" 
                style={{ backgroundColor: site.addressBtnColor || site.primaryColor, color: site.addressBtnTextColor || "#ffffff", fontSize: "0.875em" }}
              >
                <MapPin className="w-4 h-4" />
                {site.addressBtnText || "Como chegar"}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Business Footer */}
      <div className="w-full px-6 mt-8 pt-6 border-t flex flex-col items-center gap-2 opacity-60" style={{ borderColor: `${site.textColor}22` }}>
        <span className="font-bold" style={{ color: site.textColor, fontSize: "0.875em" }}>{site.businessName || site.name}</span>
        <span style={{ color: site.textColor, fontSize: "0.75em" }}>© {new Date().getFullYear()} Todos os direitos reservados.</span>
      </div>

      {/* Agency Footer */}
      {site.agencyName && (
        <div className="mt-auto pt-8 flex items-center gap-2 opacity-40">
          {site.agencyLogo && <img src={site.agencyLogo} alt="" className="w-5 h-5 rounded-full" />}
          <span style={{ fontSize: "0.75em" }}>Feito por {site.agencyName}</span>
        </div>
      )}
    </div>
    </>
  );
}
