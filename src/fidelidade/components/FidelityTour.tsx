"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface Step {
  title: string;
  description: string;
  elementId?: string;
}

const FIDELITY_STEPS: Step[] = [
  {
    title: "1. Ativar o Programa",
    description: "Ligue o botão 'Programa Ativo' para que o clube de fidelidade fique disponível para seus clientes no seu mini-site.",
    elementId: "fidelity-step-active",
  },
  {
    title: "2. Escolher a Modalidade",
    description: "Selecione o formato ideal para seu negócio: Carimbos/Selos por visita (ideal para salões e barbearias), Cashback (% de volta em dinheiro) ou Sistema de Pontos.",
    elementId: "fidelity-step-mode",
  },
  {
    title: "3. Definir Metas e Recompensa",
    description: "Escolha quantos selos ou pontos o cliente precisa acumular e escreva o prêmio que ele vai ganhar (ex: '1 Manicure Grátis', 'R$ 30 em compras').",
    elementId: "fidelity-step-reward",
  },
  {
    title: "4. Texto do Botão no Mini-Site",
    description: "Personalize o texto do botão que seus clientes verão no mini-site, como 'Clube Fidelidade', 'Ganhe Prêmios' ou 'Cartão Fidelidade'.",
    elementId: "fidelity-step-btn-text",
  },
  {
    title: "5. PIN de Validação (Senha do Caixa)",
    description: "Crie um PIN numérico de 4 dígitos (ex: 1234). Esta senha de segurança é usada pelos funcionários para validar os selos ou liberar resgates no celular do cliente.",
    elementId: "fidelity-step-pin",
  },
  {
    title: "6. Painel do Leitor (Câmera da Equipe)",
    description: "Envie o link do 'Painel do Leitor' para o celular de suas manicures ou atendentes. Elas poderão usar a câmera para escanear o QR Code dos clientes e pontuar na hora!",
    elementId: "fidelity-step-scanner",
  },
  {
    title: "7. Compartilhar e Baixar o App",
    description: "Use o card roxo de compartilhamento para copiar o link (/appfidelidade), enviar no WhatsApp ou gerar o QR Code para colocar no balcão da sua loja!",
    elementId: "fidelity-step-share",
  },
];

interface FidelityTourProps {
  isOpen: boolean;
  onClose: () => void;
  bioSiteId?: string;
}

export function FidelityTour({ isOpen, onClose, bioSiteId }: FidelityTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Scroll to element when step changes
  useEffect(() => {
    if (!isOpen) return;
    const step = FIDELITY_STEPS[currentStep];
    if (step?.elementId) {
      const el = document.getElementById(step.elementId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-violet-500", "ring-offset-2", "transition-all");
        const timer = setTimeout(() => {
          el.classList.remove("ring-2", "ring-violet-500", "ring-offset-2");
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [currentStep, isOpen]);

  if (!isOpen) return null;

  const step = FIDELITY_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === FIDELITY_STEPS.length - 1;
  const progressPercent = ((currentStep + 1) / FIDELITY_STEPS.length) * 100;

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (!isFirst) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`fidelity_tour_completed_${bioSiteId || "global"}`, "true");
    onClose();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-none flex items-end justify-end p-2 max-w-sm w-full">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ type: "spring", duration: 0.4 }}
        className="pointer-events-auto w-full bg-white border border-zinc-200 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.18)] overflow-hidden flex flex-col"
      >
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-zinc-100 relative">
          <motion.div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 to-violet-600 rounded-r-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-600">
              <Sparkles className="w-4 h-4 fill-amber-300 text-amber-600" />
              <span className="text-[10px] font-black uppercase tracking-widest">Guia de Fidelidade</span>
            </div>
            <button
              onClick={handleComplete}
              className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-all"
              title="Pular tutorial"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-1.5 min-h-[90px]">
            <h4 className="text-sm font-extrabold text-zinc-950">{step.title}</h4>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              {step.description}
            </p>
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
            <span className="text-[11px] font-bold text-zinc-400">
              Passo {currentStep + 1} de {FIDELITY_STEPS.length}
            </span>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-200 hover:border-zinc-300 text-xs font-bold text-zinc-600 transition-all hover:bg-zinc-50"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Voltar
                </button>
              )}

              <button
                onClick={handleNext}
                className="flex items-center gap-1 px-4 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white shadow-md shadow-violet-600/10 transition-all"
              >
                {isLast ? "Concluir" : "Avançar"}
                {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
