"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Zap,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Sparkles,
  Smartphone,
  AlertCircle,
  HelpCircle,
  QrCode,
  ArrowRight,
  Bot,
  RefreshCw,
} from "lucide-react";
import type { BioButton, BioSiteData } from "@/lib/bioflow/types";
import { getBioSiteFlowTriggerDataAction, createQuickTemplateFlowAction } from "../actions";

interface FlowTriggerTabProps {
  site: BioSiteData;
  updateSite: (partial: Partial<BioSiteData>) => void;
  onSave?: () => void;
}

interface BotFlowItem {
  id: string;
  title: string;
  status: number;
  triggerType: string | null;
  triggerKeywords: string | null;
}

export function FlowTriggerTab({ site, updateSite, onSave }: FlowTriggerTabProps) {
  const [flows, setFlows] = useState<BotFlowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFlowId, setSelectedFlowId] = useState<string>("");
  const [customKeyword, setCustomKeyword] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [buttonLabel, setButtonLabel] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [addedToSite, setAddedToSite] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);

  // Carrega dados de fluxos e WhatsApp
  const loadData = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    else setRefreshing(true);

    try {
      const res = await getBioSiteFlowTriggerDataAction(site.id);
      if (res.success && Array.isArray(res.flows)) {
        setFlows(res.flows as BotFlowItem[]);
        if (res.flows.length > 0) {
          setSelectedFlowId((prev) => {
            const exists = (res.flows as BotFlowItem[]).some((f) => f.id === prev);
            if (exists && prev) return prev;
            const first = res.flows[0];
            const firstKw = first.triggerKeywords
              ? first.triggerKeywords.split(",")[0].trim()
              : "Quero uma música por favor";
            setCustomKeyword((currKw) => (currKw ? currKw : firstKw));
            setButtonLabel((currLbl) => (currLbl ? currLbl : first.title || "Pedir Música"));
            return first.id;
          });
        }
      } else if (!res.success && res.error) {
        console.warn("Aviso ao buscar fluxos do BioSite:", res.error);
      }
      if (res.defaultPhone) {
        setPhoneNumber((prev) => (prev && prev !== "55" ? prev : res.defaultPhone));
      } else {
        setPhoneNumber((prev) => (prev ? prev : "55"));
      }
    } catch (err: any) {
      console.error("Erro ao carregar fluxos:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [site.id]);

  useEffect(() => {
    loadData();

    // Auto-atualizar quando a janela ganha foco (ex: usuário criou o fluxo na outra aba e voltou)
    const handleFocus = () => {
      loadData(true);
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadData]);


  // Ao trocar de fluxo selecionado
  const handleFlowChange = (flowId: string) => {
    setSelectedFlowId(flowId);
    const flow = flows.find((f) => f.id === flowId);
    if (flow) {
      if (flow.triggerKeywords) {
        const firstKw = flow.triggerKeywords.split(",")[0].trim();
        setCustomKeyword(firstKw);
      } else {
        setCustomKeyword(flow.title || "Quero começar");
      }
      setButtonLabel(flow.title || "Falar no WhatsApp");
    }
  };

  // Limpar telefone (apenas números)
  const cleanPhone = useMemo(() => {
    return phoneNumber.replace(/\D/g, "");
  }, [phoneNumber]);

  // URL gerada para wa.me
  const generatedUrl = useMemo(() => {
    if (!cleanPhone) return "";
    const encodedText = encodeURIComponent(customKeyword.trim());
    return `https://wa.me/${cleanPhone}${encodedText ? `?text=${encodedText}` : ""}`;
  }, [cleanPhone, customKeyword]);

  // Copiar link
  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(generatedUrl);
      } else {
        const input = document.createElement("input");
        input.value = generatedUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error("Erro ao copiar:", e);
    }
  };

  // Adicionar como botão no Mini-Site
  const handleAddButtonToBioSite = () => {
    if (!generatedUrl) return;

    const labelToUse = buttonLabel.trim() || "Falar no WhatsApp";

    const newBtn: BioButton = {
      id: `btn_flow_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: "whatsapp",
      label: labelToUse,
      url: generatedUrl,
      display: "full",
      pulse: true,
      visible: true,
      order: site.buttons?.length || 0,
      bgColor: "#25D366",
      textColor: "#FFFFFF",
      icon: "MessageCircle",
    };

    updateSite({
      buttons: [...(site.buttons || []), newBtn],
    });

    setAddedToSite(true);
    setTimeout(() => setAddedToSite(false), 3000);
  };

  const selectedFlow = flows.find((f) => f.id === selectedFlowId);

  return (
    <div className="space-y-6 pb-12">
      {/* Cabeçalho */}
      <div className="bg-gradient-to-r from-fuchsia-600/10 via-violet-600/10 to-blue-600/10 border border-fuchsia-500/20 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-fuchsia-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 flex items-center gap-2">
                Disparar Fluxo na Bio
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-700 tracking-wider">
                  Noé Flow
                </span>
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Gere o link perfeito para colocar na Bio do Instagram ou adicione um botão no seu Mini-Site que ativa seu robô na hora.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadData(false)}
            disabled={loading || refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-zinc-200 text-zinc-600 hover:text-fuchsia-600 text-xs font-bold shadow-sm transition-all hover:border-fuchsia-300 disabled:opacity-50"
            title="Recarregar fluxos do Noé Flow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing || loading ? "animate-spin text-fuchsia-600" : ""}`} />
            <span className="hidden sm:inline">Recarregar Fluxos</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
          <RefreshCw className="w-6 h-6 text-fuchsia-500 animate-spin" />
          <p className="text-xs font-medium text-zinc-500">Carregando seus fluxos do Noé Flow...</p>
        </div>
      ) : (
        <>
          {/* Card 1: Configuração do Fluxo e Palavra-Chave */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-violet-500" />
                1. Selecione o Fluxo e o Gatilho
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadData(true)}
                  disabled={refreshing}
                  className="text-[11px] font-semibold text-zinc-500 hover:text-violet-600 flex items-center gap-1 transition-colors px-2.5 py-1 rounded-lg hover:bg-violet-50"
                  title="Atualizar lista de robôs"
                >
                  <RefreshCw className={`w-3 h-3 ${refreshing ? "animate-spin text-violet-600" : ""}`} />
                  <span>Atualizar lista ({flows.length})</span>
                </button>
                <a
                  href="/bot-flows"
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800 transition-colors px-2 py-1 rounded-lg hover:bg-violet-50"
                  title="Abrir gerenciador de robôs"
                >
                  <span>Ver Robôs</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-zinc-700">
                  Qual fluxo você deseja disparar?
                </label>
                <span className="text-[11px] font-bold text-violet-600 bg-violet-50 px-2.5 py-0.5 rounded-full border border-violet-200">
                  {flows.length} {flows.length === 1 ? "fluxo disponível" : "fluxos disponíveis"}
                </span>
              </div>
              <select
                value={selectedFlowId}
                onChange={(e) => handleFlowChange(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-300 focus:border-fuchsia-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all font-medium cursor-pointer shadow-sm"
              >
                {flows.length === 0 ? (
                  <option value="" disabled>
                    Nenhum fluxo encontrado
                  </option>
                ) : (
                  flows.map((flow) => (
                    <option key={flow.id} value={flow.id}>
                      {flow.title || "Fluxo sem nome"} {flow.status === 1 ? "(Ativo)" : "(Pausado)"}
                    </option>
                  ))
                )}
              </select>

              {flows.length === 0 && (
                <div className="mt-3 p-3.5 bg-violet-50/70 border border-violet-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-left">
                    <p className="text-xs font-bold text-violet-900">
                      Nenhum robô encontrado no banco de dados
                    </p>
                    <p className="text-[11px] text-violet-700 mt-0.5">
                      Deseja ativar o modelo pronto de <strong>Música Personalizada com IA</strong> agora mesmo?
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setRefreshing(true);
                      try {
                        const res = await createQuickTemplateFlowAction(site.id, "musica");
                        if (res && res.success && res.flow) {
                          alert("Robô de Música IA criado com sucesso! Atualizando lista...");
                          await loadData(false);
                        } else {
                          alert((res && res.error) || "Não foi possível criar o fluxo automaticamente.");
                        }
                      } catch (err: any) {
                        console.error("Erro ao gerar fluxo:", err);
                        alert(err?.message || "Erro ao conectar.");
                      } finally {
                        setRefreshing(false);
                      }
                    }}
                    disabled={refreshing}
                    className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Criar Robô de Música Agora</span>
                  </button>
                </div>
              )}

                {selectedFlow && (
                  <div className="mt-2.5 text-[11px] text-zinc-500 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block w-2 h-2 rounded-full ${
                          selectedFlow.status === 1 ? "bg-emerald-500" : "bg-amber-400"
                        }`}
                      />
                      <span className="font-semibold text-zinc-700">
                        Status: {selectedFlow.status === 1 ? "Ativo" : "Pausado"}
                      </span>
                    </div>

                    {selectedFlow.triggerKeywords && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-zinc-500">Palavras de gatilho do robô (clique para usar):</span>
                        {selectedFlow.triggerKeywords
                          .split(",")
                          .map((kw) => kw.trim())
                          .filter(Boolean)
                          .map((kw, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setCustomKeyword(kw)}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-medium ${
                                customKeyword.toLowerCase() === kw.toLowerCase()
                                  ? "bg-violet-600 text-white border-violet-600 font-bold shadow-sm"
                                  : "bg-zinc-100 hover:bg-violet-100 hover:text-violet-700 text-zinc-700 border-zinc-200"
                              }`}
                              title="Clique para selecionar este gatilho como mensagem do link"
                            >
                              "{kw}"
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

            {/* Palavra-chave ou mensagem que o cliente vai mandar */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5 flex items-center justify-between">
                <span>Mensagem de Ativação (Palavra-chave)</span>
                <span className="text-[10px] font-normal text-zinc-400">Esta mensagem chegará pronta no WhatsApp</span>
              </label>
              <input
                type="text"
                value={customKeyword}
                onChange={(e) => setCustomKeyword(e.target.value)}
                placeholder="Ex: Quero criar minha música"
                className="w-full bg-zinc-50 border border-zinc-300 focus:border-fuchsia-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 shadow-sm font-medium"
              />
              <p className="text-[11px] text-zinc-500 mt-1">
                Ao clicar no link, o seguidor abre o WhatsApp com esse texto pronto para enviar.
              </p>
            </div>

            {/* Telefone de Destino */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Número do WhatsApp (com DDI e DDD)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Ex: 5511999998888"
                  className="w-full bg-zinc-50 border border-zinc-300 focus:border-fuchsia-500 focus:bg-white rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 shadow-sm font-mono"
                />
                <Smartphone className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Padrão brasileiro: 55 + DDD + 9 dígitos (apenas números).
              </p>
            </div>
          </div>

          {/* Card 2: Link Gerado para Bio do Instagram */}
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-2xl p-5 space-y-4 shadow-xl border border-zinc-800">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-fuchsia-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                2. Link Pronto para a Bio do Instagram
              </h4>
              <button
                type="button"
                onClick={() => setShowQrCode(!showQrCode)}
                className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5" />
                {showQrCode ? "Esconder QR" : "Ver QR Code"}
              </button>
            </div>

            <div className="bg-black/50 border border-zinc-800 rounded-xl p-3 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={generatedUrl || "Preencha o telefone acima..."}
                className="bg-transparent text-xs font-mono text-zinc-300 outline-none flex-1 truncate select-all"
              />
            </div>

            {/* Ações do Link */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!generatedUrl}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                  copied
                    ? "bg-emerald-500 text-white shadow-emerald-500/20"
                    : "bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white shadow-fuchsia-600/30 active:scale-95"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" /> Link Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiar Link para a Bio
                  </>
                )}
              </button>

              <a
                href={generatedUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 transition-all ${
                  !generatedUrl ? "opacity-50 pointer-events-none" : "hover:text-white"
                }`}
              >
                <ExternalLink className="w-4 h-4 text-emerald-400" />
                Testar no WhatsApp
              </a>
            </div>

            {/* QR Code opcional para teste no celular */}
            {showQrCode && generatedUrl && (
              <div className="pt-3 border-t border-zinc-800/80 flex flex-col items-center justify-center gap-2 animate-in fade-in duration-200">
                <p className="text-[11px] text-zinc-400">Escaneie com a câmera do celular para testar:</p>
                <div className="p-2 bg-white rounded-xl shadow-lg">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
                      generatedUrl
                    )}`}
                    alt="QR Code WhatsApp"
                    className="w-32 h-32"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Adicionar como botão no Mini-Site */}
          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-800">
              <MessageCircle className="w-4 h-4" />
              <h4 className="text-xs font-black uppercase tracking-wider">
                3. Adicionar Botão ao seu Mini-Site (Opcional)
              </h4>
            </div>
            <p className="text-xs text-emerald-700/90 leading-relaxed">
              Além de usar na Bio do Instagram, você também pode colocar esse botão interativo diretamente no seu Mini-Site.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                placeholder="Texto do Botão (Ex: Criar Música no WhatsApp)"
                className="flex-1 bg-white border border-emerald-300 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs text-zinc-900 outline-none font-medium shadow-sm"
              />
              <button
                type="button"
                onClick={handleAddButtonToBioSite}
                disabled={!generatedUrl}
                className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                  addedToSite
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95"
                }`}
              >
                {addedToSite ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Adicionado ao Mini-Site!
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Adicionar Botão
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card 4: Mini-Guia Passo a Passo */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 text-xs text-zinc-600 space-y-2">
            <h5 className="font-bold text-zinc-800 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-fuchsia-600" />
              Como colocar esse link no seu Instagram:
            </h5>
            <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-zinc-500 pl-1 leading-relaxed">
              <li>Clique no botão <strong>"Copiar Link para a Bio"</strong> acima.</li>
              <li>No seu celular, abra o aplicativo do <strong>Instagram</strong> e vá no seu perfil.</li>
              <li>Toque em <strong>Editar Perfil</strong> e em seguida escolha <strong>Links</strong>.</li>
              <li>Toque em <strong>Adicionar link externo</strong>.</li>
              <li>Cole a URL no campo <strong>URL</strong> e no título coloque uma chamada atrativa (Ex: <em>Crie sua Música 🎵</em> ou <em>Fale Conosco 👇</em>).</li>
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
