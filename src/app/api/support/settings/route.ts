import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const moduleKey = searchParams.get("module") || "global";

    const settings = await prisma.globalSetting.findMany({
      where: {
        key: {
          startsWith: "support_",
        },
      },
    });

    const map = settings.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {} as Record<string, string>);

    const getVal = (mod: string, field: string, fallbackDefault: string) => {
      const modKey = `support_${mod}_${field}`;
      const globalKey = `support_${field}`;

      if (map[modKey] !== undefined && map[modKey] !== "") {
        return map[modKey];
      }
      if (map[globalKey] !== undefined && map[globalKey] !== "") {
        return map[globalKey];
      }
      return fallbackDefault;
    };

    const getBool = (mod: string, field: string, fallbackDefault: boolean) => {
      const modKey = `support_${mod}_${field}`;
      const globalKey = `support_${field}`;

      if (map[modKey] !== undefined && map[modKey] !== "") {
        return map[modKey] !== "false";
      }
      if (map[globalKey] !== undefined && map[globalKey] !== "") {
        return map[globalKey] !== "false";
      }
      return fallbackDefault;
    };

    const defaultMessages: Record<string, string> = {
      global: "Olá! Preciso de ajuda com a plataforma.",
      biosite: "Olá! Preciso de suporte referente ao Criador de Bio Sites.",
      biosite_funnel: "Olá! Estou criando meu mini-site no Bio Flow e gostaria de tirar uma dúvida no funil.",
      noe_flow: "Olá! Preciso de ajuda com o Construtor de Fluxos (Noé Flow).",
      quizzes: "Olá! Preciso de suporte referente aos Quizzes Gamificados.",
      crm: "Olá! Preciso de ajuda com o CRM e Gestão de Leads.",
      cursos: "Olá! Preciso de suporte relativo a Cursos e Conteúdos.",
    };

    const defaultOptionsJson = JSON.stringify([
      { id: "1", label: "Como funciona?", answer: "Nossa plataforma automatiza suas vendas via WhatsApp, Bio Sites e IA. Explore os módulos no menu lateral!" },
      { id: "2", label: "Dúvidas frequentes", answer: "Você pode alterar suas configurações no painel ou chamar nosso suporte via WhatsApp." }
    ]);

    const rawManualOptions = getVal(moduleKey, "manual_options", defaultOptionsJson);
    let parsedOptions = [];
    try {
      parsedOptions = JSON.parse(rawManualOptions);
    } catch {
      parsedOptions = [];
    }

    let whatsappEnabled = getBool(moduleKey, "whatsapp_enabled", true);
    let robotEnabled = getBool(moduleKey, "robot_enabled", true);
    let fallbackWhatsappNumber = "";
    let fallbackWhatsappMessage = defaultMessages[moduleKey] || defaultMessages.global;

    if (moduleKey === "biosite_funnel") {
      try {
        const { getBioOnboardingConfig } = await import("@/lib/bioflow/onboardingConfig");
        const obConfig = await getBioOnboardingConfig();
        if (obConfig.enableFloatingSupport === false) {
          whatsappEnabled = false;
          robotEnabled = false;
        }
        if (obConfig.whatsappSupportNumber) {
          fallbackWhatsappNumber = obConfig.whatsappSupportNumber;
        }
        if (obConfig.whatsappSupportMessage) {
          fallbackWhatsappMessage = obConfig.whatsappSupportMessage;
        }
      } catch (e) {
        console.warn("Could not check onboardingConfig in support settings:", e);
      }
    }

    return NextResponse.json({
      moduleKey,
      whatsappEnabled,
      whatsappNumber: getVal(moduleKey, "whatsapp_number", fallbackWhatsappNumber),
      whatsappMessage: getVal(moduleKey, "whatsapp_message", fallbackWhatsappMessage),
      robotEnabled,
      robotName: getVal(moduleKey, "robot_name", "Suporte IA Noé"),
      robotMode: getVal(moduleKey, "robot_mode", "hybrid"), // 'ia' | 'manual' | 'hybrid'
      robotPrompt: getVal(moduleKey, "robot_prompt", ""),
      manualOptions: parsedOptions,
    });
  } catch (error) {
    console.error("Error fetching support settings:", error);
    return NextResponse.json(
      {
        moduleKey: "global",
        whatsappEnabled: true,
        whatsappNumber: "",
        whatsappMessage: "Olá! Preciso de ajuda com a plataforma.",
        robotEnabled: true,
        robotName: "Suporte IA Noé",
        robotMode: "hybrid",
        robotPrompt: "",
        manualOptions: [],
      },
      { status: 200 }
    );
  }
}
