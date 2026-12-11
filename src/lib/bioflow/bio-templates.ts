// BioFlow — Templates prontos para mini-sites
import type { BioButton, CatalogGroup, CatalogItem } from "./types";

export interface BioSiteTemplate {
  thumbnailUrl?: string;
  id: string;
  name: string;
  category: string;
  description: string;
  primaryColor: string;
  textColor: string;
  bgColor: string;
  font: string;
  logoShape: "circle" | "square";
  templateType?: "buttons" | "store";
  slogan?: string;
  storeSettings?: Record<string, any>;
  buttons: Omit<BioButton, "id">[];
  catalogGroups?: Omit<CatalogGroup, "id">[];
}

// ─── Helpers ────────────────────────────────────────────────────
function btn(
  type: BioButton["type"],
  label: string,
  display: BioButton["display"] = "full",
  opts?: Partial<BioButton>
): Omit<BioButton, "id"> {
  return { type, label, url: "", display, pulse: false, visible: true, order: 0, ...opts };
}

// ─── Categorias ─────────────────────────────────────────────────
export const TEMPLATE_CATEGORIES = [
  "Todos",
  "Beleza",
  "Comida",
  "Auto",
  "Saúde",
  "Pets",
  "Serviços",
  "Moda",
  "Música",
  "Marketing",
  "Página pessoal",
] as const;

export type TemplateCategory = typeof TEMPLATE_CATEGORIES[number];

// ─── Templates ──────────────────────────────────────────────────
export const BIO_TEMPLATES: BioSiteTemplate[] = [
  // ━━━ BELEZA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "beleza-esmalteria",
    name: "Esmalteria",
    category: "Beleza",
    thumbnailUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&q=80",
    description: "Para esmalterias, nail designers e manicures",
    primaryColor: "#E91E8C",
    textColor: "#FFFFFF",
    bgColor: "#1a0a12",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "full", { pulse: true }),
      btn("whatsapp", "WhatsApp", "full"),
      btn("schedule", "Agendar horário", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },
  {
    id: "beleza-salao",
    name: "Salão de Beleza",
    category: "Beleza",
    thumbnailUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&q=80",
    description: "Para salões, cabeleireiros e hair stylists",
    primaryColor: "#D4A574",
    textColor: "#FFFFFF",
    bgColor: "#1C1210",
    font: "Playfair Display",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("facebook", "Facebook", "icon"),
      btn("whatsapp", "Agende pelo WhatsApp", "full", { pulse: true }),
      btn("schedule", "Agendar online", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },
  {
    id: "beleza-barbearia",
    name: "Barbearia",
    category: "Beleza",
    thumbnailUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&q=80",
    description: "Para barbearias e barber shops",
    primaryColor: "#C8A96E",
    textColor: "#FFFFFF",
    bgColor: "#0D0D0D",
    font: "Space Grotesk",
    logoShape: "square",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("whatsapp", "Agendar via WhatsApp", "full", { pulse: true }),
      btn("schedule", "Reservar horário", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("site", "Nosso site", "full"),
    ],
  },
  {
    id: "beleza-estetica",
    name: "Estética Facial",
    category: "Beleza",
    thumbnailUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&q=80",
    description: "Para clínicas de estética e skincare",
    primaryColor: "#9B7EC8",
    textColor: "#FFFFFF",
    bgColor: "#13101A",
    font: "Inter",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "full"),
      btn("whatsapp", "WhatsApp", "full"),
      btn("schedule", "Agendar consulta", "full", { pulse: true }),
      btn("site", "Conheça nossos tratamentos", "full"),
    ],
  },

  // ━━━ COMIDA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "comida-hamburgueria",
    name: "Hamburgueria",
    category: "Comida",
    thumbnailUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    description: "Para hamburguerias e burger joints",
    primaryColor: "#FF6B2C",
    textColor: "#FFFFFF",
    bgColor: "#1A0E08",
    font: "Space Grotesk",
    logoShape: "square",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("whatsapp", "Pedir pelo WhatsApp", "full", { pulse: true }),
      btn("site", "Cardápio online", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("phone", "Ligar", "icon"),
    ],
  },
  {
    id: "comida-pizzaria",
    name: "Pizzaria",
    category: "Comida",
    thumbnailUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    description: "Para pizzarias e delivery de pizza",
    primaryColor: "#D42B2B",
    textColor: "#FFFFFF",
    bgColor: "#150808",
    font: "Montserrat",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Pedir pelo WhatsApp", "full", { pulse: true }),
      btn("instagram", "Instagram", "icon"),
      btn("facebook", "Facebook", "icon"),
      btn("site", "Ver cardápio", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("phone", "Ligar e pedir", "full"),
    ],
  },
  {
    id: "comida-confeitaria",
    name: "Confeitaria",
    category: "Comida",
    thumbnailUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    description: "Para confeitarias, bolos e doces",
    primaryColor: "#E8A0BF",
    textColor: "#FFFFFF",
    bgColor: "#1A1015",
    font: "Playfair Display",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "full", { pulse: true }),
      btn("whatsapp", "Fazer encomenda", "full"),
      btn("site", "Catálogo de bolos", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },
  {
    id: "comida-restaurante",
    name: "Restaurante",
    category: "Comida",
    thumbnailUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    description: "Para restaurantes e bistrôs",
    primaryColor: "#8B6F4E",
    textColor: "#FFFFFF",
    bgColor: "#100D08",
    font: "Playfair Display",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Reservar mesa", "full", { pulse: true }),
      btn("instagram", "Instagram", "icon"),
      btn("site", "Ver cardápio", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("phone", "Ligar", "icon"),
    ],
  },

  // ━━━ AUTO ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "auto-oficina",
    name: "Oficina Mecânica",
    category: "Auto",
    thumbnailUrl: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&q=80",
    description: "Para oficinas, funilarias e revendas",
    primaryColor: "#2563EB",
    textColor: "#FFFFFF",
    bgColor: "#0A0E17",
    font: "Space Grotesk",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Chamar no WhatsApp", "full", { pulse: true }),
      btn("phone", "Ligar agora", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("instagram", "Instagram", "icon"),
      btn("facebook", "Facebook", "icon"),
    ],
  },
  {
    id: "auto-lavajato",
    name: "Lava Jato",
    category: "Auto",
    thumbnailUrl: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&q=80",
    description: "Para lava jatos e estéticas automotivas",
    primaryColor: "#0EA5E9",
    textColor: "#FFFFFF",
    bgColor: "#070E14",
    font: "Montserrat",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Agendar lavagem", "full", { pulse: true }),
      btn("instagram", "Instagram", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("phone", "Ligar", "icon"),
    ],
  },
  {
    id: "auto-funilaria",
    name: "Funilaria e Pintura",
    category: "Auto",
    thumbnailUrl: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&q=80",
    description: "Para funilarias, pinturas e martelinho de ouro",
    primaryColor: "#F59E0B",
    textColor: "#FFFFFF",
    bgColor: "#14110A",
    font: "Inter",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Solicitar orçamento", "full", { pulse: true }),
      btn("phone", "Ligar", "full"),
      btn("instagram", "Ver nossos trabalhos", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },

  // ━━━ SAÚDE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "saude-dentista",
    name: "Dentista",
    category: "Saúde",
    thumbnailUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80",
    description: "Para clínicas odontológicas e dentistas",
    primaryColor: "#06B6D4",
    textColor: "#FFFFFF",
    bgColor: "#071215",
    font: "Inter",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar consulta", "full", { pulse: true }),
      btn("instagram", "Instagram", "icon"),
      btn("schedule", "Marcar horário online", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("phone", "Ligar", "icon"),
    ],
  },
  {
    id: "saude-nutricionista",
    name: "Nutricionista",
    category: "Saúde",
    thumbnailUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80",
    description: "Para nutricionistas e consultórios de nutrição",
    primaryColor: "#22C55E",
    textColor: "#FFFFFF",
    bgColor: "#0A130D",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar consulta", "full", { pulse: true }),
      btn("instagram", "Dicas no Instagram", "full"),
      btn("schedule", "Marcar horário", "full"),
      btn("site", "Meus programas", "full"),
    ],
  },
  {
    id: "saude-psicologo",
    name: "Psicólogo",
    category: "Saúde",
    thumbnailUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80",
    description: "Para psicólogos e terapeutas",
    primaryColor: "#8B5CF6",
    textColor: "#FFFFFF",
    bgColor: "#0F0B18",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar sessão", "full", { pulse: true }),
      btn("instagram", "Instagram", "icon"),
      btn("schedule", "Marcar horário online", "full"),
      btn("email", "Contato por e-mail", "full"),
    ],
  },
  {
    id: "saude-personal",
    name: "Personal Trainer",
    category: "Saúde",
    thumbnailUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&q=80",
    description: "Para personal trainers e academias",
    primaryColor: "#EF4444",
    textColor: "#FFFFFF",
    bgColor: "#140A0A",
    font: "Space Grotesk",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Montar meu treino", "full", { pulse: true }),
      btn("instagram", "Treinos no Instagram", "full"),
      btn("youtube", "YouTube", "icon"),
      btn("site", "Planos e preços", "full"),
    ],
  },

  // ━━━ PETS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "pets-petshop",
    name: "Pet Shop",
    category: "Pets",
    thumbnailUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=80",
    description: "Para pet shops e banho e tosa",
    primaryColor: "#F59E0B",
    textColor: "#FFFFFF",
    bgColor: "#14120A",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar banho e tosa", "full", { pulse: true }),
      btn("instagram", "Instagram", "full"),
      btn("schedule", "Agendar online", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },
  {
    id: "pets-veterinario",
    name: "Veterinário",
    category: "Pets",
    thumbnailUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=80",
    description: "Para clínicas veterinárias",
    primaryColor: "#10B981",
    textColor: "#FFFFFF",
    bgColor: "#0A1310",
    font: "Inter",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar consulta", "full", { pulse: true }),
      btn("phone", "Emergência - Ligar", "full"),
      btn("schedule", "Marcar horário", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("instagram", "Instagram", "icon"),
    ],
  },
  {
    id: "pets-dogwalker",
    name: "Dog Walker",
    category: "Pets",
    thumbnailUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&q=80",
    description: "Para dog walkers e passeadores de cães",
    primaryColor: "#84CC16",
    textColor: "#FFFFFF",
    bgColor: "#0D1208",
    font: "Montserrat",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Contratar passeio", "full", { pulse: true }),
      btn("instagram", "Fotos dos passeios", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },

  // ━━━ SERVIÇOS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "servicos-eletricista",
    name: "Eletricista",
    category: "Serviços",
    thumbnailUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&q=80",
    description: "Para eletricistas e técnicos elétricos",
    primaryColor: "#F97316",
    textColor: "#FFFFFF",
    bgColor: "#15100A",
    font: "Inter",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Solicitar orçamento", "full", { pulse: true }),
      btn("phone", "Ligar agora", "full"),
      btn("google_review", "Avaliar no Google", "full"),
      btn("instagram", "Instagram", "icon"),
    ],
  },
  {
    id: "servicos-encanador",
    name: "Encanador",
    category: "Serviços",
    thumbnailUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&q=80",
    description: "Para encanadores e bombeiros hidráulicos",
    primaryColor: "#3B82F6",
    textColor: "#FFFFFF",
    bgColor: "#0A0E15",
    font: "Inter",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Pedir orçamento", "full", { pulse: true }),
      btn("phone", "Ligar - Urgência", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },
  {
    id: "servicos-faxineira",
    name: "Diarista / Faxineira",
    category: "Serviços",
    thumbnailUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&q=80",
    description: "Para diaristas, faxineiras e limpeza",
    primaryColor: "#14B8A6",
    textColor: "#FFFFFF",
    bgColor: "#0A1412",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("whatsapp", "Agendar faxina", "full", { pulse: true }),
      btn("phone", "Ligar", "full"),
      btn("google_review", "Avaliar no Google", "full"),
    ],
  },

  // ━━━ MODA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "moda-loja",
    name: "Loja de Roupas",
    category: "Moda",
    thumbnailUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80",
    description: "Para lojas de roupas e boutiques",
    primaryColor: "#EC4899",
    textColor: "#FFFFFF",
    bgColor: "#140A10",
    font: "Playfair Display",
    logoShape: "square",
    buttons: [
      btn("instagram", "Novidades no Instagram", "full", { pulse: true }),
      btn("whatsapp", "Comprar pelo WhatsApp", "full"),
      btn("site", "Loja online", "full"),
      btn("tiktok", "TikTok", "icon"),
      btn("facebook", "Facebook", "icon"),
    ],
  },
  {
    id: "moda-brecho",
    name: "Brechó",
    category: "Moda",
    thumbnailUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80",
    description: "Para brechós e moda sustentável",
    primaryColor: "#A3E635",
    textColor: "#FFFFFF",
    bgColor: "#0F1208",
    font: "Space Grotesk",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Peças no Instagram", "full", { pulse: true }),
      btn("whatsapp", "Reservar peça", "full"),
      btn("site", "Catálogo completo", "full"),
    ],
  },
  {
    id: "moda-acessorios",
    name: "Acessórios",
    category: "Moda",
    thumbnailUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80",
    description: "Para lojas de acessórios, bijuterias e joias",
    primaryColor: "#D4AF37",
    textColor: "#FFFFFF",
    bgColor: "#141108",
    font: "Playfair Display",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "full", { pulse: true }),
      btn("whatsapp", "Comprar pelo WhatsApp", "full"),
      btn("site", "Catálogo", "full"),
      btn("tiktok", "TikTok", "icon"),
    ],
  },

  // ━━━ MÚSICA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "musica-dj",
    name: "DJ",
    category: "Música",
    thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80",
    description: "Para DJs e produtores musicais",
    primaryColor: "#A855F7",
    textColor: "#FFFFFF",
    bgColor: "#0E0818",
    font: "Space Grotesk",
    logoShape: "square",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("tiktok", "TikTok", "icon"),
      btn("youtube", "YouTube", "icon"),
      btn("whatsapp", "Contratar para evento", "full", { pulse: true }),
      btn("site", "Minhas mixagens", "full"),
    ],
  },
  {
    id: "musica-banda",
    name: "Banda / Cantor",
    category: "Música",
    thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80",
    description: "Para bandas, cantores e artistas musicais",
    primaryColor: "#F43F5E",
    textColor: "#FFFFFF",
    bgColor: "#150A0D",
    font: "Montserrat",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("youtube", "YouTube", "icon"),
      btn("tiktok", "TikTok", "icon"),
      btn("whatsapp", "Contratar show", "full", { pulse: true }),
      btn("site", "Agenda de shows", "full"),
    ],
  },

  // ━━━ MARKETING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "marketing-agencia",
    name: "Agência Digital",
    category: "Marketing",
    thumbnailUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80",
    description: "Para agências de marketing e publicidade",
    primaryColor: "#6366F1",
    textColor: "#FFFFFF",
    bgColor: "#0B0B18",
    font: "Inter",
    logoShape: "square",
    buttons: [
      btn("whatsapp", "Falar com um especialista", "full", { pulse: true }),
      btn("instagram", "Instagram", "icon"),
      btn("linkedin", "LinkedIn", "icon"),
      btn("site", "Nosso portfólio", "full"),
      btn("email", "Enviar e-mail", "full"),
    ],
  },
  {
    id: "marketing-fotografo",
    name: "Fotógrafo",
    category: "Marketing",
    thumbnailUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80",
    description: "Para fotógrafos e estúdios de fotografia",
    primaryColor: "#FBBF24",
    textColor: "#FFFFFF",
    bgColor: "#121008",
    font: "Playfair Display",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Portfólio no Instagram", "full", { pulse: true }),
      btn("whatsapp", "Solicitar orçamento", "full"),
      btn("site", "Meu portfólio", "full"),
      btn("email", "Contato", "icon"),
    ],
  },
  {
    id: "marketing-socialmedia",
    name: "Social Media",
    category: "Marketing",
    thumbnailUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80",
    description: "Para social media managers e freelancers",
    primaryColor: "#F472B6",
    textColor: "#FFFFFF",
    bgColor: "#150A12",
    font: "Poppins",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Meu Instagram", "full"),
      btn("whatsapp", "Contratar serviço", "full", { pulse: true }),
      btn("linkedin", "LinkedIn", "icon"),
      btn("site", "Meu portfólio", "full"),
    ],
  },

  // ━━━ PÁGINA PESSOAL ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "pessoal-portfolio",
    name: "Portfólio",
    category: "Página pessoal",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80",
    description: "Para freelancers e profissionais criativos",
    primaryColor: "#818CF8",
    textColor: "#FFFFFF",
    bgColor: "#0C0C16",
    font: "Space Grotesk",
    logoShape: "circle",
    buttons: [
      btn("site", "Meu portfólio", "full", { pulse: true }),
      btn("linkedin", "LinkedIn", "full"),
      btn("instagram", "Instagram", "icon"),
      btn("email", "Contato", "full"),
    ],
  },
  {
    id: "pessoal-curriculo",
    name: "Currículo Digital",
    category: "Página pessoal",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80",
    description: "Para profissionais em busca de oportunidades",
    primaryColor: "#0EA5E9",
    textColor: "#FFFFFF",
    bgColor: "#070D14",
    font: "Inter",
    logoShape: "circle",
    buttons: [
      btn("linkedin", "LinkedIn", "full", { pulse: true }),
      btn("email", "E-mail profissional", "full"),
      btn("site", "Meu currículo", "full"),
      btn("whatsapp", "WhatsApp", "icon"),
    ],
  },
  {
    id: "pessoal-creator",
    name: "Creator / Influencer",
    category: "Página pessoal",
    thumbnailUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80",
    description: "Para criadores de conteúdo e influencers",
    primaryColor: "#E11D48",
    textColor: "#FFFFFF",
    bgColor: "#150810",
    font: "Montserrat",
    logoShape: "circle",
    buttons: [
      btn("instagram", "Instagram", "icon"),
      btn("tiktok", "TikTok", "icon"),
      btn("youtube", "YouTube", "icon"),
      btn("twitter", "X / Twitter", "icon"),
      btn("whatsapp", "Parcerias e publis", "full", { pulse: true }),
      btn("email", "Contato comercial", "full"),
    ],
  },
];

export function getCategoryDefaults(category: string, businessName: string) {
  let catalogGroups: any[] = [];
  let services: any[] = [];

  const name = businessName || "Nosso Negócio";

  switch (category) {
    case "Beleza":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Nossos Serviços",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80",
              aspect: "square",
              title: "Manicure & Nail Art",
              description: "Unhas impecáveis e decoradas com acabamento de alta qualidade e durabilidade.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&q=80",
              aspect: "square",
              title: "Corte & Penteados",
              description: "Transformação capilar, hidratação profunda e penteados para festas ou eventos.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Corte de Cabelo Feminino/Masculino", duration: 45, price: 80.00 },
        { name: "Manicure & Pedicure Completa", duration: 60, price: 60.00 },
        { name: "Hidratação & Escova Capilar", duration: 40, price: 90.00 }
      ];
      break;

    case "Comida":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Mais Vendidos 🍔",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
              aspect: "square",
              title: "Burger Artesanal da Casa",
              description: "Pão brioche, blend premium de 150g, muito queijo cheddar, bacon crocante e molho secreto.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80",
              aspect: "square",
              title: "Pizza Gigante Especial",
              description: "Massa artesanal de fermentação lenta com recheio caprichado e borda recheada.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Reserva de Mesa (Salão)", duration: 120, price: 0.00 },
        { name: "Degustação de Menu Especial", duration: 90, price: 120.00 }
      ];
      break;

    case "Auto":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Serviços em Destaque",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&q=80",
              aspect: "square",
              title: "Estética Automotiva Completa",
              description: "Lavagem detalhada, higienização interna, polimento técnico e vitrificação de pintura.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80",
              aspect: "square",
              title: "Revisão Mecânica Preventiva",
              description: "Diagnóstico completo de motor, freios, suspensão e troca de óleo e filtros.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Lavagem Detalhada & Cera", duration: 90, price: 150.00 },
        { name: "Polimento Técnico & Proteção", duration: 180, price: 450.00 },
        { name: "Revisão Mecânica Geral", duration: 120, price: 120.00 }
      ];
      break;

    case "Saúde":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Especialidades",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600&q=80",
              aspect: "square",
              title: "Consulta Clínica Geral",
              description: "Atendimento humanizado, avaliação física completa e orientação terapêutica individual.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=600&q=80",
              aspect: "square",
              title: "Avaliação Fisioterápica",
              description: "Diagnóstico cinético-funcional para reabilitação física e prevenção de lesões corporais.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Consulta de Avaliação Inicial", duration: 60, price: 150.00 },
        { name: "Sessão de Tratamento/Terapia", duration: 50, price: 120.00 }
      ];
      break;

    case "Pets":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Tratamento para seu Pet 🐾",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
              aspect: "square",
              title: "Banho & Tosa Especial",
              description: "Utilizamos produtos premium, hidratação de pelos, corte de unhas e limpeza auricular.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80",
              aspect: "square",
              title: "Hotel & Creche Canina",
              description: "Área ampla para recreação monitorada, socialização e descanso confortável para seu cão.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Banho e Tosa Completa (Porte P/M)", duration: 90, price: 90.00 },
        { name: "Consulta Veterinária Preventiva", duration: 40, price: 140.00 },
        { name: "Hospedagem Diária (Pet Hotel)", duration: 1440, price: 120.00 }
      ];
      break;

    case "Moda":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Coleção de Estação",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80",
              aspect: "square",
              title: "Vestido Floral de Estação",
              description: "Leve e elegante para dias ensolarados. Disponível em várias estampas e tamanhos.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80",
              aspect: "square",
              title: "Jaqueta Casual Unissex",
              description: "O toque de estilo ideal para complementar qualquer look do dia a dia.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Consultoria de Imagem & Estilo", duration: 90, price: 200.00 },
        { name: "Atendimento Exclusivo com Personal Shopper", duration: 120, price: 150.00 }
      ];
      break;

    case "Música":
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Nossos Equipamentos & Aulas",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600&q=80",
              aspect: "square",
              title: "Aulas Práticas de Violão & Guitarra",
              description: "Do básico ao avançado com metodologia descomplicada, prática e material de apoio.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&q=80",
              aspect: "square",
              title: "Estúdio de Gravação & Ensaio",
              description: "Salas tratadas acusticamente e equipadas com aparelhos profissionais de ponta.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Aula Experimental Grátis", duration: 30, price: 0.00 },
        { name: "Hora de Ensaio no Estúdio", duration: 60, price: 65.00 },
        { name: "Sessão de Gravação & Mixagem", duration: 180, price: 300.00 }
      ];
      break;

    case "Serviços":
    default:
      catalogGroups = [
        {
          id: crypto.randomUUID(),
          name: "Nossos Serviços Principais",
          carouselSpeed: 5,
          items: [
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80",
              aspect: "square",
              title: "Consultoria e Diagnóstico",
              description: "Identificação detalhada de problemas e planejamento de soluções rápidas e eficientes.",
              linkUrl: "",
              linkAlign: "center"
            },
            {
              id: crypto.randomUUID(),
              mediaType: "image",
              mediaUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&q=80",
              aspect: "square",
              title: "Instalação & Manutenção",
              description: "Suporte completo com profissionais certificados, garantia de execução e segurança.",
              linkUrl: "",
              linkAlign: "center"
            }
          ]
        }
      ];
      services = [
        { name: "Visita Técnica & Orçamento", duration: 60, price: 50.00 },
        { name: "Sessão de Serviço Geral", duration: 120, price: 180.00 }
      ];
      break;
  }

  return { catalogGroups, services };
}

function storeItem(partial: Partial<CatalogItem> & { title: string; price: string }): CatalogItem {
  return {
    id: `item-${Math.random().toString(36).slice(2, 9)}`,
    mediaType: "image",
    mediaUrl: "",
    aspect: "square",
    description: "",
    oldPrice: "",
    priceColor: "#16a34a",
    textColor: "",
    buttonText: "Adicionar",
    buttonColor: "#16a34a",
    buttonTextColor: "#ffffff",
    linkUrl: "",
    linkAlign: "center",
    badge: "",
    badgeColor: "#16a34a",
    ...partial,
  };
}

export const STORE_TEMPLATES: BioSiteTemplate[] = [
  {
    id: "minha-loja-app-oficial",
    name: "Minha Loja — App Completo",
    category: "Comida",
    templateType: "store",
    slogan: "Compre fácil, economize mais!",
    thumbnailUrl: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=80",
    description: "Modelo oficial estilo App com banner de oferta, categorias, 6 produtos prontos, favoritos e carrinho",
    primaryColor: "#16a34a",
    textColor: "#111827",
    bgColor: "#f8fafc",
    font: "Inter",
    logoShape: "square",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "OFERTA DA",
      bannerBadge: "SEMANA",
      bannerSubtitle: "Frutas e Verduras com até",
      bannerDiscountTag: "30% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&q=80",
      fullAppMode: true,
      enablePix: true,
      enableCard: true,
      enableWhatsapp: true,
    },
    catalogGroups: [
      {
        name: "Vitrine Principal",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({
            title: "Maçã Gala (kg)",
            category: "Hortifrúti",
            description: "Maçãs frescas selecionadas por quilo.",
            price: "R$ 6,99",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&q=80",
          }),
          storeItem({
            title: "Pão Francês (kg)",
            category: "Padaria",
            description: "Quentinho e crocante, assado na hora.",
            price: "R$ 14,99",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=500&q=80",
          }),
          storeItem({
            title: "Banana Prata (kg)",
            category: "Hortifrúti",
            description: "Doce e no ponto ideal para consumo.",
            price: "R$ 5,99",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80",
          }),
          storeItem({
            title: "Morango Fresco (Bandeja)",
            category: "Hortifrúti",
            description: "Bandeja 250g de morangos doces selecionados.",
            price: "R$ 8,90",
            oldPrice: "R$ 12,90",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80",
          }),
          storeItem({
            title: "Suco de Laranja Natural 1L",
            category: "Bebidas",
            description: "100% fruta espremida na hora, sem açúcar.",
            price: "R$ 11,90",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500&q=80",
          }),
          storeItem({
            title: "Kit Limpeza Casa Perfumada",
            category: "Limpeza",
            description: "Multiuso + aromatizante concentrado.",
            price: "R$ 24,90",
            oldPrice: "R$ 32,90",
            buttonColor: "#16a34a",
            mediaUrl: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=500&q=80",
          }),
        ],
      },
    ],
  },
  {
    id: "loja-moda-boutique",
    name: "Loja Moda & Boutique",
    category: "Moda",
    templateType: "store",
    slogan: "Moda feminina com envio rápido!",
    thumbnailUrl: "https://images.unsplash.com/photo-1483985988635-76728e1935b8?w=500&q=80",
    description: "Vitrine completa com 5 produtos de exemplo, banner no topo, variações e carrinho",
    primaryColor: "#9333ea",
    textColor: "#111827",
    bgColor: "#f8fafc",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "COLEÇÃO",
      bannerBadge: "NOVA",
      bannerSubtitle: "Peças exclusivas com até",
      bannerDiscountTag: "25% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1483985988635-76728e1935b8?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Coleção & Destaques",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({
            title: "Conjunto Alfaiataria",
            category: "Conjuntos",
            description: "Disponível nos tamanhos P, M e G.",
            price: "R$ 199,90",
            oldPrice: "R$ 249,90",
            buttonColor: "#9333ea",
            mediaUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80",
          }),
          storeItem({
            title: "Bolsa Couro Eco",
            category: "Acessórios",
            description: "Acabamento premium com alça ajustável.",
            price: "R$ 159,00",
            buttonColor: "#9333ea",
            mediaUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80",
          }),
          storeItem({
            title: "Vestido Midi Fluido",
            category: "Vestidos",
            description: "Tecido leve ideal para qualquer ocasião.",
            price: "R$ 179,90",
            oldPrice: "R$ 219,90",
            buttonColor: "#9333ea",
            mediaUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&q=80",
          }),
          storeItem({
            title: "Blazer Clássico Off-White",
            category: "Blazers",
            description: "Corte moderno e forro acetinado.",
            price: "R$ 229,00",
            buttonColor: "#9333ea",
            mediaUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80",
          }),
          storeItem({
            title: "Óculos de Sol Vintage",
            category: "Acessórios",
            description: "Proteção UV400 com estojo incluso.",
            price: "R$ 119,90",
            buttonColor: "#9333ea",
            mediaUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80",
          }),
        ],
      },
    ],
  },
  {
    id: "loja-delivery-express",
    name: "Loja Delivery & Lanches",
    category: "Comida",
    templateType: "store",
    slogan: "Peça rápido e receba quentinho!",
    thumbnailUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
    description: "Cardápio estilo App com 5 produtos de exemplo, banner de combo e pedido direto",
    primaryColor: "#ea580c",
    textColor: "#111827",
    bgColor: "#f8fafc",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "COMBO DO",
      bannerBadge: "DIA",
      bannerSubtitle: "Burgers artesanais com até",
      bannerDiscountTag: "20% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Cardápio da Loja",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({
            title: "Combo Smash Duplo",
            category: "Combos",
            description: "2x Smash 90g, cheddar, bacon + fritas.",
            price: "R$ 39,90",
            oldPrice: "R$ 48,90",
            buttonColor: "#ea580c",
            mediaUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
          }),
          storeItem({
            title: "Burger Salad Clássico",
            category: "Burgers",
            description: "Blend 160g, queijo prato e maionese da casa.",
            price: "R$ 28,90",
            buttonColor: "#ea580c",
            mediaUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80",
          }),
          storeItem({
            title: "Batata Rústica c/ Cheddar",
            category: "Porções",
            description: "Porção generosa com bacon crocante.",
            price: "R$ 22,90",
            buttonColor: "#ea580c",
            mediaUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&q=80",
          }),
          storeItem({
            title: "Milkshake Ovomaltine",
            category: "Bebidas",
            description: "Cremoso 400ml com calda extra.",
            price: "R$ 18,90",
            buttonColor: "#ea580c",
            mediaUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80",
          }),
          storeItem({
            title: "Refrigerante Lata 350ml",
            category: "Bebidas",
            description: "Bem gelado para acompanhar.",
            price: "R$ 7,00",
            buttonColor: "#ea580c",
            mediaUrl: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80",
          }),
        ],
      },
    ],
  },
  {
    id: "loja-beleza-estetica",
    name: "Loja Beleza & Artesanato",
    category: "Beleza",
    templateType: "store",
    slogan: "Feito com carinho para você!",
    thumbnailUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=500&q=80",
    description: "Vitrine delicada com 5 produtos prontos, banner de destaque, PIX e encomendas",
    primaryColor: "#db2777",
    textColor: "#111827",
    bgColor: "#f8fafc",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "MIMOS DA",
      bannerBadge: "SEMANA",
      bannerSubtitle: "Kits e cuidados com até",
      bannerDiscountTag: "30% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Produtos & Kits",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({
            title: "Kit Glow Facial",
            category: "Kits",
            description: "Sabonete + sérum hidratante diário.",
            price: "R$ 149,00",
            oldPrice: "R$ 180,00",
            buttonColor: "#db2777",
            mediaUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&q=80",
          }),
          storeItem({
            title: "Sérum Vitamina C",
            category: "Skincare",
            description: "Luminosidade e antioxidante 30ml.",
            price: "R$ 98,00",
            buttonColor: "#db2777",
            mediaUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
          }),
          storeItem({
            title: "Vela Aromática Lavanda",
            category: "Aromas",
            description: "Cera vegetal 180g feita à mão.",
            price: "R$ 54,90",
            buttonColor: "#db2777",
            mediaUrl: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=500&q=80",
          }),
          storeItem({
            title: "Hidratante Corporal",
            category: "Corpo",
            description: "Toque aveludado e fragrância suave.",
            price: "R$ 64,90",
            buttonColor: "#db2777",
            mediaUrl: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80",
          }),
          storeItem({
            title: "Necessaire Personalizada",
            category: "Presentes",
            description: "Bordada com suas iniciais.",
            price: "R$ 79,90",
            buttonColor: "#db2777",
            mediaUrl: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=500&q=80",
          }),
        ],
      },
    ],
  },
  {
    id: "loja-tech-ofertas",
    name: "Loja Eletrônicos & Acessórios",
    category: "Serviços",
    templateType: "store",
    slogan: "Tecnologia com garantia e entrega rápida!",
    thumbnailUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
    description: "Vitrine completa com 5 produtos de exemplo, banner de ofertas e parcelamento",
    primaryColor: "#2563eb",
    textColor: "#111827",
    bgColor: "#f8fafc",
    font: "Inter",
    logoShape: "square",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "OFERTA",
      bannerBadge: "TECH",
      bannerSubtitle: "Acessórios originais com até",
      bannerDiscountTag: "30% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Ofertas da Semana",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({
            title: "Fone Bluetooth ANC",
            category: "Áudio",
            description: "Cancelamento ativo de ruído e 40h bateria.",
            price: "R$ 279,00",
            oldPrice: "R$ 349,00",
            buttonColor: "#2563eb",
            mediaUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
          }),
          storeItem({
            title: "Carregador Turbo 65W",
            category: "Cabos & Energia",
            description: "USB-C ultrarrápido com proteção térmica.",
            price: "R$ 139,00",
            buttonColor: "#2563eb",
            mediaUrl: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&q=80",
          }),
          storeItem({
            title: "Smartwatch Sport GPS",
            category: "Smartwatch",
            description: "À prova d'água com monitor cardíaco.",
            price: "R$ 329,00",
            oldPrice: "R$ 420,00",
            buttonColor: "#2563eb",
            mediaUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
          }),
          storeItem({
            title: "Caixa de Som Portátil",
            category: "Áudio",
            description: "Graves potentes e bateria de 12h.",
            price: "R$ 189,00",
            buttonColor: "#2563eb",
            mediaUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80",
          }),
          storeItem({
            title: "Powerbank MagSafe 10.000mAh",
            category: "Cabos & Energia",
            description: "Carregamento sem fio magnético compacto.",
            price: "R$ 169,00",
            buttonColor: "#2563eb",
            mediaUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&q=80",
          }),
        ],
      },
    ],
  },
];

