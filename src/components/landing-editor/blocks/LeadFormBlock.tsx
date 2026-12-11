"use client";

import React, { useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { LeadFormBlockData } from "@/lib/bioflow/landingPageTypes";
import { InlineText } from "../InlineEdit";

interface LeadFormBlockProps {
  data: LeadFormBlockData;
  isEditMode?: boolean;
  onUpdate?: (updatedData: Partial<LeadFormBlockData>) => void;
}

export function LeadFormBlock({ data, isEditMode = false, onUpdate }: LeadFormBlockProps) {
  const {
    badge = "Fale com a gente",
    title = "Receba uma proposta personalizada",
    description = "Preencha os dados abaixo e entraremos em contato rapidinho.",
    theme = "light",
    buttonText = "ENVIAR MEUS DADOS",
    submitMode = "whatsapp",
    whatsappNumber = "",
    webhookUrl = "",
    successMessage = "Recebemos seus dados! Em breve entraremos em contato. 🚀",
    showEmail = true,
    showMessage = false,
  } = data;

  const isDark = theme === "dark";
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const update = (field: keyof LeadFormBlockData, value: any) => onUpdate?.({ ...data, [field]: value });

  const inputClass = `w-full rounded-xl px-4 py-3 text-sm font-medium outline-none border transition-colors focus:border-violet-500 ${
    isDark ? "bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500" : "bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400"
  }`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode) return; // pré-visualização no editor
    setError("");
    setSending(true);

    try {
      const params = new URLSearchParams(window.location.search);
      const payload = {
        name: form.name,
        phone: form.phone,
        email: form.email,
        message: form.message,
        page: window.location.href,
        ref: params.get("ref") || "",
        plan: params.get("plan") || "",
        src: params.get("src") || "",
        createdAt: new Date().toISOString(),
      };

      if ((submitMode === "webhook" || submitMode === "both") && webhookUrl) {
        // URLSearchParams é aceito por Zapier, Make, n8n e similares sem preflight (CORS)
        await fetch(webhookUrl, {
          method: "POST",
          mode: "no-cors",
          body: new URLSearchParams(payload as Record<string, string>),
        });
      }

      if (submitMode === "whatsapp" || submitMode === "both") {
        const digits = (whatsappNumber || "").replace(/\D/g, "");
        if (digits) {
          const text =
            `Olá! Quero saber mais.\n\n` +
            `*Nome:* ${form.name}\n*WhatsApp:* ${form.phone}` +
            (form.email ? `\n*E-mail:* ${form.email}` : "") +
            (form.message ? `\n*Mensagem:* ${form.message}` : "") +
            (payload.ref ? `\n*Indicação:* ${payload.ref}` : "");
          window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank");
        }
      }

      setDone(true);
    } catch (err) {
      setError("Não foi possível enviar agora. Tente novamente.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className={`py-14 sm:py-20 px-4 sm:px-6 ${isDark ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}`}>
      <div className="max-w-xl mx-auto">
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-xs font-bold uppercase tracking-wider">
            <InlineText value={badge} onChange={(v) => update("badge", v)} isEditMode={isEditMode} placeholder="Badge..." />
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            <InlineText value={title} onChange={(v) => update("title", v)} isEditMode={isEditMode} placeholder="Título..." as="span" />
          </h2>
          <div className={isDark ? "text-zinc-400" : "text-zinc-500"}>
            <InlineText value={description} onChange={(v) => update("description", v)} isEditMode={isEditMode} placeholder="Descrição..." as="p" />
          </div>
        </div>

        <div className={`rounded-3xl p-6 sm:p-8 border shadow-xl ${isDark ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"}`}>
          {done ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <p className="font-bold text-lg">{successMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                className={inputClass}
                placeholder="Seu nome"
                required={!isEditMode}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className={inputClass}
                placeholder="Seu WhatsApp (com DDD)"
                type="tel"
                required={!isEditMode}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              {showEmail && (
                <input
                  className={inputClass}
                  placeholder="Seu melhor e-mail"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              )}
              {showMessage && (
                <textarea
                  className={`${inputClass} resize-none`}
                  rows={3}
                  placeholder="Como podemos ajudar?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              )}

              {error && <p className="text-sm text-red-500 font-semibold text-center">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white font-black text-sm shadow-lg shadow-fuchsia-600/25 hover:opacity-95 disabled:opacity-60 transition-all"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <InlineText value={buttonText} onChange={(v) => update("buttonText", v)} isEditMode={isEditMode} placeholder="Texto do botão..." as="span" />
              </button>

              {isEditMode && (
                <p className="text-[11px] text-center text-zinc-400">
                  Pré-visualização: o envio fica desativado no modo de edição. Configure o destino (WhatsApp / Webhook) em “Configurar”.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

