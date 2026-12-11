import { LandingBlock, NavbarConfig } from "./landingPageTypes";

export const DEFAULT_PARTNER_NAVBAR_CONFIG: NavbarConfig = {
  logoType: "icon",
  logoText: "Noé Flow • Parceiros",
  logoUrl: "",
  logoHeight: 32,
  logoLink: "/parceiro/convite",
  links: [
    { id: "p-link-1", label: "Como Funciona", url: "#como-funciona" },
    { id: "p-link-2", label: "Comissões", url: "#comissoes" },
    { id: "p-link-3", label: "Garantia", url: "#garantia" },
    { id: "p-link-4", label: "Dúvidas", url: "#faq" },
  ],
  primaryCta: {
    visible: true,
    text: "QUERO SER PARCEIRO AGORA",
    url: "/parceiro/cadastro",
    bgColor: "#d946ef",
    textColor: "#ffffff",
    variant: "gradient",
  },
  secondaryCta: {
    visible: true,
    text: "Área do Parceiro",
    url: "/parceiro/login",
  },
  style: {
    theme: "dark",
    sticky: true,
    maxWidth: "default",
    borderBottom: true,
  },
};

export const DEFAULT_PARTNER_LANDING_BLOCKS: LandingBlock[] = [
  {
    id: "partner-hero",
    type: "hero",
    visible: true,
    data: {
      badge: "Programa Oficial de Parcerias de Expansão • Noé Flow",
      title: "Construa sua carteira de renda recorrente indicando",
      highlightTitle: "a plataforma de automação que todo negócio precisa.",
      description:
        "Ganhe comissão imediata no Front (1ª venda) + Recorrência Mensal todo mês enquanto seus clientes indicados permanecerem ativos. Painel exclusivo com links rastreáveis e simulador em tempo real.",
      primaryCtaText: "CADASTRAR COMO PARCEIRO DE EXPANSÃO",
      primaryCtaUrl: "/parceiro/cadastro",
      secondaryCtaText: "Já sou Parceiro (Entrar)",
      secondaryCtaUrl: "/parceiro/login",
      socialProofText: "Comissões no Front + Recorrência todo mês via Pix",
      mediaType: "image",
      heroImageUrl: "/api/media/file/hero_mockup.jpg",
      phoneColor: "black",
      showPhoneFrame: true,
    },
  },
  {
    id: "partner-stats",
    type: "statsCounter",
    visible: true,
    data: {
      badge: "Modelo de Ganhos Duplo",
      title: "Por que os melhores parceiros escolhem o Noé Flow",
      description: "Você faz a indicação uma única vez e recebe todos os meses.",
      theme: "dark",
      items: [
        { value: "Front Imediato", label: "Comissão na 1ª Venda", sublabel: "Receba logo na ativação do cliente" },
        { value: "Recorrência", label: "Renda Passiva Mensal", sublabel: "Enquanto a assinatura estiver ativa" },
        { value: "100% Rastreável", label: "Link Exclusivo (?ref=)", sublabel: "Atribuição automática no checkout" },
        { value: "Via Pix", label: "Pagamento Rápido", sublabel: "Direto na sua chave Pix cadastrada" },
      ],
    },
  },
  {
    id: "partner-timeline",
    type: "timeline",
    visible: true,
    data: {
      badge: "Como Funciona",
      title: "3 passos simples para começar a faturar hoje",
      description: "Sem burocracia: cadastre-se e pegue seus links em menos de 2 minutos.",
      theme: "light",
      items: [
        {
          step: "PASSO 1",
          title: "Faça seu cadastro gratuito de Parceiro",
          desc: "Crie sua conta exclusiva no Portal de Parceiros informando seu WhatsApp e sua chave Pix para recebimento.",
        },
        {
          step: "PASSO 2",
          title: "Copie seus Links Rastreáveis de cada solução",
          desc: "Dentro do painel você tem links prontos para divulgar o Noé Flow, Bio Site, Clube de Fidelidade e demais planos.",
        },
        {
          step: "PASSO 3",
          title: "Acompanhe cliques, leads e comissões em tempo real",
          desc: "Cada cliente que assinar pelo seu link gera comissão de Front imediata e entra para a sua carteira de Recorrência Mensal.",
        },
      ],
    },
  },
  {
    id: "partner-before-after",
    type: "beforeAfter",
    visible: true,
    data: {
      badge: "Compare os Modelos",
      title: "Afiliação comum vs. Parceria de Expansão Noé Flow",
      description: "Veja por que construir carteira recorrente é muito mais lucrativo:",
      theme: "light",
      beforeLabel: "AFILIADO COMUM",
      afterLabel: "PARCEIRO DE EXPANSÃO NOÉ FLOW",
      beforeTitle: "Começa do zero todo mês",
      afterTitle: "Empilha renda recorrente mês após mês",
      beforeItems: [
        "Ganha apenas uma vez e perde o cliente",
        "Precisa vender todo dia apenas para pagar as contas",
        "Produtos difíceis de explicar e com alto reembolso",
        "Sem painel claro de carteira ativa",
      ],
      afterItems: [
        "Ganha comissão forte no Front + Recorrência todo mês",
        "Sua renda mensal cresce conforme sua carteira acumula",
        "Sistema indispensável que os comércios usam todos os dias",
        "Painel próprio com simulador de metas e rastreio completo",
      ],
    },
  },
  {
    id: "partner-plans",
    type: "plans",
    visible: true,
    data: {
      badge: "Planos de Parceiro (Expansão)",
      title: "Escolha sua modalidade de",
      highlightTitle: "Parceiro Oficial Noé Flow.",
      description: "Veja as ferramentas liberadas no seu painel e clique para fazer seu cadastro agora:",
    },
  },
  {
    id: "partner-faq",
    type: "faq",
    visible: true,
    data: {
      badge: "Dúvidas Frequentes",
      title: "Perguntas sobre o Programa de Parceiros",
      description: "Tudo o que você precisa saber antes de criar sua conta.",
      items: [
        {
          question: "Preciso pagar para me cadastrar como Parceiro?",
          answer: "Você pode criar sua conta agora mesmo pelo botão de cadastro e acessar seu painel com seus links rastreáveis e simulador de ganhos.",
        },
        {
          question: "Como o sistema sabe que a venda veio de mim?",
          answer: "Todos os seus links possuem seu código único (?ref=seu-codigo). Quando o cliente clica, o sistema grava seu identificador e vincula o cadastro e a assinatura diretamente à sua carteira.",
        },
        {
          question: "Como recebo minhas comissões?",
          answer: "As comissões de Front (1ª venda) e Recorrência Mensal são pagas diretamente na Chave Pix que você informa no seu painel de parceiro.",
        },
      ],
    },
  },
  {
    id: "partner-cta",
    type: "cta",
    visible: true,
    data: {
      title: "Pronto para se tornar um",
      highlightTitle: "Parceiro de Expansão Oficial?",
      description: "Crie sua conta agora, acesse seu painel exclusivo e pegue seus links rastreáveis.",
      buttonText: "CRIAR MINHA CONTA DE PARCEIRO AGORA",
      buttonUrl: "/parceiro/cadastro",
      icon: "Zap",
    },
  },
];

