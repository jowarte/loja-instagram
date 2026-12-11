"use client";

import React, { useState, useEffect } from "react";
import {
  Eye,
  ExternalLink,
  Copy,
  Plus,
  Trash2,
  Check,
  Loader2,
  Globe,
  Sparkles,
  X,
  Save,
  Layers,
} from "lucide-react";
import {
  listSalesPagesAction,
  duplicateSalesPageAction,
  deleteSalesPageAction,
  saveLandingPagePixelAction,
  SalesPageSummary,
} from "@/app/linknabio/pg/actions";

export function SalesPagesManagerCard() {
  const [pages, setPages] = useState<SalesPageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estado do formulário de Duplicação
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newPixelId, setNewPixelId] = useState("");
  const [sourcePageId, setSourcePageId] = useState("default");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  // Estado de edição de pixel por página
  const [pixelEdits, setPixelEdits] = useState<Record<string, string>>({});
  const [savingPixelId, setSavingPixelId] = useState<string | null>(null);
  const [savedPixelId, setSavedPixelId] = useState<string | null>(null);
  const [copiedUrlId, setCopiedUrlId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPages = async () => {
    setLoading(true);
    const res = await listSalesPagesAction();
    if (res.success) {
      setPages(res.pages);
      const map: Record<string, string> = {};
      res.pages.forEach((p) => {
        map[p.id] = p.facebookPixelId || "";
      });
      setPixelEdits(map);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPages();
  }, []);

  const handleOpenDuplicateModal = () => {
    const nextNum = pages.length + 1;
    setNewTitle(`Página de Vendas ${nextNum}`);
    setNewSlug(`pg${nextNum}`);
    setNewPixelId("");
    setSourcePageId("default");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleCreateDuplicate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const res = await duplicateSalesPageAction({
        sourcePageId,
        newSlug,
        title: newTitle,
        facebookPixelId: newPixelId,
      });
      if (res.success && res.page) {
        await loadPages();
        setNewTitle("");
        setNewSlug("");
        setNewPixelId("");
      } else {
        setFormError(res.error || "Não foi possível duplicar a página.");
      }
    } catch (err: any) {
      setFormError(err.message || "Erro inesperado.");
    } finally {
      setCreating(false);
    }
  };

  const handleSavePagePixel = async (pageId: string) => {
    setSavingPixelId(pageId);
    const val = pixelEdits[pageId] || "";
    const res = await saveLandingPagePixelAction(val, pageId);
    setSavingPixelId(null);
    if (res.success) {
      setSavedPixelId(pageId);
      setTimeout(() => setSavedPixelId(null), 2500);
      loadPages();
    }
  };

  const handleDeletePage = async (page: SalesPageSummary) => {
    if (page.isDefault) return;
    if (!confirm(`Deseja realmente excluir a página duplicada "${page.title}" (${page.url})?`)) {
      return;
    }
    setDeletingId(page.id);
    const res = await deleteSalesPageAction(page.id);
    setDeletingId(null);
    if (res.success) {
      loadPages();
    } else {
      alert(res.error || "Erro ao excluir página.");
    }
  };

  const handleCopyLink = (page: SalesPageSummary) => {
    const fullUrl = `${window.location.origin}${page.url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrlId(page.id);
    setTimeout(() => setCopiedUrlId(null), 2000);
  };

  const extraCount = Math.max(0, pages.length - 1);

  return (
    <>
      <div className="bg-zinc-900/50 border border-zinc-800 hover:border-fuchsia-500/40 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-fuchsia-500/10 h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-fuchsia-500/10 flex items-center justify-center border border-fuchsia-500/20">
              <Eye className="w-6 h-6 text-fuchsia-400" />
            </div>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 uppercase tracking-wider">
              {pages.length} {pages.length === 1 ? "Página Ativa" : "Páginas Ativas"}
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mb-2">Páginas de Vendas & Pixels</h2>
          <p className="text-sm text-zinc-400 mb-4">
            Edite sua página principal (<code className="text-fuchsia-300 font-mono text-xs">/biosite/pg</code>) ou{" "}
            <strong className="text-white">duplique a página de vendas</strong> para usar{" "}
            <strong className="text-fuchsia-300">Pixels do Facebook diferentes</strong> em cada campanha.
          </p>

          {/* Resumo rápido das páginas duplicadas */}
          {!loading && extraCount > 0 && (
            <div className="mb-4 p-3 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 space-y-2 max-h-36 overflow-y-auto">
              <p className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                Suas Páginas de Vendas ({pages.length}):
              </p>
              {pages.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 text-xs bg-zinc-900/80 border border-zinc-800 rounded-xl px-2.5 py-1.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white truncate text-[11px]">{p.title}</p>
                    <p className="font-mono text-[10px] text-fuchsia-400 truncate">
                      {p.url} {p.facebookPixelId ? `• Pixel: ${p.facebookPixelId}` : "• Sem Pixel"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(p)}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                      title="Copiar link da página"
                    >
                      {copiedUrlId === p.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={p.editUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 rounded-lg bg-fuchsia-600/20 hover:bg-fuchsia-600/40 text-fuchsia-300 font-bold text-[10px] transition-colors"
                    >
                      Editar
                    </a>
                    {!p.isDefault && (
                      <button
                        type="button"
                        disabled={deletingId === p.id}
                        onClick={() => handleDeletePage(p)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                        title="Excluir página"
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-3 border-t border-zinc-800">
          {/* Botão Duplicar Página com Pixel */}
          <button
            type="button"
            onClick={handleOpenDuplicateModal}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-black transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Duplicar Página + Configurar Pixel</span>
          </button>

          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href="/biosite/pg?edit=true"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
            >
              <span>✏️ Editar Principal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="/biosite/pg"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-colors"
            >
              <span>Visualizar</span>
            </a>
          </div>
        </div>
      </div>

      {/* MODAL GERENCIADOR DE PÁGINAS DE VENDAS DUPLICADAS E PIXELS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center text-white shadow-lg">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Duplicar Página de Vendas & Gerenciar Pixels
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Crie cópias independentes da sua página de vendas, cada uma com seu próprio Facebook Pixel.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* FORMULÁRIO PARA CRIAR NOVA CÓPIA JÁ COM PIXEL */}
              <form
                onSubmit={handleCreateDuplicate}
                className="bg-zinc-900/70 border border-fuchsia-500/30 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-center gap-2 text-fuchsia-400 text-xs font-black uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>Criar Nova Página de Vendas Duplicada</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Nome de Identificação
                    </label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ex: Campanha 02 - Público Frio"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Final do Link (Slug da Página)
                    </label>
                    <div className="flex items-center bg-zinc-950 border border-zinc-800 focus-within:border-fuchsia-500 rounded-xl overflow-hidden">
                      <span className="px-3 py-2.5 text-xs font-mono text-zinc-500 bg-zinc-900 border-r border-zinc-800 select-none">
                        /biosite/pg/
                      </span>
                      <input
                        type="text"
                        required
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ""))}
                        placeholder="pg2"
                        className="w-full bg-transparent px-3 py-2.5 text-xs font-mono text-white outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-blue-400 uppercase tracking-wider mb-1.5">
                      ID do Facebook Pixel desta Nova Página
                    </label>
                    <input
                      type="text"
                      value={newPixelId}
                      onChange={(e) => setNewPixelId(e.target.value)}
                      placeholder="Ex: 1116856220833635"
                      className="w-full bg-zinc-950 border border-blue-500/40 focus:border-blue-400 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Clonar Blocos e Layout de:
                    </label>
                    <select
                      value={sourcePageId}
                      onChange={(e) => setSourcePageId(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                    >
                      {pages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.url})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs text-red-400 font-bold bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white text-xs font-black shadow-lg transition-all disabled:opacity-50"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Duplicando Página...</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Duplicar Página Agora</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* LISTA DE TODAS AS PÁGINAS DE VENDAS E SEUS PIXELS */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  Páginas de Vendas Ativas & Pixels Configurados ({pages.length})
                </h4>

                <div className="space-y-3">
                  {pages.map((page) => (
                    <div
                      key={page.id}
                      className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-white">{page.title}</span>
                            {page.isDefault ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-violet-500/20 text-violet-300 border border-violet-500/30">
                                Principal
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                                Duplicada
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono text-fuchsia-400 mt-0.5">{page.url}</p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(page)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-colors"
                          >
                            {copiedUrlId === page.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Link Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copiar Link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={page.editUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold transition-colors"
                          >
                            <span>✏️ Editar Blocos</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>

                          <a
                            href={page.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-colors"
                          >
                            <span>Abrir</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>

                          {!page.isDefault && (
                            <button
                              type="button"
                              disabled={deletingId === page.id}
                              onClick={() => handleDeletePage(page)}
                              className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                              title="Excluir página duplicada"
                            >
                              {deletingId === page.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Linha de edição direta do Pixel daquela página */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-zinc-800/80">
                        <div className="flex items-center gap-2 text-xs text-blue-400 font-bold shrink-0">
                          <Globe className="w-3.5 h-3.5" />
                          <span>Facebook Pixel desta página:</span>
                        </div>
                        <input
                          type="text"
                          value={pixelEdits[page.id] ?? ""}
                          onChange={(e) =>
                            setPixelEdits((prev) => ({
                              ...prev,
                              [page.id]: e.target.value,
                            }))
                          }
                          placeholder="Sem Pixel (Digite o ID do Pixel aqui)"
                          className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl px-3 py-1.5 text-xs font-mono text-white outline-none"
                        />
                        <button
                          type="button"
                          disabled={savingPixelId === page.id}
                          onClick={() => handleSavePagePixel(page.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shrink-0"
                        >
                          {savingPixelId === page.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : savedPixelId === page.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                              <span>Pixel Salvo!</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>Salvar Pixel</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-zinc-800 bg-zinc-900/60 flex justify-end">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

