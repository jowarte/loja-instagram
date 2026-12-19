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
    id: "cor-e-brilho-semijoias",
    name: "Cor e Brilho Semijoias (Padrão)",
    category: "Moda",
    templateType: "store",
    slogan: "Semi-joias com pedras coloridas ✨ · Folheado a ouro 18k · Enviamos para todo o Brasil",
    thumbnailUrl: "/loja-assets/exemplo-cor-brilho.webp",
    description: "Modelo padrão oficial estilo vitrine de luxo verde esmeralda, categorias circulares, 10% OFF no PIX e 10 produtos",
    primaryColor: "#115E3C",
    textColor: "#14261C",
    bgColor: "#FAF8F2",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "10% OFF",
      bannerBadge: "NO PIX",
      bannerSubtitle: "No pagamento no Pix · Brilhe mais por menos",
      bannerDiscountTag: "10% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80",
      fullAppMode: true,
      pixDiscountPercent: 10,
      enablePix: true,
      enableCard: true,
      enableWhatsapp: true,
    },
    catalogGroups: [
      {
        name: "Semijoias & Pedras Coloridas",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({ title: "Brinco Pedra Verde", category: "Brincos", description: "Folheado a ouro 18k com pedra esmeralda.", price: "R$ 54,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?w=500&q=80" }),
          storeItem({ title: "Colar Colorido", category: "Colares", description: "Pedras naturais coloridas com banho 18k.", price: "R$ 84,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80" }),
          storeItem({ title: "Pulseira de Pedras", category: "Pulseiras", description: "Delicada com fecho ajustável e brilho intenso.", price: "R$ 64,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500&q=80" }),
          storeItem({ title: "Anel Pedra Safira", category: "Anéis", description: "Cravejado em zircônias com banho ouro 18k.", price: "R$ 79,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&q=80" }),
          storeItem({ title: "Brinco Argola Cravejada", category: "Brincos", description: "Leve, antialérgico e fecho click.", price: "R$ 69,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80" }),
          storeItem({ title: "Conjunto Pérolas Naturais", category: "Colares", description: "Colar + par de brincos clássicos.", price: "R$ 149,00", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=80" }),
          storeItem({ title: "Choker Fita Laminada", category: "Colares", description: "Brilho espelhado tendência do momento.", price: "R$ 99,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=500&q=80" }),
          storeItem({ title: "Trio de Anéis Minimalistas", category: "Anéis", description: "Use juntos ou em dedos variados.", price: "R$ 89,00", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=500&q=80" }),
          storeItem({ title: "Bracelete Orgânico Dourado", category: "Pulseiras", description: "Design escultural regulável.", price: "R$ 119,00", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=500&q=80" }),
          storeItem({ title: "Relógio Clássico Dourado", category: "Anéis", description: "Resistente à água com pulseira aço.", price: "R$ 229,90", oldPrice: "R$ 279,90", buttonColor: "#115E3C", mediaUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80" }),
        ],
      },
    ],
  },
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
  {
    id: "loja-artesanato-atelie",
    name: "Ateliê de Artesanato",
    category: "Artesanato",
    templateType: "store",
    slogan: "Peças feitas à mão com carinho e exclusividade!",
    thumbnailUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&q=80",
    description: "Vitrine completa para artesanato com 10 produtos autorais, banner e carrinho",
    primaryColor: "#b45309",
    textColor: "#1c1917",
    bgColor: "#fffbeb",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "FEITO À MÃO",
      bannerBadge: "EXCLUSIVO",
      bannerSubtitle: "Peças artesanais únicas com",
      bannerDiscountTag: "15% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Peças Artesanais",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({ title: "Vaso Cerâmica Rústica", category: "Cerâmica", description: "Modelado à mão em argila natural.", price: "R$ 89,90", oldPrice: "R$ 109,90", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&q=80" }),
          storeItem({ title: "Painel Macramê Boho", category: "Macramê", description: "Fio 100% algodão trançado à mão.", price: "R$ 129,00", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=500&q=80" }),
          storeItem({ title: "Cesta Organizadora Palha", category: "Cestaria", description: "Ideal para sala, quarto ou banheiro.", price: "R$ 74,90", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&q=80" }),
          storeItem({ title: "Vela Aromática Lavanda", category: "Velas", description: "Cera vegetal com óleo essencial puro.", price: "R$ 49,90", oldPrice: "R$ 59,90", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=500&q=80" }),
          storeItem({ title: "Kit Sabonetes Naturais", category: "Banho", description: "3 unidades com argila e camomila.", price: "R$ 54,00", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=500&q=80" }),
          storeItem({ title: "Bandeja Madeira Maciça", category: "Madeira", description: "Acabamento em óleo mineral atóxico.", price: "R$ 119,00", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&q=80" }),
          storeItem({ title: "Filtro dos Sonhos Floral", category: "Decoração", description: "Aro de madeira e penas naturais.", price: "R$ 68,00", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=500&q=80" }),
          storeItem({ title: "Caneca Porcelana Pintada", category: "Cerâmica", description: "Pintura artística exclusiva queimada em forno.", price: "R$ 64,90", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&q=80" }),
          storeItem({ title: "Quadro Botânico Minimalista", category: "Quadros", description: "Moldura em pinus e impressão fine art.", price: "R$ 95,00", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500&q=80" }),
          storeItem({ title: "Tapete Crochê Fio de Malha", category: "Crochê", description: "Redondo 90cm, lavável na máquina.", price: "R$ 149,90", oldPrice: "R$ 179,90", buttonColor: "#b45309", mediaUrl: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&q=80" }),
        ],
      },
    ],
  },
  {
    id: "loja-roupas-femininas",
    name: "Loja de Roupas & Estilo",
    category: "Moda",
    templateType: "store",
    slogan: "Looks modernos para o dia a dia e ocasiões especiais!",
    thumbnailUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&q=80",
    description: "Catálogo de moda completo com 10 looks variados, tamanhos e carrinho",
    primaryColor: "#be185d",
    textColor: "#111827",
    bgColor: "#fdf2f8",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "MODA & ESTILO",
      bannerBadge: "LANÇAMENTO",
      bannerSubtitle: "Nova coleção de estação com",
      bannerDiscountTag: "20% OFF",
      bannerImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Novidades da Coleção",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({ title: "Vestido Midi Floral", category: "Vestidos", description: "Tecido viscose leve, tamanhos P ao GG.", price: "R$ 169,90", oldPrice: "R$ 199,90", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80" }),
          storeItem({ title: "Calça Wide Leg Alfaiataria", category: "Calças", description: "Cintura alta com caimento impecável.", price: "R$ 189,00", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&q=80" }),
          storeItem({ title: "Camisa Linho Branca", category: "Camisas", description: "Modelagem clássica e respirável.", price: "R$ 139,90", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=500&q=80" }),
          storeItem({ title: "Jaqueta Jeans Oversized", category: "Jaquetas", description: "Lavagem média com bolsos frontais.", price: "R$ 219,00", oldPrice: "R$ 259,00", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&q=80" }),
          storeItem({ title: "Saia Midi Plissada", category: "Saias", description: "Cintura elástica super confortável.", price: "R$ 129,90", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80" }),
          storeItem({ title: "Suéter Tricô Macio", category: "Tricô", description: "Ponto trançado quentinho e estiloso.", price: "R$ 149,00", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80" }),
          storeItem({ title: "Macacão Pantalona Preto", category: "Macacões", description: "Elegância e praticidade em peça única.", price: "R$ 229,90", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&q=80" }),
          storeItem({ title: "Blazer Estruturado Rosa", category: "Blazers", description: "Forro acetinado e botões forrados.", price: "R$ 249,00", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=500&q=80" }),
          storeItem({ title: "Conjunto Moletom Confort", category: "Conjuntos", description: "Algodão peluciado ideal para viagens.", price: "R$ 199,00", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80" }),
          storeItem({ title: "Body Canelado Manga Longa", category: "Bodys", description: "Modela o corpo sem marcar.", price: "R$ 89,90", buttonColor: "#be185d", mediaUrl: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=500&q=80" }),
        ],
      },
    ],
  },
  {
    id: "loja-bijuterias-semijoias",
    name: "Bijuterias & Semijoias",
    category: "Moda",
    templateType: "store",
    slogan: "Brilho e elegância em peças banhadas e antialérgicas!",
    thumbnailUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=80",
    description: "Vitrine de luxo com 10 joias e bijuterias, preços e checkout direto",
    primaryColor: "#ca8a04",
    textColor: "#1c1917",
    bgColor: "#fefce8",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "BRILHO & OURO",
      bannerBadge: "SEMIJOIAS",
      bannerSubtitle: "Garantia no banho e peças com",
      bannerDiscountTag: "10% NO PIX",
      bannerImageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Coleção Dourada & Prata",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({ title: "Anel Solitário Zircônia", category: "Anéis", description: "Banho ouro 18k com pedra cravejada.", price: "R$ 89,90", oldPrice: "R$ 110,00", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&q=80" }),
          storeItem({ title: "Brinco Argola Cravejada", category: "Brincos", description: "Leve, antialérgico e fecho click.", price: "R$ 79,90", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80" }),
          storeItem({ title: "Colar Ponto de Luz", category: "Colares", description: "Corrente veneziana 45cm banhada.", price: "R$ 99,00", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80" }),
          storeItem({ title: "Pulseira Elos Portugueses", category: "Pulseiras", description: "Clássica com extensor ajustável.", price: "R$ 119,90", oldPrice: "R$ 139,90", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=500&q=80" }),
          storeItem({ title: "Conjunto Pérolas Naturais", category: "Conjuntos", description: "Colar + par de brincos delicados.", price: "R$ 149,00", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&q=80" }),
          storeItem({ title: "Choker Fita Laminada", category: "Colares", description: "Brilho espelhado tendência do momento.", price: "R$ 109,90", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=500&q=80" }),
          storeItem({ title: "Trio de Anéis Minimalistas", category: "Anéis", description: "Use juntos ou em dedos variados.", price: "R$ 94,00", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=500&q=80" }),
          storeItem({ title: "Brinco Gota Esmeralda", category: "Brincos", description: "Ideal para festas e casamentos.", price: "R$ 129,90", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?w=500&q=80" }),
          storeItem({ title: "Bracelete Orgânico Dourado", category: "Pulseiras", description: "Design moderno escultural regulável.", price: "R$ 139,00", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=500&q=80" }),
          storeItem({ title: "Relógio Clássico Dourado", category: "Relógios", description: "Resistente à água com pulseira aço.", price: "R$ 249,90", oldPrice: "R$ 299,90", buttonColor: "#ca8a04", mediaUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80" }),
        ],
      },
    ],
  },
  {
    id: "loja-bordados-enxoval",
    name: "Loja de Bordados & Enxoval",
    category: "Artesanato",
    templateType: "store",
    slogan: "Bordados personalizados para casa, bebê e presentes!",
    thumbnailUrl: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=500&q=80",
    description: "Catálogo completo para bordados e enxoval com 10 produtos personalizáveis",
    primaryColor: "#0f766e",
    textColor: "#134e4a",
    bgColor: "#f0fdfa",
    font: "Poppins",
    logoShape: "circle",
    buttons: [],
    storeSettings: {
      bannerEnabled: true,
      bannerTitle: "BORDADOS",
      bannerBadge: "SOB ENCOMENDA",
      bannerSubtitle: "Personalize com o nome que desejar",
      bannerDiscountTag: "FEITO PRA VOCÊ",
      bannerImageUrl: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&q=80",
      fullAppMode: true,
    },
    catalogGroups: [
      {
        name: "Bordados & Enxoval",
        carouselSpeed: 4 as any,
        displayLayout: "grid",
        storeMode: true,
        storeShowSearch: true,
        storeShowShare: true,
        storeAutoSlide: false,
        items: [
          storeItem({ title: "Bastidor Floral Personalizado", category: "Bastidores", description: "Bordado livre à mão em algodão cru.", price: "R$ 119,90", oldPrice: "R$ 139,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=500&q=80" }),
          storeItem({ title: "Kit Toalhas Banho & Rosto", category: "Banho", description: "Algodão egípcio com monograma bordado.", price: "R$ 159,00", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1583845112203-29329902332e?w=500&q=80" }),
          storeItem({ title: "Kit Fraldas Bebê Bordadas", category: "Enxoval Bebê", description: "3 fraldinhas de boca com nome do bebê.", price: "R$ 89,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=500&q=80" }),
          storeItem({ title: "Almofada Linho Bordada", category: "Casa", description: "Capa removível 45x45cm com enchimento.", price: "R$ 94,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?w=500&q=80" }),
          storeItem({ title: "Ecobag Algodão Bordada", category: "Bolsas", description: "Reforçada, ideal para praia e compras.", price: "R$ 69,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&q=80" }),
          storeItem({ title: "Necessaire Bordada Floral", category: "Acessórios", description: "Forro impermeável com inicial bordada.", price: "R$ 59,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80" }),
          storeItem({ title: "Caminho de Mesa Ponto Cruz", category: "Mesa Posta", description: "1,80m em linho misto artesanal.", price: "R$ 149,00", oldPrice: "R$ 179,00", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=500&q=80" }),
          storeItem({ title: "Avental Chef Personalizado", category: "Cozinha", description: "Sarja resistente com nome bordado.", price: "R$ 79,90", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&q=80" }),
          storeItem({ title: "Kit Panos de Prato (4 un.)", category: "Cozinha", description: "Sacaria pé de galinha com barrado.", price: "R$ 68,00", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=500&q=80" }),
          storeItem({ title: "Porta-Maternidade Nuvem", category: "Enxoval Bebê", description: "Bastidor 30cm com detalhes em feltro.", price: "R$ 135,00", buttonColor: "#0f766e", mediaUrl: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=500&q=80" }),
        ],
      },
    ],
  },
];

