"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingBag, Heart, CheckCircle2, QrCode, CreditCard, Truck, X, Plus, Minus, Sparkles, MessageCircle, Home, LayoutGrid } from "lucide-react";

interface DemoProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
}

const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "p1", title: "Anel Solitário Zircônia", category: "Anéis", price: 89.9, oldPrice: 110.0, image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80" },
  { id: "p2", title: "Brinco Argola Cravejada", category: "Brincos", price: 79.9, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80" },
  { id: "p3", title: "Colar Ponto de Luz", category: "Colares", price: 99.0, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80" },
  { id: "p4", title: "Pulseira Elos Portugueses", category: "Pulseiras", price: 119.9, oldPrice: 139.9, image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80" },
  { id: "p5", title: "Conjunto Pérolas Naturais", category: "Conjuntos", price: 149.0, image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80" },
  { id: "p6", title: "Choker Fita Laminada", category: "Colares", price: 109.9, image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=400&q=80" },
  { id: "p7", title: "Trio de Anéis Minimalistas", category: "Anéis", price: 94.0, image: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=400&q=80" },
  { id: "p8", title: "Brinco Gota Esmeralda", category: "Brincos", price: 129.9, image: "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?w=400&q=80" },
  { id: "p9", title: "Bracelete Orgânico Dourado", category: "Pulseiras", price: 139.0, image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&q=80" },
  { id: "p10", title: "Relógio Clássico Dourado", category: "Relógios", price: 249.9, oldPrice: 299.9, image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&q=80" },
];

const CATEGORIES = ["Todas", "Anéis", "Brincos", "Colares", "Pulseiras", "Conjuntos", "Relógios"];
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function DemoSemijoiasStore() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<{ product: DemoProduct; qty: number }[]>([
    { product: DEMO_PRODUCTS[0], qty: 1 },
  ]);
  const [appTab, setAppTab] = useState<"home" | "products" | "favorites">("home");
  const [waNotice, setWaNotice] = useState<string | null>(null);
  const [zoomProduct, setZoomProduct] = useState<DemoProduct | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cep, setCep] = useState("01310-100");
  const [shippingOption, setShippingOption] = useState<"pac" | "sedex" | "retirar">("pac");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cartao">("pix");
  const [installments, setInstallments] = useState("3");
  const [pixCopied, setPixCopied] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  const filtered = useMemo(() => {
    return DEMO_PRODUCTS.filter((p) => {
      if (appTab === "favorites" && !favorites.includes(p.id)) return false;
      const matchCat = category === "Todas" || p.category === category;
      const matchSearch = !search.trim() || p.title.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [appTab, category, favorites, search]);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const shippingCost = shippingOption === "pac" ? 14.9 : shippingOption === "sedex" ? 24.9 : 0;
  const pixDiscount = paymentMethod === "pix" ? subtotal * 0.1 : 0;
  const total = Math.max(0, subtotal - pixDiscount + shippingCost);

  function addToCart(product: DemoProduct) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  return (
    <section className="pt-16 sm:pt-20">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
          <Sparkles className="h-3.5 w-3.5" /> Teste agora na prática
        </span>
        <h2 className="font-display mt-3 text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">
          Veja como sua loja fica no celular 📱
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-base font-semibold text-[var(--muted)]">
          Clique nos produtos, filtre, adicione na sacola e simule um pagamento no PIX ou Cartão nesta loja de teste.
        </p>
      </div>

      {/* Moldura do Celular */}
      <div className="relative mx-auto mt-8 w-full max-w-[360px] rounded-[2.6rem] border-[7px] border-[#1D2B23] bg-[#FAF8F2] shadow-[0_28px_70px_rgba(29,43,35,0.28)] overflow-hidden">
        {/* Barra superior do celular */}
        <div className="flex items-center justify-between bg-[#1D2B23] px-5 py-1.5 text-[10px] font-bold text-white/80">
          <span>9:41</span>
          <span className="h-3 w-20 rounded-full bg-black/70" />
          <span>5G 🔋</span>
        </div>

        {waNotice && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-3 py-2 text-[11px] font-semibold text-emerald-950 flex items-center justify-between gap-2">
            <span>WhatsApp (Teste): &ldquo;Olá! Quero saber mais sobre {waNotice}&rdquo;</span>
            <button type="button" onClick={() => setWaNotice(null)} className="shrink-0 font-black">✕</button>
          </div>
        )}

        {/* Área rolável da loja */}
        <div className="h-[520px] overflow-y-auto px-3.5 pb-20 pt-3">
          {/* Cabeçalho da Loja */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#115E3C]/20 bg-white text-xl shadow-xs">
                💐
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h3 className="truncate text-sm font-black text-[#14261C]">Cor e Brilho Semijoias</h3>
                  <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-sky-500 text-[8px] font-black text-white">✓</span>
                </div>
                <p className="truncate text-[10px] font-semibold text-stone-600">Semi-joias com pedras coloridas ✨</p>
                <p className="truncate text-[9px] text-stone-500">Folheado a ouro 18k · Enviamos para todo o Brasil</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setOrderDone(false);
                setCheckoutOpen(true);
              }}
              aria-label="Abrir sacola"
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-800 shadow-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#115E3C] text-[9px] font-black text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>

          {/* Botões WhatsApp e Compartilhar */}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setWaNotice("Catálogo Cor e Brilho Semijoias")}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#115E3C] py-2 text-[11px] font-extrabold text-white shadow-xs hover:bg-[#0d4a2f]"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setWaNotice("Link da loja copiado (modo teste)")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#115E3C]/30 bg-white py-2 text-[11px] font-extrabold text-[#115E3C]"
            >
              🔗 Compartilhar
            </button>
          </div>

          {/* Busca */}
          <div className="relative mt-2.5">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar na loja..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-8 pr-3 text-xs text-stone-800 placeholder:text-stone-400 focus:border-[#115E3C] focus:outline-none"
            />
          </div>

          {/* Categorias Circulares */}
          <div className="mt-3 flex items-start gap-2.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const thumb =
                cat === "Todas"
                  ? DEMO_PRODUCTS[0].image
                  : DEMO_PRODUCTS.find((p) => p.category === cat)?.image || DEMO_PRODUCTS[0].image;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="flex shrink-0 flex-col items-center gap-1"
                >
                  <span
                    className={`h-11 w-11 rounded-full overflow-hidden border-2 p-0.5 bg-white ${
                      active ? "border-[#115E3C]" : "border-stone-200"
                    }`}
                  >
                    <img src={thumb} alt={cat} className="h-full w-full rounded-full object-cover" />
                  </span>
                  <span className={`text-[10px] font-bold ${active ? "text-[#115E3C]" : "text-stone-600"}`}>
                    {cat === "Todas" ? "Todos" : cat}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Banner da Loja */}
          <div
            className="mt-2.5 flex items-center justify-between rounded-2xl p-3.5 border border-[#115E3C]/15 shadow-xs"
            style={{ background: "linear-gradient(135deg, #F3F6EF 0%, #E3ECE2 55%, #D2E1D4 100%)" }}
          >
            <div>
              <p className="text-lg font-black leading-none text-[#115E3C]">10% OFF</p>
              <p className="mt-0.5 text-[11px] font-extrabold text-[#14261C]">no pagamento no Pix</p>
              <p className="text-[10px] font-semibold text-stone-600">Brilhe mais por menos</p>
            </div>
            <img
              src={DEMO_PRODUCTS[2].image}
              alt="Colar 10% OFF"
              className="h-16 w-16 rounded-xl object-cover shadow-sm"
            />
          </div>

          {/* Grade de 10 Produtos */}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {filtered.map((p) => {
              const isFav = favorites.includes(p.id);
              return (
                <div key={p.id} className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-2 shadow-sm">
                  <div>
                    <div
                      onMouseEnter={() => setZoomProduct(p)}
                      onMouseLeave={() => setZoomProduct(null)}
                      onClick={() => setZoomProduct((cur) => (cur?.id === p.id ? null : p))}
                      className="group relative overflow-hidden rounded-xl bg-stone-100 aspect-square cursor-zoom-in"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-125"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFavorites((prev) =>
                            prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                          )
                        }
                        aria-label="Favoritar"
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-stone-600 shadow"
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>
                      {p.oldPrice && (
                        <span className="absolute left-1.5 top-1.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white">
                          -{Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)}%
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-tight text-stone-800">{p.title}</p>
                  </div>
                  <div className="mt-1.5">
                    {p.oldPrice && (
                      <p className="text-[9px] text-stone-400 line-through">{brl(p.oldPrice)}</p>
                    )}
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-black text-[#115E3C]">{brl(p.price)}</p>
                      <button
                        type="button"
                        onClick={() => setWaNotice(p.title)}
                        title="Tirar dúvida no WhatsApp"
                        aria-label={`Chamar no WhatsApp sobre ${p.title}`}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm hover:bg-emerald-600 active:scale-95 transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="mt-0.5 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800">
                      ❖ {brl(p.price * 0.9)} no Pix
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="mt-1.5 w-full rounded-xl bg-[#115E3C] py-1.5 text-[10px] font-extrabold text-white hover:bg-[#0d4a2f] active:scale-95 transition"
                    >
                      + Adicionar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Preview ampliado ao passar o mouse na imagem */}
        {zoomProduct && !checkoutOpen && (
          <div className="pointer-events-none absolute inset-x-4 top-20 z-30 rounded-2xl border-2 border-[#115E3C]/30 bg-white p-2.5 shadow-2xl">
            <img
              src={zoomProduct.image}
              alt={zoomProduct.title}
              className="aspect-square w-full rounded-xl object-cover"
            />
            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <p className="truncate text-xs font-black text-[#14261C]">{zoomProduct.title}</p>
              <span className="shrink-0 text-xs font-black text-[#115E3C]">{brl(zoomProduct.price)}</span>
            </div>
          </div>
        )}

        {/* Barra da Sacola flutuante acima da navegação */}
        {totalItems > 0 && !checkoutOpen && (
          <div className="absolute inset-x-3 bottom-16">
            <button
              type="button"
              onClick={() => {
                setOrderDone(false);
                setCheckoutOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-2xl bg-[#115E3C] px-4 py-2.5 text-white shadow-xl"
            >
              <span className="flex items-center gap-2 text-xs font-extrabold">
                <ShoppingBag className="h-4 w-4 text-emerald-200" />
                Ver sacola ({totalItems})
              </span>
              <span className="text-xs font-black text-emerald-100">{brl(subtotal)} →</span>
            </button>
          </div>
        )}

        {/* Navegação inferior do App (Início, Produtos, Sacola, Favoritos) */}
        {!checkoutOpen && (
          <div className="grid grid-cols-4 border-t border-stone-200 bg-white px-2 py-2 text-center">
            <button
              type="button"
              onClick={() => {
                setAppTab("home");
                setCategory("Todas");
              }}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                appTab === "home" ? "text-[#115E3C]" : "text-stone-500"
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Início</span>
            </button>
            <button
              type="button"
              onClick={() => setAppTab("products")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                appTab === "products" ? "text-[#115E3C]" : "text-stone-500"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Produtos</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderDone(false);
                setCheckoutOpen(true);
              }}
              className="relative flex flex-col items-center gap-0.5 text-[10px] font-bold text-stone-500 hover:text-[#115E3C]"
            >
              <div className="relative">
                <ShoppingBag className="h-4 w-4" />
                {totalItems > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#115E3C] text-[8px] font-black text-white">
                    {totalItems}
                  </span>
                )}
              </div>
              <span>Sacola</span>
            </button>
            <button
              type="button"
              onClick={() => setAppTab("favorites")}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                appTab === "favorites" ? "text-[#115E3C]" : "text-stone-500"
              }`}
            >
              <Heart className={`h-4 w-4 ${appTab === "favorites" ? "fill-[#115E3C]" : ""}`} />
              <span>Favoritos</span>
            </button>
          </div>
        )}

        {/* Modal de Carrinho / PIX / Cartão dentro do celular */}
        {checkoutOpen && (
          <div className="absolute inset-0 z-20 flex flex-col bg-white">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
              <span className="text-sm font-black text-stone-900">
                {orderDone ? "Pedido Simulado!" : "Finalizar Pedido (Teste)"}
              </span>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="rounded-full p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderDone ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <CheckCircle2 className="h-14 w-14 text-emerald-600" />
                <h4 className="mt-3 text-base font-black text-stone-900">Pagamento Aprovado!</h4>
                <p className="mt-1 text-xs font-semibold text-stone-600">
                  Pedido de teste #1284 no valor de <strong>{brl(total)}</strong> via{" "}
                  <strong>{paymentMethod === "pix" ? "PIX" : `Cartão (${installments}x)`}</strong>.
                </p>
                <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-[11px] font-semibold text-emerald-800">
                  Na sua loja real, esse pedido chega na hora no seu painel e no WhatsApp!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderDone(false);
                    setCheckoutOpen(false);
                  }}
                  className="mt-5 w-full rounded-xl bg-[#ca8a04] py-2.5 text-xs font-black text-white"
                >
                  Voltar para a loja teste
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {/* Itens */}
                {cart.length === 0 ? (
                  <p className="py-8 text-center text-xs font-semibold text-stone-500">Sua sacola está vazia.</p>
                ) : (
                  <>
                    <div className="space-y-2">
                      {cart.map(({ product, qty }) => (
                        <div key={product.id} className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 p-2">
                          <img src={product.image} alt={product.title} className="h-10 w-10 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-bold text-stone-800">{product.title}</p>
                            <p className="text-[11px] font-black text-[#a16207]">{brl(product.price * qty)}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => updateQty(product.id, -1)} className="rounded bg-stone-100 p-1"><Minus className="h-3 w-3" /></button>
                            <span className="w-5 text-center text-xs font-bold">{qty}</span>
                            <button type="button" onClick={() => updateQty(product.id, 1)} className="rounded bg-stone-100 p-1"><Plus className="h-3 w-3" /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Frete pelo CEP */}
                    <div className="rounded-xl bg-stone-50 p-2.5 border border-stone-200">
                      <p className="flex items-center gap-1.5 text-[11px] font-black text-stone-800">
                        <Truck className="h-3.5 w-3.5 text-[#ca8a04]" /> Calcular Frete (Teste)
                      </p>
                      <input
                        type="text"
                        value={cep}
                        onChange={(e) => setCep(e.target.value)}
                        placeholder="Digite o CEP"
                        className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px]">
                        {[
                          { id: "pac", label: "PAC", val: "R$ 14,90" },
                          { id: "sedex", label: "SEDEX", val: "R$ 24,90" },
                          { id: "retirar", label: "Retirar", val: "Grátis" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setShippingOption(opt.id as "pac" | "sedex" | "retirar")}
                            className={`rounded-lg border p-1.5 font-bold ${
                              shippingOption === opt.id
                                ? "border-[#ca8a04] bg-amber-50 text-amber-950"
                                : "border-stone-200 bg-white text-stone-600"
                            }`}
                          >
                            <div>{opt.label}</div>
                            <div className="font-black">{opt.val}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Pagamento PIX / Cartão */}
                    <div className="rounded-xl bg-stone-50 p-2.5 border border-stone-200">
                      <p className="text-[11px] font-black text-stone-800">Forma de Pagamento (Teste)</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("pix")}
                          className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold ${
                            paymentMethod === "pix"
                              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                              : "border-stone-200 bg-white text-stone-700"
                          }`}
                        >
                          <QrCode className="h-3.5 w-3.5" /> PIX (-10%)
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("cartao")}
                          className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-extrabold ${
                            paymentMethod === "cartao"
                              ? "border-[#ca8a04] bg-amber-50 text-amber-900"
                              : "border-stone-200 bg-white text-stone-700"
                          }`}
                        >
                          <CreditCard className="h-3.5 w-3.5" /> Cartão
                        </button>
                      </div>

                      {paymentMethod === "pix" ? (
                        <div className="mt-2.5 rounded-xl bg-white p-2.5 text-center border border-emerald-200">
                          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200">
                            <QrCode className="h-10 w-10 text-emerald-700" />
                          </div>
                          <p className="mt-1.5 text-[10px] font-bold text-stone-600">QR Code PIX de demonstração</p>
                          <button
                            type="button"
                            onClick={() => setPixCopied(true)}
                            className="mt-1.5 rounded-lg bg-emerald-100 px-3 py-1 text-[10px] font-black text-emerald-800"
                          >
                            {pixCopied ? "✓ Código PIX copiado!" : "Copiar PIX Copia e Cola"}
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2.5 space-y-1.5">
                          <select
                            value={installments}
                            onChange={(e) => setInstallments(e.target.value)}
                            className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-800"
                          >
                            {[1, 2, 3, 6, 12].map((n) => (
                              <option key={n} value={String(n)}>
                                {n}x de {brl(total / n)} sem juros (teste)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Resumo e Botão */}
                    <div className="rounded-xl bg-stone-900 p-3 text-white">
                      <div className="flex justify-between text-[11px] text-stone-300">
                        <span>Subtotal</span>
                        <span>{brl(subtotal)}</span>
                      </div>
                      {pixDiscount > 0 && (
                        <div className="flex justify-between text-[11px] text-emerald-400 font-bold">
                          <span>Desconto PIX (10%)</span>
                          <span>-{brl(pixDiscount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[11px] text-stone-300">
                        <span>Frete ({cep || "CEP"})</span>
                        <span>{shippingCost === 0 ? "Grátis" : brl(shippingCost)}</span>
                      </div>
                      <div className="mt-1.5 flex justify-between border-t border-stone-700 pt-1.5 text-sm font-black">
                        <span>Total</span>
                        <span className="text-amber-300">{brl(total)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOrderDone(true)}
                        className="mt-2.5 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-black text-white hover:bg-emerald-400"
                      >
                        {paymentMethod === "pix" ? "Simular Pagamento PIX" : "Simular Pagamento Cartão"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
