"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft, Sparkles, Check } from "lucide-react";
import type { EditorTab } from "@/lib/bioflow/types";

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  siteId: string;
  onChangeTab: (tab: EditorTab) => void;
  onChangeAgendaTab: (tab: "services" | "professionals" | "availability") => void;
}

const TOUR_STEPS = [
  {
    title: "Escolher Template",
    description: "Comece escolhendo um modelo pronto que combine com o seu estilo de negócio.",
    tab: "templates" as EditorTab,
  },
  {
    title: "Títulos e Descrição",
    description: "Defina o Nome do seu negócio e uma breve biografia/descrição para seus clientes.",
    tab: "titles" as EditorTab,
  },
  {
    title: "Aparência e Cores",
    description: "Envie sua logo, imagem ou vídeo de capa e customize as cores e fontes da sua marca.",
    tab: "appearance" as EditorTab,
  },
  {
    title: "Botões e Links",
    description: "Adicione botões clicáveis para suas redes sociais, WhatsApp e links personalizados.",
    tab: "buttons" as EditorTab,
  },
  {
    title: "Adicionar Serviços",
    description: "Cadastre os serviços que você oferece, definindo duração e valor de cada um.",
    tab: "agenda" as EditorTab,
    agendaTab: "services" as const,
  },
  {
    title: "Catálogo de Produtos",
    description: "Crie grupos de produtos e monte seu catálogo digital com fotos e preços.",
    tab: "catalog" as EditorTab,
  },
  {
    title: "Endereço e Google Maps",
    description: "Coloque seu endereço físico e crie um botão de rota para o cliente saber como chegar.",
    tab: "address" as EditorTab,
  },
  {
    title: "Configurar Agenda",
    description: "Ajuste seus horários de funcionamento e profissionais disponíveis para receber agendamentos.",
    tab: "agenda" as EditorTab,
    agendaTab: "availability" as const,
  },
];

export function OnboardingTour({ isOpen, onClose, siteId, onChangeTab, onChangeAgendaTab }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      // Sincroniza a aba ativa no editor com o passo atual
      const step = TOUR_STEPS[currentStep];
      onChangeTab(step.tab);
      if (step.agendaTab) {
        onChangeAgendaTab(step.agendaTab);
      }

      // Adiciona o destaque visual ao botão da aba
      const highlightElement = () => {
        // Remove destaques anteriores
        document.querySelectorAll("[id^='tab-btn-']").forEach(el => {
          el.classList.remove("ring-4", "ring-violet-500", "scale-105", "z-20");
        });

        // Adiciona novo destaque
        const btnId = `tab-btn-${step.tab}`;
        const el = document.getElementById(btnId);
        if (el) {
          el.classList.add("ring-4", "ring-violet-500", "scale-105", "z-20");
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      };

      // Pequeno timeout para garantir que os elementos estejam renderizados
      const timeoutId = setTimeout(highlightElement, 300);
      return () => clearTimeout(timeoutId);
    } else {
      // Limpa os destaques ao fechar o tour
      document.querySelectorAll("[id^='tab-btn-']").forEach(el => {
        el.classList.remove("ring-4", "ring-violet-500", "scale-105", "z-20");
      });
    }
  }, [currentStep, isOpen, onChangeTab, onChangeAgendaTab]);

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`onboarding_completed_${siteId}`, "true");
    onClose();
  };

  const handleSkip = () => {
    localStorage.setItem(`onboarding_completed_${siteId}`, "true");
    onClose();
  };

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStep];
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        key="tour-card"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50, transition: { duration: 0.2 } }}
        className="fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-[90%] max-w-[380px] z-50 bg-white rounded-3xl shadow-2xl border border-violet-100 overflow-hidden"
      >
        {/* Header / Barra de progresso */}
        <div className="h-1.5 w-full bg-zinc-100 relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2 text-violet-600 bg-violet-50 px-3 py-1 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Passo {currentStep + 1} de {TOUR_STEPS.length}</span>
            </div>
            <button 
              onClick={handleSkip}
              className="text-zinc-400 hover:text-zinc-600 transition-colors p-1"
              title="Pular tour"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <motion.div 
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="min-h-[100px]"
          >
            <h3 className="text-xl font-black text-zinc-900 mb-2">{step.title}</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {step.description}
            </p>
          </motion.div>

          <div className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-100">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex items-center gap-1 text-sm font-bold transition-colors ${
                currentStep === 0 
                  ? "text-zinc-300 cursor-not-allowed" 
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </button>

            <button
              onClick={handleNext}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-sm hover:shadow-md ${
                isLast 
                  ? "bg-emerald-600 hover:bg-emerald-500" 
                  : "bg-violet-600 hover:bg-violet-500"
              }`}
            >
              {isLast ? (
                <>
                  Concluir
                  <Check className="w-4 h-4" />
                </>
              ) : (
                <>
                  Avançar
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
      
      {/* Overlay transparente para não bloquear toda a tela mas chamar atenção ao menu */}
      <motion.div 
        key="tour-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/5 pointer-events-none z-10 hidden lg:block"
      />
    </AnimatePresence>
  );
}
