"use client";

import React, { useEffect, useState } from 'react';
import { Joyride, CallBackProps, STATUS, Step } from 'react-joyride';
import { usePathname, useRouter } from 'next/navigation';

interface GuidedTourProps {
  run?: boolean;
  onFinish?: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({ run, onFinish }) => {
  const [steps, setSteps] = useState<Step[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (run) {
      localStorage.setItem('tour_running', 'true');
      setIsRunning(true);
    }
  }, [run]);

  useEffect(() => {
    const isTourActive = localStorage.getItem('tour_running') === 'true';
    if (isTourActive) {
      setIsRunning(true);
    }

    const handleStartTour = () => {
      localStorage.setItem('tour_running', 'true');
      setIsRunning(true);
    };

    window.addEventListener('start-tour', handleStartTour);
    return () => window.removeEventListener('start-tour', handleStartTour);
  }, []);

  useEffect(() => {
    // Definimos os passos de acordo com a rota atual
    if (pathname === '/dashboard') {
      setSteps([
        {
          target: '.tour-sidebar-bot',
          content: 'Crie seu primeiro fluxo de automação! Clique aqui em "Respostas do Robô".',
          disableBeacon: true,
          placement: 'right',
          spotlightClicks: true,
        },
        {
          target: '.tour-sidebar-bot-flows',
          content: 'Agora clique em "Fluxos" para começarmos!',
          disableBeacon: true,
          placement: 'right',
          spotlightClicks: true,
        }
      ]);
    } else if (pathname === '/bot-flows') {
      setSteps([
        {
          target: '.tour-create-folder',
          content: 'Primeiro, crie uma pasta para organizar seus fluxos. (Ex: Vendas, Suporte).',
          disableBeacon: true,
          placement: 'bottom',
          spotlightClicks: true,
        },
        {
          target: '.tour-create-robot',
          content: 'Depois, clique aqui para criar seu primeiro robô!',
          placement: 'bottom',
          spotlightClicks: true,
        }
      ]);
    } else if (pathname.includes('/bot-flows/') && pathname !== '/bot-flows') {
      setSteps([
        {
          target: '.tour-trigger-keywords', // I'll need to add this class to the inputs in [id]/page.tsx if it isn't there
          content: 'Adicione as palavras-chave que ativarão este fluxo (ex: "ola", "comprar").',
          disableBeacon: true,
          placement: 'bottom',
          spotlightClicks: true,
        },
        {
          target: '.tour-add-block', // I'll need to add this class to the add block button
          content: 'Aqui você cria o conteúdo do robô! Adicione um bloco de Texto. (Nota: Nosso sistema Anti-ban protege seu número ao simular digitação humana).',
          placement: 'left',
          spotlightClicks: true,
        }
      ]);
    }
  }, [pathname]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      localStorage.removeItem('tour_running');
      setIsRunning(false);
      if (onFinish) onFinish();
    }
  };

  if (!isRunning || steps.length === 0) return null;

  return (
    <Joyride
      key={pathname}
      steps={steps}
      run={isRunning}
      continuous
      scrollToFirstStep
      showProgress
      showSkipButton
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#3b82f6',
          backgroundColor: '#18181b',
          textColor: '#e4e4e7',
          arrowColor: '#18181b',
        },
        tooltipContainer: {
          textAlign: 'left',
        },
        buttonNext: {
          backgroundColor: '#3b82f6',
          fontSize: '14px',
          fontWeight: 'bold',
        },
        buttonBack: {
          color: '#a1a1aa',
          marginRight: 10,
        },
        buttonSkip: {
          color: '#a1a1aa',
        }
      }}
      locale={{
        back: 'Voltar',
        close: 'Fechar',
        last: 'Finalizar',
        next: 'Próximo',
        skip: 'Pular',
      }}
    />
  );
};
