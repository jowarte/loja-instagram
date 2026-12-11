export type AdFormat =
  | "popup_modal"       // Pop-up central clássico com backdrop blur
  | "top_banner"         // Barra fixada no topo com aviso e botão
  | "floating_card"      // Card flutuante no canto inferior
  | "floating_video"     // Mini player flutuante (formato Stories / Reels explicativo)
  | "exclusive_offer";   // Modal de oferta relâmpago com cronômetro e desconto

export type AdMediaType = "none" | "youtube" | "uploaded_video" | "uploaded_image";

export type AdPlacement = "all" | "noeflow" | "noepage" | "dashboard" | "parceiro" | "linknabio";

export type AdTrigger = "immediate" | "delay" | "exit_intent";

export type AdFrequency = "always" | "once_session" | "once_ever";

export interface GlobalAdCampaign {
  id: string;
  title: string;
  subtitle?: string;
  badgeText?: string; // ex: "🔥 OFERTA EXCLUSIVA", "⚡ NOVIDADE", "VÍDEO EXPLICATIVO"
  format: AdFormat;
  mediaType: AdMediaType;
  mediaUrl?: string; // YouTube URL ou URL do arquivo enviado pelo upload
  youtubeVideoId?: string; // ID extraído do YouTube
  
  // Oferta & CTA
  hasOffer: boolean;
  offerOldPrice?: string; // ex: "De R$ 197,00"
  offerPrice?: string;    // ex: "Por R$ 47,00"
  hasCountdown: boolean;
  countdownMinutes?: number; // ex: 15 minutos
  
  // Botões
  ctaText: string;        // ex: "Aproveitar Oferta Agora", "Assistir Tutorial"
  ctaUrl: string;         // Link de destino (checkout, whatsapp, etc.)
  secondaryCtaText?: string; // ex: "Agora não", "Fechar"
  
  // Onde aparece (Placements)
  placements: AdPlacement[]; // ["all"] ou ["noeflow", "noepage"]
  
  // Quando e Como aparece (Gatilhos)
  trigger: AdTrigger;
  triggerDelaySeconds?: number; // ex: 5
  frequency: AdFrequency;
  
  // Status & Estatísticas
  isActive: boolean;
  viewsCount: number;
  clicksCount: number;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_AD_CAMPAIGN: GlobalAdCampaign = {
  id: "ad_default",
  title: "Oferta Especial de Lançamento",
  subtitle: "Aproveite as novas ferramentas de automação e páginas com condições exclusivas por tempo limitado.",
  badgeText: "🔥 OFERTA EXCLUSIVA",
  format: "popup_modal",
  mediaType: "none",
  mediaUrl: "",
  youtubeVideoId: "",
  hasOffer: true,
  offerOldPrice: "R$ 197,00",
  offerPrice: "R$ 47,00",
  hasCountdown: true,
  countdownMinutes: 15,
  ctaText: "Garantir Meu Desconto Agora",
  ctaUrl: "https://pay.cakto.com.br",
  secondaryCtaText: "Lembrar mais tarde",
  placements: ["all"],
  trigger: "delay",
  triggerDelaySeconds: 4,
  frequency: "once_session",
  isActive: true,
  viewsCount: 0,
  clicksCount: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/**
 * Extrai o ID do vídeo a partir de URLs padrão do YouTube
 */
export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = trimmed.match(regExp);
  if (match && match[2].length === 11) {
    return match[2];
  }
  // Se já for o ID puro (11 caracteres alfanuméricos)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

