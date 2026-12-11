import { NextResponse } from "next/server";
import { AIService } from "@/services/AIService";
import prisma from "@/lib/prisma";

const aiService = new AIService();

const moduleNames: Record<string, string> = {
  global: "Plataforma Geral / Cadastro",
  biosite: "Criador de Bio Sites & Mini Sites",
  noe_flow: "Construtor de Fluxos de WhatsApp (Noé Flow)",
  quizzes: "Quizzes Gamificados",
  crm: "CRM & Gestão de Leads",
  cursos: "Cursos & Treinamentos",
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, history, moduleKey = "global" } = body;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Mensagem é obrigatória." }, { status: 400 });
    }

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
      return map[modKey] || map[globalKey] || fallbackDefault;
    };

    const getBool = (mod: string, field: string, fallbackDefault: boolean) => {
      const modKey = `support_${mod}_${field}`;
      const globalKey = `support_${field}`;
      const val = map[modKey] !== undefined ? map[modKey] : map[globalKey];
      if (val !== undefined && val !== "") return val !== "false";
      return fallbackDefault;
    };

    const isRobotEnabled = getBool(moduleKey, "robot_enabled", true);

    if (!isRobotEnabled) {
      return NextResponse.json({
        result: "O atendimento via robô para este módulo está desativado no momento. Entre em contato via WhatsApp.",
      });
    }

    const configuredPrompt = getVal(moduleKey, "robot_prompt", "").trim();
    const globalPrompt = getVal("global", "robot_prompt", "").trim();
    const robotName = getVal(moduleKey, "robot_name", "Suporte IA Noé");
    const moduleLabel = moduleNames[moduleKey] || moduleKey;

    const finalPrompt = configuredPrompt || globalPrompt;

    const systemPrompt = `Você é o assistente virtual oficial de suporte denominado "${robotName}", especializado no módulo "${moduleLabel}".
${finalPrompt ? `--- REGRAS DE TREINAMENTO E INSTRUÇÕES ESPECÍFICAS FORNECIDAS PELO ADMINISTRADOR ---
${finalPrompt}` : "Responda de forma clara, educada, prestativa e orientada à resolução de dúvidas do módulo."}

Sempre seja extremamente profissional, claro, objetivo e foque no contexto do módulo "${moduleLabel}". Responda em português do Brasil.`;

    const res = await aiService.processWithAgents({
      provider: "google",
      tool: "noe_ia",
      systemPrompt,
      userPrompt: prompt,
      history: Array.isArray(history) ? history : [],
    });

    if (res.success && res.content) {
      return NextResponse.json({ result: res.content });
    } else {
      return NextResponse.json({
        result: res.content || "Desculpe, estou processando uma grande quantidade de dúvidas. Pode repetir a sua pergunta?",
      });
    }
  } catch (error: any) {
    console.error("Support Chat API Error:", error);
    return NextResponse.json({
      result: "Olá! Como posso ajudar você hoje com a plataforma?",
    });
  }
}
