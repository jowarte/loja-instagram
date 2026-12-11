// BioFlow — Tipos e Template Padrão da Landing Page de Vendas

export type LandingBlockType =
  | "hero"
  | "video"
  | "image"
  | "html"
  | "impact"
  | "features"
  | "examples"
  | "fidelity"
  | "plans"
  | "analytics"
  | "faq"
  | "cta"
  | "customText"
  | "gallery"
  | "referral"
  | "testimonials"
  | "countdown"
  | "leadForm"
  | "whatsappFloat"
  | "columns"
  | "beforeAfter"
  | "logos"
  | "statsCounter"
  | "timeline"
  | "comparisonTable"
  | "guarantee";

// ─── Novos blocos do construtor (somente ferramenta de edição) ───
export interface BeforeAfterBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  beforeLabel?: string;
  afterLabel?: string;
  beforeTitle?: string;
  afterTitle?: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  beforeItems?: string[];
  afterItems?: string[];
}

export interface LogosBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  items?: { name: string; logoUrl?: string; tag?: string }[];
}

export interface StatsCounterBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  items?: { value: string; label: string; sublabel?: string }[];
}

export interface TimelineBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  items?: { step: string; title: string; desc: string }[];
}

export interface ComparisonTableBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  usLabel?: string;
  themLabel?: string;
  rows?: { feature: string; us: boolean | string; them: boolean | string }[];
}

export interface GuaranteeBlockData {
  badge?: string;
  days?: number;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  bullets?: string[];
  buttonText?: string;
  buttonUrl?: string;
}
export interface TestimonialsBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  items?: { name: string; role?: string; text: string; rating?: number; avatarUrl?: string }[];
}

export interface CountdownBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  mode?: "fixed" | "evergreen"; // fixed = data/hora definida | evergreen = tempo individual por visitante
  targetDate?: string; // datetime-local (YYYY-MM-DDTHH:mm)
  evergreenMinutes?: number;
  expiredText?: string;
  buttonText?: string;
  buttonUrl?: string;
}

export interface LeadFormBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  buttonText?: string;
  submitMode?: "whatsapp" | "webhook" | "both";
  whatsappNumber?: string;
  webhookUrl?: string;
  successMessage?: string;
  showEmail?: boolean;
  showMessage?: boolean;
}

export interface WhatsAppFloatBlockData {
  phone?: string;
  message?: string;
  label?: string;
  position?: "right" | "left";
  color?: string;
  showLabel?: boolean;
  pulse?: boolean;
  appendRef?: boolean;
}

export interface ColumnsBlockData {
  badge?: string;
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  columns?: 2 | 3 | 4;
  items?: {
    icon?: string;
    imageUrl?: string;
    title: string;
    text: string;
    buttonText?: string;
    buttonUrl?: string;
  }[];
}

export interface VideoBlockData {
  badge?: string;
  title?: string;
  subtitle?: string;
  videoType: "upload" | "url" | "embed"; // upload do PC, URL (YouTube/Vimeo/mp4) ou Embed HTML
  videoUrl?: string; // URL do arquivo ou YouTube
  embedHtml?: string; // Código iframe ou script externo (VTurb, PandaVideo, etc.)
  format: "mobile" | "landscape" | "square"; // "mobile" = 9:16 vertical, "landscape" = 16:9 cinema
  showPhoneFrame: boolean; // Renderiza dentro de moldura 3D de celular
  phoneColor?: "black" | "silver" | "gold" | "purple";
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
  controls: boolean;
  buttonText?: string;
  buttonUrl?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  buttonPulse?: boolean;
  bgColor?: string;
  textColor?: string;
  caption?: string;
}

export interface GalleryBlockData {
  badge?: string;
  title?: string;
  subtitle?: string;
  images: { url: string; caption?: string }[];
  columns?: 1 | 2 | 3 | 4;
  theme?: "light" | "dark";
  bgColor?: string;
}

export interface BlockTextStyle {
  color?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
  offset?: { x: number; y: number };
}

export interface ImageBlockData {
  badge?: string;
  badgeStyle?: BlockTextStyle;
  title?: string;
  titleStyle?: BlockTextStyle;
  subtitle?: string;
  subtitleStyle?: BlockTextStyle;
  imageUrl?: string;
  extraImages?: string[];
  mediaWidth?: number;
  align?: "left" | "center" | "right";
  buttonText?: string;
  buttonTextStyle?: BlockTextStyle;
  buttonUrl?: string;
  bgColor?: string;
  textColor?: string;
}

export interface HtmlBlockData {
  title?: string;
  subtitle?: string;
  badge?: string;
  htmlCode: string;
  containerWidth: "narrow" | "default" | "wide" | "full";
  bgColor?: string;
  embedUrl?: string;
  embedHeight?: string;
  titleColor?: string;
  textColor?: string;
  theme?: "light" | "dark";
  titleStyle?: any;
  subtitleStyle?: any;
  badgeStyle?: any;
}

export interface HeroBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
  primaryCtaText?: string;
  primaryCtaUrl?: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  socialProofText?: string;
  mediaType?: "image" | "video"; // Suporte a imagem ou vídeo direto no mockup
  heroImageUrl?: string;
  videoType?: "upload" | "url" | "embed";
  videoUrl?: string;
  embedHtml?: string;
  phoneColor?: "black" | "silver" | "gold" | "purple";
  showPhoneFrame?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
}

export interface ImpactBlockData {
  title?: string;
  highlightTitle?: string;
  question?: string;
  description?: string;
  pills?: { label: string; color: string }[];
}

export interface FeaturesBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
  items?: { icon: string; title: string; desc: string; color: string }[];
  imageUrl?: string;
  extraImages?: string[];
  theme?: "light" | "dark";
  columns?: 1 | 2;
  bgColor?: string;
}

export interface ExamplesBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
  cards?: { title: string; category: string; imageUrl: string; color: string }[];
}

export interface FidelityBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
  imageUrl?: string;
  items?: { title: string; desc: string }[];
}

export interface ReferralBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
  calloutTitle?: string;
  calloutText?: string;
  ctaText?: string;
  ctaUrl?: string;
  theme?: "light" | "dark";
  visualMode?: "illustration" | "image";
  imageUrl?: string;
  steps?: {
    icon: string;
    stepLabel?: string;
    title: string;
    desc: string;
    color: string;
  }[];
}

export interface PlansBlockData {
  badge?: string;
  title?: string;
  highlightTitle?: string;
  description?: string;
}

export interface AnalyticsBlockData {
  title?: string;
  highlightTitle?: string;
  description?: string;
  imageUrl?: string;
}

export interface FaqBlockData {
  badge?: string;
  title?: string;
  description?: string;
  items?: { question: string; answer: string }[];
}

export interface CtaBlockData {
  title?: string;
  highlightTitle?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
  icon?: string;
}

export interface CustomTextBlockData {
  badge?: string;
  title?: string;
  content?: string;
  align?: "left" | "center" | "right";
  buttonText?: string;
  buttonUrl?: string;
  bgColor?: string;
}

export interface BaseBlockData {
  paddingTop?: number;
  paddingBottom?: number;
  minHeight?: number;
  bgColor?: string;
  containerWidth?: "narrow" | "default" | "wide" | "full";
}

export interface LandingBlock {
  id: string;
  type: LandingBlockType;
  visible: boolean;
  data: any;
}

export interface NavLinkItem {
  id: string;
  label: string;
  url: string;
  isExternal?: boolean;
}

export interface NavCtaButton {
  visible: boolean;
  text: string;
  url: string;
  bgColor?: string;
  textColor?: string;
  variant?: "solid" | "outline" | "gradient";
}

export interface NavbarConfig {
  logoType: "icon" | "image" | "text";
  logoUrl?: string;
  logoText: string;
  logoHeight?: number;
  logoLink?: string;
  links: NavLinkItem[];
  primaryCta: NavCtaButton;
  secondaryCta: {
    visible: boolean;
    text: string;
    url: string;
  };
  style: {
    theme: "glass" | "white" | "dark" | "transparent";
    sticky: boolean;
    maxWidth?: "default" | "wide" | "full";
    borderBottom?: boolean;
  };
}

export const DEFAULT_NAVBAR_CONFIG: NavbarConfig = {
  logoType: "icon",
  logoText: "Bio Flow",
  logoUrl: "",
  logoHeight: 32,
  logoLink: "/",
  links: [
    { id: "link-1", label: "Funcionalidades", url: "#features" },
    { id: "link-2", label: "Fidelidade", url: "#fidelidade" },
    { id: "link-3", label: "Planos", url: "#planos" },
    { id: "link-4", label: "Exemplos", url: "#exemplos" },
  ],
  primaryCta: {
    visible: true,
    text: "CRIAR MEU MINI-SITE",
    url: "/biosite/criar",
    bgColor: "#ec4899",
    textColor: "#ffffff",
    variant: "gradient",
  },
  secondaryCta: {
    visible: true,
    text: "Entrar",
    url: "/login",
  },
  style: {
    theme: "glass",
    sticky: true,
    maxWidth: "default",
    borderBottom: true,
  },
};

export interface BioLandingPageData {
  id: string;
  title: string;
  blocks: LandingBlock[];
  navbarConfig?: NavbarConfig;
  customCss?: string;
  customJs?: string;
}

// ─── Template Inicial Padrão da Landing Page ────────────────────
export const DEFAULT_LANDING_BLOCKS: LandingBlock[] = [
  {
    id: "block-hero",
    type: "hero",
    visible: true,
    data: {
      badge: "Novo Sistema de Fidelidade",
      title: "Sua agenda não está vazia por falta de cliente.",
      highlightTitle: "Está vazia porque ela desistiu de esperar resposta.",
      description: "Crie seu site profissional, capture leads, venda produtos e fidelize clientes com um sistema de recompensas automatizado. Tudo pronto em menos de 5 minutos.",
      primaryCtaText: "CRIAR MEU MINI-SITE COM AGENDA E CLUBE",
      primaryCtaUrl: "/biosite/criar",
      secondaryCtaText: "Ver Exemplos",
      secondaryCtaUrl: "#exemplos",
      socialProofText: "Mais de 10.000 criadores ativos",
      mediaType: "image",
      heroImageUrl: "/api/media/file/hero_mockup.jpg",
      videoType: "url",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      phoneColor: "black",
      showPhoneFrame: true,
      autoplay: false,
      loop: true,
      muted: true,
      controls: true,
    } as HeroBlockData,
  },
  {
    id: "block-questions-automation",
    type: "features",
    visible: true,
    data: {
      theme: "light",
      columns: 1,
      badge: "Diagnóstico de Automação",
      title: "A sua agenda atual",
      highlightTitle: "faz tudo isso por você?",
      description: "Compare o seu link na bio atual com o poder de um sistema completo e automatizado para o seu negócio:",
      imageUrl: "/nail_salon_automation.jpg",
      mediaWidth: 520,
      mediaAlign: "center",
      items: [
        {
          icon: "Clock",
          title: "1. A sua agenda marca sozinha 2h da manhã sem você acordar?",
          desc: "Receba novos agendamentos no piloto automático enquanto dorme, com confirmação e lembretes instantâneos no WhatsApp da cliente.",
          color: "fuchsia",
        },
        {
          icon: "Gift",
          title: "2. Ela libera bônus grátis sozinha quando a cliente faz 5 unhas?",
          desc: "Fidelize suas clientes no automático: a cada 5 serviços concluídos, o sistema gera o benefício e notifica a cliente sem você calcular nada.",
          color: "violet",
        },
        {
          icon: "Smartphone",
          title: "3. Ela aparece na sua bio como mini-site profissional ou é só um link pro WhatsApp?",
          desc: "Transforme o perfil do seu Instagram em uma vitrine de alto padrão com serviços, tabela, fotos, localização e pagamento via Pix.",
          color: "amber",
        },
        {
          icon: "Users",
          title: "4. Ela traz cliente nova pra você sozinha?",
          desc: "Quando sua cliente indica uma amiga e a amiga faz a unha, sua cliente ganha bônus automático pro próximo serviço!",
          color: "emerald",
        },
      ],
    } as FeaturesBlockData,
  },
  {
    id: "block-impact",
    type: "impact",
    visible: true,
    data: {
      title: "Sua página profissional pronta em",
      highlightTitle: "menos de 5 minutos.",
      question: "98% das pessoas que visitam o seu Instagram vão embora sem comprar nada se o seu link na bio for desorganizado?",
      description: "O Instagram serve para atrair, mas quem converte o seguidor em cliente real é o seu link na bio. O problema é que a maioria usa links amadores ou perdidos. Com o ecossistema do Bio Flow, você transforma seu perfil em um mini-site completo — com agendamento, catálogo, mapa, Pix e ainda acopla um programa de fidelidade digital para o cliente nunca mais sumir!",
      pills: [
        { label: "Agendamento Online", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
        { label: "Catálogo de Produtos", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
        { label: "Localização & Mapa", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
        { label: "Pagamento via Pix", color: "text-teal-400 bg-teal-500/10 border-teal-500/20" },
        { label: "Fidelidade Digital", color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20" },
      ],
    } as ImpactBlockData,
  },
  {
    id: "block-features",
    type: "features",
    visible: true,
    data: {
      badge: "Experiência de Alta Conversão",
      title: "A Experiência do Usuário (UX)",
      highlightTitle: "decide a venda.",
      description: "Páginas de link na bio confusas ou lentas fazem o usuário desistir em segundos. Ter botões editáveis, agendamento embutido e ferramentas visuais (como fotos 360°, mapa do Google e QR Code Pix) reduz o atrito e aumenta drasticamente a conversão.",
      imageUrl: "/api/media/file/ux_conversion.jpg",
      items: [
        { icon: "MousePointerClick", title: "Botões Editáveis", desc: "Personalize textos, links e cores dos botões para guiar o visitante sem fricção.", color: "fuchsia" },
        { icon: "Calendar", title: "Agendamento Embutido", desc: "Seu cliente agenda horários diretamente na bio em poucos segundos.", color: "cyan" },
        { icon: "MapPin", title: "Mapa & Fotos 360°", desc: "Localização precisa com rotas e experiência visual interativa do seu espaço.", color: "emerald" },
        { icon: "QrCode", title: "QR Code Pix Instantâneo", desc: "Gere cobrança com Pix copia e cola e QR code para fechar vendas no ato.", color: "teal" },
      ],
    } as FeaturesBlockData,
  },
  {
    id: "block-referral",
    type: "referral",
    visible: true,
    data: {
      badge: "Máquina de Indicação Automática (Indique & Ganhe)",
      title: "Transforme cada cliente em um",
      highlightTitle: "divulgador fiel do seu negócio.",
      description: "Chega de depender apenas de anúncios caros para atrair clientes novos. Com o Link de Indicação Inteligente do Bio Flow, seu próprio cliente compartilha o link exclusivo dele no WhatsApp para amigos — e o sistema só libera o bônus quando a pessoa indicada agenda e você realmente faz o serviço!",
      calloutTitle: "Regra Anti-Fraude: Você só premia quando o dinheiro entra no caixa!",
      calloutText: "Ninguém ganha bônus apenas por clicar ou se cadastrar. O indicador só desbloqueia a recompensa depois que o amigo indicado comparece e você confirma o serviço realizado.",
      ctaText: "QUERO ATIVAR O LINK DE INDICAÇÃO NO MEU BIO SITE",
      ctaUrl: "/biosite/criar",
      theme: "dark",
      visualMode: "illustration",
      steps: [
        {
          icon: "Share2",
          stepLabel: "PASSO 01",
          title: "Seu cliente compartilha o Link Único",
          desc: "Dentro do seu Bio Site, o cliente pega o link exclusivo dele e envia com 1 toque no WhatsApp para amigos e familiares.",
          color: "fuchsia",
        },
        {
          icon: "Calendar",
          stepLabel: "PASSO 02",
          title: "O amigo indicado agenda o serviço",
          desc: "A pessoa indicada abre seu mini-site pelo link do amigo, escolhe o horário na agenda e já fica vinculada a quem indicou.",
          color: "cyan",
        },
        {
          icon: "ShieldCheck",
          stepLabel: "PASSO 03",
          title: "Você realiza o serviço no estabelecimento",
          desc: "O novo cliente comparece, faz o serviço e paga você normalmente. Você dá o check de 'Serviço Concluído' no painel.",
          color: "emerald",
        },
        {
          icon: "Gift",
          stepLabel: "PASSO 04",
          title: "Bônus liberado automaticamente!",
          desc: "Na mesma hora, quem indicou recebe um aviso automático de que ganhou o bônus ou desconto para voltar na próxima semana!",
          color: "amber",
        },
      ],
    } as ReferralBlockData,
  },
  {
    id: "block-examples",
    type: "examples",
    visible: true,
    data: {
      badge: "Exemplos reais",
      title: "Serve pro",
      highlightTitle: "seu negócio também.",
      description: "De barbearia a consultório, cada mini-site é único como sua marca.",
      cards: [
        { title: "Barbearia Moderna", category: "Serviços", imageUrl: "/api/media/file/template_mockup_barber.jpg", color: "fuchsia" },
        { title: "Pet Shop & Banho", category: "Pet Care", imageUrl: "/api/media/file/template_mockup_petshop.jpg", color: "emerald" },
        { title: "Clínica de Estética", category: "Saúde & Beleza", imageUrl: "/api/media/file/template_mockup_clinic.jpg", color: "blue" },
      ],
    } as ExamplesBlockData,
  },
  {
    id: "block-fidelity",
    type: "fidelity",
    visible: true,
    data: {
      badge: "CRM & Fidelidade",
      title: "Faça seus clientes voltarem",
      highlightTitle: "sempre.",
      description: "Diga adeus às antigas formas de fidelizar. Crie um programa de recompensas e um CRM poderoso totalmente integrados ao seu link na bio.",
      imageUrl: "/api/media/file/feature_fidelity.jpg",
      items: [
        { title: "Selos, Cashback ou Pontos", desc: "Escolha a mecânica que mais combina com seu negócio." },
        { title: "Dossiê do Cliente (CRM)", desc: "Saiba o LTV, ticket médio e visitas de cada pessoa." },
        { title: "Check-in por QR Code", desc: "O cliente escaneia com a câmera e marca o ponto na hora." },
      ],
    } as FidelityBlockData,
  },
  {
    id: "block-plans",
    type: "plans",
    visible: true,
    data: {
      badge: "Planos & Preços",
      title: "Escolha o plano ideal para o",
      highlightTitle: "seu negócio.",
      description: "Comece grátis e faça upgrade quando precisar. Sem contratos.",
    } as PlansBlockData,
  },
  {
    id: "block-analytics",
    type: "analytics",
    visible: true,
    data: {
      title: "Saiba de onde vem",
      highlightTitle: "cada clique.",
      description: "Métricas detalhadas em tempo real. Descubra quais botões geram mais vendas e entenda o comportamento da sua audiência.",
      imageUrl: "/api/media/file/feature_analytics.jpg",
    } as AnalyticsBlockData,
  },
  {
    id: "block-cta",
    type: "cta",
    visible: true,
    data: {
      title: "Pronto para ter um",
      highlightTitle: "sistema completo de vendas?",
      description: "Junte-se a milhares de empreendedores que já automatizaram suas vendas e fidelizaram clientes.",
      buttonText: "CRIAR MEU MINI-SITE COM AGENDA E CLUBE",
      buttonUrl: "/biosite/criar",
      icon: "Zap",
    } as CtaBlockData,
  },
];
