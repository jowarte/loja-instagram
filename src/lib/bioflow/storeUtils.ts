import type { StoreLocale, StoreSettings } from "./types";

export function parseStoreSettings(raw: unknown): StoreSettings {
  if (!raw) return {};
  if (typeof raw === "object") return raw as StoreSettings;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as StoreSettings;
    } catch {
      return {};
    }
  }
  return {};
}

// ==================== PIX EMV (BR CODE) + CRC16 ====================
function emvField(id: string, value: string): string {
  const len = String(value.length).padStart(2, "0");
  return `${id}${len}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function sanitizeAscii(str: string, maxLen: number): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 .\-]/g, "")
    .trim()
    .slice(0, maxLen) || "LOJA";
}

export function generatePixEmvPayload(params: {
  pixKey: string;
  merchantName: string;
  merchantCity?: string;
  amount?: number;
  txid?: string;
}): string {
  const key = params.pixKey.trim();
  if (!key) return "";

  const gui = emvField("00", "br.gov.bcb.pix");
  const keyField = emvField("01", key);
  const merchantAccount = emvField("26", `${gui}${keyField}`);

  const amountVal = params.amount && params.amount > 0 ? params.amount.toFixed(2) : "";
  const txid = sanitizeAscii(params.txid || "LOJA", 25).replace(/\s+/g, "") || "LOJA";

  const parts = [
    emvField("00", "01"),
    merchantAccount,
    emvField("52", "0000"),
    emvField("53", "986"),
    amountVal ? emvField("54", amountVal) : "",
    emvField("58", "BR"),
    emvField("59", sanitizeAscii(params.merchantName, 25)),
    emvField("60", sanitizeAscii(params.merchantCity || "SAO PAULO", 15)),
    emvField("62", emvField("05", txid)),
    "6304",
  ].join("");

  return `${parts}${crc16Ccitt(parts)}`;
}

// ==================== 4 IDIOMAS (PT-BR, PT-PT, ES, EN) ====================
export const STORE_I18N: Record<
  StoreLocale,
  {
    searchPlaceholder: string;
    share: string;
    addToCart: string;
    buy: string;
    cart: string;
    emptyCart: string;
    subtotal: string;
    discount: string;
    shipping: string;
    total: string;
    couponPlaceholder: string;
    apply: string;
    cepPlaceholder: string;
    calcShipping: string;
    delivery: string;
    pickup: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    addressPlaceholder: string;
    notesPlaceholder: string;
    itemNotesPlaceholder: string;
    paymentMethod: string;
    pixDiscountBadge: string;
    installmentsUpTo: string;
    finishWhatsapp: string;
    finishOnline: string;
    copyPix: string;
    copied: string;
    giftProgress: string;
    giftUnlocked: string;
    allCategories: string;
    noProducts: string;
    selectOption: string;
    freeShipping: string;
  }
> = {
  "pt-BR": {
    searchPlaceholder: "Buscar produto...",
    share: "Compartilhar",
    addToCart: "Adicionar",
    buy: "Comprar",
    cart: "Seu Carrinho",
    emptyCart: "Seu carrinho está vazio",
    subtotal: "Subtotal",
    discount: "Desconto",
    shipping: "Frete",
    total: "Total",
    couponPlaceholder: "Cupom de desconto",
    apply: "Aplicar",
    cepPlaceholder: "Seu CEP (ex: 01310-100)",
    calcShipping: "Calcular",
    delivery: "Entrega",
    pickup: "Retirada",
    namePlaceholder: "Seu nome completo",
    phonePlaceholder: "Seu WhatsApp (com DDD)",
    addressPlaceholder: "Rua, número, bairro e complemento",
    notesPlaceholder: "Observações gerais do pedido...",
    itemNotesPlaceholder: "Obs. deste item (ex: nome p/ personalizar)",
    paymentMethod: "Forma de pagamento",
    pixDiscountBadge: "no PIX",
    installmentsUpTo: "ou até",
    finishWhatsapp: "Finalizar Pedido no WhatsApp",
    finishOnline: "Pagar Online Agora",
    copyPix: "Copiar PIX Copia e Cola",
    copied: "Copiado!",
    giftProgress: "Falta {missing} para ganhar: {gift}",
    giftUnlocked: "Parabéns, você ganhou: {gift}!",
    allCategories: "Todos",
    noProducts: "Nenhum produto encontrado",
    selectOption: "Escolha as opções",
    freeShipping: "Frete Grátis",
  },
  "pt-PT": {
    searchPlaceholder: "Procurar produto...",
    share: "Partilhar",
    addToCart: "Adicionar",
    buy: "Comprar",
    cart: "O seu Carrinho",
    emptyCart: "O seu carrinho está vazio",
    subtotal: "Subtotal",
    discount: "Desconto",
    shipping: "Envio",
    total: "Total",
    couponPlaceholder: "Código promocional",
    apply: "Aplicar",
    cepPlaceholder: "Código postal",
    calcShipping: "Calcular",
    delivery: "Entrega",
    pickup: "Levantar na loja",
    namePlaceholder: "O seu nome completo",
    phonePlaceholder: "WhatsApp / Telemóvel",
    addressPlaceholder: "Morada completa",
    notesPlaceholder: "Notas da encomenda...",
    itemNotesPlaceholder: "Nota deste artigo",
    paymentMethod: "Método de pagamento",
    pixDiscountBadge: "à vista",
    installmentsUpTo: "ou até",
    finishWhatsapp: "Finalizar no WhatsApp",
    finishOnline: "Pagar Online",
    copyPix: "Copiar código PIX",
    copied: "Copiado!",
    giftProgress: "Falta {missing} para ganhar: {gift}",
    giftUnlocked: "Parabéns, ganhou: {gift}!",
    allCategories: "Todos",
    noProducts: "Nenhum produto encontrado",
    selectOption: "Escolha as opções",
    freeShipping: "Envio Grátis",
  },
  es: {
    searchPlaceholder: "Buscar producto...",
    share: "Compartir",
    addToCart: "Agregar",
    buy: "Comprar",
    cart: "Tu Carrito",
    emptyCart: "Tu carrito está vacío",
    subtotal: "Subtotal",
    discount: "Descuento",
    shipping: "Envío",
    total: "Total",
    couponPlaceholder: "Cupón de descuento",
    apply: "Aplicar",
    cepPlaceholder: "Código postal",
    calcShipping: "Calcular",
    delivery: "Envío",
    pickup: "Retiro en tienda",
    namePlaceholder: "Tu nombre completo",
    phonePlaceholder: "Tu WhatsApp",
    addressPlaceholder: "Dirección completa",
    notesPlaceholder: "Notas del pedido...",
    itemNotesPlaceholder: "Nota de este artículo",
    paymentMethod: "Método de pago",
    pixDiscountBadge: "al contado",
    installmentsUpTo: "o hasta",
    finishWhatsapp: "Finalizar por WhatsApp",
    finishOnline: "Pagar Online",
    copyPix: "Copiar código PIX",
    copied: "¡Copiado!",
    giftProgress: "Falta {missing} para ganar: {gift}",
    giftUnlocked: "¡Felicidades, ganaste: {gift}!",
    allCategories: "Todos",
    noProducts: "No se encontraron productos",
    selectOption: "Elige las opciones",
    freeShipping: "Envío Gratis",
  },
  en: {
    searchPlaceholder: "Search product...",
    share: "Share",
    addToCart: "Add",
    buy: "Buy",
    cart: "Your Cart",
    emptyCart: "Your cart is empty",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    total: "Total",
    couponPlaceholder: "Discount coupon",
    apply: "Apply",
    cepPlaceholder: "ZIP / Postal Code",
    calcShipping: "Calculate",
    delivery: "Delivery",
    pickup: "Pickup",
    namePlaceholder: "Your full name",
    phonePlaceholder: "Your WhatsApp / Phone",
    addressPlaceholder: "Full street address",
    notesPlaceholder: "Order notes...",
    itemNotesPlaceholder: "Item note (e.g. custom name)",
    paymentMethod: "Payment method",
    pixDiscountBadge: "instant",
    installmentsUpTo: "or up to",
    finishWhatsapp: "Order via WhatsApp",
    finishOnline: "Pay Online Now",
    copyPix: "Copy PIX Code",
    copied: "Copied!",
    giftProgress: "{missing} away from free gift: {gift}",
    giftUnlocked: "Congrats! You unlocked: {gift}!",
    allCategories: "All",
    noProducts: "No products found",
    selectOption: "Select options",
    freeShipping: "Free Shipping",
  },
};
