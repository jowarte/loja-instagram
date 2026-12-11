"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, X, Bot, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

import { usePathname } from "next/navigation";

export function SearchHelpBubble() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  if (
    pathname?.includes("biosite") ||
    pathname?.includes("linknabio") ||
    pathname?.includes("fidelidade") ||
    pathname?.includes("appfidelidade") ||
    pathname?.includes("_domain") ||
    pathname?.includes("admin")
  ) {
    return null;
  }

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen && messages.length === 0) {
      setMessages([{ role: "ai", content: "Olá! Como posso ajudar você com a plataforma hoje?" }]);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim() || isLoading) return;

    const userQuery = query.trim();
    setQuery("");
    setMessages((prev) => [...prev, { role: "user", content: userQuery }]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/help-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userQuery }),
      });

      const data = await res.json();
      
      if (res.ok && data.result) {
        setMessages((prev) => [...prev, { role: "ai", content: data.result }]);
      } else {
        setMessages((prev) => [...prev, { role: "ai", content: "Desculpe, ocorreu um erro ao buscar a resposta. Tente novamente mais tarde." }]);
      }
    } catch (error) {
      console.error("Error fetching AI response:", error);
      setMessages((prev) => [...prev, { role: "ai", content: "Desculpe, ocorreu um erro de conexão." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleOpen}
        className={clsx(
          "fixed bottom-6 right-6 z-[100] flex items-center justify-center w-14 h-14 rounded-full text-white shadow-xl transition-all cursor-pointer",
          isOpen ? "bg-zinc-700 hover:bg-zinc-600" : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20"
        )}
        title="Busca com IA"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Search className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 z-[100] w-[350px] sm:w-[400px] h-[500px] max-h-[80vh] bg-[#0f0f12] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-zinc-800 flex items-center gap-3 bg-zinc-900/50">
              <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider">Busca Inteligente</h2>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Llama 3.2 AI</p>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, idx) => (
                <div key={idx} className={clsx("flex flex-col max-w-[85%]", msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start")}>
                  <div 
                    className={clsx(
                      "p-3 rounded-2xl text-sm leading-relaxed", 
                      msg.role === "user" 
                        ? "bg-indigo-600 text-white rounded-br-sm" 
                        : "bg-zinc-800 text-zinc-200 rounded-bl-sm"
                    )}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-zinc-500 font-medium mt-1 px-1">
                    {msg.role === "user" ? "Você" : "Assistente"}
                  </span>
                </div>
              ))}
              {isLoading && (
                <div className="mr-auto items-start flex flex-col max-w-[85%]">
                  <div className="p-4 rounded-2xl bg-zinc-800 rounded-bl-sm flex gap-1.5 items-center">
                    <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-3 border-t border-zinc-800 bg-zinc-900/30">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pergunte algo..."
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 text-white text-sm rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-500"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!query.trim() || isLoading}
                  className="absolute right-2 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-indigo-500 transition-all disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
