"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  MessageSquare, 
  ChevronDown, 
  Send, 
  CheckCircle2, 
  X,
  Lightbulb,
  Zap,
  BarChart2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { submitVoteAction, submitSuggestionAction, getPollsAction } from "@/app/community/actions";
import { useSession } from "next-auth/react";

export function CommunityWidget() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [activePoll, setActivePoll] = useState<any>(null);
  const [suggestion, setSuggestion] = useState("");
  const [voted, setVoted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      getPollsAction().then(polls => {
        const active = polls.find(p => p.status === 'active');
        setActivePoll(active);
      });
    }
  }, [isOpen]);

  const handleVote = async (option: string) => {
    if (!activePoll) return;
    setSubmitting(true);
    try {
      await submitVoteAction(activePoll.id, option);
      setVoted(true);
      setTimeout(() => {
        setVoted(false);
        setActivePoll(null);
      }, 3000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuggestion = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!suggestion.trim() || !session?.user?.name) return;
    
    setSubmitting(true);
    try {
      await submitSuggestionAction(session.user.name, suggestion);
      setSuggestion("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-6 z-[99]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-20 right-0 w-[350px] bg-[#16161a] border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden backdrop-blur-xl"
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-white" />
                <span className="font-black text-white text-xs uppercase tracking-widest">Comunidade Noé</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8 max-h-[450px] overflow-y-auto custom-scrollbar">
              {/* Poll Section */}
              {activePoll ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <BarChart2 className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Pesquisa Ativa</span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-tight">{activePoll.question}</h4>
                  
                  {voted ? (
                    <div className="py-4 flex flex-col items-center justify-center gap-2 text-emerald-400 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                      <CheckCircle2 className="w-8 h-8" />
                      <span className="text-xs font-bold uppercase">Voto registrado!</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(activePoll.options as string[]).map((opt, i) => (
                        <button 
                          key={i}
                          onClick={() => handleVote(opt)}
                          disabled={submitting}
                          className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-xs font-medium text-zinc-300 hover:text-white flex items-center justify-between group"
                        >
                          {opt}
                          <ChevronDown className="w-3 h-3 opacity-0 group-hover:opacity-100 -rotate-90 transition-all" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-center space-y-2">
                  <Zap className="w-6 h-6 text-zinc-600 mx-auto" />
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Nenhuma pesquisa no momento</p>
                </div>
              )}

              {/* Suggestion Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-purple-400">
                  <Lightbulb className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Tem uma ideia para o Noé?</span>
                </div>
                
                <div className="space-y-3">
                  <textarea
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    placeholder="Sugira uma funcionalidade, ferramenta ou melhoria..."
                    rows={3}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-medium text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 resize-none transition-all"
                  />
                  
                  <button
                    onClick={handleSuggestion}
                    disabled={submitting || !suggestion.trim()}
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Sugestão Enviada!</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Enviar Sugestão</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        title="Comunidade & Sugestões Noé"
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all border-2 border-white/10 ${isOpen ? 'bg-zinc-800 text-white rotate-90' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-indigo-500/40'}`}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#09090b] animate-pulse" />
        )}
      </motion.button>
    </div>
  );
}
