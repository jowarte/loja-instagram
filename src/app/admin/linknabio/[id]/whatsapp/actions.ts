"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Função para buscar as credenciais globais da Evolution API
async function getEvolutionGlobalConfig() {
  const settings = await prisma.globalSetting.findMany({
    where: { key: { in: ["evolution_api_url", "evolution_api_key"] } }
  });
  
  const map = settings.reduce((acc, s) => { 
    acc[s.key] = s.value; 
    return acc; 
  }, {} as Record<string, string>);

  const url = map["evolution_api_url"];
  const key = map["evolution_api_key"];

  if (!url || !key) {
    throw new Error("Credenciais da Evolution API não estão configuradas no painel principal.");
  }

  return { url: url.replace(/\/$/, ""), key };
}

export async function getBioSiteWhatsAppConfigAction(bioSiteId: string) {
  try {
    const site = await prisma.bioSite.findUnique({
      where: { id: bioSiteId },
      select: {
        whatsappInstanceName: true,
        whatsappInstanceStatus: true,
        whatsappAutomationEnabled: true,
        whatsappEnabled: true,
        whatsappConfirmationMsg: true,
        whatsappReminder24hEnabled: true,
        whatsappReminder24hMsg: true,
        whatsappReminder2hEnabled: true,
        whatsappReminder2hMsg: true,
        whatsappManualBookingEnabled: true,
        whatsappManualBookingMsg: true,
        whatsappReviewEnabled: true,
        whatsappReviewMsg: true,
      }
    });

    if (!site) throw new Error("Site não encontrado");

    return { success: true, config: site };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function generateEvolutionQrCodeAction(bioSiteId: string) {
  try {
    const { url, key } = await getEvolutionGlobalConfig();
    
    // Obter ou definir nome da instância
    let site = await prisma.bioSite.findUnique({ where: { id: bioSiteId } });
    if (!site) throw new Error("Site não encontrado");

    let instanceName = site.whatsappInstanceName;
    if (!instanceName) {
      instanceName = `biosite_${bioSiteId}`;
      await prisma.bioSite.update({
        where: { id: bioSiteId },
        data: { whatsappInstanceName: instanceName }
      });
    }

    // Tentar buscar a instância primeiro
    try {
      const getReq = await fetch(`${url}/instance/fetchInstances?instanceName=${instanceName}`, {
        headers: { apikey: key }
      });
      const instances = await getReq.json();
      const existingInstance = Array.isArray(instances) ? instances.find(i => i.instance.instanceName === instanceName) : null;
      
      if (!existingInstance) {
        // Criar instância se não existir
        const createReq = await fetch(`${url}/instance/create`, {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: key },
          body: JSON.stringify({
            instanceName,
            token: instanceName,
            qrcode: true,
            integration: "WHATSAPP-BAILEYS"
          })
        });

        if (!createReq.ok) {
          const err = await createReq.text();
          throw new Error(`Erro ao criar instância: ${err}`);
        }
        
        // Wait a bit for QR generation
        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (e: any) {
      console.warn("Erro ao verificar/criar instância:", e);
    }

    // Obter o QR Code e status
    const connectReq = await fetch(`${url}/instance/connect/${instanceName}`, {
      headers: { apikey: key }
    });
    const connectData = await connectReq.json();

    if (!connectReq.ok) {
      throw new Error(connectData.response?.message || connectData.error || "Erro ao obter QR Code");
    }

    if (connectData.instance?.state === "open") {
      await prisma.bioSite.update({
        where: { id: bioSiteId },
        data: { whatsappInstanceStatus: "connected" }
      });
      return { success: true, status: "connected" };
    }

    return { 
      success: true, 
      status: "disconnected",
      qrCode: connectData.base64 // Pode variar dependendo da versão da Evolution, normalmente é base64
    };

  } catch (error: any) {
    let msg = error.message;
    if (msg?.includes("fetch failed")) {
      msg = "Não foi possível conectar à Evolution API (fetch failed). O servidor da API parece estar offline ou inacessível no momento.";
    }
    return { success: false, error: msg };
  }
}

export async function checkEvolutionStatusAction(bioSiteId: string) {
  try {
    const { url, key } = await getEvolutionGlobalConfig();
    
    const site = await prisma.bioSite.findUnique({ where: { id: bioSiteId } });
    if (!site || !site.whatsappInstanceName) return { success: true, status: "disconnected" };

    const connectReq = await fetch(`${url}/instance/connectionState/${site.whatsappInstanceName}`, {
      headers: { apikey: key }
    });
    
    if (connectReq.ok) {
      const data = await connectReq.json();
      const status = data.instance?.state === "open" ? "connected" : "disconnected";
      
      await prisma.bioSite.update({
        where: { id: bioSiteId },
        data: { whatsappInstanceStatus: status }
      });

      return { success: true, status };
    }
    
    return { success: true, status: "disconnected" };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function disconnectEvolutionAction(bioSiteId: string) {
  try {
    const { url, key } = await getEvolutionGlobalConfig();
    
    const site = await prisma.bioSite.findUnique({ where: { id: bioSiteId } });
    if (!site || !site.whatsappInstanceName) return { success: true };

    const req = await fetch(`${url}/instance/logout/${site.whatsappInstanceName}`, {
      method: "DELETE",
      headers: { apikey: key }
    });
    
    // Ignorar erro se já estiver desconectado
    await prisma.bioSite.update({
      where: { id: bioSiteId },
      data: { whatsappInstanceStatus: "disconnected" }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateWhatsAppAutomationAction(bioSiteId: string, data: { 
  enabled: boolean; 
  confirmationMsg: string;
  reminder24hEnabled?: boolean;
  reminder24hMsg?: string;
  reminder2hEnabled?: boolean;
  reminder2hMsg?: string;
  manualBookingEnabled?: boolean;
  manualBookingMsg?: string;
  reviewEnabled?: boolean;
  reviewMsg?: string;
}) {
  try {
    await prisma.bioSite.update({
      where: { id: bioSiteId },
      data: { 
        whatsappAutomationEnabled: data.enabled,
        whatsappConfirmationMsg: data.confirmationMsg,
        whatsappReminder24hEnabled: data.reminder24hEnabled ?? true,
        whatsappReminder24hMsg: data.reminder24hMsg,
        whatsappReminder2hEnabled: data.reminder2hEnabled ?? false,
        whatsappReminder2hMsg: data.reminder2hMsg,
        whatsappManualBookingEnabled: data.manualBookingEnabled ?? true,
        whatsappManualBookingMsg: data.manualBookingMsg,
        whatsappReviewEnabled: data.reviewEnabled ?? false,
        whatsappReviewMsg: data.reviewMsg
      }
    });

    revalidatePath(`/admin/linknabio/${bioSiteId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function sendDirectWhatsAppMessageAction(bioSiteId: string, phone: string, text: string) {
  try {
    const { url, key } = await getEvolutionGlobalConfig();
    const site = await prisma.bioSite.findUnique({ where: { id: bioSiteId } });
    if (!site || !site.whatsappInstanceName) {
      throw new Error("Dispositivo WhatsApp não está configurado neste site.");
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      throw new Error("Número de telefone inválido.");
    }

    const sendReq = await fetch(`${url}/message/sendText/${site.whatsappInstanceName}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key },
      body: JSON.stringify({
        number: cleanPhone,
        text: text
      })
    });

    if (!sendReq.ok) {
      const errText = await sendReq.text();
      throw new Error(`Erro ao enviar mensagem: ${errText}`);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
