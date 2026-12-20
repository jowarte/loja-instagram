"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search, Share2, MessageCircle, Plus, Minus, ShoppingBag,
  X, Copy, Check, ChevronLeft, ChevronRight, Gift, Tag,
  Truck, QrCode, CreditCard, Globe, Sparkles, Images, Play,
  Bell, ShoppingCart, Heart, Home, LayoutGrid, Receipt, User,
} from "lucide-react";
import type { CatalogGroup, CatalogItem, StoreLocale, StoreSettings } from "@/lib/bioflow/types";
import { STORE_I18N } from "@/lib/bioflow/storeUtils";

interface ClientStorefrontCatalogProps {
  group: CatalogGroup;
  siteName: string;
  slug: string;
  primaryColor: string;
  textColor: string;
  pixKey?: string | null;
  pixType?: string | null;
  fallbackWhatsapp?: string;
  siteLogoUrl?: string | null;
  siteDescription?: string | null;
  storeSettings?: StoreSettings;
}

interface CartEntry {
  key: string;
  item: CatalogItem;
  qty: number;
  unitPrice: number;
  variationLabel?: string;
  itemNotes?: string;
}

interface SavedLocalOrder {
  orderNumber: string;
  total: number;
  createdAt: string;
  itemsCount: number;
}

function parsePriceNumber(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatBRL(val: number): string {
  return `R$ ${val.toFixed(2).replace(".", ",")}`;
}

function detectOrderSource(): string {
  if (typeof window === "undefined") return "Direto";
  const params = new URLSearchParams(window.location.search);
  const utm = (params.get("utm_source") || params.get("src") || "").toLowerCase();
  const ref = (document.referrer || "").toLowerCase();
  const combined = `${utm} ${ref}`;
  if (combined.includes("instagram") || combined.includes("ig")) return "Instagram";
  if (combined.includes("whatsapp") || combined.includes("wa.me")) return "WhatsApp";
  if (combined.includes("google")) return "Google";
  if (combined.includes("facebook") || combined.includes("fb")) return "Facebook";
  return "Direto";
}

export function ClientStorefrontCatalog({
  group,
  siteName,
  slug,
  primaryColor,
  pixKey,
  fallbackWhatsapp,
  siteLogoUrl,
  siteDescription,
  storeSettings = {},
}: ClientStorefrontCatalogProps) {
  const accent = primaryColor || "#16a34a";
  const [locale, setLocale] = useState<StoreLocale>(storeSettings.defaultLocale || "pt-BR");
  const t = STORE_I18N[locale] || STORE_I18N["pt-BR"];

  const [activeNav, setActiveNav] = useState<"home" | "categories" | "favorites" | "orders" | "profile">("home");
  const [bannerDot, setBannerDot] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [localOrders, setLocalOrders] = useState<SavedLocalOrder[]>([]);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modal de produto
  const [detailItem, setDetailItem] = useState<CatalogItem | null>(null);
  const [hoverZoomItem, setHoverZoomItem] = useState<CatalogItem | null>(null);
  const [detailImgIdx, setDetailImgIdx] = useState(0);
  const [showDetailVideo, setShowDetailVideo] = useState(false);
  const [selectedVars, setSelectedVars] = useState<Record<string, number>>({});
  const [detailNotes, setDetailNotes] = useState("");

  // Checkout em 4 etapas
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3 | 4>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<"Entrega" | "Retirada">("Entrega");
  const [cep, setCep] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [shippingOptions, setShippingOptions] = useState<{ id: string; name: string; price: number; days: string }[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<{ id: string; name: string; price: number; days: string } | null>(null);
  const [loadingShipping, setLoadingShipping] = useState(false);

  // Cupom
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  // Pagamento & Pedido gerado
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "MERCADO_PAGO" | "INFINITEPAY" | "CARTAO" | "DINHEIRO">("PIX");
  const [notes, setNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    total: number;
    depositAmount: number;
    chargeAmount: number;
    pixPayload: string;
    externalPayUrl: string | null;
  } | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  const waNumber = (group.storeWhatsapp || fallbackWhatsapp || "").replace(/\D/g, "");
  const layout = group.displayLayout || "grid";

  useEffect(() => {
    try {
      const favRaw = localStorage.getItem(`store_favs_${slug}`);
      if (favRaw) setFavorites(JSON.parse(favRaw));
      const ordRaw = localStorage.getItem(`store_orders_${slug}`);
      if (ordRaw) setLocalOrders(JSON.parse(ordRaw));
      const profRaw = localStorage.getItem(`store_profile_${slug}`);
      if (profRaw) {
        const p = JSON.parse(profRaw);
        if (p.name) setCustomerName(p.name);
        if (p.phone) setCustomerPhone(p.phone);
        if (p.cep) setCep(p.cep);
        if (p.address) setCustomerAddress(p.address);
      }
    } catch {}
  }, [slug]);

  const saveProfileLocal = (name: string, phone: string) => {
    try {
      localStorage.setItem(`store_profile_${slug}`, JSON.stringify({ name, phone, cep, address: customerAddress }));
    } catch {}
  };

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      try { localStorage.setItem(`store_favs_${slug}`, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (layout !== "carousel" || !group.storeAutoSlide || isPaused) return;
    const intervalMs = Math.max(2, Number(group.carouselSpeed) || 4) * 1000;
    const timer = setInterval(() => {
      const el = slideRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: 160, behavior: "smooth" });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [layout, group.storeAutoSlide, group.carouselSpeed, isPaused]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    group.items.forEach((it) => {
      if (it.category?.trim()) set.add(it.category.trim());
    });
    return Array.from(set);
  }, [group.items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return group.items.filter((it) => {
      if (activeNav === "favorites" && !favorites.includes(it.id)) return false;
      if (selectedCategory !== "ALL" && it.category?.trim() !== selectedCategory) return false;
      if (!q) return true;
      return (
        it.title.toLowerCase().includes(q) ||
        (it.description || "").toLowerCase().includes(q) ||
        (it.category || "").toLowerCase().includes(q)
      );
    });
  }, [group.items, search, selectedCategory, activeNav, favorites]);

  const openProductDetail = (item: CatalogItem) => {
    setDetailItem(item);
    setDetailImgIdx(0);
    setShowDetailVideo(false);
    const defaults: Record<string, number> = {};
    (item.variations || []).forEach((v) => {
      if (v.options.length > 0) defaults[v.id] = 0;
    });
    setSelectedVars(defaults);
    setDetailNotes("");
  };

  const getDetailUnitPrice = (item: CatalogItem): number => {
    let price = parsePriceNumber(item.price);
    (item.variations || []).forEach((v) => {
      const opt = v.options[selectedVars[v.id] ?? 0];
      if (opt?.price && parsePriceNumber(opt.price) > 0) {
        price = parsePriceNumber(opt.price);
      }
    });
    return price;
  };

  const addToCartDirect = (item: CatalogItem) => {
    if ((item.variations && item.variations.length > 0) || item.allowNotes || item.videoUrl || (item.gallery && item.gallery.length > 1)) {
      openProductDetail(item);
      return;
    }
    const unitPrice = parsePriceNumber(item.price);
    addCartEntry({ key: item.id, item, qty: 1, unitPrice });
  };

  const addCartEntry = (entry: CartEntry) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === entry.key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + entry.qty };
        return copy;
      }
      return [...prev, entry];
    });
  };

  const handleAddFromModal = () => {
    if (!detailItem) return;
    const varLabels = (detailItem.variations || [])
      .map((v) => {
        const opt = v.options[selectedVars[v.id] ?? 0];
        return opt ? `${v.name}: ${opt.label}` : "";
      })
      .filter(Boolean)
      .join(" | ");
    const unitPrice = getDetailUnitPrice(detailItem);
    const key = `${detailItem.id}::${varLabels}::${detailNotes.trim()}`;
    addCartEntry({
      key,
      item: detailItem,
      qty: 1,
      unitPrice,
      variationLabel: varLabels || undefined,
      itemNotes: detailNotes.trim() || undefined,
    });
    setDetailItem(null);
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0)
    );
  };

  const totalItems = cart.reduce((acc, c) => acc + c.qty, 0);
  const subtotal = cart.reduce((acc, c) => acc + c.unitPrice * c.qty, 0);

  const giftState = useMemo(() => {
    if (!storeSettings.giftEnabled || !storeSettings.giftName || !storeSettings.giftThreshold) return null;
    const eligibleEntries = storeSettings.giftCategory
      ? cart.filter((c) => (c.item.category || "").toLowerCase() === storeSettings.giftCategory!.toLowerCase())
      : cart;
    const currentVal =
      storeSettings.giftType === "QTY"
        ? eligibleEntries.reduce((a, c) => a + c.qty, 0)
        : eligibleEntries.reduce((a, c) => a + c.unitPrice * c.qty, 0);
    const threshold = Number(storeSettings.giftThreshold);
    const pct = Math.min(100, Math.round((currentVal / threshold) * 100));
    const unlocked = currentVal >= threshold;
    const missingNum = Math.max(0, threshold - currentVal);
    const missingLabel = storeSettings.giftType === "QTY" ? `${missingNum} un.` : formatBRL(missingNum);
    return { unlocked, pct, missingLabel, giftName: storeSettings.giftName };
  }, [cart, storeSettings]);

  const pixDiscountPct = paymentMethod === "PIX" ? Number(storeSettings.pixDiscountPercent || 0) : 0;
  const pixDiscountAmount = Number(((subtotal * pixDiscountPct) / 100).toFixed(2));
  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalDiscount = Math.min(subtotal, couponDiscount + pixDiscountAmount);
  const shippingCost = deliveryType === "Entrega" && selectedShipping ? selectedShipping.price : 0;
  const finalTotal = Math.max(0, Number((subtotal - totalDiscount + shippingCost).toFixed(2)));
  const depositPct = storeSettings.depositEnabled ? Number(storeSettings.depositPercent || 50) : 0;
  const depositAmount = depositPct > 0 ? Number(((finalTotal * depositPct) / 100).toFixed(2)) : 0;
  const chargeNow = depositAmount > 0 ? depositAmount : finalTotal;

  const handleCalculateShipping = async () => {
    const clean = cep.replace(/\D/g, "");
    if (clean.length !== 8) return;
    setLoadingShipping(true);
    try {
      const weightGrams = cart.reduce((acc, c) => acc + (c.item.weightGrams || 350) * c.qty, 0);
      const res = await fetch(`/api/biosite/${slug}/store/shipping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: clean, subtotal, weightGrams }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.options)) {
        setShippingOptions(data.options);
        setSelectedShipping(data.options[0] || null);
        if (data.addressInfo?.logradouro && !customerAddress) {
          setCustomerAddress(
            `${data.addressInfo.logradouro}, ${data.addressInfo.bairro || ""} - ${data.addressInfo.localidade || ""}/${data.addressInfo.uf || ""}`
          );
        }
      }
    } finally {
      setLoadingShipping(false);
    }
  };

  const handleApplyCoupon = async () => {
    setCouponError("");
    if (!couponInput.trim()) return;
    const res = await fetch(`/api/biosite/${slug}/store/validate-coupon`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCouponError(data.error || "Cupom inválido.");
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
  };

  const shareStoreWhatsApp = () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `/${slug}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(`🛍️ *${siteName}*\nConfira nossa loja:\n${url}`)}`, "_blank");
  };

  const buildWhatsappMessage = (orderNumber: string) => {
    const lines = cart.map((c, idx) => {
      const varTxt = c.variationLabel ? ` (${c.variationLabel})` : "";
      const noteTxt = c.itemNotes ? `\n   _Obs: ${c.itemNotes}_` : "";
      return `${idx + 1}. *${c.qty}x ${c.item.title}*${varTxt} — ${formatBRL(c.unitPrice * c.qty)}${noteTxt}`;
    });

    const parts = [
      `🛍️ *NOVO PEDIDO ${orderNumber} — ${siteName}*`,
      customerName ? `👤 *Cliente:* ${customerName}` : "",
      customerPhone ? `📱 *WhatsApp:* ${customerPhone}` : "",
      `🚚 *Tipo:* ${deliveryType}`,
      deliveryType === "Entrega" && customerAddress ? `📍 *Endereço:* ${customerAddress} (CEP ${cep})` : "",
      selectedShipping && deliveryType === "Entrega" ? `📦 *Frete (${selectedShipping.name}):* ${formatBRL(selectedShipping.price)}` : "",
      appliedCoupon ? `🏷️ *Cupom (${appliedCoupon.code}):* -${formatBRL(appliedCoupon.discountAmount)}` : "",
      pixDiscountAmount > 0 ? `💸 *Desconto PIX (${pixDiscountPct}%):* -${formatBRL(pixDiscountAmount)}` : "",
      giftState?.unlocked ? `🎁 *BRINDE DESBLOQUEADO:* ${giftState.giftName}` : "",
      `💳 *Pagamento:* ${paymentMethod}`,
      notes ? `📝 *Obs:* ${notes}` : "",
      "",
      "*Itens:*",
      ...lines,
      "",
      `💰 *TOTAL: ${formatBRL(finalTotal)}*`,
      depositAmount > 0 ? `🔐 *Entrada (${depositPct}% para produzir): ${formatBRL(depositAmount)}*\n📌 *Restante na entrega: ${formatBRL(finalTotal - depositAmount)}*` : "",
    ].filter(Boolean);

    return parts.join("\n");
  };

  const handleSubmitOrder = async (openWa: boolean) => {
    if (cart.length === 0 || submittingOrder) return;
    setSubmittingOrder(true);
    saveProfileLocal(customerName, customerPhone);
    try {
      const orderSource = detectOrderSource();
      const res = await fetch(`/api/biosite/${slug}/store/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName || "Cliente",
          customerPhone,
          customerCep: cep,
          customerAddress,
          deliveryType,
          shippingMethod: selectedShipping?.name,
          shippingCost,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          discountAmount: totalDiscount,
          giftName: giftState?.unlocked ? giftState.giftName : null,
          subtotal,
          orderSource,
          notes,
          items: cart.map((c) => ({
            itemId: c.item.id,
            title: c.item.title,
            price: c.unitPrice,
            qty: c.qty,
            variation: c.variationLabel,
            notes: c.itemNotes,
            mediaUrl: c.item.mediaUrl,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCreatedOrder({
          orderNumber: data.orderNumber,
          total: data.total,
          depositAmount: data.depositAmount || 0,
          chargeAmount: data.chargeAmount || data.total,
          pixPayload: data.pixPayload || "",
          externalPayUrl: data.externalPayUrl || null,
        });
        const nextSaved = [
          { orderNumber: data.orderNumber, total: data.total, createdAt: new Date().toLocaleDateString("pt-BR"), itemsCount: totalItems },
          ...localOrders,
        ].slice(0, 10);
        setLocalOrders(nextSaved);
        try { localStorage.setItem(`store_orders_${slug}`, JSON.stringify(nextSaved)); } catch {}

        setCheckoutStep(4);
        if (openWa && waNumber) {
          window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(buildWhatsappMessage(data.orderNumber))}`, "_blank");
        } else if (data.externalPayUrl) {
          window.open(data.externalPayUrl, "_blank");
        }
      }
    } finally {
      setSubmittingOrder(false);
    }
  };

  const maxInst = Number(storeSettings.maxInstallments || 0);
  const detailPhotos = detailItem
    ? Array.from(new Set([detailItem.mediaUrl, ...(detailItem.gallery || [])].filter(Boolean)))
    : [];

  const showBanner = storeSettings.bannerEnabled !== false;
  const bannerTopTitle = storeSettings.bannerTitle || "OFERTA DA";
  const bannerHighlight = storeSettings.bannerBadge || "SEMANA";
  const bannerSub = storeSettings.bannerSubtitle || "Produtos selecionados com até";
  const bannerDiscount = storeSettings.bannerDiscountTag || "30% OFF";
  const bannerPhoto =
    storeSettings.bannerImageUrl ||
    group.items[0]?.mediaUrl ||
    "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=80";

  const notifCount = (giftState ? 1 : 0) + (localOrders.length > 0 ? localOrders.length : 1);

  return (
    <div className="w-full bg-white text-zinc-900 rounded-[28px] border border-zinc-200/80 shadow-sm overflow-hidden flex flex-col min-h-[620px]">
      {/* 1. CABEÇALHO EXATO DO MODELO (Ícone Carrinho + Minha Loja + Slogan + Sino c/ badge + Carrinho c/ badge) */}
      <div className="px-4 pt-4 pb-2.5 flex items-center justify-between gap-2 bg-white">
        <div className="flex items-center gap-2.5 min-w-0">
          {siteLogoUrl ? (
            <img src={siteLogoUrl} alt={siteName} className="w-11 h-11 rounded-2xl object-cover border border-zinc-200 shrink-0" />
          ) : (
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ color: accent }}>
              <ShoppingCart className="w-9 h-9 stroke-[2.4]" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-black text-xl tracking-tight truncate leading-none" style={{ color: "#14532d" }}>
              {siteName}
            </h2>
            <p className="text-[11px] text-zinc-600 font-medium truncate mt-0.5">
              {siteDescription || "Compre fácil, economize mais!"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowOrdersModal(true)}
            className="relative p-2 rounded-full hover:bg-zinc-100 text-zinc-800 cursor-pointer"
            title="Notificações e Pedidos"
          >
            <Bell className="w-5 h-5 stroke-[2]" />
            <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow">
              {notifCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => { setCreatedOrder(null); setCheckoutStep(1); setIsCartOpen(true); }}
            className="relative p-2 rounded-full hover:bg-zinc-100 text-zinc-800 cursor-pointer"
            title={t.cart}
          >
            <ShoppingCart className="w-5 h-5 stroke-[2]" />
            <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* 2. CORPO DA LOJA */}
      <div className="px-4 pb-6 space-y-3.5 flex-1">
        {/* Barra de Busca Arredondada */}
        {group.storeShowSearch !== false && (
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-10 py-3 rounded-2xl text-xs font-medium bg-[#f2f4f5] text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300"
            />
            {group.storeShowShare !== false && (
              <button
                type="button"
                onClick={shareStoreWhatsApp}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl hover:bg-zinc-200/70 text-zinc-500 cursor-pointer"
                title={t.share}
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Pílulas de Categorias (Todas em destaque verde + demais em cinza suave) */}
        <div ref={categoriesRef} className="flex items-start gap-3 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => { setSelectedCategory("ALL"); setActiveNav("home"); }}
            className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
          >
            <span
              className="w-12 h-12 rounded-full overflow-hidden border-2 p-0.5 bg-white transition"
              style={{
                borderColor: selectedCategory === "ALL" && activeNav !== "favorites" ? accent : "#e5e7eb",
              }}
            >
              {group.items[0]?.mediaUrl ? (
                <img src={group.items[0].mediaUrl} alt="Todos" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="w-full h-full rounded-full bg-zinc-100 flex items-center justify-center text-xs font-black">✨</span>
              )}
            </span>
            <span
              className="text-[10px] font-extrabold"
              style={{ color: selectedCategory === "ALL" && activeNav !== "favorites" ? accent : "#4b5563" }}
            >
              Todos
            </span>
          </button>
          {(categories.length > 0 ? categories : ["Destaques", "Ofertas", "Novidades"]).map((cat) => {
            const isReal = categories.includes(cat);
            const isSelected = selectedCategory === cat;
            const thumb = group.items.find((it) => it.category === cat)?.mediaUrl || group.items[0]?.mediaUrl;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  if (isReal) { setSelectedCategory(cat); setActiveNav("categories"); }
                  else { setSelectedCategory("ALL"); setActiveNav("home"); }
                }}
                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
              >
                <span
                  className="w-12 h-12 rounded-full overflow-hidden border-2 p-0.5 bg-white transition"
                  style={{ borderColor: isSelected ? accent : "#e5e7eb" }}
                >
                  {thumb ? (
                    <img src={thumb} alt={cat} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="w-full h-full rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-black">{cat.slice(0, 2)}</span>
                  )}
                </span>
                <span
                  className="text-[10px] font-bold max-w-[60px] truncate"
                  style={{ color: isSelected ? accent : "#4b5563" }}
                >
                  {cat}
                </span>
              </button>
            );
          })}
        </div>

        {/* BANNER DO TOPO IGUAL À FOTO (Opcional via switch bannerEnabled) */}
        {showBanner && (
          <div className="space-y-2">
            <div
              className="relative rounded-3xl overflow-hidden p-4 flex items-center justify-between gap-2 min-h-[148px] shadow-xs border border-emerald-900/10"
              style={{
                background: "linear-gradient(135deg, #F3F6EF 0%, #E3ECE2 55%, #D2E1D4 100%)",
              }}
            >
              <div className="z-10 max-w-[58%] space-y-1">
                <p className="text-lg sm:text-xl font-black tracking-tight text-[#072b15] leading-none uppercase">
                  {bannerTopTitle}
                </p>
                <span
                  className="inline-block px-2.5 py-0.5 rounded-lg text-white font-black text-xl sm:text-2xl tracking-tight uppercase leading-tight shadow-xs"
                  style={{ backgroundColor: accent }}
                >
                  {bannerHighlight}
                </span>
                <p className="text-xs font-bold text-[#14532d] leading-snug pt-0.5">
                  {bannerSub}{" "}
                  <span className="inline-block px-2 py-0.5 rounded-md bg-red-500 text-white font-black text-xs shadow-xs">
                    {bannerDiscount}
                  </span>
                </p>
              </div>

              <div className="w-[42%] h-32 flex items-center justify-center shrink-0">
                <img
                  src={bannerPhoto}
                  alt={bannerHighlight}
                  className="w-full h-full object-cover rounded-2xl shadow-md border-2 border-white/60"
                />
              </div>
            </div>

            {/* Pontinhos indicadores do banner */}
            <div className="flex justify-center items-center gap-1.5">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBannerDot(idx)}
                  className="w-2 h-2 rounded-full transition cursor-pointer"
                  style={{ backgroundColor: bannerDot === idx ? accent : "#d4d4d8" }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Barra de Progresso do Brinde (se ativa) */}
        {giftState && (
          <div className="rounded-2xl p-3 bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
              <Gift className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>
                {giftState.unlocked
                  ? t.giftUnlocked.replace("{gift}", giftState.giftName)
                  : t.giftProgress.replace("{missing}", giftState.missingLabel).replace("{gift}", giftState.giftName)}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-emerald-200/70 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${giftState.pct}%`, backgroundColor: accent }} />
            </div>
          </div>
        )}

        {/* GRADE DE PRODUTOS ESTILO APP (3 cards lado a lado igual à foto!) */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-10 text-zinc-400 text-xs">{t.noProducts}</div>
        ) : (
          <div
            ref={slideRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className={
              layout === "carousel"
                ? "flex gap-2.5 overflow-x-auto snap-x snap-mandatory pb-2"
                : layout === "list"
                  ? "space-y-2.5"
                  : "grid grid-cols-3 gap-2"
            }
          >
            {filteredItems.map((item) => {
              const pNum = parsePriceNumber(item.price);
              const oldNum = parsePriceNumber(item.oldPrice);
              const discountPct = oldNum > pNum && pNum > 0 ? Math.round(((oldNum - pNum) / oldNum) * 100) : 0;
              const pixVal = storeSettings.pixDiscountPercent ? pNum * (1 - storeSettings.pixDiscountPercent / 100) : 0;
              const photoCount = Array.from(new Set([item.mediaUrl, ...(item.gallery || [])].filter(Boolean))).length;
              const isFav = favorites.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-white border border-zinc-200/90 shadow-xs overflow-hidden flex ${
                    layout === "list" ? "flex-row items-center gap-3 p-2.5" : "flex-col p-2"
                  } ${layout === "carousel" ? "w-[132px] shrink-0 snap-start" : ""}`}
                >
                  <div
                    onMouseEnter={() => { if (item.mediaUrl) setHoverZoomItem(item); }}
                    onMouseLeave={() => setHoverZoomItem(null)}
                    onClick={() => openProductDetail(item)}
                    className={`group relative bg-zinc-50 rounded-xl overflow-hidden cursor-zoom-in ${
                      layout === "list" ? "w-20 h-20 shrink-0" : "w-full aspect-square"
                    }`}
                  >
                    {item.mediaUrl ? (
                      <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-125" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300"><ShoppingBag className="w-6 h-6" /></div>
                    )}

                    {/* Coração Favorito igual à foto */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 shadow-xs flex items-center justify-center cursor-pointer"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-red-500 text-red-500" : "text-zinc-700"}`} />
                    </button>

                    {discountPct > 0 && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-black bg-red-500 text-white">
                        -{discountPct}%
                      </span>
                    )}
                    {item.videoUrl && (
                      <span className="absolute bottom-1.5 left-1.5 px-1 py-0.5 rounded bg-black/75 text-white text-[8px] font-bold flex items-center gap-0.5">
                        <Play className="w-2 h-2 fill-white" /> Vídeo
                      </span>
                    )}
                    {photoCount > 1 && (
                      <span className="absolute bottom-1.5 right-1.5 px-1 py-0.5 rounded bg-black/65 text-white text-[8px] font-bold flex items-center gap-0.5">
                        <Images className="w-2 h-2" /> {photoCount}
                      </span>
                    )}
                  </div>

                  <div className={`flex-1 flex flex-col justify-between ${layout === "list" ? "" : "pt-2"}`}>
                    <div>
                      <h4
                        onClick={() => openProductDetail(item)}
                        className="font-semibold text-[11px] text-zinc-800 leading-tight line-clamp-2 min-h-[27px] cursor-pointer"
                      >
                        {item.title}
                      </h4>
                      <div className="mt-1">
                        {item.oldPrice && (
                          <span className="text-[9px] line-through text-zinc-400 block leading-none">{item.oldPrice}</span>
                        )}
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-black block leading-tight" style={{ color: accent }}>
                            {item.price || "Consulte"}
                          </span>
                          <a
                            href={
                              waNumber
                                ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Olá! Tenho interesse no produto: ${item.title}${item.price ? ` (${item.price})` : ""}`)}`
                                : `https://api.whatsapp.com/send?text=${encodeURIComponent(`Olá! Tenho interesse no produto: ${item.title}${item.price ? ` (${item.price})` : ""}`)}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Falar no WhatsApp sobre este produto"
                            aria-label={`WhatsApp ${item.title}`}
                            className="w-6 h-6 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs transition active:scale-95"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        {pixVal > 0 && (
                          <div className="mt-1 space-y-0.5">
                            <span className="inline-block rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] text-emerald-800 font-extrabold">
                              ❖ {formatBRL(pixVal)} no Pix
                            </span>
                            <p className="text-[9px] text-zinc-500 font-semibold">-{storeSettings.pixDiscountPercent}% no Pix</p>
                          </div>
                        )}
                        {maxInst >= 2 && pNum > 0 && (
                          <p className="text-[9px] text-zinc-400">{maxInst}x {formatBRL(pNum / maxInst)}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCartDirect(item)}
                      className="mt-2 w-full py-1.5 px-2 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center gap-1 shadow-xs transition hover:brightness-110 cursor-pointer"
                      style={{ backgroundColor: item.buttonColor || accent, color: item.buttonTextColor || "#ffffff" }}
                    >
                      <ShoppingCart className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.variations?.length ? "Opções" : "Adicionar"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Barra flutuante discreta quando há itens na sacola */}
      {totalItems > 0 && (
        <div className="px-4 pb-2">
          <button
            type="button"
            onClick={() => { setCreatedOrder(null); setCheckoutStep(1); setIsCartOpen(true); }}
            className="w-full py-2.5 px-4 rounded-2xl text-white font-extrabold text-xs flex items-center justify-between shadow-md cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            <span className="flex items-center gap-2"><ShoppingCart className="w-4 h-4" /> Ver Carrinho ({totalItems})</span>
            <span>{formatBRL(finalTotal)} →</span>
          </button>
        </div>
      )}

      {/* 3. BARRA INFERIOR DE 5 BOTÕES EXATA DA FOTO (Início, Categorias, Favoritos, Pedidos, Perfil) */}
      <div className="sticky bottom-0 inset-x-0 bg-white border-t border-zinc-200 px-2 pt-2 pb-2.5 grid grid-cols-5 gap-1 z-30">
        {[
          { id: "home", label: "Início", icon: Home },
          { id: "categories", label: "Categorias", icon: LayoutGrid },
          { id: "favorites", label: "Favoritos", icon: Heart },
          { id: "orders", label: "Pedidos", icon: Receipt },
          { id: "profile", label: "Perfil", icon: User },
        ].map((nav) => {
          const Icon = nav.icon;
          const active = activeNav === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => {
                if (nav.id === "orders") { setShowOrdersModal(true); return; }
                if (nav.id === "profile") { setShowProfileModal(true); return; }
                setActiveNav(nav.id as any);
                if (nav.id === "home") setSelectedCategory("ALL");
                if (nav.id === "categories") categoriesRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              className="flex flex-col items-center justify-center gap-0.5 py-0.5 text-[10px] font-bold cursor-pointer relative"
              style={{ color: active ? accent : "#52525b" }}
            >
              <Icon className={`w-5 h-5 ${active ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
              <span>{nav.label}</span>
              {active && <span className="h-0.5 w-7 rounded-full mt-0.5" style={{ backgroundColor: accent }} />}
            </button>
          );
        })}
      </div>

      {/* MODAL PERFIL DA CLIENTE & IDIOMA */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 text-zinc-900 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Meu Perfil na Loja</h3>
              <button type="button" onClick={() => setShowProfileModal(false)} className="p-1.5 rounded-full bg-zinc-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="font-bold text-zinc-600 block mb-1">Seu Nome</label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Digite seu nome" className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200" />
              </div>
              <div>
                <label className="font-bold text-zinc-600 block mb-1">Seu WhatsApp</label>
                <input type="text" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="(11) 99999-9999" className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200" />
              </div>
              <div>
                <label className="font-bold text-zinc-600 block mb-1 flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Idioma da Loja</label>
                <select value={locale} onChange={(e) => setLocale(e.target.value as StoreLocale)} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 font-bold">
                  <option value="pt-BR">Português (Brasil)</option>
                  <option value="pt-PT">Português (Portugal)</option>
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => { saveProfileLocal(customerName, customerPhone); setShowProfileModal(false); }}
                className="w-full py-3 rounded-xl text-white font-extrabold cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Salvar Meus Dados
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MEUS PEDIDOS */}
      {showOrdersModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 text-zinc-900 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Meus Pedidos Recentes</h3>
              <button type="button" onClick={() => setShowOrdersModal(false)} className="p-1.5 rounded-full bg-zinc-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {localOrders.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">Você ainda não finalizou nenhum pedido neste dispositivo.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {localOrders.map((o) => (
                  <div key={o.orderNumber} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-black text-zinc-900">{o.orderNumber}</p>
                      <p className="text-zinc-500">{o.createdAt} • {o.itemsCount} item(ns)</p>
                    </div>
                    <span className="font-black" style={{ color: accent }}>{formatBRL(o.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview ampliado ao passar o mouse na imagem do produto */}
      {hoverZoomItem && hoverZoomItem.mediaUrl && !detailItem && !cartOpen && (
        <div className="pointer-events-none fixed inset-0 z-40 hidden sm:flex items-center justify-center p-4">
          <div className="w-80 sm:w-96 rounded-2xl border-2 border-zinc-200 bg-white p-3 shadow-2xl">
            <img
              src={hoverZoomItem.mediaUrl}
              alt={hoverZoomItem.title}
              className="aspect-square w-full rounded-xl object-cover"
            />
            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <p className="truncate text-sm font-black text-zinc-900">{hoverZoomItem.title}</p>
              <span className="shrink-0 text-sm font-black" style={{ color: accent }}>{hoverZoomItem.price || ""}</span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALHE DO PRODUTO */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white border border-zinc-200 rounded-t-3xl sm:rounded-3xl overflow-hidden text-zinc-900 max-h-[88vh] flex flex-col shadow-2xl">
            <div className="relative h-56 sm:h-64 bg-zinc-100 flex items-center justify-center">
              {showDetailVideo && detailItem.videoUrl ? (
                <video src={detailItem.videoUrl} controls autoPlay playsInline className="w-full h-full object-contain bg-black" />
              ) : detailPhotos[detailImgIdx] ? (
                <img
                  src={detailPhotos[detailImgIdx]}
                  alt={detailItem.title}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-300"><ShoppingBag className="w-12 h-12" /></div>
              )}
              {detailItem.videoUrl && (
                <button
                  type="button"
                  onClick={() => setShowDetailVideo((s) => !s)}
                  className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-zinc-900/85 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-white" />
                  {showDetailVideo ? "Ver Fotos" : "Ver Vídeo"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-zinc-800 shadow flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {detailPhotos.length > 1 && !showDetailVideo && (
                <>
                  <button type="button" onClick={() => setDetailImgIdx((i) => (i - 1 + detailPhotos.length) % detailPhotos.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-zinc-800 shadow flex items-center justify-center">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setDetailImgIdx((i) => (i + 1) % detailPhotos.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-zinc-800 shadow flex items-center justify-center">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {detailPhotos.length > 1 && (
              <div className="flex gap-2 px-4 pt-3 overflow-x-auto">
                {detailPhotos.map((src, i) => (
                  <img
                    key={src + i}
                    src={src}
                    onClick={() => { setShowDetailVideo(false); setDetailImgIdx(i); }}
                    className={`w-12 h-12 rounded-lg object-cover cursor-pointer border-2 ${i === detailImgIdx && !showDetailVideo ? "border-emerald-500" : "border-zinc-200 opacity-70"}`}
                  />
                ))}
              </div>
            )}

            <div className="p-4 space-y-3 overflow-y-auto">
              <div>
                <h3 className="font-bold text-base text-zinc-900">{detailItem.title}</h3>
                {detailItem.description && <p className="text-xs text-zinc-500 mt-1">{detailItem.description}</p>}
                <p className="text-xl font-black mt-2" style={{ color: accent }}>{formatBRL(getDetailUnitPrice(detailItem))}</p>
              </div>

              {(detailItem.variations || []).map((v) => (
                <div key={v.id} className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-700">{v.name}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {v.options.map((opt, idx) => {
                      const active = (selectedVars[v.id] ?? 0) === idx;
                      return (
                        <button
                          key={opt.label + idx}
                          type="button"
                          onClick={() => setSelectedVars((prev) => ({ ...prev, [v.id]: idx }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            active ? "text-white" : "bg-zinc-100 border-zinc-200 text-zinc-700"
                          }`}
                          style={active ? { backgroundColor: accent, borderColor: accent } : undefined}
                        >
                          {opt.label}{opt.price ? ` (${opt.price})` : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <input
                type="text"
                value={detailNotes}
                onChange={(e) => setDetailNotes(e.target.value)}
                placeholder={t.itemNotesPlaceholder}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />

              <button
                type="button"
                onClick={handleAddFromModal}
                className="w-full py-3 rounded-xl font-extrabold text-xs text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                {t.addToCart} • {formatBRL(getDetailUnitPrice(detailItem))}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT EM 4 ETAPAS (Visual Claro Limpo) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white border border-zinc-200 rounded-t-3xl sm:rounded-3xl text-zinc-900 max-h-[92vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-zinc-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-sm flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" style={{ color: accent }} />
                  {t.cart}
                </h3>
                <button type="button" onClick={() => setIsCartOpen(false)} className="p-1.5 rounded-lg bg-zinc-100 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {cart.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
                  {[
                    { s: 1, label: "1. Carrinho" },
                    { s: 2, label: "2. Entrega" },
                    { s: 3, label: "3. Pagamento" },
                    { s: 4, label: "4. Pronto" },
                  ].map((st) => {
                    const active = checkoutStep === st.s;
                    const done = checkoutStep > st.s;
                    return (
                      <button
                        key={st.s}
                        type="button"
                        disabled={st.s === 4 && !createdOrder}
                        onClick={() => st.s < 4 && !createdOrder && setCheckoutStep(st.s as 1 | 2 | 3)}
                        className={`py-1.5 px-1 rounded-lg text-center border transition ${
                          active ? "text-white border-transparent" : done ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-zinc-100 border-zinc-200 text-zinc-400"
                        }`}
                        style={active ? { backgroundColor: accent } : undefined}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              {createdOrder ? (
                <div className="space-y-4 text-center py-4">
                  <Sparkles className="w-10 h-10 mx-auto text-emerald-500" />
                  <h4 className="text-lg font-black text-zinc-900">Pedido {createdOrder.orderNumber} criado!</h4>
                  <p className="text-sm text-zinc-600">Total: <b className="text-zinc-900">{formatBRL(createdOrder.total)}</b></p>
                  {createdOrder.depositAmount > 0 && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      <b>Entrada ({depositPct}%): {formatBRL(createdOrder.depositAmount)}</b> • Restante na entrega: {formatBRL(createdOrder.total - createdOrder.depositAmount)}
                    </div>
                  )}
                  {createdOrder.pixPayload && (
                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
                      <p className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1.5">
                        <QrCode className="w-4 h-4" /> PIX QR Code Dinâmico
                      </p>
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(createdOrder.pixPayload)}`}
                        alt="QR Code PIX"
                        className="w-44 h-44 mx-auto rounded-xl bg-white p-2 border border-zinc-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(createdOrder.pixPayload);
                          setCopiedPix(true);
                          setTimeout(() => setCopiedPix(false), 2000);
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {copiedPix ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copiedPix ? t.copied : t.copyPix}
                      </button>
                    </div>
                  )}
                  {createdOrder.externalPayUrl && (
                    <a
                      href={createdOrder.externalPayUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full py-3 rounded-xl font-extrabold text-xs text-white text-center"
                      style={{ backgroundColor: accent }}
                    >
                      {t.finishOnline}
                    </a>
                  )}
                </div>
              ) : cart.length === 0 ? (
                <p className="text-center text-xs text-zinc-400 py-8">{t.emptyCart}</p>
              ) : checkoutStep === 1 ? (
                <>
                  {giftState && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                      <p className="font-bold text-emerald-800 flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-emerald-600" />
                        {giftState.unlocked
                          ? t.giftUnlocked.replace("{gift}", giftState.giftName)
                          : t.giftProgress.replace("{missing}", giftState.missingLabel).replace("{gift}", giftState.giftName)}
                      </p>
                    </div>
                  )}
                  <div className="space-y-2">
                    {cart.map((c, idx) => (
                      <div key={c.key} className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-zinc-900 truncate">{c.item.title}</p>
                          {c.variationLabel && <p className="text-[10px] text-zinc-500">{c.variationLabel}</p>}
                          {c.itemNotes && <p className="text-[10px] text-amber-600">Obs: {c.itemNotes}</p>}
                          <p className="text-xs font-extrabold mt-0.5" style={{ color: accent }}>{formatBRL(c.unitPrice * c.qty)}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => updateQty(idx, -1)} className="w-7 h-7 rounded-lg bg-white border border-zinc-200 flex items-center justify-center cursor-pointer"><Minus className="w-3 h-3" /></button>
                          <span className="text-xs font-bold w-5 text-center">{c.qty}</span>
                          <button type="button" onClick={() => updateQty(idx, 1)} className="w-7 h-7 rounded-lg bg-white border border-zinc-200 flex items-center justify-center cursor-pointer"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input type="text" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder={t.couponPlaceholder} className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                      </div>
                      <button type="button" onClick={handleApplyCoupon} className="px-3.5 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-xs font-bold cursor-pointer">{t.apply}</button>
                    </div>
                    {couponError && <p className="text-[11px] text-red-500">{couponError}</p>}
                    {appliedCoupon && <p className="text-[11px] text-emerald-600 font-bold">Cupom {appliedCoupon.code}: -{formatBRL(appliedCoupon.discountAmount)}</p>}
                  </div>
                </>
              ) : checkoutStep === 2 ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder={t.namePlaceholder} className="px-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                    <input type="text" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder={t.phonePlaceholder} className="px-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Entrega", "Retirada"] as const).map((dt) => (
                      <button key={dt} type="button" onClick={() => setDeliveryType(dt)} className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${deliveryType === dt ? "bg-zinc-900 text-white border-zinc-900" : "bg-zinc-100 border-zinc-200 text-zinc-600"}`}>
                        {dt === "Entrega" ? t.delivery : t.pickup}
                      </button>
                    ))}
                  </div>
                  {deliveryType === "Entrega" && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Truck className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                          <input type="text" value={cep} onChange={(e) => setCep(e.target.value)} placeholder={t.cepPlaceholder} className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                        </div>
                        <button type="button" onClick={handleCalculateShipping} disabled={loadingShipping} className="px-3.5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer">
                          {loadingShipping ? "..." : t.calcShipping}
                        </button>
                      </div>
                      {shippingOptions.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {shippingOptions.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedShipping(opt)}
                              className={`p-2 rounded-xl text-left text-[11px] border cursor-pointer ${selectedShipping?.id === opt.id ? "border-emerald-500 bg-emerald-50" : "border-zinc-200 bg-zinc-50"}`}
                            >
                              <p className="font-bold text-zinc-900">{opt.name}</p>
                              <p className="text-emerald-600 font-extrabold">{opt.price === 0 ? t.freeShipping : formatBRL(opt.price)}</p>
                              <p className="text-[10px] text-zinc-500">{opt.days}</p>
                            </button>
                          ))}
                        </div>
                      )}
                      <input type="text" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder={t.addressPlaceholder} className="w-full px-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                    </div>
                  )}
                  <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.notesPlaceholder} className="w-full px-3 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-xs" />
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-600 flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> {t.paymentMethod}</label>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        ...(storeSettings.enablePix !== false ? ["PIX"] : []),
                        ...(storeSettings.mercadoPagoAccessToken ? ["MERCADO_PAGO"] : []),
                        ...(storeSettings.infinitePayHandle ? ["INFINITEPAY"] : []),
                        ...(storeSettings.enableCard !== false ? ["CARTAO"] : []),
                        "DINHEIRO",
                      ] as const).map((pm) => (
                        <button
                          key={pm}
                          type="button"
                          onClick={() => setPaymentMethod(pm as any)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${paymentMethod === pm ? "text-white border-transparent" : "border-zinc-200 bg-zinc-100 text-zinc-700"}`}
                          style={paymentMethod === pm ? { backgroundColor: accent } : undefined}
                        >
                          {pm === "MERCADO_PAGO" ? "Mercado Pago" : pm === "INFINITEPAY" ? "InfinitePay" : pm}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1 text-xs">
                    <div className="flex justify-between"><span>{t.subtotal}</span><span>{formatBRL(subtotal)}</span></div>
                    {totalDiscount > 0 && <div className="flex justify-between text-emerald-600 font-bold"><span>{t.discount}</span><span>-{formatBRL(totalDiscount)}</span></div>}
                    {shippingCost > 0 && <div className="flex justify-between"><span>{t.shipping}</span><span>{formatBRL(shippingCost)}</span></div>}
                    <div className="flex justify-between text-base font-black pt-1 border-t border-zinc-200">
                      <span>{t.total}</span>
                      <span style={{ color: accent }}>{formatBRL(finalTotal)}</span>
                    </div>
                    {depositAmount > 0 && (
                      <div className="flex justify-between text-xs font-bold text-amber-600 pt-1">
                        <span>Entrada ({depositPct}% agora)</span>
                        <span>{formatBRL(chargeNow)}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {!createdOrder && cart.length > 0 && (
              <div className="p-4 border-t border-zinc-200 flex flex-wrap gap-2">
                {checkoutStep > 1 && (
                  <button type="button" onClick={() => setCheckoutStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1))} className="px-4 py-3 rounded-xl bg-zinc-100 text-xs font-bold cursor-pointer">
                    ← Voltar
                  </button>
                )}
                {checkoutStep < 3 ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : 3))}
                    className="flex-1 py-3 rounded-xl font-extrabold text-xs text-white cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    {checkoutStep === 1 ? "Continuar para Entrega →" : "Continuar para Pagamento →"}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={submittingOrder}
                      onClick={() => handleSubmitOrder(false)}
                      className="flex-1 py-3 rounded-xl font-extrabold text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: accent }}
                    >
                      <QrCode className="w-4 h-4" />
                      {paymentMethod === "PIX" && pixKey
                        ? `Gerar PIX (${formatBRL(chargeNow)})`
                        : paymentMethod === "MERCADO_PAGO" || paymentMethod === "INFINITEPAY"
                          ? t.finishOnline
                          : `Confirmar Pedido (${formatBRL(chargeNow)})`}
                    </button>
                    {waNumber && storeSettings.enableWhatsapp !== false && (
                      <button
                        type="button"
                        disabled={submittingOrder}
                        onClick={() => handleSubmitOrder(true)}
                        className="flex-1 py-3 rounded-xl bg-[#25D366] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {t.finishWhatsapp}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
