export const mockEmpresas = [
  {
    id: 1,
    nome: "Uni Internet Jaru",
    google_place_id: "ChIJu...",
    latitude_central: -10.4385,
    longitude_central: -62.4664,
    palavras_chave: ["Internet Fibra", "Provedor Jaru"],
    status_assinatura: "Ativo"
  }
];

export const mockHistoricoRanking = [
  { id: 1, empresa_id: 1, data: "2024-03-25", lat: -10.4385, lng: -62.4664, posicao: 1, cor: "verde" },
  { id: 2, empresa_id: 1, data: "2024-03-25", lat: -10.4390, lng: -62.4669, posicao: 5, cor: "amarelo" },
  { id: 3, empresa_id: 1, data: "2024-03-25", lat: -10.4380, lng: -62.4659, posicao: 12, cor: "vermelho" },
];

export const mockFeedbacks = [
  { id: 1, nota: 2, comentario: "Suporte lento no domingo.", telefone: "69999999999", resolvido: false },
  { id: 2, nota: 5, comentario: "Melhor internet da região!", telefone: "69888888888", resolvido: true },
];

export const mockTarefasIA = [
  { id: 1, tipo: "Postagem", titulo: "Oferta Fibra Rural", sugestao: "🚀 Conectividade sem limites para o campo! Conheça nossos planos rurais..." },
  { id: 2, tipo: "Resposta", titulo: "Crítica de Velocidade", sugestao: "Olá! Sentimos muito. Já estamos enviando um técnico para verificar seu sinal..." },
];
