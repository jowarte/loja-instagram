"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Package, Users, DollarSign, Tag, Calculator, FileText,
  Truck, Download, Plus, Trash2, Check, MessageCircle,
  Gift, CreditCard, Loader2, ArrowRight, Sparkles, Upload,
} from "lucide-react";
import type { StoreLocale, StoreSettings } from "@/lib/bioflow/types";

interface StoreManagementTabProps {
  bioSiteId: string;
  siteName: string;
  onCatalogUpdated?: (groups: any[]) => void;
  onStoreSettingsSaved?: (settings: StoreSettings) => void;
}

type SubTab = "orders" | "customers" | "finance" | "coupons" | "pricing" | "quotes" | "suppliers" | "elo7";

const ORDER_COLUMNS = [
  { key: "NEW", label: "Nova", badge: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  { key: "PRODUCTION", label: "Produção", badge: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  { key: "SHIPPED", label: "Enviada", badge: "bg-violet-50 text-violet-700 border-violet-200", dot: "bg-violet-500" },
  { key: "DELIVERED", label: "Entregue", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
];

const formatBRL = (v: number) => `R$ ${Number(v || 0).toFixed(2).replace(".", ",")}`;

export function StoreManagementTab({ bioSiteId, siteName, onCatalogUpdated, onStoreSettingsSaved }: StoreManagementTabProps) {
  const [subTab, setSubTab] = useState<SubTab>("orders");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [analyticsBySource, setAnalyticsBySource] = useState<{ source: string; count: number; total: number }[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({});

  const [txForm, setTxForm] = useState({ type: "INCOME", category: "Vendas", description: "", amount: "" });
  const [couponForm, setCouponForm] = useState({ code: "", discountType: "PERCENT", discountValue: "10", minOrderValue: "0", maxUses: "", expiresAt: "" });
  const [supForm, setSupForm] = useState({ name: "", whatsapp: "", category: "", deliveryDays: "", paymentTerms: "" });
  const [quoteForm, setQuoteForm] = useState({ customerName: "", customerPhone: "", itemTitle: "", qty: "1", unitPrice: "", discount: "0", notes: "" });
  const [calc, setCalc] = useState({ material: 15, packaging: 3, hours: 1, hourRate: 25, feePct: 5, profitPct: 40 });

  const [elo7Url, setElo7Url] = useState("");
  const [elo7Lines, setElo7Lines] = useState("");
  const [elo7Result, setElo7Result] = useState("");
  const [testCep, setTestCep] = useState("01310-100");
  const [testRates, setTestRates] = useState<{ name: string; price: number; days: string }[]>([]);
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [newSaleAlert, setNewSaleAlert] = useState<string | null>(null);
  const [savedRulesMsg, setSavedRulesMsg] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const lastOrderCountRef = React.useRef<number | null>(null);

  const playSaleChime = () => {
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {}
  };

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/admin/linknabio/${bioSiteId}/store`);
      if (res.ok) {
        const data = await res.json();
        const nextOrders = data.orders || [];
        if (lastOrderCountRef.current !== null && nextOrders.length > lastOrderCountRef.current) {
          const newest = nextOrders[0];
          setNewSaleAlert(`Nova venda recebida: ${newest?.orderNumber || ""} — ${newest?.customerName || "Cliente"} (${formatBRL(newest?.total || 0)})`);
          playSaleChime();
        }
        lastOrderCountRef.current = nextOrders.length;
        setOrders(nextOrders);
        setCustomers(data.customers || []);
        setTransactions(data.transactions || []);
        setCoupons(data.coupons || []);
        setSuppliers(data.suppliers || []);
        setQuotes(data.quotes || []);
        setAnalyticsBySource(data.analyticsBySource || []);
        setSettings(data.storeSettings || {});
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [bioSiteId]);

  useEffect(() => {
    loadData();
    const timer = setInterval(() => loadData(true), 15000);
    return () => clearInterval(timer);
  }, [loadData]);

  const postAction = async (payload: Record<string, any>) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/linknabio/${bioSiteId}/store`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      await loadData(true);
      return { ok: res.ok, data };
    } finally {
      setSaving(false);
    }
  };

  const totalIncome = transactions.filter((t) => t.type === "INCOME").reduce((a, t) => a + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "EXPENSE").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const pendingOrdersCount = orders.filter((o) => o.status === "NEW" || o.status === "PRODUCTION").length;

  const baseCost = calc.material + calc.packaging + calc.hours * calc.hourRate;
  const divisor = Math.max(0.05, 1 - (calc.feePct + calc.profitPct) / 100);
  const suggestedPrice = baseCost / divisor;
  const netProfit = suggestedPrice - baseCost - (suggestedPrice * calc.feePct) / 100;

  const SUB_TABS: { id: SubTab; label: string; icon: React.ElementType }[] = [
    { id: "orders", label: `Pedidos (${orders.length})`, icon: Package },
    { id: "customers", label: `Clientes (${customers.length})`, icon: Users },
    { id: "finance", label: "Financeiro", icon: DollarSign },
    { id: "coupons", label: "Cupons & Regras", icon: Tag },
    { id: "pricing", label: "Calculadora", icon: Calculator },
    { id: "quotes", label: "Orçamentos", icon: FileText },
    { id: "suppliers", label: "Fornecedores", icon: Truck },
    { id: "elo7", label: "Importar Elo7", icon: Download },
  ];

  const inputCls = "w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 focus:border-violet-500 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none shadow-sm";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-violet-600" /> Carregando gestão da loja...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header + Resumo rápido */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-zinc-900">Gestão da Loja — {siteName}</h2>
          <p className="text-xs text-zinc-500 mt-0.5">Gerencie pedidos, clientes, financeiro, cupons, frete por CEP e pagamentos em um só lugar.</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-[11px] font-bold text-blue-600">Em aberto</p>
            <p className="text-lg font-black text-blue-900">{pendingOrdersCount} pedido(s)</p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-[11px] font-bold text-emerald-600">Faturamento</p>
            <p className="text-lg font-black text-emerald-900">{formatBRL(totalIncome)}</p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-violet-50 border border-violet-100">
            <p className="text-[11px] font-bold text-violet-600">Clientes</p>
            <p className="text-lg font-black text-violet-900">{customers.length}</p>
          </div>
        </div>
      </div>

      {newSaleAlert && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 shadow-sm">
          <span className="font-bold text-sm text-emerald-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" /> {newSaleAlert}
          </span>
          <button type="button" onClick={() => { setSubTab("orders"); setNewSaleAlert(null); }} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">
            Ver Pedido
          </button>
        </div>
      )}

      {/* Navegação em abas amplas */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-zinc-200 shadow-sm">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                active
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. PEDIDOS KANBAN (4 COLUNAS LARGAS) */}
      {subTab === "orders" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {ORDER_COLUMNS.map((col) => {
            const colOrders = orders.filter((o) => o.status === col.key);
            return (
              <div key={col.key} className="rounded-2xl bg-zinc-50 border border-zinc-200 p-3.5 space-y-3 min-h-[320px]">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                  <span className={`px-3 py-1 rounded-lg text-xs font-extrabold border flex items-center gap-1.5 ${col.badge}`}>
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    {col.label} ({colOrders.length})
                  </span>
                </div>

                {colOrders.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-10 text-center">Nenhum pedido nesta etapa</p>
                ) : (
                  colOrders.map((o) => {
                    let parsedItems: any[] = [];
                    try { parsedItems = JSON.parse(o.items || "[]"); } catch {}
                    const nextMap: Record<string, string> = { NEW: "PRODUCTION", PRODUCTION: "SHIPPED", SHIPPED: "DELIVERED" };
                    const nextStatus = nextMap[o.status];
                    return (
                      <div key={o.id} className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-sm space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-zinc-900">{o.orderNumber}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${o.paymentStatus === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            {o.paymentStatus === "PAID" ? "Pago" : "Pendente"} • {o.paymentMethod}
                          </span>
                        </div>

                        <div>
                          <p className="font-bold text-zinc-900">{o.customerName}</p>
                          {o.customerPhone && <p className="text-[11px] text-zinc-500">{o.customerPhone}</p>}
                          {o.customerAddress && <p className="text-[11px] text-zinc-500 mt-0.5">{o.customerAddress}</p>}
                        </div>

                        {o.giftName && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-700 font-bold flex items-center gap-1.5">
                            <Gift className="w-3.5 h-3.5" /> Brinde: {o.giftName}
                          </div>
                        )}

                        <div className="text-[11px] text-zinc-600 bg-zinc-50 rounded-lg p-2 space-y-0.5">
                          {parsedItems.map((it, idx) => (
                            <p key={idx}>• <b>{it.qty}x</b> {it.title}{it.variation ? ` (${it.variation})` : ""}</p>
                          ))}
                        </div>

                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={trackingDrafts[o.id] ?? o.trackingCode ?? ""}
                            onChange={(e) => setTrackingDrafts((p) => ({ ...p, [o.id]: e.target.value.toUpperCase() }))}
                            placeholder="Código de rastreio"
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-900"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const code = (trackingDrafts[o.id] ?? o.trackingCode ?? "").trim().toUpperCase();
                              if (!code) return;
                              await postAction({ action: "update_tracking", orderId: o.id, trackingCode: code });
                              const wa = (o.customerPhone || "").replace(/\D/g, "");
                              const link = `https://www.linkcorreios.com.br/?id=${encodeURIComponent(code)}`;
                              const msg = `📦 *Pedido ${o.orderNumber} enviado!*\n\nOlá ${o.customerName}, seu pedido já está a caminho!\n🔎 *Código de rastreio:* ${code}\n🔗 *Acompanhe aqui:* ${link}`;
                              if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#25D366] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <MessageCircle className="w-3 h-3" /> Rastreio
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                          <div>
                            <span className="font-black text-sm text-emerald-600">{formatBRL(o.total)}</span>
                            {o.depositAmount > 0 && (
                              <p className="text-[10px] text-amber-600 font-bold">Entrada 50%: {formatBRL(o.depositAmount)}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {o.paymentStatus !== "PAID" && (
                              <button
                                type="button"
                                onClick={() => postAction({ action: "update_order_status", orderId: o.id, paymentStatus: "PAID" })}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold cursor-pointer"
                              >
                                Marcar Pago
                              </button>
                            )}
                            {nextStatus && (
                              <button
                                type="button"
                                onClick={() => postAction({ action: "update_order_status", orderId: o.id, status: nextStatus })}
                                className="px-2.5 py-1.5 rounded-lg bg-violet-600 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                Avançar <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 2. CLIENTES */}
      {subTab === "customers" && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-black text-zinc-900">Base de Clientes & Histórico</h3>
          {customers.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-12">Os clientes aparecem aqui automaticamente conforme os pedidos chegam.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {customers.map((c) => (
                <div key={c.key} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-zinc-900">{c.name}</p>
                    <p className="text-xs text-zinc-500">{c.phone || "Sem telefone"} • {c.ordersCount} pedido(s)</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] text-zinc-500 uppercase font-bold">Total gasto</p>
                      <p className="text-sm font-black text-emerald-600">{formatBRL(c.totalSpent)}</p>
                    </div>
                    {c.phone && (
                      <a href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-[#25D366] text-white cursor-pointer">
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. FINANCEIRO */}
      {subTab === "finance" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
              <p className="text-xs uppercase text-emerald-600 font-bold">Entradas</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">{formatBRL(totalIncome)}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
              <p className="text-xs uppercase text-red-600 font-bold">Saídas</p>
              <p className="text-2xl font-black text-red-700 mt-1">{formatBRL(totalExpense)}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm">
              <p className="text-xs uppercase text-zinc-500 font-bold">Saldo Líquido</p>
              <p className={`text-2xl font-black mt-1 ${balance >= 0 ? "text-zinc-900" : "text-red-600"}`}>{formatBRL(balance)}</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-3">
            <h4 className="text-sm font-black text-zinc-900">Analytics: De onde vêm suas vendas</h4>
            {analyticsBySource.length === 0 ? (
              <p className="text-xs text-zinc-400">As origens (Instagram, WhatsApp, Google, Direto) aparecem automaticamente a partir das próximas vendas.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {analyticsBySource.map((item) => (
                  <div key={item.source} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                    <p className="text-xs font-bold text-zinc-500">{item.source}</p>
                    <p className="text-base font-black text-zinc-900 mt-0.5">{formatBRL(item.total)}</p>
                    <p className="text-[11px] text-emerald-600 font-bold">{item.count} pedido(s)</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-3">
            <h4 className="text-sm font-black text-zinc-900">Novo Lançamento</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select value={txForm.type} onChange={(e) => setTxForm({ ...txForm, type: e.target.value })} className={inputCls}>
                <option value="INCOME">Entrada (+)</option>
                <option value="EXPENSE">Saída (-)</option>
              </select>
              <input type="text" placeholder="Descrição (ex: Compra de material)" value={txForm.description} onChange={(e) => setTxForm({ ...txForm, description: e.target.value })} className={`sm:col-span-2 ${inputCls}`} />
              <div className="flex gap-2">
                <input type="number" placeholder="Valor R$" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })} className={inputCls} />
                <button
                  type="button"
                  onClick={async () => {
                    if (!txForm.description || !txForm.amount) return;
                    await postAction({ action: "create_transaction", ...txForm });
                    setTxForm({ type: "INCOME", category: "Vendas", description: "", amount: "" });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Lançar
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              {transactions.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-sm">
                  <div>
                    <span className={`font-black ${t.type === "INCOME" ? "text-emerald-600" : "text-red-600"}`}>
                      {t.type === "INCOME" ? "+" : "-"} {formatBRL(t.amount)}
                    </span>
                    <span className="ml-3 text-zinc-800 font-medium">{t.description}</span>
                  </div>
                  <button type="button" onClick={() => postAction({ action: "delete_transaction", transactionId: t.id })} className="text-zinc-400 hover:text-red-500 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. CUPONS, PAGAMENTOS, FRETE & BANNER */}
      {subTab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Coluna Esquerda: Cupons + Brinde + Banner */}
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-3">
              <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2"><Tag className="w-4 h-4 text-violet-600" /> Cupons de Desconto</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input type="text" placeholder="Código (ex: VIP10)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className={inputCls} />
                <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className={inputCls}>
                  <option value="PERCENT">%</option>
                  <option value="FIXED">R$ Fixo</option>
                </select>
                <input type="number" placeholder="Valor" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} className={inputCls} />
                <button
                  type="button"
                  onClick={async () => {
                    if (!couponForm.code) return;
                    await postAction({ action: "create_coupon", ...couponForm });
                    setCouponForm({ code: "", discountType: "PERCENT", discountValue: "10", minOrderValue: "0", maxUses: "", expiresAt: "" });
                  }}
                  className="px-3 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
                >
                  Criar Cupom
                </button>
              </div>
              <div className="space-y-2">
                {coupons.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                    <span><b className="text-violet-700">{c.code}</b> • {c.discountType === "PERCENT" ? `${c.discountValue}%` : formatBRL(c.discountValue)} • Usos: {c.usedCount}</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => postAction({ action: "toggle_coupon", couponId: c.id, isActive: !c.isActive })} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-zinc-200 text-zinc-600"}`}>
                        {c.isActive ? "Ativo" : "Pausado"}
                      </button>
                      <button type="button" onClick={() => postAction({ action: "delete_coupon", couponId: c.id })} className="text-zinc-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-3">
              <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2"><Gift className="w-4 h-4 text-emerald-600" /> Brinde por Meta de Compra</h4>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 bg-zinc-50 px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-800 cursor-pointer">
                  <input type="checkbox" checked={!!settings.giftEnabled} onChange={(e) => setSettings({ ...settings, giftEnabled: e.target.checked })} />
                  Ativar Brinde na Vitrine
                </label>
                <select value={settings.giftType || "AMOUNT"} onChange={(e) => setSettings({ ...settings, giftType: e.target.value as any })} className={inputCls}>
                  <option value="AMOUNT">Meta por Valor (R$)</option>
                  <option value="QTY">Meta por Quantidade</option>
                </select>
                <input type="number" placeholder="Meta (ex: 150 ou 3)" value={settings.giftThreshold || ""} onChange={(e) => setSettings({ ...settings, giftThreshold: Number(e.target.value) })} className={inputCls} />
                <input type="text" placeholder="Nome do Brinde" value={settings.giftName || ""} onChange={(e) => setSettings({ ...settings, giftName: e.target.value })} className={inputCls} />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2"><Sparkles className="w-4 h-4 text-pink-600" /> Banner Promocional da Vitrine</h4>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, bannerEnabled: settings.bannerEnabled === false ? true : false })}
                  className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer"
                >
                  <span>{settings.bannerEnabled !== false ? "Ativo" : "Oculto"}</span>
                  <span className={`w-9 h-5 rounded-full p-0.5 transition ${settings.bannerEnabled !== false ? "bg-emerald-500" : "bg-zinc-300"}`}>
                    <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${settings.bannerEnabled !== false ? "translate-x-4" : ""}`} />
                  </span>
                </button>
              </div>
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Linha 1 (ex: OFERTA DA)" value={settings.bannerTitle || ""} onChange={(e) => setSettings({ ...settings, bannerTitle: e.target.value })} className={inputCls} />
                  <input type="text" placeholder="Destaque (ex: SEMANA)" value={settings.bannerBadge || ""} onChange={(e) => setSettings({ ...settings, bannerBadge: e.target.value })} className={inputCls} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" placeholder="Subtítulo (ex: Frutas com até)" value={settings.bannerSubtitle || ""} onChange={(e) => setSettings({ ...settings, bannerSubtitle: e.target.value })} className={inputCls} />
                  <input type="text" placeholder="Selo vermelho (ex: 30% OFF)" value={settings.bannerDiscountTag || ""} onChange={(e) => setSettings({ ...settings, bannerDiscountTag: e.target.value })} className={inputCls} />
                </div>
                <div className="flex gap-2 items-center">
                  <input type="text" placeholder="URL da imagem do banner" value={settings.bannerImageUrl || ""} onChange={(e) => setSettings({ ...settings, bannerImageUrl: e.target.value })} className={inputCls} />
                  <label className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                    {uploadingBanner ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingBanner ? "Enviando..." : "Subir do PC"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingBanner(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await fetch("/api/upload", { method: "POST", body: fd });
                          const data = await res.json();
                          if (res.ok && data.url) setSettings((prev) => ({ ...prev, bannerImageUrl: data.url }));
                        } finally {
                          setUploadingBanner(false);
                          e.target.value = "";
                        }
                      }}
                    />
                  </label>
                </div>
                {settings.bannerImageUrl && (
                  <div className="relative rounded-xl overflow-hidden border border-zinc-200 h-24 bg-zinc-50">
                    <img src={settings.bannerImageUrl} alt="Prévia do banner" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, bannerImageUrl: "" })}
                      className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Pagamentos + Transportadoras + Simulador CEP */}
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
              <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2"><CreditCard className="w-4 h-4 text-sky-600" /> Pagamentos & Entrada 50%</h4>
              <div className="space-y-2">
                {[
                  { key: "enablePix", label: "PIX (QR Code Dinâmico)", def: true },
                  { key: "enableCard", label: "Cartão de Crédito (até 24x)", def: true },
                  { key: "enableWhatsapp", label: "Pedido via WhatsApp", def: true },
                  { key: "depositEnabled", label: "Cobrar 50% de Entrada nas Encomendas", def: false },
                ].map((sw) => {
                  const active = (settings as any)[sw.key] ?? sw.def;
                  return (
                    <button
                      key={sw.key}
                      type="button"
                      onClick={() => setSettings({ ...settings, [sw.key]: !active, ...(sw.key === "depositEnabled" ? { depositPercent: 50 } : {}) })}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-200 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-zinc-800">{sw.label}</span>
                      <span className={`w-10 h-5 rounded-full p-0.5 transition ${active ? "bg-emerald-500" : "bg-zinc-300"}`}>
                        <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${active ? "translate-x-5" : ""}`} />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input type="number" placeholder="% Desconto PIX" value={settings.pixDiscountPercent || ""} onChange={(e) => setSettings({ ...settings, pixDiscountPercent: Number(e.target.value) })} className={inputCls} />
                <input type="number" max={24} placeholder="Parcelas (até 24x)" value={settings.maxInstallments || ""} onChange={(e) => setSettings({ ...settings, maxInstallments: Math.min(24, Number(e.target.value)) })} className={inputCls} />
                <input type="text" placeholder="Handle InfinitePay" value={settings.infinitePayHandle || ""} onChange={(e) => setSettings({ ...settings, infinitePayHandle: e.target.value })} className={inputCls} />
                <input type="password" placeholder="Token Mercado Pago (APP_USR-...)" value={settings.mercadoPagoAccessToken || ""} onChange={(e) => setSettings({ ...settings, mercadoPagoAccessToken: e.target.value })} className={`sm:col-span-3 ${inputCls}`} />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
              <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2"><Truck className="w-4 h-4 text-amber-600" /> Frete por CEP, Transportadoras & Idioma</h4>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: "superfrete", label: "SuperFrete", def: true },
                  { key: "melhorEnvio", label: "Melhor Envio", def: true },
                  { key: "correiosPac", label: "Correios PAC", def: true },
                  { key: "jadlog", label: "Jadlog Expresso", def: false },
                  { key: "motoboy", label: "Motoboy (Mesmo dia)", def: false },
                ].map((car) => {
                  const cur = settings.carriers || {};
                  const active = (cur as any)[car.key] ?? car.def;
                  return (
                    <button
                      key={car.key}
                      type="button"
                      onClick={() => setSettings({ ...settings, carriers: { ...cur, [car.key]: !active } })}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-zinc-800">{car.label}</span>
                      <span className={`w-9 h-5 rounded-full p-0.5 transition ${active ? "bg-violet-600" : "bg-zinc-300"}`}>
                        <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${active ? "translate-x-4" : ""}`} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input type="text" placeholder="CEP de Origem" value={settings.shippingOriginCep || ""} onChange={(e) => setSettings({ ...settings, shippingOriginCep: e.target.value })} className={inputCls} />
                <input type="number" placeholder="Frete Grátis acima R$" value={settings.freeShippingMinAmount || ""} onChange={(e) => setSettings({ ...settings, freeShippingMinAmount: Number(e.target.value) })} className={inputCls} />
                <input type="number" placeholder="Taxa Fixa opcional R$" value={settings.flatShippingFee || ""} onChange={(e) => setSettings({ ...settings, flatShippingFee: Number(e.target.value) })} className={inputCls} />
                <select value={settings.defaultLocale || "pt-BR"} onChange={(e) => setSettings({ ...settings, defaultLocale: e.target.value as StoreLocale })} className={inputCls}>
                  <option value="pt-BR">Português (BR)</option>
                  <option value="pt-PT">Português (PT)</option>
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>

              {/* Simulador de CEP */}
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
                <p className="text-xs font-bold text-zinc-700">Simulador ao vivo de CEP:</p>
                <div className="flex gap-2">
                  <input type="text" value={testCep} onChange={(e) => setTestCep(e.target.value)} placeholder="CEP destino" className={`${inputCls} max-w-[160px]`} />
                  <button
                    type="button"
                    onClick={() => {
                      const orig = parseInt(String(settings.shippingOriginCep || "01000000").replace(/\D/g, "").slice(0, 2) || "1", 10);
                      const dest = parseInt(testCep.replace(/\D/g, "").slice(0, 2) || "1", 10);
                      const pac = Number((16.9 + Math.min(Math.abs(orig - dest) * 0.45, 28) + 1.6).toFixed(2));
                      const c = settings.carriers;
                      const out: { name: string; price: number; days: string }[] = [];
                      if (!c || c.superfrete) out.push({ name: "SuperFrete", price: Number((pac * 0.88).toFixed(2)), days: "3 a 5 dias" });
                      if (!c || c.melhorEnvio) out.push({ name: "Melhor Envio", price: Number((pac * 0.94).toFixed(2)), days: "3 a 6 dias" });
                      if (!c || c.correiosPac) out.push({ name: "Correios PAC", price: pac, days: "5 a 7 dias" });
                      if (c?.jadlog) out.push({ name: "Jadlog Expresso", price: Number((pac * 1.48).toFixed(2)), days: "2 a 4 dias" });
                      setTestRates(out);
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Simular CEP
                  </button>
                </div>
                {testRates.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {testRates.map((r) => (
                      <span key={r.name} className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200 text-xs text-zinc-700">
                        <b>{r.name}:</b> <span className="text-emerald-600 font-bold">{formatBRL(r.price)}</span> ({r.days})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const res = await postAction({ action: "save_store_settings", storeSettings: settings });
                  if (res.ok) {
                    onStoreSettingsSaved?.(settings);
                    setSavedRulesMsg(true);
                    setTimeout(() => setSavedRulesMsg(false), 2500);
                  }
                }}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Check className="w-4 h-4" /> {savedRulesMsg ? "Regras Salvas!" : "Salvar Regras da Loja"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. CALCULADORA DE PRECIFICAÇÃO */}
      {subTab === "pricing" && (
        <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-5 max-w-3xl">
          <h4 className="font-black text-base text-zinc-900 flex items-center gap-2"><Calculator className="w-5 h-5 text-violet-600" /> Calculadora de Preço (Material + Tempo + Lucro)</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Material (R$)</label><input type="number" value={calc.material} onChange={(e) => setCalc({ ...calc, material: Number(e.target.value) })} className={inputCls} /></div>
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Embalagem (R$)</label><input type="number" value={calc.packaging} onChange={(e) => setCalc({ ...calc, packaging: Number(e.target.value) })} className={inputCls} /></div>
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Horas de produção</label><input type="number" step="0.5" value={calc.hours} onChange={(e) => setCalc({ ...calc, hours: Number(e.target.value) })} className={inputCls} /></div>
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Valor da hora (R$)</label><input type="number" value={calc.hourRate} onChange={(e) => setCalc({ ...calc, hourRate: Number(e.target.value) })} className={inputCls} /></div>
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Taxa maquininha (%)</label><input type="number" value={calc.feePct} onChange={(e) => setCalc({ ...calc, feePct: Number(e.target.value) })} className={inputCls} /></div>
            <div><label className="text-xs font-bold text-zinc-600 block mb-1">Margem de lucro (%)</label><input type="number" value={calc.profitPct} onChange={(e) => setCalc({ ...calc, profitPct: Number(e.target.value) })} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200"><p className="text-xs font-bold text-zinc-500">Custo Base</p><p className="text-xl font-black text-zinc-900 mt-1">{formatBRL(baseCost)}</p></div>
            <div className="p-4 rounded-xl bg-violet-50 border border-violet-200"><p className="text-xs font-bold text-violet-700">Preço Sugerido</p><p className="text-xl font-black text-violet-700 mt-1">{formatBRL(suggestedPrice)}</p></div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200"><p className="text-xs font-bold text-emerald-700">Lucro Líquido</p><p className="text-xl font-black text-emerald-700 mt-1">{formatBRL(netProfit)}</p></div>
          </div>
        </div>
      )}

      {/* 6. ORÇAMENTOS WHATSAPP */}
      {subTab === "quotes" && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm space-y-4 max-w-3xl">
          <h4 className="text-sm font-black text-zinc-900">Novo Orçamento Profissional pelo WhatsApp</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" placeholder="Nome do cliente" value={quoteForm.customerName} onChange={(e) => setQuoteForm({ ...quoteForm, customerName: e.target.value })} className={inputCls} />
            <input type="text" placeholder="WhatsApp do cliente" value={quoteForm.customerPhone} onChange={(e) => setQuoteForm({ ...quoteForm, customerPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <input type="text" placeholder="Serviço / Produto" value={quoteForm.itemTitle} onChange={(e) => setQuoteForm({ ...quoteForm, itemTitle: e.target.value })} className={`col-span-2 ${inputCls}`} />
            <input type="number" placeholder="Qtd" value={quoteForm.qty} onChange={(e) => setQuoteForm({ ...quoteForm, qty: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Valor un. R$" value={quoteForm.unitPrice} onChange={(e) => setQuoteForm({ ...quoteForm, unitPrice: e.target.value })} className={inputCls} />
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!quoteForm.customerName || !quoteForm.itemTitle) return;
              const qty = Number(quoteForm.qty || 1);
              const unitPrice = Number(quoteForm.unitPrice || 0);
              const total = Math.max(0, qty * unitPrice - Number(quoteForm.discount || 0));
              await postAction({
                action: "create_quote",
                customerName: quoteForm.customerName,
                customerPhone: quoteForm.customerPhone,
                items: [{ title: quoteForm.itemTitle, qty, unitPrice }],
                discount: Number(quoteForm.discount || 0),
                total,
                notes: quoteForm.notes,
              });
              const wa = quoteForm.customerPhone.replace(/\D/g, "");
              const msg = `📋 *ORÇAMENTO — ${siteName}*\n👤 Olá, ${quoteForm.customerName}!\n\n• ${qty}x ${quoteForm.itemTitle} — ${formatBRL(unitPrice)}\n\n💰 *Total: ${formatBRL(total)}*\n\nResponda para confirmar seu pedido!`;
              if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
              setQuoteForm({ customerName: "", customerPhone: "", itemTitle: "", qty: "1", unitPrice: "", discount: "0", notes: "" });
            }}
            className="px-5 py-3 rounded-xl bg-[#25D366] text-white font-extrabold text-xs flex items-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" /> Gerar & Enviar Orçamento no WhatsApp
          </button>
          <div className="space-y-2 pt-2">
            {quotes.map((q) => (
              <div key={q.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <span><b className="text-zinc-900">{q.customerName}</b> • <span className="text-emerald-600 font-bold">{formatBRL(q.total)}</span></span>
                <button type="button" onClick={() => postAction({ action: "delete_quote", quoteId: q.id })} className="text-zinc-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. FORNECEDORES */}
      {subTab === "suppliers" && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm space-y-4 max-w-4xl">
          <h4 className="text-sm font-black text-zinc-900">Cadastro de Fornecedores</h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input type="text" placeholder="Nome do fornecedor" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className={inputCls} />
            <input type="text" placeholder="WhatsApp (com DDD)" value={supForm.whatsapp} onChange={(e) => setSupForm({ ...supForm, whatsapp: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Prazo entrega (dias)" value={supForm.deliveryDays} onChange={(e) => setSupForm({ ...supForm, deliveryDays: e.target.value })} className={inputCls} />
            <div className="flex gap-2">
              <input type="text" placeholder="Cond. pagto" value={supForm.paymentTerms} onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })} className={inputCls} />
              <button
                type="button"
                onClick={async () => {
                  if (!supForm.name) return;
                  await postAction({ action: "create_supplier", ...supForm });
                  setSupForm({ name: "", whatsapp: "", category: "", deliveryDays: "", paymentTerms: "" });
                }}
                className="px-4 py-2.5 rounded-xl bg-violet-600 text-white font-bold cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {suppliers.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-zinc-900">{s.name}</p>
                  <p className="text-zinc-500">{s.deliveryDays ? `Prazo: ${s.deliveryDays}d` : ""} {s.paymentTerms ? `• ${s.paymentTerms}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  {s.whatsapp && (
                    <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-[#25D366] text-white"><MessageCircle className="w-4 h-4" /></a>
                  )}
                  <button type="button" onClick={() => postAction({ action: "delete_supplier", supplierId: s.id })} className="text-zinc-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. IMPORTAÇÃO DO ELO7 */}
      {subTab === "elo7" && (
        <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4 max-w-3xl">
          <h4 className="font-black text-base text-zinc-900 flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-500" /> Importar Catálogo do Elo7</h4>
          <p className="text-xs text-zinc-500">Cole o link da sua loja/produto no Elo7 OU cole os produtos em lote (um por linha: <code>Nome | Preço | URL da Foto | Descrição</code>).</p>
          <input type="text" placeholder="https://www.elo7.com.br/sualoja" value={elo7Url} onChange={(e) => setElo7Url(e.target.value)} className={inputCls} />
          <textarea rows={5} placeholder="Kit Festa Personalizado | 89,90 | https://...jpg | 30 peças" value={elo7Lines} onChange={(e) => setElo7Lines(e.target.value)} className={inputCls} />
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setElo7Result("");
              const { ok, data } = await postAction({ action: "import_elo7", url: elo7Url, lines: elo7Lines });
              if (ok && data.success) {
                setElo7Result(`✓ ${data.importedCount} produto(s) importado(s) para o catálogo!`);
                setElo7Url("");
                setElo7Lines("");
                if (onCatalogUpdated && data.catalogGroups) onCatalogUpdated(data.catalogGroups);
              } else {
                setElo7Result(data.error || "Erro ao importar.");
              }
            }}
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs cursor-pointer"
          >
            Importar Produtos Agora
          </button>
          {elo7Result && <p className="text-emerald-600 font-bold text-xs">{elo7Result}</p>}
        </div>
      )}
    </div>
  );
}
