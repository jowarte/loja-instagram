"use client";

import React from "react";
import * as LucideIcons from "lucide-react";
import {
  Zap, Globe, Phone, Mail, CalendarDays, Star, MessageCircle,
  Music, Send, MapPin, ExternalLink, ArrowRight, ShoppingCart,
  Store, Heart, Gift, Tag, CreditCard, Camera, Video,
  Sparkles, Award, User, Users, Check, AlertCircle,
  Clock, Shield, Lock, Bell, Flame, HelpCircle, FileText
} from "lucide-react";

// ─── Brand SVG Icons ───────────────────────────────────────────
export const BrandInstagramIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

export const BrandWhatsAppIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
  </svg>
);

export const BrandTikTokIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.83a8.18 8.18 0 004.77 1.52V6.89a4.85 4.85 0 01-1-.2z"/>
  </svg>
);

export const BrandFacebookIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

export const BrandYouTubeIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

export const BrandTwitterIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.254 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

export const BrandLinkedInIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
  </svg>
);

export const BrandTelegramIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.458c.538-.196 1.006.128.832.939z"/>
  </svg>
);

export const BrandSpotifyIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.49 17.306c-.215.353-.675.466-1.028.25-2.818-1.722-6.365-2.112-10.542-1.157-.402.092-.803-.16-.895-.563-.092-.403.16-.803.563-.895 4.572-1.045 8.492-.596 11.652 1.337.353.215.466.675.25 1.028zm1.465-3.255c-.27.44-.848.577-1.288.307-3.226-1.982-8.143-2.556-11.958-1.398-.498.15-1.028-.135-1.179-.633-.15-.498.136-1.028.634-1.179 4.364-1.325 9.789-.686 13.484 1.585.44.27.577.848.307 1.288zm.126-3.39c-3.868-2.296-10.25-2.508-13.94-1.388-.593.18-1.22-.164-1.4-.757-.18-.593.164-1.22.757-1.4 4.242-1.288 11.29-1.044 15.74 1.597.534.317.708 1.012.392 1.546-.317.534-1.013.708-1.547.392z"/>
  </svg>
);

export const BrandPinterestIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.546.535 6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
  </svg>
);

export const BrandThreadsIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.955 8.92a6.34 6.34 0 0 0-3.834-3.376 6.837 6.837 0 0 0-4.242.063 6.335 6.335 0 0 0-3.699 3.518 6.67 6.67 0 0 0-.58 2.875c0 3.824 2.936 6.99 6.8 6.99 2.22 0 4.103-1.036 5.145-2.83l-1.57-.905a4.34 4.34 0 0 1-3.575 1.935c-2.736 0-4.96-2.12-5.01-4.786h10.42c.046-.487.065-.985.065-1.49 0-.693-.042-1.36-.12-1.99zM7.8 11.2c.16-2.36 1.95-4.2 4.2-4.2s4.04 1.84 4.2 4.2H7.8z"/>
  </svg>
);

export const BrandPixIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 512 512" fill="currentColor">
    <path d="M375.4 110.1l-91.8-91.8c-15.6-15.6-41-15.6-56.6 0L135.2 110.1c-15.6 15.6-15.6 41 0 56.6l91.8 91.8c15.6 15.6 41 15.6 56.6 0l91.8-91.8c15.6-15.6 15.6-41 0-56.6zm-119.3 119.3l-64.3-64.3 64.3-64.3 64.3 64.3-64.3 64.3zm119.3 172.5l-91.8-91.8c-15.6-15.6-41-15.6-56.6 0l-91.8 91.8c-15.6 15.6-15.6 41 0 56.6l91.8 91.8c15.6 15.6 41 15.6 56.6 0l91.8-91.8c15.6-15.6 15.6-41 0-56.6zm-119.3 119.3l-64.3-64.3 64.3-64.3 64.3 64.3-64.3 64.3zm226.5-226.5l-91.8-91.8c-15.6-15.6-41-15.6-56.6 0l-12.7 12.7 41.5 41.5 56.6 56.6 41.5 41.5 12.7-12.7c15.6-15.6 15.6-41 0-56.6zM110.1 375.4L18.3 283.6c-15.6-15.6-15.6-41 0-56.6l91.8-91.8c15.6-15.6 41-15.6 56.6 0l12.7 12.7-41.5 41.5-56.6 56.6-41.5 41.5-12.7-12.7c-15.6-15.6-15.6-41 0-56.6z"/>
  </svg>
);

export const BrandGoogleIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={{ width: "1em", height: "1em", ...style }} viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
  </svg>
);

// ─── Brand Component Map ───────────────────────────────────────
export const BRAND_ICONS: Record<string, React.ElementType> = {
  instagram: BrandInstagramIcon,
  brandinstagramicon: BrandInstagramIcon,
  whatsapp: BrandWhatsAppIcon,
  brandwhatsappicon: BrandWhatsAppIcon,
  tiktok: BrandTikTokIcon,
  brandtiktokicon: BrandTikTokIcon,
  facebook: BrandFacebookIcon,
  brandfacebookicon: BrandFacebookIcon,
  youtube: BrandYouTubeIcon,
  brandyoutubeicon: BrandYouTubeIcon,
  twitter: BrandTwitterIcon,
  brandtwittericon: BrandTwitterIcon,
  x: BrandTwitterIcon,
  linkedin: BrandLinkedInIcon,
  brandlinkedinicon: BrandLinkedInIcon,
  telegram: BrandTelegramIcon,
  brandtelegramicon: BrandTelegramIcon,
  spotify: BrandSpotifyIcon,
  brandspotifyicon: BrandSpotifyIcon,
  pinterest: BrandPinterestIcon,
  brandpinteresticon: BrandPinterestIcon,
  threads: BrandThreadsIcon,
  brandthreadsicon: BrandThreadsIcon,
  pix: BrandPixIcon,
  brandpixicon: BrandPixIcon,
  google: BrandGoogleIcon,
  google_business: BrandGoogleIcon,
  google_review: BrandGoogleIcon,
  brandgoogleicon: BrandGoogleIcon,
};

// ─── Synonyms and Portuguese Keyword Aliases ───────────────────
export const ICON_ALIASES: Record<string, string | React.ElementType> = {
  // Brands
  instagram: BrandInstagramIcon,
  insta: BrandInstagramIcon,
  ig: BrandInstagramIcon,
  whatsapp: BrandWhatsAppIcon,
  whats: BrandWhatsAppIcon,
  wpp: BrandWhatsAppIcon,
  tiktok: BrandTikTokIcon,
  facebook: BrandFacebookIcon,
  face: BrandFacebookIcon,
  fb: BrandFacebookIcon,
  youtube: BrandYouTubeIcon,
  yt: BrandYouTubeIcon,
  twitter: BrandTwitterIcon,
  x: BrandTwitterIcon,
  linkedin: BrandLinkedInIcon,
  telegram: BrandTelegramIcon,
  spotify: BrandSpotifyIcon,
  pinterest: BrandPinterestIcon,
  threads: BrandThreadsIcon,
  pix: BrandPixIcon,
  google: BrandGoogleIcon,
  google_business: BrandGoogleIcon,
  google_review: BrandGoogleIcon,
  brandgoogleicon: BrandGoogleIcon,

  // Contact / General
  telefone: "Phone",
  celular: "Phone",
  ligar: "Phone",
  phone: "Phone",
  email: "Mail",
  mail: "Mail",
  mensagem: "MessageCircle",
  chat: "MessageCircle",
  site: "Globe",
  link: "Globe",
  web: "Globe",
  globo: "Globe",
  localizacao: "MapPin",
  endereco: "MapPin",
  mapa: "MapPin",
  map: "MapPin",
  agenda: "CalendarDays",
  calendario: "CalendarDays",
  agendar: "CalendarDays",
  horario: "Clock",
  relogio: "Clock",

  // Commerce & Products
  loja: "Store",
  store: "Store",
  carrinho: "ShoppingCart",
  cart: "ShoppingCart",
  comprar: "ShoppingCart",
  shop: "Store",
  sacola: "ShoppingBag",
  pagamento: "CreditCard",
  cartao: "CreditCard",
  dinheiro: "DollarSign",
  preco: "DollarSign",
  cupom: "Tag",
  desconto: "Percent",
  tag: "Tag",
  presente: "Gift",
  gift: "Gift",

  // Highlight & Social
  estrela: "Star",
  star: "Star",
  avaliacao: "Star",
  google: "Star",
  google_review: "Star",
  coracao: "Heart",
  heart: "Heart",
  curtida: "ThumbsUp",
  like: "ThumbsUp",
  raio: "Zap",
  zap: "Zap",
  personalizado: "Zap",
  custom: "Zap",
  brilho: "Sparkles",
  sparkles: "Sparkles",
  fogo: "Flame",
  flame: "Flame",
  trofeu: "Trophy",
  premio: "Award",
  award: "Award",
  selo: "BadgeCheck",
  verificado: "CheckCircle",
  fidelidade: "Star",
  wifi: "Wifi",
  camera: "Camera",
  foto: "Camera",
  video: "Video",
  musica: "Music",
  music: "Music",
  perfil: "User",
  usuario: "User",
  usuarios: "Users",
  documento: "FileText",
  arquivo: "FileText",
  ajuda: "HelpCircle",
  seguranca: "Shield",
  cadeado: "Lock",
  sino: "Bell",
  notificacao: "Bell",
};

// ─── Popular Icons Catalog for Icon Picker ─────────────────────
export interface PopularIconItem {
  id: string;
  name: string;
  category: "social" | "contact" | "commerce" | "actions" | "general";
  keywords: string[];
}

export const POPULAR_ICONS_CATALOG: PopularIconItem[] = [
  // Redes Sociais
  { id: "instagram", name: "Instagram", category: "social", keywords: ["instagram", "insta", "ig", "foto", "stories", "rede social"] },
  { id: "whatsapp", name: "WhatsApp", category: "social", keywords: ["whatsapp", "whats", "wpp", "conversa", "mensagem", "zap"] },
  { id: "tiktok", name: "TikTok", category: "social", keywords: ["tiktok", "tik-tok", "video", "danca", "musica"] },
  { id: "facebook", name: "Facebook", category: "social", keywords: ["facebook", "face", "fb", "rede social"] },
  { id: "youtube", name: "YouTube", category: "social", keywords: ["youtube", "yt", "video", "canal", "assistir"] },
  { id: "twitter", name: "X / Twitter", category: "social", keywords: ["twitter", "x", "tweet", "post"] },
  { id: "linkedin", name: "LinkedIn", category: "social", keywords: ["linkedin", "curriculo", "trabalho", "profissional"] },
  { id: "telegram", name: "Telegram", category: "social", keywords: ["telegram", "canal", "grupo", "mensagem"] },
  { id: "spotify", name: "Spotify", category: "social", keywords: ["spotify", "musica", "podcast", "playlist"] },
  { id: "pinterest", name: "Pinterest", category: "social", keywords: ["pinterest", "fotos", "ideias", "inspiracao"] },
  { id: "threads", name: "Threads", category: "social", keywords: ["threads", "instagram", "texto"] },
  
  // Contato & Negócios
  { id: "phone", name: "Telefone / Ligar", category: "contact", keywords: ["telefone", "phone", "ligar", "celular", "contato", "call"] },
  { id: "mail", name: "E-mail", category: "contact", keywords: ["email", "mail", "mensagem", "carta", "contato"] },
  { id: "site", name: "Site / Link", category: "contact", keywords: ["site", "globe", "link", "web", "pagina", "url"] },
  { id: "map-pin", name: "Localização / Endereço", category: "contact", keywords: ["localizacao", "map-pin", "endereco", "mapa", "como chegar", "onde estamos"] },
  { id: "schedule", name: "Agenda / Agendamento", category: "contact", keywords: ["agenda", "schedule", "calendario", "calendar", "agendar", "horario"] },
  { id: "message-circle", name: "Mensagem", category: "contact", keywords: ["mensagem", "chat", "message-circle", "conversa", "fale conosco"] },
  { id: "wifi", name: "WiFi", category: "contact", keywords: ["wifi", "internet", "rede", "conexao", "senha"] },
  { id: "pix", name: "Pix", category: "contact", keywords: ["pix", "chave", "pagamento", "qr code", "transferencia"] },

  // E-commerce & Vendas
  { id: "shopping-cart", name: "Carrinho de Compras", category: "commerce", keywords: ["carrinho", "shopping-cart", "comprar", "loja", "checkout", "pedidos"] },
  { id: "store", name: "Loja / Catálogo", category: "commerce", keywords: ["loja", "store", "catalogo", "produtos", "vitrine", "shop"] },
  { id: "credit-card", name: "Cartão / Pagamento", category: "commerce", keywords: ["cartao", "credit-card", "pagamento", "checkout", "debito", "credito"] },
  { id: "dollar-sign", name: "Preços / Orçamento", category: "commerce", keywords: ["dinheiro", "dollar-sign", "preco", "orcamento", "tabela"] },
  { id: "tag", name: "Cupom / Promoção", category: "commerce", keywords: ["tag", "cupom", "promocao", "desconto", "oferta"] },
  { id: "gift", name: "Presente / Brinde", category: "commerce", keywords: ["presente", "gift", "brinde", "bonus", "fidelidade"] },

  // Ações & Destaque
  { id: "star", name: "Avaliação / Estrela", category: "actions", keywords: ["estrela", "star", "google", "avaliacao", "depoimentos", "nota"] },
  { id: "zap", name: "Raio / Personalizado", category: "actions", keywords: ["raio", "zap", "personalizado", "destaque", "rapido", "energia"] },
  { id: "sparkles", name: "Brilho / Novidade", category: "actions", keywords: ["brilho", "sparkles", "novidade", "especial", "vip", "magia"] },
  { id: "flame", name: "Fogo / Em Alta", category: "actions", keywords: ["fogo", "flame", "alta", "quente", "mais vendido", "tendencia"] },
  { id: "heart", name: "Coração / Favorito", category: "actions", keywords: ["coracao", "heart", "amor", "favorito", "curtir", "apoio"] },
  { id: "award", name: "Troféu / Conquista", category: "actions", keywords: ["trofeu", "award", "conquista", "certificado", "premio"] },
  { id: "shield", name: "Garantia / Segurança", category: "actions", keywords: ["seguranca", "shield", "garantia", "protecao", "confiavel"] },

  // Geral
  { id: "camera", name: "Fotos / Galeria", category: "general", keywords: ["camera", "foto", "galeria", "portfolio"] },
  { id: "video", name: "Vídeos", category: "general", keywords: ["video", "filme", "camera", "gravacao"] },
  { id: "music", name: "Música / Áudio", category: "general", keywords: ["musica", "music", "som", "audio", "faixa"] },
  { id: "user", name: "Sobre Mim / Perfil", category: "general", keywords: ["user", "usuario", "perfil", "sobre mim", "bio"] },
  { id: "clock", name: "Horário de Funcionamento", category: "general", keywords: ["relogio", "clock", "horario", "funcionamento", "aberto"] },
  { id: "file-text", name: "Documento / PDF", category: "general", keywords: ["documento", "file-text", "pdf", "termo", "contrato", "menu"] },
  { id: "help-circle", name: "Dúvidas / FAQ", category: "general", keywords: ["duvidas", "faq", "help-circle", "perguntas", "suporte"] },
];

/**
 * Normalizes an icon name to match Lucide PascalCase format or brand identifiers.
 */
function normalizeIconName(name: string): string {
  if (!name) return "";
  const cleaned = name.trim().toLowerCase().replace(/[_-]/g, "");
  return cleaned;
}

/**
 * Resolves the appropriate Icon React component from type, icon name, or fallback.
 */
export function resolveBioIconComponent(type?: string, iconName?: string): React.ElementType {
  const query = (iconName || type || "").trim();
  const lowerQuery = query.toLowerCase();

  // 1. Check brand icons directly
  if (BRAND_ICONS[lowerQuery]) {
    return BRAND_ICONS[lowerQuery];
  }

  // 2. Check aliases / synonyms
  if (ICON_ALIASES[lowerQuery]) {
    const alias = ICON_ALIASES[lowerQuery];
    if (typeof alias !== "string") return alias;
    if (BRAND_ICONS[alias.toLowerCase()]) return BRAND_ICONS[alias.toLowerCase()];
    if ((LucideIcons as any)[alias]) return (LucideIcons as any)[alias];
  }

  // 3. Check direct Lucide matching (exact match, PascalCase, or case-insensitive search)
  if (query && (LucideIcons as any)[query]) {
    return (LucideIcons as any)[query];
  }

  // Convert kebab-case or snake_case to PascalCase (e.g. "shopping-cart" -> "ShoppingCart")
  const pascalCase = query
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");

  if (pascalCase && (LucideIcons as any)[pascalCase]) {
    return (LucideIcons as any)[pascalCase];
  }

  // Try case-insensitive matching across all Lucide export keys
  const lucideKeys = Object.keys(LucideIcons);
  const normalizedQuery = normalizeIconName(query);
  const matchedKey = lucideKeys.find(
    (k) => normalizeIconName(k) === normalizedQuery
  );
  if (matchedKey && (LucideIcons as any)[matchedKey]) {
    return (LucideIcons as any)[matchedKey];
  }

  // 4. Fallback based on button type
  if (type) {
    const lowerType = type.toLowerCase();
    if (BRAND_ICONS[lowerType]) return BRAND_ICONS[lowerType];
    if (ICON_ALIASES[lowerType]) {
      const alias = ICON_ALIASES[lowerType];
      if (typeof alias !== "string") return alias;
      if ((LucideIcons as any)[alias]) return (LucideIcons as any)[alias];
    }
  }

  // 5. Ultimate fallback
  return Zap;
}

export const BRAND_COLORS: Record<string, string> = {
  // Social Brands
  instagram: "#E1306C",
  brandinstagramicon: "#E1306C",
  insta: "#E1306C",
  ig: "#E1306C",
  whatsapp: "#25D366",
  brandwhatsappicon: "#25D366",
  whats: "#25D366",
  wpp: "#25D366",
  tiktok: "#00f2fe",
  brandtiktokicon: "#00f2fe",
  facebook: "#1877F2",
  brandfacebookicon: "#1877F2",
  face: "#1877F2",
  fb: "#1877F2",
  youtube: "#FF0000",
  brandyoutubeicon: "#FF0000",
  yt: "#FF0000",
  twitter: "#1DA1F2",
  brandtwittericon: "#1DA1F2",
  x: "#1DA1F2",
  linkedin: "#0A66C2",
  brandlinkedinicon: "#0A66C2",
  telegram: "#26A5E4",
  brandtelegramicon: "#26A5E4",
  spotify: "#1DB954",
  brandspotifyicon: "#1DB954",
  pinterest: "#E60023",
  brandpinteresticon: "#E60023",
  threads: "#18181b",
  brandthreadsicon: "#18181b",
  pix: "#32BCAD",
  brandpixicon: "#32BCAD",
  google: "#4285F4",
  google_business: "#4285F4",
  googlebusiness: "#4285F4",
  google_review: "#4285F4",
  googlereview: "#4285F4",
  brandgoogleicon: "#4285F4",

  // Contacts & Actions
  schedule: "#8B5CF6",
  phone: "#10B981",
  email: "#F59E0B",
  mail: "#F59E0B",
  quote: "#6366F1",
  site: "#3B82F6",
  custom: "#3B82F6",
  "map-pin": "#EF4444",
  mappin: "#EF4444",
  "message-circle": "#25D366",
  messagecircle: "#25D366",
  wifi: "#06B6D4",

  // E-commerce & General
  "shopping-cart": "#F59E0B",
  shoppingcart: "#F59E0B",
  store: "#8B5CF6",
  "credit-card": "#10B981",
  creditcard: "#10B981",
  "dollar-sign": "#10B981",
  dollarsign: "#10B981",
  tag: "#EF4444",
  gift: "#EC4899",
  star: "#F59E0B",
  heart: "#EF4444",
  thumbsup: "#3B82F6",
  zap: "#8B5CF6",
  sparkles: "#A855F7",
  flame: "#F97316",
  trophy: "#F59E0B",
  award: "#EAB308",
  camera: "#EC4899",
  video: "#EF4444",
  music: "#00F2FE",
  user: "#6366F1",
  filetext: "#64748B",
  shield: "#10B981",
  bell: "#F59E0B",
};

export { safeRgba } from "@/lib/bioflow/colorUtils";

interface BioIconProps {
  type?: string;
  icon?: string;
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
  colored?: boolean;
  color?: string;
}

export function BioIcon({ type, icon, className, style, size, colored, color }: BioIconProps) {
  const IconComponent = resolveBioIconComponent(type, icon);
  
  let targetColor = color;
  if (!targetColor && colored) {
    const rawIconKey = (icon || "").toLowerCase().trim();
    const cleanIconKey = rawIconKey.replace(/[-_\s]+/g, "");
    const rawTypeKey = (type || "").toLowerCase().trim();
    const cleanTypeKey = rawTypeKey.replace(/[-_\s]+/g, "");
    targetColor =
      BRAND_COLORS[rawIconKey] ||
      BRAND_COLORS[cleanIconKey] ||
      BRAND_COLORS[rawTypeKey] ||
      BRAND_COLORS[cleanTypeKey] ||
      "#7c3aed";
  }

  const customStyle: React.CSSProperties = {
    ...(size ? { width: size, height: size } : {}),
    ...(targetColor ? { color: targetColor } : {}),
    ...style,
  };

  return <IconComponent className={className} style={customStyle} />;
}
