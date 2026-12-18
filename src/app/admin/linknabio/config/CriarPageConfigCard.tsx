"use client";

import { useState, useEffect } from "react";
import { Eye, ExternalLink, Settings, Save, X, Check } from "lucide-react";

export function CriarPageConfigCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [pixelId, setPixelId] = useState("");
  const [fbToken, setFbToken] = useState("");
  const [fbEvent, setFbEvent] = useState("InitiateCheckout");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCaption, setVideoCaption] = useState("");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [hideVideoControls, setHideVideoControls] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [showServerVideos, setShowServerVideos] = useState(false);
  const [loadingServerVideos, setLoadingServerVideos] = useState(false);
  const [serverVideos, setServerVideos] = useState<{ filename: string; url: string; size: number }[]>([]);
  const [showCreatePayLater, setShowCreatePayLater] = useState(true);

  async function loadServerVideos() {
    setLoadingServerVideos(true);
    try {
      const res = await fetch("/api/criar/upload-video");
      const data = await res.json();
      setServerVideos(Array.isArray(data?.videos) ? data.videos : []);
    } catch {
      setServerVideos([]);
    } finally {
      setLoadingServerVideos(false);
    }
  }

  useEffect(() => {
    fetch("/api/criar/config")
      .then((r) => r.json())
      .then((d) => {
        setCheckoutUrl(d.checkoutUrl || "");
        setButtonText(d.buttonText || "");
        setPixelId(d.pixelId || "");
        setFbToken(d.fbToken || "");
        setFbEvent(d.fbEvent || "InitiateCheckout");
        setVideoUrl(d.videoUrl || "");
        setVideoCaption(d.videoCaption || "");
        setHeroTitle(d.heroTitle || "");
        setHeroSubtitle(d.heroSubtitle || "");
        setHideVideoControls(d.hideVideoControls === true);
        setShowCreatePayLater(d.showCreatePayLater !== false);
      })
      .catch(() => {});
  }, []);

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch("/api/criar/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkoutUrl, buttonText, pixelId, fbToken, fbEvent, videoUrl, videoCaption, heroTitle, heroSubtitle, hideVideoControls, showCreatePayLater }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => {
          setSaved(false);
          setIsOpen(false);
        }, 1200);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="bg-zinc-900/50 border border-cyan-500/30 hover:border-cyan-400/50 rounded-3xl p-6 transition-all h-full flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
            <Eye className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px] font-bold uppercase tracking-wider">
              /criar
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-cyan-500/20 border border-zinc-700 hover:border-cyan-500/40 text-zinc-300 hover:text-cyan-300 transition-all"
              title="Configurar botões, link, Pixel e Token"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Página de Vendas (/criar)</h2>
        <p className="text-sm text-zinc-400 mb-6 flex-1">
          Configure os botões, link de checkout, Pixel do Facebook e Token da página <code className="text-cyan-300">/criar</code>.
        </p>
        <div className="flex items-center gap-2 mt-auto">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-bold transition-all"
          >
            <Settings className="w-3.5 h-3.5 text-cyan-400" />
            <span>Configurar</span>
          </button>
          <a
            href="/criar"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>Abrir (/criar)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-zinc-950 border border-cyan-500/30 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Settings className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">Configurar Página /criar</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Texto do Botão Principal
                </label>
                <input
                  type="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="Ex: Quero criar minha loja agora"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Link URL dos Botões (Checkout / Cadastro)
                </label>
                <input
                  type="url"
                  value={checkoutUrl}
                  onChange={(e) => setCheckoutUrl(e.target.value)}
                  placeholder="https://pay.cakto.com.br/... ou https://lojanabio.online/linknabio/cadastro"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  ID do Facebook Pixel
                </label>
                <input
                  type="text"
                  value={pixelId}
                  onChange={(e) => setPixelId(e.target.value)}
                  placeholder="Ex: 1116856228833635"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Token da API de Conversões (Facebook)
                </label>
                <textarea
                  rows={3}
                  value={fbToken}
                  onChange={(e) => setFbToken(e.target.value)}
                  placeholder="Cole aqui o Access Token da API de Conversões do Facebook"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Evento do Facebook Pixel nos Botões
                </label>
                <select
                  value={fbEvent}
                  onChange={(e) => setFbEvent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-cyan-500"
                >
                  <option value="InitiateCheckout">Início de Finalização de Compra (InitiateCheckout) — Padrão</option>
                  <option value="ViewContent">Visualização de Conteúdo (ViewContent)</option>
                  <option value="Lead">Cadastro / Lead (Lead)</option>
                  <option value="CompleteRegistration">Registro Concluído (CompleteRegistration)</option>
                  <option value="AddToCart">Adicionar ao Carrinho (AddToCart)</option>
                  <option value="Purchase">Compra (Purchase)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Vídeo da Página /criar (Formato Celular 9:16)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Cole a URL do vídeo ou suba do PC →"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showServerVideos;
                      setShowServerVideos(next);
                      if (next) loadServerVideos();
                    }}
                    className="px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold shrink-0"
                  >
                    {showServerVideos ? "Fechar" : "Ver Servidor"}
                  </button>
                  <label className="px-3.5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer shrink-0">
                    {uploadingVideo ? "Enviando..." : "Subir Vídeo"}
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingVideo(true);
                        try {
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await fetch("/api/criar/upload-video", { method: "POST", body: fd });
                          const data = await res.json();
                          if (data?.url) setVideoUrl(data.url);
                        } finally {
                          setUploadingVideo(false);
                        }
                      }}
                    />
                  </label>
                </div>
                {showServerVideos && (
                  <div className="mt-2.5 rounded-xl border border-zinc-800 bg-zinc-900/90 p-3 space-y-2 max-h-60 overflow-y-auto">
                    <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
                      <span>Vídeos salvos no servidor ({serverVideos.length})</span>
                      {loadingServerVideos && <span className="text-cyan-400">Carregando...</span>}
                    </div>
                    {!loadingServerVideos && serverVideos.length === 0 && (
                      <p className="text-xs text-zinc-500">Nenhum vídeo encontrado em public/uploads.</p>
                    )}
                    {serverVideos.map((v) => (
                      <div key={v.filename} className="flex items-center justify-between gap-2 rounded-lg bg-zinc-950/70 p-2 border border-zinc-800/80">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{v.filename}</p>
                          <p className="text-[10px] text-zinc-400">{(v.size / (1024 * 1024)).toFixed(1)} MB</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVideoUrl(v.url);
                            setShowServerVideos(false);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                            videoUrl === v.url ? "bg-emerald-600 text-white" : "bg-cyan-600 hover:bg-cyan-500 text-white"
                          }`}
                        >
                          {videoUrl === v.url ? "Selecionado" : "Selecionar"}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/criar/upload-video?filename=${encodeURIComponent(v.filename)}`, { method: "DELETE" });
                            setServerVideos((prev) => prev.filter((item) => item.filename !== v.filename));
                            if (videoUrl === v.url) setVideoUrl("");
                          }}
                          className="px-2 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 text-[11px] font-bold shrink-0"
                        >
                          Excluir
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {videoUrl && (
                  <div className="mt-2.5 flex justify-center">
                    <video
                      src={videoUrl}
                      controls
                      muted
                      playsInline
                      className="w-28 aspect-[9/16] rounded-xl border border-zinc-700 bg-black object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Título principal (topo da página)
                </label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  placeholder="Sua loja na bio + 2 Aplicativos: um para você e um para a sua cliente por 45 por ano"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Subtítulo principal (abaixo do título)
                </label>
                <textarea
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  rows={2}
                  placeholder="Sua loja no link da bio, pronta em 5 minutos. Ela vê, escolhe e paga sozinha."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  Texto abaixo do vídeo
                </label>
                <textarea
                  rows={2}
                  value={videoCaption}
                  onChange={(e) => setVideoCaption(e.target.value)}
                  placeholder="Você cria sua loja primeiro e vê como ela fica. Gostou, você paga R$47 por ano para liberar e publicar. Não gostou, você não paga nada. O risco é zero."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer">
                <div>
                  <span className="block text-xs font-bold text-white">
                    Ocultar barra de progresso do vídeo
                  </span>
                  <span className="block text-[11px] text-zinc-400">
                    Remove os controles/barra de tempo do player de vídeo
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={hideVideoControls}
                  onChange={(e) => setHideVideoControls(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer">
                <div>
                  <span className="block text-xs font-bold text-white">
                    Mostrar botão &quot;Criar e Pagar Depois&quot;
                  </span>
                  <span className="block text-[11px] text-zinc-400">
                    Exibe o botão com passo a passo de criação na página /criar
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={showCreatePayLater}
                  onChange={(e) => setShowCreatePayLater(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-50"
              >
                {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{saved ? "Salvo!" : loading ? "Salvando..." : "Salvar Configurações"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
