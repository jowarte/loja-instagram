import type { CatalogGroup, CatalogItem } from "./types";

export interface SampleCatalogItemPreset {
  title: string;
  description: string;
  mediaUrl: string;
  price: string;
  oldPrice?: string;
  badge?: string;
  badgeColor?: string;
  buttonText?: string;
}

export interface NichePreset {
  id: string;
  name: string;
  icon: string;
  badge: string;
  defaultBio: string;
  primaryColor: string;
  bgColor: string;
  textColor: string;
  coverImageUrl: string;
  avatarBgGradient: string;
  sampleServices: {
    name: string;
    duration: number;
    price: number;
  }[];
  loyalty: {
    type: string;
    stampsRequired: number;
    rewardText: string;
    btnText: string;
  };
  sampleCatalogItems: SampleCatalogItemPreset[];
}

export const NICHE_PRESETS: Record<string, NichePreset> = {
  beleza: {
    id: "beleza",
    name: "Salão de Beleza & Cabelo",
    icon: "Sparkles",
    badge: "Beleza & Cabelo",
    defaultBio: "Especialista em realçar sua beleza natural. Cortes modernos, mechas, hidratações e tratamentos exclusivos com atendimento personalizado.",
    primaryColor: "#ec4899",
    bgColor: "#0f0f13",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&q=80",
    avatarBgGradient: "from-pink-500 to-rose-600",
    sampleServices: [
      { name: "Corte Feminino & Escova Modelada", duration: 60, price: 85 },
      { name: "Hidratação Profunda & Ozonioterapia", duration: 60, price: 120 },
      { name: "Design de Mechas / Morena Iluminada", duration: 180, price: 290 },
      { name: "Manicure & Pedicure Completa", duration: 50, price: 55 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 5,
      rewardText: "1 Hidratação Profunda Grátis",
      btnText: "Clube da Beleza",
    },
    sampleCatalogItems: [
      {
        title: "Kit Home Care Nutrição Intensa",
        description: "Shampoo, máscara e leave-in com aminoácidos para recuperação profunda dos fios.",
        mediaUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80",
        price: "R$ 149,90",
        oldPrice: "R$ 189,90",
        badge: "Mais Vendido",
        badgeColor: "#ec4899",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Sérum Finalizador Ouro & Argan",
        description: "Reparador de pontas com brilho radiante, toque sedoso e proteção térmica até 230°C.",
        mediaUrl: "https://images.unsplash.com/photo-1608248597359-59751e186646?w=800&q=80",
        price: "R$ 79,90",
        oldPrice: "R$ 95,00",
        badge: "Destaque",
        badgeColor: "#f59e0b",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Combo Morena Iluminada VIP",
        description: "Mechas personalizadas + tonalização + tratamento reconstrutor + escova modelada.",
        mediaUrl: "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=800&q=80",
        price: "R$ 289,00",
        oldPrice: "R$ 350,00",
        badge: "Super Oferta",
        badgeColor: "#10b981",
        buttonText: "Reservar no WhatsApp",
      },
    ],
  },
  barbearia: {
    id: "barbearia",
    name: "Barbearia & Barber Shop",
    icon: "Scissors",
    badge: "Barbearia",
    defaultBio: "Cortes clássicos e modernos, barba na toalha quente e cuidados masculinos em um ambiente de alto padrão.",
    primaryColor: "#f59e0b",
    bgColor: "#0d0d10",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&q=80",
    avatarBgGradient: "from-amber-500 to-yellow-600",
    sampleServices: [
      { name: "Corte Degradê / Fade na Tesoura & Navalha", duration: 45, price: 45 },
      { name: "Barboterapia Completa com Toalha Quente", duration: 35, price: 40 },
      { name: "Combo VIP: Cabelo + Barba + Sobrancelha", duration: 65, price: 75 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 6,
      rewardText: "1 Barboterapia VIP Grátis",
      btnText: "Clube do Barba",
    },
    sampleCatalogItems: [
      {
        title: "Pomada Modeladora Efeito Matte",
        description: "Fixação forte e acabamento natural sem brilho. Ideal para penteados modernos o dia todo.",
        mediaUrl: "https://images.unsplash.com/photo-1590159763121-7c9ff3149e0a?w=800&q=80",
        price: "R$ 49,90",
        oldPrice: "R$ 65,00",
        badge: "Mais Vendido",
        badgeColor: "#f59e0b",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Óleo Hidratante Barba & Bigode",
        description: "Fragrância nobre amadeirada, ação anti-frizz e maciez imediata para fios rebeldes.",
        mediaUrl: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80",
        price: "R$ 54,90",
        oldPrice: "R$ 70,00",
        badge: "Destaque",
        badgeColor: "#eab308",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Combo Corte Fade + Barboterapia",
        description: "Degradê impecável com acabamento na navalha e barba relaxante com toalha quente.",
        mediaUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80",
        price: "R$ 75,00",
        oldPrice: "R$ 90,00",
        badge: "Combo VIP",
        badgeColor: "#10b981",
        buttonText: "Agendar no WhatsApp",
      },
    ],
  },
  estetica: {
    id: "estetica",
    name: "Estética, Sobrancelhas & Spa",
    icon: "Heart",
    badge: "Estética & Spa",
    defaultBio: "Clínica de estética avançada e cuidados com a pele. Procedimentos faciais e corporais para o seu bem-estar.",
    primaryColor: "#10b981",
    bgColor: "#0b1310",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&q=80",
    avatarBgGradient: "from-emerald-500 to-teal-600",
    sampleServices: [
      { name: "Limpeza de Pele Profunda com Fototerapia", duration: 75, price: 140 },
      { name: "Design de Sobrancelhas com Henna HD", duration: 45, price: 60 },
      { name: "Massagem Relaxante / Drenagem Linfática", duration: 60, price: 120 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 5,
      rewardText: "1 Sessão de Peeling de Diamante Grátis",
      btnText: "Clube VIP Estética",
    },
    sampleCatalogItems: [
      {
        title: "Limpeza de Pele Profunda + Ledterapia",
        description: "Higienização profunda, extração indolor, peeling ultrassônico e máscara calmante.",
        mediaUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
        price: "R$ 139,90",
        oldPrice: "R$ 170,00",
        badge: "Mais Pedido",
        badgeColor: "#10b981",
        buttonText: "Agendar no WhatsApp",
      },
      {
        title: "Drenagem Linfática & Modeladora",
        description: "Manobras firmes para redução de medidas, combate à retenção e relaxamento muscular.",
        mediaUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
        price: "R$ 119,90",
        oldPrice: "R$ 150,00",
        badge: "Destaque",
        badgeColor: "#06b6d4",
        buttonText: "Agendar no WhatsApp",
      },
      {
        title: "Sérum Facial Vitamina C Pura 20%",
        description: "Poder antioxidante que uniformiza o tom da pele, estimula colágeno e ilumina o rosto.",
        mediaUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80",
        price: "R$ 89,90",
        oldPrice: "R$ 110,00",
        badge: "Home Care",
        badgeColor: "#ec4899",
        buttonText: "Pedir no WhatsApp",
      },
    ],
  },
  festas: {
    id: "festas",
    name: "Salão de Festas / Eventos",
    icon: "PartyPopper",
    badge: "Festas & Eventos",
    defaultBio: "O espaço perfeito para celebrar momentos inesquecíveis. Festas infantis, casamentos, aniversários e eventos corporativos com estrutura completa.",
    primaryColor: "#a855f7",
    bgColor: "#0c0a14",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80",
    avatarBgGradient: "from-purple-500 to-pink-600",
    sampleServices: [
      { name: "Locação do Salão para Festa / Evento", duration: 300, price: 1500 },
      { name: "Pacote Completo: Salão + Decoração + Buffet", duration: 360, price: 2800 },
      { name: "Visita Técnica & Reserva de Data", duration: 45, price: 0 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 3,
      rewardText: "R$ 200 de Desconto na Próxima Festa",
      btnText: "Clube de Festas VIP",
    },
    sampleCatalogItems: [
      {
        title: "Pacote Festa Infantil Completa",
        description: "Salão decorado com tema personalizado, mesas temáticas, som, luz cênica e brinquedos.",
        mediaUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80",
        price: "R$ 1.450,00",
        oldPrice: "R$ 1.800,00",
        badge: "Mais Pedido",
        badgeColor: "#a855f7",
        buttonText: "Consultar Data no WhatsApp",
      },
      {
        title: "Espaço Gourmet & Churrasco Climatizado",
        description: "Ambiente para 80 convidados com churrasqueira gourmet, freezers, mesas e sistema de som.",
        mediaUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
        price: "R$ 890,00",
        oldPrice: "R$ 1.100,00",
        badge: "Destaque",
        badgeColor: "#10b981",
        buttonText: "Reservar no WhatsApp",
      },
      {
        title: "Buffet Completo: Salgados & Doces Finos",
        description: "Cento variado com salgados crocantes fritos na hora, doces gourmet e bolo artesanal.",
        mediaUrl: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=800&q=80",
        price: "R$ 680,00",
        oldPrice: "R$ 790,00",
        badge: "Gourmet",
        badgeColor: "#f59e0b",
        buttonText: "Pedir Cardápio no WhatsApp",
      },
    ],
  },
  tatuagem: {
    id: "tatuagem",
    name: "Tatuagem, Piercing",
    icon: "Flame",
    badge: "Tattoo & Piercing",
    defaultBio: "Tatuagens autorais, traços finos (fine line), coberturas e aplicação de piercings com biossegurança máxima e arte exclusiva.",
    primaryColor: "#f43f5e",
    bgColor: "#09090b",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?w=1200&q=80",
    avatarBgGradient: "from-rose-500 to-red-700",
    sampleServices: [
      { name: "Flash Tattoo Autoral / Traços Finos", duration: 90, price: 250 },
      { name: "Aplicação de Piercing com Jóia em Titânio", duration: 30, price: 120 },
      { name: "Orçamento & Projeto Personalizado", duration: 30, price: 0 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 4,
      rewardText: "R$ 100 de Desconto na Próxima Tattoo",
      btnText: "Clube da Tattoo",
    },
    sampleCatalogItems: [
      {
        title: "Flash Tattoo Fine Line Autoral",
        description: "Arte exclusiva de até 8cm com traço fino, cicatrização rápida e tintas veganas importadas.",
        mediaUrl: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?w=800&q=80",
        price: "R$ 220,00",
        oldPrice: "R$ 280,00",
        badge: "Exclusivo",
        badgeColor: "#f43f5e",
        buttonText: "Reservar Flash no WhatsApp",
      },
      {
        title: "Aplicação de Piercing Titânio Grau Implante",
        description: "Procedimento asséptico seguro com joia em titânio biocompatível e acompanhamento pós-furo.",
        mediaUrl: "https://images.unsplash.com/photo-1535295972055-1c762f4483e5?w=800&q=80",
        price: "R$ 110,00",
        oldPrice: "R$ 140,00",
        badge: "Titânio",
        badgeColor: "#8b5cf6",
        buttonText: "Agendar Aplicação",
      },
      {
        title: "Pomada Regeneradora & Cuidados Pós-Tattoo",
        description: "Com pró-vitamina B5 e ativos calmantes para fixação perfeita dos pigmentos na pele.",
        mediaUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80",
        price: "R$ 45,00",
        oldPrice: "R$ 55,00",
        badge: "Cuidado",
        badgeColor: "#10b981",
        buttonText: "Pedir no WhatsApp",
      },
    ],
  },
  comida: {
    id: "comida",
    name: "Restaurante, Bar & Hamburgueria",
    icon: "Utensils",
    badge: "Gastronomia",
    defaultBio: "Sabores autênticos, ingredientes selecionados e uma experiência gastronômica inesquecível para você e sua família.",
    primaryColor: "#ef4444",
    bgColor: "#140a0a",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
    avatarBgGradient: "from-red-500 to-orange-600",
    sampleServices: [
      { name: "Reserva de Mesa VIP (Salão Principal)", duration: 120, price: 0 },
      { name: "Menu Degustação Completo (Por Pessoa)", duration: 90, price: 95 },
      { name: "Combo Família / Aniversário Especial", duration: 120, price: 180 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 5,
      rewardText: "1 Sobremesa Especial ou Burger Artesanal Grátis",
      btnText: "Clube Gourmet",
    },
    sampleCatalogItems: [
      {
        title: "Burger Artesanal Angus Defumado",
        description: "Pão brioche tostado, blend 180g na brasa, queijo cheddar inglês derretido e bacon crocante.",
        mediaUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
        price: "R$ 38,90",
        oldPrice: "R$ 46,00",
        badge: "Mais Pedido",
        badgeColor: "#ef4444",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Combo Burger + Batatas Rústicas + Refri",
        description: "Nosso burger campeão acompanhado de batatas rústicas com alecrim e bebida gelada.",
        mediaUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
        price: "R$ 52,90",
        oldPrice: "R$ 64,00",
        badge: "Combo Top",
        badgeColor: "#f59e0b",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Cheesecake Artesanal de Frutas Vermelhas",
        description: "Base crocante de biscoito, creme leve e aveludado coberto com calda de amoras e morangos frescos.",
        mediaUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&q=80",
        price: "R$ 22,90",
        oldPrice: "R$ 28,00",
        badge: "Sobremesa",
        badgeColor: "#ec4899",
        buttonText: "Pedir no WhatsApp",
      },
    ],
  },
  moda: {
    id: "moda",
    name: "Moda, Roupas & Loja Virtual",
    icon: "ShoppingBag",
    badge: "Moda & Estilo",
    defaultBio: "As últimas tendências em looks, acessórios e calçados exclusivos. Conforto, sofisticação e estilo que acompanham você.",
    primaryColor: "#d946ef",
    bgColor: "#140c17",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80",
    avatarBgGradient: "from-fuchsia-500 to-purple-600",
    sampleServices: [
      { name: "Consultoria de Imagem & Estilo Personalizado", duration: 60, price: 150 },
      { name: "Atendimento Presencial com Provador VIP", duration: 45, price: 0 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 5,
      rewardText: "R$ 50 de Desconto nas Próximas Compras",
      btnText: "Clube da Moda",
    },
    sampleCatalogItems: [
      {
        title: "Vestido Midi Alfaiataria Elegance",
        description: "Caimento impecável, tecido premium com elastano e recorte moderno para eventos e trabalho.",
        mediaUrl: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
        price: "R$ 189,90",
        oldPrice: "R$ 239,90",
        badge: "Mais Vendido",
        badgeColor: "#d946ef",
        buttonText: "Comprar no WhatsApp",
      },
      {
        title: "Conjunto Moletom Soft Premium",
        description: "Toque macio aveludado, modelagem comfy estilosa e acabamento reforçado de alta durabilidade.",
        mediaUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80",
        price: "R$ 149,90",
        oldPrice: "R$ 189,00",
        badge: "Lançamento",
        badgeColor: "#8b5cf6",
        buttonText: "Comprar no WhatsApp",
      },
      {
        title: "Bolsa Tote Bag Couro Ecológico",
        description: "Espaçosa, resistente à água, com divisórias inteligentes e alça ajustável confortável.",
        mediaUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
        price: "R$ 119,90",
        oldPrice: "R$ 159,00",
        badge: "Destaque",
        badgeColor: "#f59e0b",
        buttonText: "Comprar no WhatsApp",
      },
    ],
  },
  saude: {
    id: "saude",
    name: "Personal Trainer, Saúde & Fitness",
    icon: "Activity",
    badge: "Saúde & Fitness",
    defaultBio: "Treinamento personalizado focado em emagrecimento, hipertrofia e qualidade de vida. Transforme seu corpo com método comprovado.",
    primaryColor: "#8b5cf6",
    bgColor: "#0f0e17",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80",
    avatarBgGradient: "from-violet-500 to-indigo-600",
    sampleServices: [
      { name: "Avaliação Física Completa & Bioimpedância", duration: 50, price: 90 },
      { name: "Aula Experimental de Treino Funcional", duration: 60, price: 0 },
      { name: "Consultoria Mensal de Treino Personalizado", duration: 60, price: 250 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 8,
      rewardText: "1 Avaliação Nutricional Completa Grátis",
      btnText: "Clube Fitness",
    },
    sampleCatalogItems: [
      {
        title: "Consultoria Fitness Online + Dieta",
        description: "Planilha individualizada de treinos via app, protocolo nutricional e acompanhamento semanal.",
        mediaUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&q=80",
        price: "R$ 220,00",
        oldPrice: "R$ 280,00",
        badge: "Mais Procurado",
        badgeColor: "#8b5cf6",
        buttonText: "Começar no WhatsApp",
      },
      {
        title: "Whey Protein 100% Isolado 900g",
        description: "27g de proteína de altíssimo valor biológico por dose, zero açúcar, rápida absorção muscular.",
        mediaUrl: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800&q=80",
        price: "R$ 149,90",
        oldPrice: "R$ 179,00",
        badge: "Suplemento",
        badgeColor: "#10b981",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Pacote 10 Aulas com Personal VIP",
        description: "Acompanhamento presencial com correção biomecânica, segurança e resultados acelerados.",
        mediaUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
        price: "R$ 550,00",
        oldPrice: "R$ 700,00",
        badge: "Super Combo",
        badgeColor: "#f59e0b",
        buttonText: "Agendar no WhatsApp",
      },
    ],
  },
  pet: {
    id: "pet",
    name: "Pet Shop, Banho e Tosa & Vet",
    icon: "Smile",
    badge: "Pet Care",
    defaultBio: "Cuidado com amor, carinho e respeito pelo seu melhor amigo! Banhos com produtos premium, tosa higiênica e acompanhamento veterinário.",
    primaryColor: "#06b6d4",
    bgColor: "#081317",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=1200&q=80",
    avatarBgGradient: "from-cyan-500 to-blue-600",
    sampleServices: [
      { name: "Banho Premium & Tosa Higiênica com Hidratação", duration: 60, price: 65 },
      { name: "Tosa da Raça / Tosa Bebê Especial", duration: 80, price: 90 },
      { name: "Consulta Veterinária Preventiva & Vacinação", duration: 40, price: 120 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 5,
      rewardText: "O 6º Banho com Hidratação é GRÁTIS",
      btnText: "Clube do Pet",
    },
    sampleCatalogItems: [
      {
        title: "Combo Banho Cheiroso + Tosa Higiênica",
        description: "Shampoo neutro hidratante, limpeza de ouvidos, corte de unhas e gravatinha/laço de brinde.",
        mediaUrl: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800&q=80",
        price: "R$ 65,00",
        oldPrice: "R$ 80,00",
        badge: "Mais Pedido",
        badgeColor: "#06b6d4",
        buttonText: "Agendar no WhatsApp",
      },
      {
        title: "Ração Super Premium Cães Adultos 10kg",
        description: "Fórmula natural sem transgênicos, enriquecida com ômega 3 e 6 para pelagem brilhante.",
        mediaUrl: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800&q=80",
        price: "R$ 189,90",
        oldPrice: "R$ 220,00",
        badge: "Nutrição Top",
        badgeColor: "#10b981",
        buttonText: "Pedir no WhatsApp",
      },
      {
        title: "Caminha Nuvem Ultra Conforto Lavável",
        description: "Bordas elevadas anti-stress, enchimento ortopédico e capa lavável super macia.",
        mediaUrl: "https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?w=800&q=80",
        price: "R$ 99,90",
        oldPrice: "R$ 130,00",
        badge: "Conforto",
        badgeColor: "#f59e0b",
        buttonText: "Pedir no WhatsApp",
      },
    ],
  },
  outro: {
    id: "outro",
    name: "Outro",
    icon: "HelpCircle",
    badge: "Negócios & Serviços",
    defaultBio: "Atendimento especializado com excelência, compromisso e qualidade. Agende seu horário ou solicite um orçamento exclusivo pelo WhatsApp.",
    primaryColor: "#6366f1",
    bgColor: "#090d16",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    avatarBgGradient: "from-indigo-500 to-violet-600",
    sampleServices: [
      { name: "Atendimento / Consultoria Especializada", duration: 60, price: 100 },
      { name: "Orçamento sem Compromisso", duration: 30, price: 0 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 4,
      rewardText: "Desconto Especial no Próximo Atendimento",
      btnText: "Clube VIP",
    },
    sampleCatalogItems: [
      {
        title: "Pacote Especial de Atendimento VIP",
        description: "Solução completa e sob medida com atendimento prioritário e garantia total de satisfação.",
        mediaUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
        price: "R$ 190,00",
        oldPrice: "R$ 250,00",
        badge: "Destaque",
        badgeColor: "#6366f1",
        buttonText: "Pedir Informações no WhatsApp",
      },
      {
        title: "Consultoria & Diagnóstico Especializado",
        description: "Análise estratégica personalizada com recomendações práticas para alcançar seus objetivos.",
        mediaUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80",
        price: "R$ 120,00",
        oldPrice: "R$ 160,00",
        badge: "Mais Pedido",
        badgeColor: "#10b981",
        buttonText: "Solicitar no WhatsApp",
      },
      {
        title: "Kit de Soluções / Serviços Exclusivos",
        description: "Conjunto de recursos essenciais desenvolvidos para máxima eficiência e comodidade.",
        mediaUrl: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80",
        price: "R$ 85,00",
        oldPrice: "R$ 110,00",
        badge: "Oferta",
        badgeColor: "#f59e0b",
        buttonText: "Falar com Especialista",
      },
    ],
  },
  servicos: {
    id: "servicos",
    name: "Outro",
    icon: "HelpCircle",
    badge: "Negócios & Serviços",
    defaultBio: "Atendimento especializado com excelência, compromisso e qualidade. Agende seu horário ou solicite um orçamento exclusivo pelo WhatsApp.",
    primaryColor: "#6366f1",
    bgColor: "#090d16",
    textColor: "#ffffff",
    coverImageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    avatarBgGradient: "from-indigo-500 to-violet-600",
    sampleServices: [
      { name: "Atendimento / Consultoria Especializada", duration: 60, price: 100 },
      { name: "Orçamento sem Compromisso", duration: 30, price: 0 },
    ],
    loyalty: {
      type: "STAMPS",
      stampsRequired: 4,
      rewardText: "Desconto Especial no Próximo Atendimento",
      btnText: "Clube VIP",
    },
    sampleCatalogItems: [
      {
        title: "Pacote Especial de Atendimento VIP",
        description: "Solução completa e sob medida com atendimento prioritário e garantia total de satisfação.",
        mediaUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
        price: "R$ 190,00",
        oldPrice: "R$ 250,00",
        badge: "Destaque",
        badgeColor: "#6366f1",
        buttonText: "Pedir Informações no WhatsApp",
      },
      {
        title: "Consultoria & Diagnóstico Especializado",
        description: "Análise estratégica personalizada com recomendações práticas para alcançar seus objetivos.",
        mediaUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80",
        price: "R$ 120,00",
        oldPrice: "R$ 160,00",
        badge: "Mais Pedido",
        badgeColor: "#10b981",
        buttonText: "Solicitar no WhatsApp",
      },
      {
        title: "Kit de Soluções / Serviços Exclusivos",
        description: "Conjunto de recursos essenciais desenvolvidos para máxima eficiência e comodidade.",
        mediaUrl: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80",
        price: "R$ 85,00",
        oldPrice: "R$ 110,00",
        badge: "Oferta",
        badgeColor: "#f59e0b",
        buttonText: "Falar com Especialista",
      },
    ],
  },
};

/**
 * Gera um catálogo de exemplo com 3 itens rico em imagens e preços,
 * com o link do WhatsApp já apontando para o número do cliente!
 */
export function generateSampleCatalog(
  niche: string,
  rawPhone: string,
  businessName: string,
  customNiche?: string
): CatalogGroup[] {
  const preset = NICHE_PRESETS[niche] || NICHE_PRESETS["outro"] || NICHE_PRESETS["beleza"];
  const items = preset.sampleCatalogItems || [];
  if (items.length === 0) return [];

  let cleanPhone = (rawPhone || "").replace(/\D/g, "");
  if (cleanPhone && !cleanPhone.startsWith("55") && (cleanPhone.length === 10 || cleanPhone.length === 11)) {
    cleanPhone = `55${cleanPhone}`;
  }

  const catalogItems: CatalogItem[] = items.map((it, idx) => {
    const waText = `Olá! Tenho interesse no "${it.title}" que vi no mini-site da ${businessName || "sua empresa"}.`;
    const linkUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waText)}`
      : `https://wa.me/5511999999999?text=${encodeURIComponent(waText)}`;

    return {
      id: `item_cat_${idx + 1}_${Math.random().toString(36).substring(2, 7)}`,
      mediaType: "image",
      mediaUrl: it.mediaUrl,
      aspect: "square",
      title: it.title,
      description: it.description,
      price: it.price,
      oldPrice: it.oldPrice,
      priceColor: "#10b981",
      textColor: "#000000",
      buttonText: it.buttonText || "Pedir no WhatsApp",
      buttonColor: "#22c55e",
      buttonTextColor: "#ffffff",
      linkUrl,
      linkAlign: "center",
      badge: it.badge,
      badgeColor: it.badgeColor || preset.primaryColor,
    };
  });

  return [
    {
      id: `cat_group_${Math.random().toString(36).substring(2, 8)}`,
      name: "Catálogo & Destaques",
      carouselSpeed: 5,
      displayLayout: "carousel",
      items: catalogItems,
    },
  ];
}
