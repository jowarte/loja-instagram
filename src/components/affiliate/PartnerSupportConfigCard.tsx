"use client";

import React, { useState, useEffect } from "react";
import {
  Headphones,
  MessageCircle,
  Save,
  Check,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  PhoneCall,
  UserCheck,
  FileText,
  HelpCircle,
} from "lucide-react";
import {
  savePartnerSupportConfigAction,
  getPartnerSupportConfigAction,
  PartnerSupportConfig,
} from "@/app/parceiro/actions";

interface Props {
  partnerUserId: string;
  refCode: string;
  partnerName?: string;
}

export function PartnerSupportConfigCard({ partnerUserId, refCode, partnerName }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [consultantName, setConsultantName] = useState("");
  const [supportButtonVisible, setSupportButtonVisible] = useState(true);
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [billingMessage, setBillingMessage] = useState("");

  useEffect(() => {
    async function loadConfig() {
      setLoading(true);
      const res = await getPartnerSupportConfigAction(partnerUserId, refCode);
      if (res.success && res.config) {
        setWhatsappNumber(res.config.whatsappNumber || "");
        setConsultantName(res.config.consultantName || partnerName || "Consultor Noé Flow");
        setSupportButtonVisible(res.config.supportButtonVisible ?? true);
        setWelcomeMessage(res.config.welcomeMessage || "");
        setBillingMessage(res.config.billingMessage || "");
      }
      setLoading(false);
    }
    loadConfig();
  }, [partnerUserId, refCode, partnerName]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);

    const res = await savePartnerSupportConfigAction({
      partnerUserId,
      refCode,
      whatsappNumber,
      consultantName,
      supportButtonVisible,
      welcomeMessage,
      billingMessage,
    });

    setSaving(false);
    if (res.success) {
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
    } else {
      alert(res.error || "Erro ao salvar configurações de suporte.");
    }
  };

  if (loading) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 flex items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin text-fuchsia-500" />
        <span className="text-xs font-bold">Carregando configurações de atendimento do parceiro...</span>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-fuchsia-950/20 border border-fuchsia-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-fuchsia-950/50">
            <Headphones className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                Central de Atendimento do Parceiro
              </span>
              {supportButtonVisible ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Eye className="w-3 h-3" /> Botão Visível
                </span>
              ) : (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center gap-1">
                  <EyeOff className="w-3 h-3" /> Botão Oculto
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Configurações de Suporte & Botão de WhatsApp no Painel do Cliente
            </h2>
            <p className="text-xs text-zinc-400">
              Configure seu número de WhatsApp e defina se seus clientes indicados verão o botão flutuante de suporte diretamente dentro do painel deles.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* WhatsApp de Suporte */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
              <span>Seu WhatsApp de Suporte / Atendimento (com DDD):</span>
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Ex: 5569993355505 ou (69) 99335-5505"
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono outline-none transition-all"
            />
            <p className="text-[10px] text-zinc-500">
              Este é o número que receberá as mensagens quando o cliente clicar no botão de suporte no painel dele.
            </p>
          </div>

          {/* Nome do Consultor */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Nome de Apresentação do Consultor:</span>
            </label>
            <input
              type="text"
              value={consultantName}
              onChange={(e) => setConsultantName(e.target.value)}
              placeholder="Ex: Geovane (Consultor Noé Flow)"
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-fuchsia-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-all"
            />
            <p className="text-[10px] text-zinc-500">
              Nome exibido no balão de suporte no painel do cliente indicado.
            </p>
          </div>
        </div>

        {/* Toggle de Visibilidade do Botão de Suporte */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                Exibir Botão de Suporte Flutuante no Painel dos Seus Clientes?
              </span>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${supportButtonVisible ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-zinc-800 text-zinc-400"}`}>
                {supportButtonVisible ? "ATIVADO" : "DESATIVADO"}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Se ativado, qualquer cliente que se cadastrar pelo seu link (<strong className="text-fuchsia-400">?ref={refCode}</strong>) terá um botão no canto inferior do painel para falar diretamente com o seu WhatsApp. Se desativado, o botão não aparecerá.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={supportButtonVisible}
              onChange={(e) => setSupportButtonVisible(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[4px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>

        {/* Mensagens Personalizáveis de Suporte e Cobrança */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Mensagem Padrão de Boas-Vindas / Suporte */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-blue-400" />
                <span>Script de Boas-Vindas & Suporte:</span>
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">Variáveis: &#123;NOME&#125;, &#123;CONSULTOR&#125;</span>
            </label>
            <textarea
              rows={4}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-blue-500 rounded-xl p-3 text-xs text-zinc-200 outline-none resize-none transition-all leading-relaxed"
            />
            <p className="text-[10px] text-zinc-500">
              Mensagem pré-preenchida ao clicar no botão "WhatsApp Suporte" na lista de clientes.
            </p>
          </div>

          {/* Mensagem Padrão de Cobrança Manual */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Script de Cobrança Manual (WhatsApp):</span>
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">&#123;PLANO&#125;, &#123;VALOR&#125;, &#123;LINK_PAGAMENTO&#125;</span>
            </label>
            <textarea
              rows={4}
              value={billingMessage}
              onChange={(e) => setBillingMessage(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-xs text-zinc-200 outline-none resize-none transition-all leading-relaxed"
            />
            <p className="text-[10px] text-zinc-500">
              Mensagem pré-preenchida ao clicar em "Mandar Cobrança WhatsApp" para faturas pendentes ou vencidas.
            </p>
          </div>
        </div>

        {/* Botão de Salvar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="text-[11px] text-zinc-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" />
            <span>As alterações entram em vigor imediatamente para todos os clientes cadastrados pelo seu código.</span>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-fuchsia-950/40 transition-all shrink-0"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : savedOk ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Configurações Salvas com Sucesso!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar Configurações do Painel</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

