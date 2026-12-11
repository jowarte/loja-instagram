import React, { useState } from "react";
import { 
  Plus, Trash2, ChevronDown, ChevronUp, Upload, Image as ImageIcon, 
  Video as VideoIcon, Check, Eye, Globe, Tag, DollarSign, Palette, 
  Type, Grid, X, Search, LayoutGrid, List, Sparkles, Copy, 
  ShoppingBag, Sliders, CheckCircle2, ArrowRight, MessageCircle, Share2
} from "lucide-react";
import type { BioSiteData, CatalogGroup, CatalogItem, CatalogAspect, CatalogItemMedia, CatalogGroupDisplay } from "@/lib/bioflow/types";

interface CatalogTabProps {
  site: BioSiteData;
  onUpdate: (partial: Partial<BioSiteData>) => void;
}

export function CatalogTab({ site, onUpdate }: CatalogTabProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [activeModalGroupId, setActiveModalGroupId] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const groups = site.catalogGroups || [];

  function updateGroups(newGroups: CatalogGroup[]) {
    onUpdate({ catalogGroups: newGroups });
  }

  function addGroup() {
    const newGroup: CatalogGroup = {
      id: crypto.randomUUID(),
      name: "Vitrine de Produtos",
      items: [],
      carouselSpeed: 5,
      displayLayout: "grid",
    };
    updateGroups([...groups, newGroup]);
    // Open modal immediately for new group
    setActiveModalGroupId(newGroup.id);
  }

  function removeGroup(groupId: string) {
    if (confirm("Tem certeza que deseja remover este catálogo/vitrine inteiro?")) {
      updateGroups(groups.filter((g) => g.id !== groupId));
    }
  }

  function updateGroup(groupId: string, partial: Partial<CatalogGroup>) {
    updateGroups(
      groups.map((g) => (g.id === groupId ? { ...g, ...partial } : g))
    );
  }

  function addItem(groupId: string) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    if (group.items.length >= 30) {
      alert("O limite máximo por vitrine é de 30 produtos.");
      return;
    }

    const newItem: CatalogItem = {
      id: crypto.randomUUID(),
      mediaType: "image",
      mediaUrl: "",
      aspect: "square",
      title: "Novo Produto",
      description: "Descrição breve do produto...",
      price: "R$ 49,90",
      oldPrice: "",
      priceColor: "#10b981",
      textColor: "",
      buttonText: "Comprar / WhatsApp",
      buttonColor: site.primaryColor || "#7c3aed",
      buttonTextColor: "#ffffff",
      linkUrl: "",
      linkAlign: "center",
      badge: "Novidade",
      badgeColor: "#7c3aed",
    };

    updateGroup(groupId, { items: [...group.items, newItem] });
    setSelectedItemId(newItem.id);
  }

  function duplicateItem(groupId: string, item: CatalogItem) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    if (group.items.length >= 30) {
      alert("O limite máximo por vitrine é de 30 produtos.");
      return;
    }

    const newItem: CatalogItem = {
      ...item,
      id: crypto.randomUUID(),
      title: `${item.title} (Cópia)`,
    };

    updateGroup(groupId, { items: [...group.items, newItem] });
    setSelectedItemId(newItem.id);
  }

  function removeItem(groupId: string, itemId: string) {
    const group = groups.find((g) => g.id === groupId);
    if (group) {
      const nextItems = group.items.filter((i) => i.id !== itemId);
      updateGroup(groupId, { items: nextItems });
      if (selectedItemId === itemId) {
        setSelectedItemId(nextItems[0]?.id || null);
      }
    }
  }

  function updateItem(groupId: string, itemId: string, partial: Partial<CatalogItem>) {
    const group = groups.find((g) => g.id === groupId);
    if (group) {
      updateGroup(groupId, {
        items: group.items.map((i) => (i.id === itemId ? { ...i, ...partial } : i)),
      });
    }
  }

  function moveItemUp(groupId: string, itemIndex: number) {
    if (itemIndex <= 0) return;
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    const newItems = [...group.items];
    const temp = newItems[itemIndex - 1];
    newItems[itemIndex - 1] = newItems[itemIndex];
    newItems[itemIndex] = temp;
    updateGroup(groupId, { items: newItems });
  }

  function moveItemDown(groupId: string, itemIndex: number) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    if (itemIndex >= group.items.length - 1) return;
    const newItems = [...group.items];
    const temp = newItems[itemIndex + 1];
    newItems[itemIndex + 1] = newItems[itemIndex];
    newItems[itemIndex] = temp;
    updateGroup(groupId, { items: newItems });
  }

  async function handleMediaUpload(groupId: string, itemId: string, file: File) {
    setUploadingId(itemId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        updateItem(groupId, itemId, { mediaUrl: data.url });
      }
    } catch (e) {
      console.error("Erro no upload de mídia da vitrine:", e);
    } finally {
      setUploadingId(null);
    }
  }

  const activeGroup = groups.find((g) => g.id === activeModalGroupId);
  const activeItem = activeGroup?.items.find((i) => i.id === selectedItemId) || activeGroup?.items[0];

  const filteredModalItems = (activeGroup?.items || []).filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.price && item.price.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header com informação */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-zinc-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-violet-600" />
            Vitrine de Produtos & Catálogo
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Cadastre até 30 produtos otimizados com preços, fotos, tags e botões de compra rápida.
          </p>
        </div>
        <button
          onClick={addGroup}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-md hover:shadow-violet-200"
        >
          <Plus className="w-4 h-4" />
          Nova Vitrine
        </button>
      </div>

      {/* Lista de Vitrines Cadastradas */}
      {groups.length === 0 ? (
        <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-3xl p-10 text-center text-zinc-500 shadow-sm">
          <div className="w-14 h-14 bg-violet-50 text-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-violet-100 shadow-xs">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h4 className="text-base font-black text-zinc-800">Nenhuma Vitrine Criada</h4>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1 mb-5">
            Crie vitrines de produtos otimizadas para vender seus produtos ou serviços diretamente no seu link da bio.
          </p>
          <button
            onClick={addGroup}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Criar Minha Primeiras Vitrine (Até 30 Produtos)
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => {
            const itemCount = group.items.length;
            const currentLayout = group.displayLayout || "grid";

            return (
              <div 
                key={group.id} 
                className="bg-white border border-zinc-200 rounded-3xl p-6 space-y-5 transition-all shadow-sm hover:shadow-md"
              >
                {/* Linha Superior: Nome e Exclusão */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Nome da Vitrine</label>
                    <input
                      value={group.name}
                      onChange={(e) => updateGroup(group.id, { name: e.target.value })}
                      placeholder="Ex: Nossos Produtos, Vitrine de Lançamentos"
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 focus:bg-white rounded-xl px-4 py-2 text-sm font-black text-zinc-900 outline-none transition-colors"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => removeGroup(group.id)}
                      className="p-2.5 hover:bg-red-50 text-zinc-400 hover:text-red-500 rounded-xl transition-colors"
                      title="Excluir vitrine"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>

                {/* Seleção do Modo de Exibição (Layout) & Contador */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-zinc-700 flex items-center gap-1.5">
                      <LayoutGrid className="w-3.5 h-3.5 text-violet-600" />
                      Estilo de Exibição no BioSite:
                    </span>
                    <div className="flex items-center gap-1 bg-white border border-zinc-200 p-1 rounded-xl shadow-xs">
                      <button
                        type="button"
                        onClick={() => updateGroup(group.id, { displayLayout: "grid" })}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                          currentLayout === "grid"
                            ? "bg-violet-600 text-white shadow-sm"
                            : "text-zinc-600 hover:bg-zinc-100"
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" /> Grade (2 Cols)
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGroup(group.id, { displayLayout: "carousel" })}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                          currentLayout === "carousel"
                            ? "bg-violet-600 text-white shadow-sm"
                            : "text-zinc-600 hover:bg-zinc-100"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Carrossel
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGroup(group.id, { displayLayout: "list" })}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                          currentLayout === "list"
                            ? "bg-violet-600 text-white shadow-sm"
                            : "text-zinc-600 hover:bg-zinc-100"
                        }`}
                      >
                        <List className="w-3.5 h-3.5" /> Lista
                      </button>
                    </div>
                  </div>

                  {/* Configurações extras de carrossel se ativo */}
                  {currentLayout === "carousel" ? (
                    <div className="flex items-center justify-end gap-3">
                      <span className="text-xs font-bold text-zinc-500">Velocidade:</span>
                      <select
                        value={group.carouselSpeed || 5}
                        onChange={(e) => updateGroup(group.id, { carouselSpeed: Number(e.target.value) as any })}
                        className="bg-white border border-zinc-300 rounded-xl px-3 py-2 text-xs font-bold text-zinc-800 outline-none shadow-xs"
                      >
                        {[2, 3, 5, 8, 10].map((s) => (
                          <option key={s} value={s}>{s} segundos</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-2 text-xs font-bold text-zinc-500">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Exibição fluída em dispositivos móveis</span>
                    </div>
                  )}
                </div>

                {/* MODO LOJA (WHATSAPP + CARRINHO + PIX) */}
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h5 className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-emerald-600" />
                        <span>Modo Loja (WhatsApp + Carrinho + Pix)</span>
                      </h5>
                      <p className="text-[11px] text-emerald-800/80 mt-0.5">
                        Ative para liberar carrinho, compartilhamento no WhatsApp e botão Pix automático no seu catálogo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateGroup(group.id, { storeMode: !group.storeMode })}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 ${
                        group.storeMode
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {group.storeMode ? "Ativo ✓" : "Ativar Loja"}
                    </button>
                  </div>

                  {group.storeMode && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200/80">
                      <div>
                        <label className="text-[11px] font-bold text-emerald-950 block mb-1">
                          WhatsApp da Loja (com DDD)
                        </label>
                        <input
                          type="text"
                          value={group.storeWhatsapp || ""}
                          onChange={(e) => updateGroup(group.id, { storeWhatsapp: e.target.value })}
                          placeholder="Ex: 5511999998888"
                          className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-medium text-zinc-900 outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div className="flex flex-col justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-emerald-900">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={group.storeShowSearch !== false}
                              onChange={(e) => updateGroup(group.id, { storeShowSearch: e.target.checked })}
                            />
                            <span>Busca</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={group.storeShowShare !== false}
                              onChange={(e) => updateGroup(group.id, { storeShowShare: e.target.checked })}
                            />
                            <span>Botão Compartilhar</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(group.storeAutoSlide)}
                              onChange={(e) =>
                                updateGroup(group.id, {
                                  storeAutoSlide: e.target.checked,
                                  ...(e.target.checked ? { displayLayout: "carousel" } : {}),
                                })
                              }
                            />
                            <span>Slide Automático</span>
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const url = `${window.location.origin}/biosite/${site.slug}`;
                            const msg = `🛍️ Confira a loja *${site.businessName || site.name}*! Veja nossos produtos e peça pelo WhatsApp:\n${url}`;
                            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Compartilhar Loja no WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTÃO DE DESTAQUE: ABRIR MODAL DA VITRINE */}
                <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl p-5 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {itemCount} de 30 Produtos Adicionados
                    </div>
                    <h4 className="text-lg font-black tracking-tight text-white">Gerenciador de Produtos da Vitrine</h4>
                    <p className="text-xs text-violet-100 opacity-90">
                      Clique para abrir o painel otimizado e adicionar fotos, preços, promoções e links rápidos sem poluir a página.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveModalGroupId(group.id);
                      setSelectedItemId(group.items[0]?.id || null);
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-violet-50 text-violet-900 text-sm font-black py-3.5 px-6 rounded-xl transition-all shadow-md transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Sliders className="w-4 h-4 text-violet-600" />
                    Gerenciar Vitrine
                    <ArrowRight className="w-4 h-4 text-violet-600" />
                  </button>
                </div>

                {/* MINI PREVIEW DA VITRINE (STRIP COMPACTO) */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-500">Prévia Rápida dos Produtos:</span>
                    <button
                      onClick={() => addItem(group.id)}
                      className="text-xs font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar Produto
                    </button>
                  </div>

                  {group.items.length === 0 ? (
                    <div className="p-6 bg-zinc-50 rounded-2xl text-center text-zinc-400 text-xs font-semibold border border-zinc-200/60">
                      Nenhum produto cadastrado nesta vitrine. Clique em &quot;Gerenciar Vitrine&quot; para adicionar.
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-thin">
                      {group.items.map((item, idx) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setActiveModalGroupId(group.id);
                            setSelectedItemId(item.id);
                          }}
                          className="w-36 flex-shrink-0 bg-zinc-50 hover:bg-violet-50/50 border border-zinc-200 hover:border-violet-300 rounded-xl p-2.5 cursor-pointer transition-all space-y-2 group relative"
                        >
                          <div className="w-full aspect-square bg-zinc-200 rounded-lg overflow-hidden relative">
                            {item.mediaUrl ? (
                              <img src={item.mediaUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}
                            {item.badge && (
                              <span 
                                className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8px] font-black text-white uppercase shadow-xs"
                                style={{ backgroundColor: item.badgeColor || "#7c3aed" }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-bold text-zinc-800 truncate group-hover:text-violet-700">
                              {item.title || `Produto #${idx + 1}`}
                            </p>
                            <p className="text-[11px] font-black text-emerald-600 mt-0.5">
                              {item.price || "S/ preço"}
                            </p>
                          </div>
                        </div>
                      ))}

                      {group.items.length < 30 && (
                        <button
                          onClick={() => addItem(group.id)}
                          className="w-36 h-[148px] flex-shrink-0 border-2 border-dashed border-zinc-200 hover:border-violet-400 rounded-xl flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-violet-600 bg-zinc-50/50 transition-all text-xs font-bold"
                        >
                          <Plus className="w-6 h-6" />
                          <span>Adicionar</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL PRINCIPAL: GERENCIADOR DE VITRINE (ATÉ 30 PRODUTOS)  */}
      {/* ========================================================= */}
      {activeGroup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col border border-zinc-200 overflow-hidden">
            
            {/* CABEÇALHO DO MODAL */}
            <div className="bg-zinc-900 text-white px-6 py-4 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center font-bold text-white shadow-sm">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black flex items-center gap-2">
                    {activeGroup.name}
                    <span className="text-xs font-normal text-zinc-400 bg-zinc-800 px-2.5 py-0.5 rounded-full border border-zinc-700">
                      {activeGroup.items.length}/30 Produtos
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">Edição e prévia rápida de produtos para o seu BioSite</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => addItem(activeGroup.id)}
                  disabled={activeGroup.items.length >= 30}
                  className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold py-2 px-3.5 rounded-xl transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Novo Produto
                </button>
                <button
                  onClick={() => setActiveModalGroupId(null)}
                  className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                  title="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CORPO DO MODAL (GRID 2 COLUNAS) */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-zinc-200 bg-zinc-50">
              
              {/* COLUNA DA ESQUERDA: LISTA DE PRODUTOS (4 COLUNAS) */}
              <div className="md:col-span-4 flex flex-col bg-white overflow-hidden">
                {/* Campo de Busca */}
                <div className="p-3 border-b border-zinc-100">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Pesquisar produto..."
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-zinc-900 outline-none"
                    />
                  </div>
                </div>

                {/* Lista de Produtos Rolável */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
                  {filteredModalItems.length === 0 ? (
                    <div className="text-center py-10 text-zinc-400 text-xs">
                      Nenhum produto encontrado.
                    </div>
                  ) : (
                    filteredModalItems.map((item, idx) => {
                      const isSelected = item.id === (activeItem?.id || selectedItemId);

                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedItemId(item.id)}
                          className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 relative group ${
                            isSelected
                              ? "bg-violet-50/80 border-violet-500 shadow-xs"
                              : "bg-white border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                          }`}
                        >
                          {/* Miniatura Foto */}
                          <div className="w-12 h-12 rounded-xl bg-zinc-100 overflow-hidden flex-shrink-0 border border-zinc-200 relative">
                            {item.mediaUrl ? (
                              <img src={item.mediaUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                <ImageIcon className="w-5 h-5" />
                              </div>
                            )}
                            {item.badge && (
                              <span 
                                className="absolute top-0 left-0 w-2 h-2 rounded-br"
                                style={{ backgroundColor: item.badgeColor || "#7c3aed" }}
                              />
                            )}
                          </div>

                          {/* Infos principais */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <h5 className="text-xs font-black text-zinc-900 truncate">
                                {item.title || `Produto #${idx + 1}`}
                              </h5>
                              <span className="text-[10px] font-black text-emerald-600 flex-shrink-0">
                                {item.price || ""}
                              </span>
                            </div>
                            <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                              {item.description || "Sem descrição"}
                            </p>
                          </div>

                          {/* Ações rápidas de mover e excluir */}
                          <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveItemUp(activeGroup.id, idx);
                              }}
                              disabled={idx === 0}
                              className="p-1 hover:bg-zinc-200 text-zinc-500 rounded"
                              title="Mover para cima"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveItemDown(activeGroup.id, idx);
                              }}
                              disabled={idx === activeGroup.items.length - 1}
                              className="p-1 hover:bg-zinc-200 text-zinc-500 rounded"
                              title="Mover para baixo"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                duplicateItem(activeGroup.id, item);
                              }}
                              className="p-1 hover:bg-violet-100 text-zinc-500 hover:text-violet-600 rounded"
                              title="Duplicar produto"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeItem(activeGroup.id, item.id);
                              }}
                              className="p-1 hover:bg-red-100 text-zinc-400 hover:text-red-500 rounded"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* COLUNA DA DIREITA: FORMULÁRIO DO PRODUTO SELECIONADO (8 COLUNAS) */}
              <div className="md:col-span-8 flex flex-col overflow-y-auto p-5 sm:p-6 space-y-5 bg-white scrollbar-thin">
                {activeItem ? (
                  <>
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                      <h4 className="text-sm font-black text-zinc-900 flex items-center gap-2">
                        <span>Editando: {activeItem.title || "Novo Produto"}</span>
                      </h4>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                        ID: {activeItem.id.slice(0, 8)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      
                      {/* FOTO / MÍDIA (5 COLUNAS) */}
                      <div className="lg:col-span-5 space-y-3">
                        <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                          Mídia do Produto
                        </label>

                        {/* Seletor Imagem / Vídeo / Tour 360 */}
                        <div className="flex bg-zinc-100 border border-zinc-200 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateItem(activeGroup.id, activeItem.id, { mediaType: "image" })}
                            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              activeItem.mediaType === "image"
                                ? "bg-violet-600 text-white shadow-sm"
                                : "text-zinc-600 hover:text-zinc-900"
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" /> Foto
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItem(activeGroup.id, activeItem.id, { mediaType: "video" })}
                            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              activeItem.mediaType === "video"
                                ? "bg-violet-600 text-white shadow-sm"
                                : "text-zinc-600 hover:text-zinc-900"
                            }`}
                          >
                            <VideoIcon className="w-3.5 h-3.5" /> Vídeo
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItem(activeGroup.id, activeItem.id, { mediaType: "embed360" })}
                            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              activeItem.mediaType === "embed360"
                                ? "bg-violet-600 text-white shadow-sm"
                                : "text-zinc-600 hover:text-zinc-900"
                            }`}
                          >
                            <Globe className="w-3.5 h-3.5" /> 360°
                          </button>
                        </div>

                        {/* Box de Preview da Imagem */}
                        <div className="relative aspect-square rounded-2xl bg-zinc-100 border border-zinc-200 overflow-hidden flex items-center justify-center shadow-inner group">
                          {activeItem.mediaUrl ? (
                            activeItem.mediaType === "embed360" ? (
                              <iframe src={activeItem.mediaUrl} className="w-full h-full border-0 pointer-events-none object-cover" />
                            ) : activeItem.mediaType === "image" ? (
                              <img src={activeItem.mediaUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <video src={activeItem.mediaUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                            )
                          ) : (
                            <div className="text-center p-4 text-zinc-400">
                              <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                              <span className="text-xs font-semibold block">Envie uma foto ou vídeo do produto</span>
                            </div>
                          )}

                          {activeItem.badge && (
                            <span 
                              className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black text-white uppercase shadow-md"
                              style={{ backgroundColor: activeItem.badgeColor || "#7c3aed" }}
                            >
                              {activeItem.badge}
                            </span>
                          )}

                          {activeItem.mediaType !== "embed360" && (
                            <label className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/75 hover:bg-black text-white text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer shadow-lg">
                              <Upload className="w-4 h-4" />
                              {uploadingId === activeItem.id ? "Carregando..." : "Alterar Foto"}
                              <input
                                type="file"
                                accept={activeItem.mediaType === "video" ? "video/*" : "image/*"}
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleMediaUpload(activeGroup.id, activeItem.id, f);
                                }}
                              />
                            </label>
                          )}
                        </div>

                        {/* Seletor de Proporção */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                            Proporção Visual da Foto
                          </label>
                          <select
                            value={activeItem.aspect}
                            onChange={(e) => updateItem(activeGroup.id, activeItem.id, { aspect: e.target.value as CatalogAspect })}
                            className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 outline-none"
                          >
                            <option value="square">Quadrada 1:1 (Recomendado E-commerce)</option>
                            <option value="landscape">Horizontal 16:9</option>
                            <option value="portrait">Vertical 3:4</option>
                            <option value="original">Tamanho Original</option>
                          </select>
                        </div>
                      </div>

                      {/* CAMPOS DO FORMULÁRIO (7 COLUNAS) */}
                      <div className="lg:col-span-7 space-y-4">
                        
                        {/* Nome do Produto */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                            Nome do Produto / Serviço *
                          </label>
                          <input
                            value={activeItem.title}
                            onChange={(e) => updateItem(activeGroup.id, activeItem.id, { title: e.target.value })}
                            placeholder="Ex: Tênis Nike Air Max, Corte com Barba, Hambúrguer Artesanal"
                            className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-xs font-black text-zinc-900 outline-none transition-colors"
                          />
                        </div>

                        {/* Selo / Badge de Destaque */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-violet-50/50 p-3 rounded-2xl border border-violet-100">
                          <div>
                            <label className="block text-[10px] font-bold text-violet-900 mb-1 flex items-center gap-1">
                              <Tag className="w-3 h-3 text-violet-600" />
                              Selo / Tag de Destaque
                            </label>
                            <input
                              value={activeItem.badge || ""}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { badge: e.target.value })}
                              placeholder="Ex: Promoção, Novidade, Mais Vendido"
                              className="w-full bg-white border border-violet-200 focus:border-violet-500 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-violet-900 mb-1">
                              Cor do Selo
                            </label>
                            <div className="flex items-center gap-1.5 bg-white border border-violet-200 rounded-xl px-2 py-1">
                              <input
                                type="color"
                                value={activeItem.badgeColor || "#7c3aed"}
                                onChange={(e) => updateItem(activeGroup.id, activeItem.id, { badgeColor: e.target.value })}
                                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                              />
                              <input
                                type="text"
                                value={activeItem.badgeColor || "#7c3aed"}
                                onChange={(e) => updateItem(activeGroup.id, activeItem.id, { badgeColor: e.target.value })}
                                className="w-full text-[10px] font-mono font-bold text-zinc-700 outline-none bg-transparent"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Preço e Promoção */}
                        <div className="grid grid-cols-2 gap-3 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                          <div>
                            <label className="block text-[10px] font-bold text-emerald-900 mb-1 flex items-center gap-1">
                              <DollarSign className="w-3 h-3 text-emerald-600" /> Preço Atual *
                            </label>
                            <input
                              value={activeItem.price || ""}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { price: e.target.value })}
                              placeholder="R$ 49,90 ou Grátis"
                              className="w-full bg-white border border-emerald-200 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-xs font-black text-emerald-700 outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-zinc-600 mb-1">
                              Preço Anterior (De:)
                            </label>
                            <input
                              value={activeItem.oldPrice || ""}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { oldPrice: e.target.value })}
                              placeholder="R$ 89,90"
                              className="w-full bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl px-3 py-1.5 text-xs text-zinc-500 line-through outline-none placeholder:no-underline"
                            />
                          </div>
                        </div>

                        {/* Descrição Curta */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                            Descrição do Produto / Serviço
                          </label>
                          <textarea
                            value={activeItem.description || ""}
                            onChange={(e) => updateItem(activeGroup.id, activeItem.id, { description: e.target.value })}
                            placeholder="Descreva brevemente os benefícios ou detalhes do produto..."
                            rows={3}
                            className="w-full bg-zinc-50 border border-zinc-200 focus:border-violet-500 focus:bg-white rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none resize-none"
                          />
                        </div>

                        {/* Categoria, Peso, Observação & Fotos Ilimitadas */}
                        <div className="space-y-3 bg-indigo-50/40 p-3.5 rounded-2xl border border-indigo-100">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-zinc-600 mb-1">Categoria</label>
                              <input
                                value={activeItem.category || ""}
                                onChange={(e) => updateItem(activeGroup.id, activeItem.id, { category: e.target.value })}
                                placeholder="Ex: Bolos, Kits, Camisetas"
                                className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-xs text-zinc-900 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-zinc-600 mb-1">Peso (g) p/ Frete CEP</label>
                              <input
                                type="number"
                                value={activeItem.weightGrams || ""}
                                onChange={(e) => updateItem(activeGroup.id, activeItem.id, { weightGrams: Number(e.target.value) || undefined })}
                                placeholder="350"
                                className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-xs text-zinc-900 outline-none"
                              />
                            </div>
                          </div>

                          <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!activeItem.allowNotes}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { allowNotes: e.target.checked })}
                            />
                            Permitir observação personalizada do cliente neste item
                          </label>

                          <div>
                            <label className="block text-[10px] font-bold text-zinc-600 mb-1">
                              Vídeo do Produto (URL MP4 opcional — mostra movimento da peça)
                            </label>
                            <input
                              value={activeItem.videoUrl || ""}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { videoUrl: e.target.value })}
                              placeholder="https://.../video-produto.mp4"
                              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-[11px] font-mono text-zinc-900 outline-none mb-2"
                            />
                            <label className="block text-[10px] font-bold text-zinc-600 mb-1">
                              Fotos Extras (URLs separadas por vírgula ou linha — ilimitadas)
                            </label>
                            <textarea
                              rows={2}
                              value={(activeItem.gallery || []).join("\n")}
                              onChange={(e) =>
                                updateItem(activeGroup.id, activeItem.id, {
                                  gallery: e.target.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
                                })
                              }
                              placeholder="https://.../foto2.jpg&#10;https://.../foto3.jpg"
                              className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-[11px] font-mono text-zinc-900 outline-none"
                            />
                          </div>

                          {/* Variações (Tamanho, Cor, Preço por opção) */}
                          <div className="space-y-2 pt-1 border-t border-indigo-200/60">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-indigo-900 uppercase">Variações (Tamanho, Cor, Preço por opção)</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const vars = activeItem.variations || [];
                                  updateItem(activeGroup.id, activeItem.id, {
                                    variations: [...vars, { id: `var_${Date.now()}`, name: "Tamanho", options: [{ label: "P", price: "" }, { label: "M", price: "" }] }],
                                  });
                                }}
                                className="px-2 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold cursor-pointer"
                              >
                                + Variação
                              </button>
                            </div>
                            {(activeItem.variations || []).map((v, vIdx) => (
                              <div key={v.id} className="p-2.5 rounded-xl bg-white border border-indigo-200 space-y-1.5">
                                <div className="flex items-center gap-2">
                                  <input
                                    value={v.name}
                                    onChange={(e) => {
                                      const next = [...(activeItem.variations || [])];
                                      next[vIdx] = { ...v, name: e.target.value };
                                      updateItem(activeGroup.id, activeItem.id, { variations: next });
                                    }}
                                    placeholder="Nome (ex: Tamanho, Cor)"
                                    className="flex-1 px-2 py-1 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = (activeItem.variations || []).filter((_, i) => i !== vIdx);
                                      updateItem(activeGroup.id, activeItem.id, { variations: next });
                                    }}
                                    className="text-red-500 text-[10px] font-bold cursor-pointer"
                                  >
                                    Remover
                                  </button>
                                </div>
                                <input
                                  value={v.options.map((o) => (o.price ? `${o.label}=${o.price}` : o.label)).join(", ")}
                                  onChange={(e) => {
                                    const opts = e.target.value.split(",").map((part) => {
                                      const [lbl, pr] = part.split("=").map((s) => s.trim());
                                      return { label: lbl || "", price: pr || "" };
                                    }).filter((o) => o.label);
                                    const next = [...(activeItem.variations || [])];
                                    next[vIdx] = { ...v, options: opts };
                                    updateItem(activeGroup.id, activeItem.id, { variations: next });
                                  }}
                                  placeholder="Ex: P=49,90, M=59,90, G=69,90"
                                  className="w-full px-2 py-1 rounded-lg border border-zinc-200 text-[11px] text-zinc-800"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Botão de Compra e Link WhatsApp/URL */}
                        <div className="space-y-3 bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200/80">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                              Link de Compra / WhatsApp
                            </label>
                            <input
                              value={activeItem.linkUrl || ""}
                              onChange={(e) => updateItem(activeGroup.id, activeItem.id, { linkUrl: e.target.value })}
                              placeholder="ex: https://wa.me/5511999999999?text=Quero%20comprar"
                              className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs text-zinc-900 outline-none font-mono"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-zinc-500 mb-1">Texto do Botão</label>
                              <input
                                value={activeItem.buttonText || ""}
                                onChange={(e) => updateItem(activeGroup.id, activeItem.id, { buttonText: e.target.value })}
                                placeholder="Comprar no WhatsApp"
                                className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-1.5 text-xs font-bold text-zinc-900 outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-zinc-500 mb-1">Cor do Botão</label>
                              <div className="flex items-center gap-1.5 bg-white border border-zinc-300 rounded-xl px-2 py-1">
                                <input
                                  type="color"
                                  value={activeItem.buttonColor || site.primaryColor || "#7c3aed"}
                                  onChange={(e) => updateItem(activeGroup.id, activeItem.id, { buttonColor: e.target.value })}
                                  className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                                />
                                <input
                                  type="text"
                                  value={activeItem.buttonColor || ""}
                                  onChange={(e) => updateItem(activeGroup.id, activeItem.id, { buttonColor: e.target.value })}
                                  className="w-full text-[10px] font-mono text-zinc-700 outline-none bg-transparent"
                                  placeholder="Padrão"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-zinc-400">
                    <ShoppingBag className="w-12 h-12 mb-3 opacity-30 text-zinc-500" />
                    <h5 className="text-sm font-bold text-zinc-700">Nenhum produto selecionado</h5>
                    <p className="text-xs text-zinc-500 max-w-xs mt-1 mb-4">
                      Selecione um produto na lista à esquerda ou adicione um novo produto para editar.
                    </p>
                    <button
                      onClick={() => addItem(activeGroup.id)}
                      className="bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm"
                    >
                      + Criar Primeiro Produto
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* RODAPÉ DO MODAL */}
            <div className="bg-zinc-100 px-6 py-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
              <span className="font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-600" />
                Dica: Alterne o estilo visual (Grade 2 Cols, Carrossel ou Lista) no painel principal da vitrine.
              </span>
              <button
                onClick={() => setActiveModalGroupId(null)}
                className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-2 px-5 rounded-xl shadow-sm transition-all"
              >
                Concluir e Salvar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
