// BioFlow — Types compartilhados

export type BioButtonType =
  | "instagram" | "whatsapp" | "tiktok" | "facebook" | "youtube"
  | "twitter" | "linkedin" | "threads" | "telegram" | "pinterest"
  | "snapchat" | "twitch" | "spotify" | "google_review" | "site"
  | "phone" | "email" | "quote" | "schedule" | "custom";

export type BioButtonDisplay = "full" | "icon";
export type BioIconColorMode = "colored" | "monochrome" | "badge";

export interface BioButton {
  id: string;
  type: BioButtonType;
  label: string;
  url: string;
  display: BioButtonDisplay;
  pulse: boolean;
  neon?: boolean;
  neonColor?: string;
  iconColorMode?: BioIconColorMode;
  iconColor?: string;
  bgColor?: string;
  textColor?: string;
  icon?: string;
  visible: boolean;
  order: number;
  flowId?: string;
  flowKeyword?: string;
}

export type CatalogItemMedia = "image" | "video" | "embed360";
export type CatalogAspect = "square" | "landscape" | "portrait" | "original";
export type CatalogCarouselSpeed = 2 | 3 | 5 | 8 | 10;

export type CatalogGroupDisplay = "carousel" | "grid" | "list";

export type StoreLocale = "pt-BR" | "pt-PT" | "es" | "en";

export interface CatalogVariationOption {
  label: string;
  price?: string;
  stock?: number;
}

export interface CatalogVariation {
  id: string;
  name: string; // Ex: Tamanho, Cor, Sabor
  options: CatalogVariationOption[];
}

export interface StoreSettings {
  // Brinde por meta de compra
  giftEnabled?: boolean;
  giftType?: "AMOUNT" | "QTY";
  giftThreshold?: number;
  giftName?: string;
  giftCategory?: string;
  // Pagamento, PIX, Parcelamento & Gateways
  enablePix?: boolean;
  enableCard?: boolean;
  enableWhatsapp?: boolean;
  depositEnabled?: boolean;
  depositPercent?: number;
  pixDiscountPercent?: number;
  maxInstallments?: number;
  installmentInterestFree?: number;
  mercadoPagoAccessToken?: string;
  infinitePayHandle?: string;
  // Frete Correios / Transportadoras por CEP
  shippingEnabled?: boolean;
  shippingOriginCep?: string;
  freeShippingMinAmount?: number;
  flatShippingFee?: number;
  carriers?: {
    superfrete?: boolean;
    melhorEnvio?: boolean;
    correiosPac?: boolean;
    jadlog?: boolean;
    motoboy?: boolean;
  };
  // Banner Promocional da Vitrine
  bannerEnabled?: boolean;
  bannerImageUrl?: string;
  bannerTitle?: string;
  bannerBadge?: string;
  bannerSubtitle?: string;
  bannerDiscountTag?: string;
  fullAppMode?: boolean;
  // Idioma & SEO/OG
  defaultLocale?: StoreLocale;
  ogTitle?: string;
  ogDescription?: string;
}

export interface CatalogItem {
  id: string;
  mediaType: CatalogItemMedia;
  mediaUrl: string;
  videoUrl?: string; // Vídeo por produto (mostra movimento/detalhes)
  gallery?: string[]; // Fotos ilimitadas por produto
  aspect: CatalogAspect;
  title: string;
  description?: string;
  category?: string;
  price?: string;
  oldPrice?: string;
  priceColor?: string;
  textColor?: string;
  buttonText?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  linkUrl?: string;
  linkAlign?: "left" | "center" | "right";
  badge?: string;
  badgeColor?: string;
  variations?: CatalogVariation[]; // Variações (tamanho, cor, preço por opção)
  allowNotes?: boolean;
  weightGrams?: number;
}

export interface CatalogGroup {
  id: string;
  name: string;
  items: CatalogItem[];
  carouselSpeed: CatalogCarouselSpeed;
  displayLayout?: CatalogGroupDisplay;
  storeMode?: boolean;
  storeWhatsapp?: string;
  storeShowSearch?: boolean;
  storeShowShare?: boolean;
  storeAutoSlide?: boolean;
}

export interface BioSiteData {
  id: string;
  vendorId: string;
  name: string;
  slug: string;
  customDomain?: string | null;
  published: boolean;
  primaryColor: string;
  textColor: string;
  bgColor: string;
  font: string;
  fontSize: string;
  logoUrl?: string | null;
  logoShape: "circle" | "square";
  coverImageUrl?: string | null;
  coverVideoUrl?: string | null;
  businessName?: string | null;
  description?: string | null;
  address?: string | null;
  addressBtnText?: string | null;
  addressBgColor?: string | null;
  addressTextColor?: string | null;
  addressBtnColor?: string | null;
  addressBtnTextColor?: string | null;
  pixBtnColor?: string | null;
  pixBtnTextColor?: string | null;
  wifiBtnColor?: string | null;
  wifiBtnTextColor?: string | null;
  loyaltyBtnColor?: string | null;
  loyaltyBtnTextColor?: string | null;
  agendaBtnColor?: string | null;
  agendaBtnTextColor?: string | null;
  agendaVisible?: boolean | null;
  agendaTitleVisible?: boolean | null;
  agendaTitle?: string | null;
  agendaBtnText?: string | null;
  buttons: BioButton[];
  catalogGroups: CatalogGroup[];
  pixType?: string | null;
  pixKey?: string | null;
  pixVisible?: boolean | null;
  wifiName?: string | null;
  wifiPassword?: string | null;
  wifiVisible?: boolean | null;
  agencyName?: string | null;
  agencyLogo?: string | null;
  agencyLink?: string | null;
  loyaltyProgram?: any;
  storeSettings?: StoreSettings | string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BioServiceData {
  id: string;
  bioSiteId: string;
  name: string;
  duration: number;
  price: number;
  order: number;
}

export interface BioProfessionalData {
  id: string;
  bioSiteId: string;
  name: string;
  photoUrl?: string | null;
  services: string[];
  schedule: Record<string, { start: string; end: string }[]>;
}

export interface BioBookingData {
  id: string;
  bioSiteId: string;
  professionalId?: string | null;
  serviceId?: string | null;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  observations?: string | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  createdAt: Date;
}

export type EditorTab =
  | "stats"
  | "templates"
  | "appearance"
  | "titles"
  | "buttons"
  | "catalog"
  | "address"
  | "agenda"
  | "loyalty"
  | "access"
  | "settings"
  | "domain"
  | "flow_trigger"
  | "leads"
  | "store";
