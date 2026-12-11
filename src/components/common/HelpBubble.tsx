"use client";

import React, { useState, useEffect } from "react";
import { HelpCircle, X, Video, BookOpen, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getInstructionByLocationAction } from "@/app/instructions/actions";

interface HelpBubbleProps {
  location: string;
}

export function HelpBubble({ location }: HelpBubbleProps) {
  const [instructions, setInstructions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadHelp = async () => {
    setLoading(true);
    try {
      const data = await getInstructionByLocationAction(location);
      setInstructions(data);
    } catch (e) {
      console.error("Erro ao carregar ajuda:", e);
    }
    setLoading(false);
  };

  const toggleOpen = () => {
    if (!isOpen) loadHelp();
    setIsOpen(!isOpen);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleOpen}
        className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg shadow-indigo-500/10 cursor-help"
        title="Ajuda"
      >
        <HelpCircle className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-[#0f0f12] border border-zinc-800 rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white uppercase tracking-wider">Tutorial & Ajuda</h2>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Aprenda a usar esta tela</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-white transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-8">
                {loading ? (
                  <div className="py-12 flex justify-center">
                    <div className="w-8 h-8 border-3 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                ) : instructions.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <HelpCircle className="w-12 h-12 text-zinc-700 mx-auto" />
                    <p className="text-zinc-500 font-medium">Nenhuma instrução cadastrada para esta tela ainda.</p>
                  </div>
                ) : (
                  instructions.map((inst, idx) => (
                    <div key={inst.id} className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h3 className="text-white font-bold">{inst.title}</h3>
                      </div>
                      
                      <div className="pl-9 space-y-4">
                        <div 
                          className="text-zinc-400 text-sm font-medium leading-relaxed [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>li]:mb-1 [&_b]:text-white [&_strong]:text-white"
                          dangerouslySetInnerHTML={{ __html: inst.content }}
                        />

                        {inst.videoUrl && (
                          <a 
                            href={inst.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl group hover:bg-amber-500/10 transition-all"
                          >
                            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-black">
                              <Video className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <span className="text-xs font-black text-amber-500 uppercase tracking-widest block">Tutorial em Vídeo</span>
                              <span className="text-[10px] text-zinc-500 font-bold">Clique para assistir no YouTube</span>
                            </div>
                            <ChevronRight className="w-5 h-5 text-zinc-700 group-hover:text-amber-500 transition-all" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 bg-zinc-900/30 border-t border-zinc-800 flex justify-center">
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-black text-zinc-500 uppercase tracking-widest hover:text-white transition-all"
                >
                  Fechar Central de Ajuda
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
