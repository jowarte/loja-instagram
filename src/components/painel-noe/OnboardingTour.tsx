"use client";

import React, { useState, useEffect } from "react";
import { Joyride, Step, CallBackProps, STATUS } from "react-joyride";

export function OnboardingTour() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    // Start the tour after a short delay so the UI can render
    const timer = setTimeout(() => {
      setRun(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const steps: Step[] = [
    {
      target: "body",
      placement: "center",
      content: (
        <div className="text-left">
          <h2 className="text-xl font-bold mb-2">Olá! Seja bem-vindo(a) ao Noé Agenda!</h2>
          <p className="text-sm">
            Este é o seu guia de configuração da sua nova plataforma de agendamento. Siga os passos em seu ONBOARDING para configurar todos os dados necessários e começar a receber agendamentos.
          </p>
        </div>
      ),
      disableBeacon: true,
    },
    {
      target: 'a[href="/painel-noe/agenda"]',
      content: (
        <div className="text-left">
          <p className="text-sm">
            Aqui você poderá acompanhar toda a sua agenda, alternando entre Calendário e Linha do Tempo. Essa será a maior aliada no seu dia a dia.
          </p>
        </div>
      ),
    },
    {
      target: 'a[href="/painel-noe/agenda-publica"]',
      content: (
        <div className="text-left">
          <p className="text-sm">
            Neste item, você configura, personaliza e obtém mais detalhes referente a sua Agenda Pública. Faça os ajustes necessários para tudo ficar ainda melhor e customizado.
          </p>
        </div>
      ),
    },
    {
      target: 'a[href="/painel-noe/comandas"]',
      content: (
        <div className="text-left">
          <p className="text-sm mb-2">
            Aqui você pode lançar vendas, gerenciar as comandas geradas pelos seus agendamentos e consultar ou corrigir atendimentos já realizados.
          </p>
          <p className="text-sm font-bold">
            Fique à vontade para explorar sua nova plataforma. Se encontrar desafios e ficar com dúvidas, não hesite em acionar nosso suporte.
          </p>
        </div>
      ),
    }
  ];

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRun(false);
    }
  };

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      scrollToFirstStep
      showProgress={false}
      showSkipButton={false}
      callback={handleJoyrideCallback}
      styles={{
        options: {
          arrowColor: "#FF5722",
          backgroundColor: "#FF5722",
          textColor: "#FFFFFF",
          overlayColor: "rgba(0, 0, 0, 0.4)",
          primaryColor: "#FF5722",
          zIndex: 1000,
        },
        tooltip: {
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0px 10px 30px rgba(0,0,0,0.2)"
        },
        buttonNext: {
          backgroundColor: "transparent",
          color: "#FFFFFF",
          fontSize: "14px",
          fontWeight: "bold",
          padding: 0,
        },
        buttonBack: {
          display: "none"
        }
      }}
      locale={{
        next: (
          <div className="flex items-center gap-1 font-bold">
            Avançar <span className="text-lg">→</span>
          </div>
        ),
        last: (
          <div className="flex items-center gap-1 font-bold">
            Finalizar <span className="text-lg">→</span>
          </div>
        ),
      }}
    />
  );
}
