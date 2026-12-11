"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Smartphone, Download, Sparkles, ArrowRight } from "lucide-react";
import { PWAInstallModal } from "./PWAInstallModal";

export function PWAInstallBanner() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-900/60 via-purple-900/40 to-fuchsia-900/60 border border-violet-500/30 p-4 sm:p-5 shadow-xl backdrop-blur-md my-6"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            {/* Glowing App Icon Preview */}
            <div className="relative shrink-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-0.5 shadow-lg shadow-violet-500/30 overflow-hidden">
                <img src="/bioflow-logo.png" alt="Bio Flow App Icon" className="w-full h-full object-cover rounded-xl" />
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 border border-black"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-violet-300 bg-violet-500/20 px-2 py-0.5 rounded-md border border-violet-500/30">
                  📱 Aplicativo no Celular
                </span>
                <span className="text-[10px] font-bold text-cyan-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" /> Sem digitar no navegador
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white">
                Instale o App Bio Flow na Tela Inicial do seu Celular
              </h3>
              <p className="text-xs text-zinc-300 leading-snug">
                Acesse seus agendamentos, clientes e mini-sites com apenas 1 toque como um aplicativo instalado.
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setModalOpen(true)}
            className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-black shadow-lg shadow-violet-600/30 border border-white/20 transition-all cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-cyan-300" />
            <span>Baixar App no Celular</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </motion.button>
        </div>
      </motion.div>

      <PWAInstallModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
