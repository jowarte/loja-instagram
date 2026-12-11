"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { logUserActivityAction } from "@/app/admin/user-tracking/actions";

// Map URL paths to feature names
const featureMap: Record<string, string> = {
  "/chat": "chat",
  "/crm": "crm",
  "/contacts": "contacts",
  "/campaigns": "campaigns",
  "/bot-flows": "bot-flows",
  "/bot-replies": "bot-replies",
  "/media": "media",
  "/catalogo": "catalogo",
  "/agenda": "agenda",
  "/financeiro": "financeiro",
  "/templates": "templates",
  "/whatsapp-groups": "whatsapp-groups",
  "/community": "community",
  "/settings": "settings",
  "/wpfak": "wpfak",
  "/quiz": "quiz",
  "/topomap": "topomap",
  "/webinar": "webinars",
  "/treinamento": "treinamentos",
  "/funil-vendas": "funil-vendas",
  "/iahibrida": "ia-hibrida",
  "/venda-mais": "venda-mais",
  "/qr-code": "qr-code",
  "/jogos-gamificados": "jogos-gamificados",
  "/dashboard": "dashboard",
  "/simulador-pro": "simulador-pro",
};

function getFeatureFromPath(pathname: string): string | null {
  for (const [prefix, feature] of Object.entries(featureMap)) {
    if (pathname.startsWith(prefix)) return feature;
  }
  return null;
}

export function ActivityTracker() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const lastTracked = useRef<string>("");
  const loginTracked = useRef(false);

  // Track login once per session
  useEffect(() => {
    if (!session?.user || loginTracked.current) return;
    const user = session.user as any;
    if (!user.vendorId || !user.email) return;

    loginTracked.current = true;
    logUserActivityAction({
      vendorId: user.vendorId,
      userId: user.id,
      email: user.email,
      action: "LOGIN",
      metadata: JSON.stringify({
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        timestamp: new Date().toISOString(),
      }),
    });
  }, [session]);

  // Track feature usage on page navigation
  useEffect(() => {
    if (!session?.user || !pathname) return;
    const user = session.user as any;
    if (!user.vendorId || !user.email) return;

    // Skip admin paths (admin is the SaaS owner, not a client)
    if (pathname.startsWith("/admin")) return;

    const feature = getFeatureFromPath(pathname);
    if (!feature) return;

    // Avoid tracking the same feature repeatedly
    const trackKey = `${user.vendorId}:${feature}`;
    if (lastTracked.current === trackKey) return;
    lastTracked.current = trackKey;

    logUserActivityAction({
      vendorId: user.vendorId,
      userId: user.id,
      email: user.email,
      action: "FEATURE_USE",
      feature,
    });
  }, [pathname, session]);

  return null; // This component renders nothing
}
