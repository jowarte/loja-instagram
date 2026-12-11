export const PLANS = [
  {
    id: 'free',
    title: 'Free',
    price: 'R$ 0,00',
    color: 'border-zinc-800',
    features: [
      { name: 'Contatos', limit: '2' },
      { name: 'Campanhas', limit: '10/mês' },
      { name: 'Bot Replies', limit: '10' },
      { name: 'Bot Flows', limit: '5' },
      { name: 'IA Chat Bot', status: 'Ativado' },
    ]
  },
  {
    id: 'standard',
    title: 'Standard',
    price: 'R$ 97,00',
    popular: true,
    color: 'border-blue-500/50',
    features: [
      { name: 'Contatos', limit: '5.000' },
      { name: 'Campanhas', limit: '100/mês' },
      { name: 'Bot Replies', limit: '100' },
      { name: 'Bot Flows', limit: '50' },
      { name: 'IA Chat Bot', status: 'Ativado' },
      { name: 'Time/Agentes', limit: '5' },
    ]
  },
  {
    id: 'premium',
    title: 'Premium',
    price: 'R$ 197,00',
    color: 'border-indigo-500/50',
    features: [
      { name: 'Contatos', limit: '15.000' },
      { name: 'Campanhas', limit: 'Ilimitado' },
      { name: 'Bot Replies', limit: 'Ilimitado' },
      { name: 'Bot Flows', limit: 'Ilimitado' },
      { name: 'IA Chat Bot', status: 'Ativado' },
      { name: 'Time/Agentes', limit: '10' },
      { name: 'Whitelabel', status: 'Ativado' },
    ]
  },
  {
    id: 'ultimate',
    title: 'Ultimate',
    price: 'R$ 497,00',
    color: 'border-amber-500/50',
    features: [
      { name: 'Contatos', limit: 'Ilimitado' },
      { name: 'Campanhas', limit: 'Ilimitado' },
      { name: 'Bot Replies', limit: 'Ilimitado' },
      { name: 'Bot Flows', limit: 'Ilimitado' },
      { name: 'IA Chat Bot', status: 'Ativado' },
      { name: 'Time/Agentes', limit: 'Ilimitado' },
      { name: 'Whitelabel', status: 'Ativado' },
      { name: 'Suporte VIP', status: 'Ativado' },
    ]
  }
];
