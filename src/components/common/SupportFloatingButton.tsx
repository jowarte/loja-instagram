"use client";

import React, { useState, useEffect, useRef } from "react";
import { Headphones, X, Bot, MessageSquare, Send, Sparkles, ChevronRight, ExternalLink, ListFilter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import clsx from "clsx";

interface ManualOption {
  id: string;
  label: string;
  answer: string;
}

interface SupportSettings {
  moduleKey: string;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  robotEnabled: boolean;
  robotName: string;
  robotMode: "ia" | "manual" | "hybrid";
  robotPrompt: string;
  manualOptions: ManualOption[];
}

const getModuleFromPath = (path: string | null): string => {
  if (!path) return "global";
  const p = path.toLowerCase();

  if (
    p === "/biosite/criar" ||
    p.startsWith("/biosite/criar") ||
    p === "/linknabio/criar" ||
    p.startsWith("/linknabio/criar")
  ) {
    return "biosite_funnel";
  }
  if (p.includes("bot-flows") || p.includes("flow")) {
    return "noe_flow";
  }
  if (p.includes("quiz")) {
    return "quizzes";
  }
  if (p.includes("crm") || p.includes("contacts") || p.includes("agenda")) {
    return "crm";
  }
  if (p.includes("cursos") || p.includes("vende-mais")) {
    return "cursos";
  }
  if (p.includes("biosite") || p.includes("linknabio")) {
    return "biosite";
  }

  return "global";
};

export function SupportFloatingButton() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<SupportSettings | null>(null);
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isOpenChat, setIsOpenChat] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentModuleKey = getModuleFromPath(pathname);

  useEffect(() => {
    setMounted(true);
    fetch(`/api/support/settings?module=${currentModuleKey}`)
      .then((res) => res.json())
      .then((data: SupportSettings) => {
        setSettings(data);
      })
      .catch((err) => console.error("Error fetching support settings:", err));
  }, [currentModuleKey]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  if (!mounted || pathname === "/criar") return null;

  // Don't render on public user biosite links, end-user domain pages, or biosite visual editor
  if (
    pathname?.startsWith("/mine-app") ||
    pathname?.startsWith("/mineapp") ||
    pathname?.startsWith("/_domain") ||
    (pathname?.startsWith("/linknabio/") &&
      !pathname?.startsWith("/admin/linknabio") &&
      !pathname?.startsWith("/linknabio/criar")) ||
    (pathname?.startsWith("/biosite/") &&
      !["/biosite/config", "/biosite/plans", "/biosite/clients", "/biosite/criar", "/biosite/login"].some(
        (p) => pathname === p || pathname.startsWith(p + "/")
      )) ||
    (pathname?.startsWith("/admin/linknabio/") &&
      !["/admin/linknabio/config", "/admin/linknabio/plans", "/admin/linknabio/clients", "/admin/linknabio/webhooks"].some(
        (p) => pathname === p || pathname.startsWith(p + "/")
      ))
  ) {
    return null;
  }

  // If settings not loaded yet or neither option is enabled for this module, hide button
  if (!settings || (!settings.whatsappEnabled && !settings.robotEnabled)) {
    return null;
  }

  const robotName = settings?.robotName || "Suporte IA";
  const robotMode = settings?.robotMode || "hybrid";
  const manualOptions = settings?.manualOptions || [];

  const handleMainButtonClick = () => {
    if (settings?.whatsappEnabled && settings?.robotEnabled) {
      setIsOpenMenu(!isOpenMenu);
      setIsOpenChat(false);
    } else if (settings?.whatsappEnabled && !settings?.robotEnabled) {
      openWhatsApp();
    } else if (!settings?.whatsappEnabled && settings?.robotEnabled) {
      toggleChat();
    } else {
      setIsOpenMenu(!isOpenMenu);
    }
  };

  const openWhatsApp = () => {
    const num = settings?.whatsappNumber?.replace(/\D/g, "") || "";
    const msg = encodeURIComponent(settings?.whatsappMessage || "Olá! Preciso de suporte.");
    const url = num ? `https://wa.me/${num}?text=${msg}` : "https://wa.me/?text=" + msg;
    window.open(url, "_blank");
    setIsOpenMenu(false);
  };

  const toggleChat = () => {
    setIsOpenMenu(false);
    setIsOpenChat((prev) => {
      const next = !prev;
      if (next && messages.length === 0) {
        setMessages([
          {
            role: "ai",
            content: `Olá! Sou o ${robotName}. Como posso ajudar você hoje? Escolha uma das opções abaixo ou envie sua mensagem.`,
          },
        ]);
      }
      return next;
    });
  };

  const handleSelectOption = (opt: ManualOption) => {
    setMessages((prev) => [
      ...prev,
      { role: "user", content: opt.label },
      { role: "ai", content: opt.answer },
    ]);
  };

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    e?.preventDefault();
    const textToSend = customText || query;
    if (!textToSend.trim() || isLoading) return;

    const userMsg = textToSend.trim();
    if (!customText) setQuery("");

    const updatedHistory = [...messages, { role: "user" as const, content: userMsg }];
    setMessages(updatedHistory);
    setIsLoading(true);

    try {
      const historyPayload = updatedHistory.slice(-6).map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      }));

      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userMsg,
          history: historyPayload,
          moduleKey: currentModuleKey,
        }),
      });

      const data = await res.json();
      if (data.result) {
        setMessages((prev) => [...prev, { role: "ai", content: data.result }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "ai", content: "Desculpe, ocorreu um erro ao buscar a resposta. Tente novamente." },
        ]);
      }
    } catch (err) {
      console.error("Support chat error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Desculpe, falha na conexão. Tente novamente em instantes." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div suppressHydrationWarning className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 font-sans">
      {/* Menu Options Modal (When both WhatsApp & AI Robot are active) */}
      <AnimatePresence>
        {isOpenMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            className="w-72 bg-[#09090b]/95 backdrop-blur-xl border border-zinc-800 rounded-3xl p-4 shadow-2xl space-y-2 mb-2"
          >
            <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-zinc-800/80">
              <span className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Headphones className="w-4 h-4 text-emerald-400" /> Central de Suporte
              </span>
              <button
                onClick={() => setIsOpenMenu(false)}
                className="text-zinc-500 hover:text-white transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Option 1: WhatsApp */}
            {settings?.whatsappEnabled && (
              <button
                onClick={openWhatsApp}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white group-hover:text-emerald-300 transition-colors">
                      Suporte via WhatsApp
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-medium">Falar com atendimento</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-emerald-400 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>
            )}

            {/* Option 2: AI Robot */}
            {settings?.robotEnabled && (
              <button
                onClick={toggleChat}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white group-hover:text-indigo-300 transition-colors">
                      {robotName}
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-medium">
                      {robotMode === "manual" ? "Menu de Opções & FAQs" : "Respostas Instantâneas"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Robot Chat Modal */}
      <AnimatePresence>
        {isOpenChat && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[360px] sm:w-[410px] h-[540px] max-h-[84vh] bg-[#09090b]/95 backdrop-blur-2xl border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-2"
          >
            {/* Header */}
            <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-900/60">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#09090b]" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white tracking-wide">{robotName}</h3>
                  <p className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Online • {robotMode === "manual" ? "Bot Manual" : "IA Especializada"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpenChat(false)}
                className="w-8 h-8 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed custom-scrollbar">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={clsx(
                    "flex flex-col max-w-[85%]",
                    msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div
                    className={clsx(
                      "p-3.5 rounded-2xl whitespace-pre-wrap font-medium shadow-sm",
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-xs"
                        : "bg-zinc-800/90 text-zinc-100 border border-zinc-700/50 rounded-bl-xs"
                    )}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[9px] text-zinc-500 font-bold mt-1 px-1">
                    {msg.role === "user" ? "Você" : robotName}
                  </span>
                </div>
              ))}

              {isLoading && (
                <div className="mr-auto items-start flex flex-col max-w-[85%]">
                  <div className="p-3.5 rounded-2xl bg-zinc-800/90 border border-zinc-700/50 rounded-bl-xs flex gap-1.5 items-center">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Manual Choice Options Buttons (If Manual or Hybrid Mode) */}
            {(robotMode === "manual" || robotMode === "hybrid") && manualOptions.length > 0 && (
              <div className="p-3 border-t border-zinc-800/80 bg-zinc-950/60 space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 px-1">
                  <ListFilter className="w-3 h-3 text-indigo-400" /> Opções Rápidas de Atendimento:
                </span>
                <div className="flex flex-col gap-1.5">
                  {manualOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt)}
                      className="w-full text-left p-2.5 rounded-xl bg-zinc-900/90 hover:bg-indigo-600/20 border border-zinc-800 hover:border-indigo-500/40 text-zinc-200 hover:text-white text-xs font-bold transition-all flex items-center justify-between group"
                    >
                      <span>{opt.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400 opacity-60 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form (If Mode is IA or Hybrid) */}
            {(robotMode === "ia" || robotMode === "hybrid") && (
              <form onSubmit={handleSend} className="p-3 border-t border-zinc-800/80 bg-zinc-900/40">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Escreva sua pergunta para a IA..."
                    disabled={isLoading}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl py-3 pl-4 pr-11 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-500 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!query.trim() || isLoading}
                    className="absolute right-1.5 p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-all disabled:opacity-40 disabled:hover:bg-indigo-600"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={handleMainButtonClick}
        className={clsx(
          "flex items-center justify-center w-14 h-14 rounded-full text-white shadow-2xl cursor-pointer transition-all border border-white/10",
          isOpenMenu || isOpenChat
            ? "bg-zinc-800 hover:bg-zinc-700 shadow-zinc-900/50"
            : "bg-gradient-to-tr from-emerald-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 shadow-emerald-500/25 animate-pulse-subtle"
        )}
        title="Suporte ao Cliente"
      >
        {isOpenMenu || isOpenChat ? (
          <X className="w-6 h-6" />
        ) : (
          <div className="relative">
            <Headphones className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          </div>
        )}
      </motion.button>
    </div>
  );
}
