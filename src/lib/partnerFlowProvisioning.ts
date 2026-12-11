import prisma from "@/lib/prisma";
import { getBioOnboardingConfig, saveBioOnboardingConfig } from "@/lib/bioflow/onboardingConfig";

export const SHARED_BIOSITE_FLOW_KEY = "shared_onboarding_flow_biosite";
export const SHARED_NOEPAGE_FLOW_KEY = "shared_onboarding_flow_noepage";

export type OnboardingProductTarget = "BIOSITE" | "NOEPAGE";

/**
 * Garante que o Parceiro de Expansão possua seu próprio Vendor isolado.
 * Isso evita que o parceiro sobrescreva a conexão de WhatsApp ou os fluxos do Super Admin / outros membros.
 */
export async function ensurePartnerVendor(partnerUser: {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  vendorId?: string | null;
}): Promise<string> {
  // Procura o vendor principal da plataforma
  const mainVendor =
    (await prisma.vendor.findFirst({
      where: { uid: "vendor_main_01" },
    })) || (await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } }));

  const currentVendorId = partnerUser.vendorId;

  // Se o usuário já possui um vendor dedicado diferente do vendor principal, mantém
  if (currentVendorId && (!mainVendor || currentVendorId !== mainVendor.id)) {
    const existingDedicatedVendor = await prisma.vendor.findUnique({
      where: { id: currentVendorId },
    });
    if (existingDedicatedVendor) {
      return existingDedicatedVendor.id;
    }
  }

  // Cria um Vendor dedicado exclusivo para a conta deste Parceiro
  const cleanEmail = (partnerUser.email || "").toLowerCase().trim();
  const partnerName =
    `${partnerUser.firstName || ""} ${partnerUser.lastName || ""}`.trim() || cleanEmail;
  const uniqueUid = `partner_${partnerUser.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10)}_${Date.now().toString(36)}`;

  // Se já existir um vendor com o mesmo e-mail, gera um e-mail com alias seguro
  const existingVendorWithEmail = await prisma.vendor.findUnique({
    where: { email: cleanEmail },
  });
  const vendorEmail = existingVendorWithEmail
    ? `parceiro_${partnerUser.id.slice(0, 6)}_${cleanEmail}`
    : cleanEmail;

  const newVendor = await prisma.vendor.create({
    data: {
      name: `Parceiro: ${partnerName}`,
      email: vendorEmail,
      uid: uniqueUid,
      status: 1,
    } as any,
  });

  // Vincula o usuário ao seu novo Vendor
  await prisma.user.update({
    where: { id: partnerUser.id },
    data: { vendorId: newVendor.id },
  });

  return newVendor.id;
}

/**
 * Cria a estrutura padrão de nós do Fluxo Oficial do Bio Site (Onboarding + Remarketing Anti-Bloqueio)
 */
export function createDefaultBioSiteFlowData() {
  const node1Id = "node_welcome_1";
  const delay1Id = "node_delay_25m";
  const node2Id = "node_recovery_obj";
  const delay2Id = "node_delay_4h";
  const node3Id = "node_recovery_cost";
  const delay3Id = "node_delay_20h";
  const node4Id = "node_recovery_scarcity";

  return {
    onboardingTarget: "BIOSITE",
    nodes: [
      {
        id: node1Id,
        type: "textNode",
        position: { x: 100, y: 100 },
        data: {
          label: "1. Boas-Vindas & Entrega Imediata",
          items: [
            {
              id: "item_b1",
              type: "text",
              content:
                "{🎉|🚀|✨} *{Parabéns|Excelente notícia|Que show}, {lead_nome}!* {O seu mini-site|A sua página|O seu site exclusivo} com agenda online para a empresa *{empresa}* {já foi criado|acabou de ser gerado} com sucesso! 🚀\n\n👉 *{Veja como ficou incrível|Confira seu link oficial}:* {lead_site_url}",
              minDelay: 3,
              maxDelay: 6,
            },
            {
              id: "item_b2",
              type: "text",
              content:
                "{Eu sou o|Meu nome é} *{parceiro_nome}*, {consultor de expansão|especialista em automação} do Noé Flow.\n\n⚠️ *Aviso importante:* Sua página já está com a demonstração da agenda online ativa, mas os horários ainda estão em modo de teste até a liberação do seu plano.\n\n🔥 *Para desbloquear sua agenda 24h, ativar domínio próprio e começar a lotar seus horários:*\n{link_checkout}\n\n💬 *Você conseguiu abrir o link direitinho aí? Me manda um oi para eu saber se carregou certinho!*",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay1Id,
        type: "schedulingNode",
        position: { x: 100, y: 380 },
        data: {
          label: "Aguardar 25 Minutos (Anti-Spam)",
          delayAmount: "25",
          delayUnit: "minutos",
          actionType: "delay",
        },
      },
      {
        id: node2Id,
        type: "textNode",
        position: { x: 100, y: 560 },
        data: {
          label: "2. Recuperação: Quebra de Objeção",
          items: [
            {
              id: "item_b3",
              type: "text",
              content:
                "{Oi|Olá|Opa}, {lead_nome}! {Tudo bem|Tudo certo com você}? 😊\n\n{Conseguiu dar uma olhadinha no seu mini-site|Chegou a ver a página que geramos para a {empresa}}?\n\n{Muitas pessoas me perguntam se é difícil cadastrar os serviços ou a agenda.|Muitos profissionais têm receio de não saber mexer na plataforma.} A resposta é: *já deixamos 90% configurado para você*! Ao ativar, você só ajusta seus horários de atendimento e já pode divulgar no seu Instagram.\n\n📲 *Garanta sua liberação promocional aqui:* {link_checkout}\n\n_(Caso não queira receber mais notificações sobre sua página, digite PARAR)_",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay2Id,
        type: "schedulingNode",
        position: { x: 100, y: 820 },
        data: {
          label: "Aguardar 4 Horas",
          delayAmount: "4",
          delayUnit: "horas",
          actionType: "delay",
        },
      },
      {
        id: node3Id,
        type: "textNode",
        position: { x: 100, y: 1000 },
        data: {
          label: "3. Recuperação: Custo de Oportunidade",
          items: [
            {
              id: "item_b4",
              type: "text",
              content:
                "{Você sabia|Uma dica importante|Pense nisso}, {lead_nome}: {perder um único cliente|deixar de atender um cliente} que tenta agendar de noite ou no fim de semana {já custa mais caro|custa muito mais} do que a assinatura do Noé Flow! 📉\n\nCom a sua agenda automática e o clube de fidelidade rodando, sua empresa fecha clientes *24 horas por dia no piloto automático*.\n\n🔓 *Desbloqueie agora sua Máquina de Vendas:* {link_checkout}",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay3Id,
        type: "schedulingNode",
        position: { x: 100, y: 1240 },
        data: {
          label: "Aguardar 20 Horas",
          delayAmount: "20",
          delayUnit: "horas",
          actionType: "delay",
        },
      },
      {
        id: node4Id,
        type: "textNode",
        position: { x: 100, y: 1420 },
        data: {
          label: "4. Recuperação: Escassez & Fechamento",
          items: [
            {
              id: "item_b5",
              type: "text",
              content:
                "🚨 *{Último aviso|Aviso de encerramento} sobre o mini-site da {empresa}, {lead_nome}:*\n\nComo sua página foi gerada em modo temporário de testes, o link e as informações salvas {podem expirar|vão sair do ar em breve} caso a ativação não seja concluída.\n\nSe você ainda quer colocar sua empresa no digital com agendamento online inteligente e atrair mais clientes, aproveite a condição especial:\n\n🔗 *Finalizar Minha Ativação:* {link_checkout}\n\n{Estou à disposição para tirar qualquer dúvida!|Se precisar de qualquer apoio na ativação, me avise aqui!}",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
    ],
    edges: [
      { id: `edge_${node1Id}_${delay1Id}`, source: node1Id, target: delay1Id },
      { id: `edge_${delay1Id}_${node2Id}`, source: delay1Id, target: node2Id },
      { id: `edge_${node2Id}_${delay2Id}`, source: node2Id, target: delay2Id },
      { id: `edge_${delay2Id}_${node3Id}`, source: delay2Id, target: node3Id },
      { id: `edge_${node3Id}_${delay3Id}`, source: node3Id, target: delay3Id },
      { id: `edge_${delay3Id}_${node4Id}`, source: delay3Id, target: node4Id },
    ],
  };
}

/**
 * Cria a estrutura padrão de nós do Fluxo Oficial do Noé Page (Onboarding + Remarketing Anti-Bloqueio)
 */
function createDefaultNoePageFlowData() {
  const node1Id = "node_np_welcome_1";
  const delay1Id = "node_np_delay_25m";
  const node2Id = "node_np_recovery_obj";
  const delay2Id = "node_np_delay_4h";
  const node3Id = "node_np_recovery_cost";
  const delay3Id = "node_np_delay_20h";
  const node4Id = "node_np_recovery_scarcity";

  return {
    onboardingTarget: "NOEPAGE",
    nodes: [
      {
        id: node1Id,
        type: "textNode",
        position: { x: 100, y: 100 },
        data: {
          label: "1. Boas-Vindas & Entrega da Landing Page",
          items: [
            {
              id: "item_np_1",
              type: "text",
              content:
                "{🎉|🚀|✨} *{Olá|Fala|Tudo bem}, {lead_nome}!* O Noé Page acabou de gerar a sua Landing Page de Alta Conversão para *{empresa}*! 💻🚀\n\n👉 *{Confira sua página no link|Veja sua página pronta}:* {lead_site_url}",
              minDelay: 3,
              maxDelay: 6,
            },
            {
              id: "item_np_2",
              type: "text",
              content:
                "{Eu sou o|Meu nome é} *{parceiro_nome}*, consultor do Noé Page.\n\nSua página foi construída com blocos modernos, ultra-rápida e focada em transformar visitantes em vendas reais!\n\n🔥 *Para conectar seu domínio próprio e publicar sua página oficial:*\n{link_checkout}\n\n💬 *Você conseguiu abrir a página no seu navegador? Me responda aqui para eu saber se abriu perfeitamente!*",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay1Id,
        type: "schedulingNode",
        position: { x: 100, y: 380 },
        data: {
          label: "Aguardar 25 Minutos (Anti-Spam)",
          delayAmount: "25",
          delayUnit: "minutos",
          actionType: "delay",
        },
      },
      {
        id: node2Id,
        type: "textNode",
        position: { x: 100, y: 560 },
        data: {
          label: "2. Recuperação: Facilidade de Edição",
          items: [
            {
              id: "item_np_3",
              type: "text",
              content:
                "{Oi|Olá|Opa}, {lead_nome}! {Tudo bem|Como estão as coisas}? 😊\n\n{Conseguiu ver como ficou a sua landing page|Chegou a testar a página que criamos para a {empresa}}?\n\n{Você sabia que você pode trocar qualquer texto, imagem ou botão com poucos cliques?|Nossa plataforma tem construtor visual simples e intuitivo.} Ao publicar, você já pode começar a rodar anúncios ou colocar no link da bio.\n\n📲 *Publique sua página oficial aqui:* {link_checkout}\n\n_(Caso não tenha interesse em receber avisos da sua página, digite PARAR)_",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay2Id,
        type: "schedulingNode",
        position: { x: 100, y: 820 },
        data: {
          label: "Aguardar 4 Horas",
          delayAmount: "4",
          delayUnit: "horas",
          actionType: "delay",
        },
      },
      {
        id: node3Id,
        type: "textNode",
        position: { x: 100, y: 1000 },
        data: {
          label: "3. Recuperação: Autoridade & Vendas",
          items: [
            {
              id: "item_np_4",
              type: "text",
              content:
                "{Uma dica importante|Pense nisso}, {lead_nome}: ter uma landing page profissional {passa 10x mais credibilidade|multiplica a conversão de novos clientes} do que mandar direto para um link amador! 🚀\n\nNão deixe a sua empresa perder vendas para concorrentes.\n\n🔓 *Ative sua licença oficial do Noé Page:* {link_checkout}",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
      {
        id: delay3Id,
        type: "schedulingNode",
        position: { x: 100, y: 1240 },
        data: {
          label: "Aguardar 20 Horas",
          delayAmount: "20",
          delayUnit: "horas",
          actionType: "delay",
        },
      },
      {
        id: node4Id,
        type: "textNode",
        position: { x: 100, y: 1420 },
        data: {
          label: "4. Recuperação: Expiração do Link",
          items: [
            {
              id: "item_np_5",
              type: "text",
              content:
                "🚨 *{Último chamado|Aviso importante} sobre a Landing Page da {empresa}, {lead_nome}:*\n\nO link temporário gerado pelo sistema {vai expirar em breve|está prestes a ser desativado} caso a assinatura não seja concluída.\n\nSe você deseja garantir sua página com hospedagem ultra-rápida e domínio próprio:\n\n🔗 *Garantir Minha Landing Page:* {link_checkout}\n\n{Qualquer dúvida me chame aqui!|Conte conosco para alavancar seu negócio!}",
              minDelay: 3,
              maxDelay: 6,
            },
          ],
        },
      },
    ],
    edges: [
      { id: `edge_${node1Id}_${delay1Id}`, source: node1Id, target: delay1Id },
      { id: `edge_${delay1Id}_${node2Id}`, source: delay1Id, target: node2Id },
      { id: `edge_${node2Id}_${delay2Id}`, source: node2Id, target: delay2Id },
      { id: `edge_${delay2Id}_${node3Id}`, source: delay2Id, target: node3Id },
      { id: `edge_${node3Id}_${delay3Id}`, source: node3Id, target: delay3Id },
      { id: `edge_${delay3Id}_${node4Id}`, source: delay3Id, target: node4Id },
    ],
  };
}

/**
 * Cria a estrutura padrão de nós do Fluxo Pós-Venda VIP (Confirmação de Pagamento)
 */
export function createDefaultVipWelcomeFlowData() {
  const node1Id = "node_vip_welcome_1";
  return {
    onboardingTarget: "VIP_PURCHASE",
    nodes: [
      {
        id: node1Id,
        type: "textNode",
        position: { x: 100, y: 100 },
        data: {
          label: "Ativação de Conta VIP",
          items: [
            {
              id: "item_vip_1",
              type: "text",
              content:
                "🏆 *{PAGAMENTO CONFIRMADO|COMPRA APROVADA}! Seja muito bem-vindo(a) ao Noé Flow VIP, {lead_nome}!* 🎉\n\n{Sua Máquina de Vendas está 100% liberada|Sua conta oficial e seu mini-site já foram ativados com sucesso} e sua agenda online está pronta para receber agendamentos reais!\n\n🔑 *Seus Dados de Acesso ao Painel:*\n🌐 *Link do Painel:* https://noeflow.com/login\n📧 *Seu E-mail:* {lead_email}\n\n🚀 *Primeiro passo agora:* Acesse o painel para cadastrar seus serviços e horários de atendimento. Vamos juntos lotar a sua agenda!",
              minDelay: 2,
              maxDelay: 5,
            },
          ],
        },
      },
    ],
    edges: [],
  };
}

/**
 * Retorna os IDs dos fluxos compartilhados com os funis de Onboarding
 */
export async function getSharedOnboardingFlows(): Promise<{
  biositeFlowId: string | null;
  noepageFlowId: string | null;
}> {
  try {
    const [biositeRow, noepageRow, bioConfig] = await Promise.all([
      prisma.globalSetting.findUnique({ where: { key: SHARED_BIOSITE_FLOW_KEY } }),
      prisma.globalSetting.findUnique({ where: { key: SHARED_NOEPAGE_FLOW_KEY } }),
      getBioOnboardingConfig(),
    ]);

    const biositeFlowId =
      biositeRow?.value?.trim() || bioConfig.leadWhatsappFlowId?.trim() || null;
    const noepageFlowId = noepageRow?.value?.trim() || null;

    return { biositeFlowId, noepageFlowId };
  } catch (e) {
    console.error("Erro ao obter fluxos compartilhados:", e);
    return { biositeFlowId: null, noepageFlowId: null };
  }
}

/**
 * Compartilha ou desvincula um fluxo com os Funis de Onboarding (Bio Site ou Noé Page).
 * Chamado a partir de /bot-flows ("Respostas do Robô")
 */
export async function setSharedOnboardingFlow(
  flowId: string,
  target: OnboardingProductTarget | null
) {
  try {
    const targetFlow = await prisma.botFlow.findUnique({
      where: { id: flowId },
    });
    if (!targetFlow) {
      return { success: false, error: "Fluxo não encontrado." };
    }

    const currentData =
      typeof targetFlow.data === "object" && targetFlow.data !== null
        ? (targetFlow.data as any)
        : {};

    if (target === "BIOSITE") {
      // 1. Salva na configuração global
      await prisma.globalSetting.upsert({
        where: { key: SHARED_BIOSITE_FLOW_KEY },
        create: { key: SHARED_BIOSITE_FLOW_KEY, value: flowId },
        update: { value: flowId },
      });

      // 2. Sincroniza com as configurações do Super Admin para Bio Site
      await saveBioOnboardingConfig({
        leadWhatsappFlowId: flowId,
        leadWhatsappTriggerKeyword: "#biosite",
        enableLeadWhatsappAutomation: true,
      }).catch(() => {});

      // 3. Atualiza as keywords do fluxo para incluir #biosite
      const existingKws = (targetFlow.triggerKeywords || "")
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      if (!existingKws.some((k) => k.toLowerCase() === "#biosite")) {
        existingKws.unshift("#biosite");
      }

      await prisma.botFlow.update({
        where: { id: flowId },
        data: {
          triggerKeywords: existingKws.join(", "),
          status: 1,
          data: {
            ...currentData,
            onboardingTarget: "BIOSITE",
          },
        },
      });

      return { success: true, target: "BIOSITE", flowId };
    } else if (target === "NOEPAGE") {
      // 1. Salva na configuração global
      await prisma.globalSetting.upsert({
        where: { key: SHARED_NOEPAGE_FLOW_KEY },
        create: { key: SHARED_NOEPAGE_FLOW_KEY, value: flowId },
        update: { value: flowId },
      });

      // 2. Atualiza as keywords do fluxo para incluir #noepage
      const existingKws = (targetFlow.triggerKeywords || "")
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      if (!existingKws.some((k) => k.toLowerCase() === "#noepage")) {
        existingKws.unshift("#noepage");
      }

      await prisma.botFlow.update({
        where: { id: flowId },
        data: {
          triggerKeywords: existingKws.join(", "),
          status: 1,
          data: {
            ...currentData,
            onboardingTarget: "NOEPAGE",
          },
        },
      });

      return { success: true, target: "NOEPAGE", flowId };
    } else {
      // Limpa qualquer compartilhamento anterior deste fluxo
      const prevTarget = currentData?.onboardingTarget;
      if (prevTarget === "BIOSITE") {
        await prisma.globalSetting.delete({ where: { key: SHARED_BIOSITE_FLOW_KEY } }).catch(() => {});
        await saveBioOnboardingConfig({ leadWhatsappFlowId: "" }).catch(() => {});
      } else if (prevTarget === "NOEPAGE") {
        await prisma.globalSetting.delete({ where: { key: SHARED_NOEPAGE_FLOW_KEY } }).catch(() => {});
      }

      await prisma.botFlow.update({
        where: { id: flowId },
        data: {
          data: {
            ...currentData,
            onboardingTarget: null,
          },
        },
      });

      return { success: true, target: null, flowId };
    }
  } catch (error: any) {
    console.error("Erro ao definir fluxo compartilhado com funil:", error);
    return { success: false, error: error?.message || "Erro ao salvar compartilhamento." };
  }
}

/**
 * Obtém o Fluxo Mestre Oficial configurado pelo Super Admin para o produto específico (BIOSITE ou NOEPAGE)
 * Caso não exista, cria e vincula automaticamente o modelo oficial da plataforma.
 */
export async function getMasterBotFlow(targetProduct: OnboardingProductTarget = "BIOSITE") {
  const mainVendor =
    (await prisma.vendor.findFirst({ where: { uid: "vendor_main_01" } })) ||
    (await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } }));

  const shared = await getSharedOnboardingFlows();

  if (targetProduct === "BIOSITE") {
    // 1. Tenta pelo ID compartilhado
    if (shared.biositeFlowId) {
      const flowById = await prisma.botFlow.findUnique({
        where: { id: shared.biositeFlowId },
      });
      if (flowById) return flowById;
    }

    // 2. Tenta pela palavra-chave do gatilho #biosite
    const flowsWithKeyword = await prisma.botFlow.findMany({
      where: {
        status: 1,
        triggerKeywords: { not: null },
      },
      orderBy: { createdAt: "asc" },
    });

    const matchingFlow = flowsWithKeyword.find((f) => {
      if (!f.triggerKeywords) return false;
      const kws = f.triggerKeywords.toLowerCase().split(",").map((k) => k.trim());
      return kws.includes("#biosite") || kws.some((k) => k.includes("biosite"));
    });

    if (matchingFlow) return matchingFlow;

    // 3. Tenta encontrar por título sugestivo de Bio Site
    const flowByTitle = await prisma.botFlow.findFirst({
      where: {
        status: 1,
        OR: [
          { title: { contains: "biosite" } },
          { title: { contains: "Bio Site" } },
          { title: { contains: "Máquina de Vendas Bio Site" } },
        ],
      },
      orderBy: { updatedAt: "desc" },
    });

    if (flowByTitle) return flowByTitle;

    // 4. Se nenhum existir, cria o Modelo Oficial definitivo na conta principal
    if (mainVendor) {
      const defaultData = createDefaultBioSiteFlowData();
      const createdMaster = await prisma.botFlow.create({
        data: {
          title: "⚡ Máquina de Vendas Bio Site & Onboarding (Modelo Oficial Mestre)",
          data: defaultData as any,
          triggerType: "keywords",
          triggerKeywords: "#biosite",
          status: 1,
          vendorId: mainVendor.id,
        },
      });

      await setSharedOnboardingFlow(createdMaster.id, "BIOSITE");
      return createdMaster;
    }
  } else {
    // ─── PRODUTO NOEPAGE ───
    // 1. Tenta pelo ID compartilhado do Noé Page
    if (shared.noepageFlowId) {
      const flowById = await prisma.botFlow.findUnique({
        where: { id: shared.noepageFlowId },
      });
      if (flowById) return flowById;
    }

    // 2. Tenta pela palavra-chave do gatilho #noepage
    const flowsWithKeyword = await prisma.botFlow.findMany({
      where: {
        status: 1,
        triggerKeywords: { not: null },
      },
      orderBy: { createdAt: "asc" },
    });

    const matchingFlow = flowsWithKeyword.find((f) => {
      if (!f.triggerKeywords) return false;
      const kws = f.triggerKeywords.toLowerCase().split(",").map((k) => k.trim());
      return kws.includes("#noepage") || kws.some((k) => k.includes("noepage"));
    });

    if (matchingFlow) return matchingFlow;

    // 3. Tenta encontrar por título sugestivo de Noé Page
    const flowByTitle = await prisma.botFlow.findFirst({
      where: {
        status: 1,
        OR: [
          { title: { contains: "noepage" } },
          { title: { contains: "Noé Page" } },
          { title: { contains: "NoePage" } },
          { title: { contains: "Landing Page" } },
          { title: { contains: "landing page" } },
        ],
      },
      orderBy: { updatedAt: "desc" },
    });

    if (flowByTitle) return flowByTitle;

    // 4. Cria o Modelo Oficial de Noé Page
    if (mainVendor) {
      const defaultData = createDefaultNoePageFlowData();
      const createdMaster = await prisma.botFlow.create({
        data: {
          title: "⚡ Máquina de Vendas Noé Page & Landing Pages (Modelo Oficial Mestre)",
          data: defaultData as any,
          triggerType: "keywords",
          triggerKeywords: "#noepage",
          status: 1,
          vendorId: mainVendor.id,
        },
      });

      await setSharedOnboardingFlow(createdMaster.id, "NOEPAGE");
      return createdMaster;
    }
  }

  return null;
}

/**
 * Garante que os 2 Fluxos Mestres Oficiais (Onboarding Bio Site e Pós-Venda VIP)
 * estejam instanciados no banco de dados para o vendor especificado (ex: Super Admin).
 */
export async function ensureMasterFlowsExistInVendor(vendorId: string) {
  try {
    // 1. Checa se o fluxo 1 (Onboarding Bio Site) existe
    const existingFlow1 = await prisma.botFlow.findFirst({
      where: {
        vendorId,
        OR: [
          { id: "flow_master_biosite_onboarding" },
          { triggerKeywords: { contains: "#biosite" } },
          { title: { contains: "Máquina de Vendas Bio Site" } },
          { title: { contains: "Onboarding Bio Site" } },
        ],
      },
    });

    let masterFlowId = existingFlow1?.id;

    if (!existingFlow1) {
      const bioFlowData = createDefaultBioSiteFlowData();
      const flow1 = await prisma.botFlow.create({
        data: {
          id: "flow_master_biosite_onboarding",
          title: "⚡ Máquina de Vendas & Onboarding Bio Site (#biosite)",
          data: bioFlowData as any,
          triggerType: "keywords",
          triggerKeywords: "#biosite, biosite, onboarding, mini-site",
          status: 1,
          vendorId,
        },
      });
      masterFlowId = flow1.id;
      await setSharedOnboardingFlow(flow1.id, "BIOSITE").catch(() => {});
    }

    // 2. Checa se o fluxo 2 (VIP Pós-Venda) existe
    const existingFlow2 = await prisma.botFlow.findFirst({
      where: {
        vendorId,
        OR: [
          { id: "flow_master_pos_venda_vip" },
          { triggerKeywords: { contains: "#compra_aprovada" } },
          { title: { contains: "Pós-Venda VIP" } },
        ],
      },
    });

    if (!existingFlow2) {
      const vipFlowData = createDefaultVipWelcomeFlowData();
      await prisma.botFlow.create({
        data: {
          id: "flow_master_pos_venda_vip",
          title: "🏆 Pós-Venda VIP & Ativação de Pagamento (#compra_aprovada)",
          data: vipFlowData as any,
          triggerType: "keywords",
          triggerKeywords: "#compra_aprovada, liberacao, compra aprovada, vip, aprovado",
          status: 1,
          vendorId,
        },
      });
    }

    return { success: true, masterFlowId };
  } catch (error: any) {
    console.error("Erro em ensureMasterFlowsExistInVendor:", error);
    return { success: false, error: error?.message };
  }
}

/**
 * Auto-provisiona / clona o Fluxo Mestre compartilhado para a conta do Parceiro de Expansão.
 * O fluxo é clonado de acordo com o produto do funil (BIOSITE ou NOEPAGE).
 */
export async function provisionPartnerBotFlow(
  partnerUserId: string,
  partnerRef: string,
  partnerName?: string,
  productKey: OnboardingProductTarget = "BIOSITE"
) {
  try {
    const partnerUser = await prisma.user.findUnique({
      where: { id: partnerUserId },
    });
    if (!partnerUser) {
      return { success: false, error: "Usuário do parceiro não encontrado." };
    }

    const partnerVendorId = await ensurePartnerVendor(partnerUser);
    const masterFlow = await getMasterBotFlow(productKey);
    if (!masterFlow) {
      return { success: false, error: "Fluxo Mestre Oficial não encontrado para clonagem." };
    }

    const cleanRef = (partnerRef || "parceiro").trim().toLowerCase();
    const cleanName =
      partnerName ||
      `${partnerUser.firstName || ""} ${partnerUser.lastName || ""}`.trim() ||
      cleanRef;

    const isBio = productKey === "BIOSITE";
    const expectedKeyword = isBio ? "#biosite" : "#noepage";
    const titleTag = isBio ? "Bio Site" : "Noé Page";

    // Verifica se o parceiro já possui o fluxo clonado deste produto
    const existingPartnerFlow = await prisma.botFlow.findFirst({
      where: {
        vendorId: partnerVendorId,
        OR: [
          { triggerKeywords: { contains: expectedKeyword } },
          { title: { contains: `Máquina de Vendas ${titleTag}` } },
        ],
      },
    });

    if (existingPartnerFlow) {
      // Garante que o fluxo do parceiro esteja ativo
      if (existingPartnerFlow.status === 0) {
        await prisma.botFlow.update({
          where: { id: existingPartnerFlow.id },
          data: { status: 1 },
        });
      }
      return {
        success: true,
        created: false,
        partnerVendorId,
        flow: existingPartnerFlow,
      };
    }

    // Clona o fluxo mestre compartilhado para o vendor do parceiro
    const clonedFlow = await prisma.botFlow.create({
      data: {
        title: `⚡ Máquina de Vendas ${titleTag} (${cleanName})`,
        data: masterFlow.data as any,
        triggerType: "keywords",
        triggerKeywords: masterFlow.triggerKeywords || expectedKeyword,
        status: 1,
        vendorId: partnerVendorId,
      },
    });

    return {
      success: true,
      created: true,
      partnerVendorId,
      flow: clonedFlow,
    };
  } catch (error: any) {
    console.error("Erro ao provisionar fluxo para o parceiro:", error);
    return { success: false, error: error?.message || "Erro ao clonar fluxo." };
  }
}

/**
 * Permite que o parceiro (ou o Super Admin) sincronize / atualize seu fluxo
 * trazendo o conteúdo mais recente do Fluxo Mestre Oficial compartilhado.
 */
export async function syncPartnerFlowWithMaster(
  partnerUserId: string,
  productKey: OnboardingProductTarget = "BIOSITE",
  partnerFlowId?: string
) {
  try {
    const partnerUser = await prisma.user.findUnique({
      where: { id: partnerUserId },
    });
    if (!partnerUser) {
      return { success: false, error: "Usuário do parceiro não encontrado." };
    }

    const partnerVendorId = await ensurePartnerVendor(partnerUser);
    const masterFlow = await getMasterBotFlow(productKey);
    if (!masterFlow) {
      return { success: false, error: "Modelo Oficial Mestre não encontrado." };
    }

    const isBio = productKey === "BIOSITE";
    const expectedKeyword = isBio ? "#biosite" : "#noepage";
    const titleTag = isBio ? "Bio Site" : "Noé Page";

    let targetFlow = null;
    if (partnerFlowId) {
      targetFlow = await prisma.botFlow.findFirst({
        where: { id: partnerFlowId, vendorId: partnerVendorId },
      });
    }

    if (!targetFlow) {
      targetFlow = await prisma.botFlow.findFirst({
        where: {
          vendorId: partnerVendorId,
          OR: [
            { triggerKeywords: { contains: expectedKeyword } },
            { title: { contains: `Máquina de Vendas ${titleTag}` } },
          ],
        },
      });
    }

    if (targetFlow) {
      const updated = await prisma.botFlow.update({
        where: { id: targetFlow.id },
        data: {
          data: masterFlow.data as any,
          triggerKeywords: masterFlow.triggerKeywords || expectedKeyword,
          status: 1,
        },
      });
      return { success: true, updated: true, flow: updated };
    }

    // Se ainda não tinha, provisiona um novo
    const cleanName =
      `${partnerUser.firstName || ""} ${partnerUser.lastName || ""}`.trim() || "Parceiro";
    const created = await prisma.botFlow.create({
      data: {
        title: `⚡ Máquina de Vendas ${titleTag} (${cleanName})`,
        data: masterFlow.data as any,
        triggerType: "keywords",
        triggerKeywords: masterFlow.triggerKeywords || expectedKeyword,
        status: 1,
        vendorId: partnerVendorId,
      },
    });

    return { success: true, updated: false, created: true, flow: created };
  } catch (error: any) {
    console.error("Erro ao sincronizar fluxo com modelo mestre:", error);
    return { success: false, error: error?.message || "Erro ao sincronizar fluxo." };
  }
}

/**
 * Retorna o status da automação de WhatsApp do Parceiro:
 * - Se tem o fluxo clonado para o produto (BIOSITE ou NOEPAGE)
 * - Se o parceiro conectou seu próprio WhatsApp
 * - Se a plataforma atuará em fallback caso ele ainda não tenha conectado
 */
export async function getPartnerBotFlowStatus(
  partnerUserId: string,
  productKey: OnboardingProductTarget = "BIOSITE"
) {
  try {
    const partnerUser = await prisma.user.findUnique({
      where: { id: partnerUserId },
    });
    if (!partnerUser) {
      return { success: false, error: "Usuário não encontrado." };
    }

    const partnerVendorId = await ensurePartnerVendor(partnerUser);
    const isBio = productKey === "BIOSITE";
    const expectedKeyword = isBio ? "#biosite" : "#noepage";
    const titleTag = isBio ? "Bio Site" : "Noé Page";

    // 1. Busca o fluxo do parceiro
    const partnerFlow = await prisma.botFlow.findFirst({
      where: {
        vendorId: partnerVendorId,
        OR: [
          { triggerKeywords: { contains: expectedKeyword } },
          { title: { contains: `Máquina de Vendas ${titleTag}` } },
        ],
      },
      select: {
        id: true,
        title: true,
        status: true,
        triggerKeywords: true,
        updatedAt: true,
      },
    });

    // 2. Verifica se o parceiro possui WhatsApp conectado
    const partnerConnection = await prisma.whatsAppConnection.findFirst({
      where: {
        vendorId: partnerVendorId,
        status: { in: ["connected", "open"] },
      },
    });

    // 3. Verifica o WhatsApp da plataforma principal (Fallback)
    const mainVendor =
      (await prisma.vendor.findFirst({ where: { uid: "vendor_main_01" } })) ||
      (await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } }));

    const platformConnection = mainVendor
      ? await prisma.whatsAppConnection.findFirst({
          where: {
            vendorId: mainVendor.id,
            status: { in: ["connected", "open"] },
          },
        })
      : null;

    return {
      success: true,
      partnerVendorId,
      productKey,
      hasFlow: !!partnerFlow,
      flow: partnerFlow,
      hasPartnerWhatsApp: !!partnerConnection,
      partnerWhatsAppNumber: partnerConnection?.number || null,
      partnerInstanceName: partnerConnection?.instanceName || null,
      hasPlatformWhatsApp: !!platformConnection,
      platformWhatsAppNumber: platformConnection?.number || null,
      usingFallback: !partnerConnection && !!platformConnection,
    };
  } catch (error: any) {
    console.error("Erro ao verificar status do fluxo do parceiro:", error);
    return { success: false, error: error?.message || "Erro ao obter status." };
  }
}
