"use client";

import React, { useState, useEffect } from "react";
import { RefreshCw, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getWhatsAppConnectionsAction } from "@/app/settings/whatsapp/actions";

interface ChipRotationBadgeProps {
  onClick?: () => void;
}

export function ChipRotationBadge({ onClick }: ChipRotationBadgeProps) {
  const [activeChips, setActiveChips] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExample, setIsExample] = useState(false);

  const examples = ["Vendas 01", "Suporte VIP", "Atendimento 02", "Comercial 03"];

  useEffect(() => {
    async function loadChips() {
      try {
        const connections = await getWhatsAppConnectionsAction();
        const connectedNames = connections
          .filter(c => c.status === "connected")
          .map(c => c.name);

        if (connectedNames.length > 0) {
          setActiveChips(connectedNames);
          setIsExample(false);
        } else {
          setActiveChips(examples);
          setIsExample(true);
        }
      } catch (err) {
        setActiveChips(examples);
        setIsExample(true);
      }
    }

    loadChips();
    // Refresh every 30 seconds
    const interval = setInterval(loadChips, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeChips.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeChips.length);
    }, 4000); // Rotate every 4 seconds
    return () => clearInterval(interval);
  }, [activeChips]);

  return (
    <button 
      onClick={onClick} 
      className="group flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 px-4 h-8 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 cursor-pointer mt-0.5 overflow-hidden"
    >
      <div className="flex items-center gap-2 flex-shrink-0">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </motion.div>
        
        <span className="whitespace-nowrap border-r border-emerald-500/20 pr-3 mr-1">
          Rodízio Ativo
        </span>
      </div>

      <div className="relative w-[150px] h-4 flex items-center overflow-hidden">
        <AnimatePresence>
          {activeChips[currentIndex] && (
            <motion.div
              key={activeChips[currentIndex]}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="absolute left-0 right-0 flex items-center gap-1.5 truncate"
            >
              {isExample ? (
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse flex-shrink-0" title="Modo Exemplo" />
              ) : (
                <Zap className="w-3 h-3 text-emerald-400 animate-pulse flex-shrink-0" />
              )}
              <span className={`truncate text-left ${isExample ? "text-zinc-500 italic" : "text-emerald-400"}`}>
                {activeChips[currentIndex]}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </button>
  );
}
