"use server";

import prisma from "@/lib/prisma";
import { getDay } from "date-fns";

export async function getAvailableSlotsAction(professionalId: string, serviceId: string, dateStr: string) {
  try {
    const professional = await prisma.bioProfessional.findUnique({
      where: { id: professionalId },
    });
    if (!professional) return { success: false, error: "Profissional não encontrado" };

    const bookings = await prisma.bioBooking.findMany({
      where: {
        professionalId,
        date: dateStr,
        status: { not: "CANCELLED" },
      },
    });

    const bookedTimes = new Set(bookings.map((b) => b.time));

    let scheduleObj: any = { weekdays: {}, overrides: {} };
    try {
      if (professional.schedule) {
        scheduleObj = JSON.parse(professional.schedule);
      }
    } catch (e) {}

    const dayOfWeek = getDay(new Date(dateStr + "T12:00:00")); // Use noon to avoid timezone issues
    
    const defaultSlots = scheduleObj.weekdays?.[dayOfWeek] || [];
    const activeSlots = scheduleObj.overrides?.[dateStr] !== undefined 
      ? scheduleObj.overrides[dateStr] 
      : defaultSlots;

    const freeSlots = (activeSlots as string[]).filter((slot) => !bookedTimes.has(slot));

    return { success: true, slots: freeSlots };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function createBookingAction(data: {
  bioSiteId: string;
  professionalId: string;
  serviceId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  observations?: string;
}) {
  try {
    const booking = await prisma.bioBooking.create({
      data: {
        bioSiteId: data.bioSiteId,
        professionalId: data.professionalId,
        serviceId: data.serviceId,
        date: data.date,
        time: data.time,
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        observations: data.observations || null,
        status: "CONFIRMED",
      },
    });

    // Registra o lead na nova tabela
    const existingLead = await prisma.bioLead.findFirst({
      where: { bioSiteId: data.bioSiteId, whatsapp: data.clientPhone }
    });

    if (!existingLead) {
      await prisma.bioLead.create({
        data: {
          bioSiteId: data.bioSiteId,
          name: data.clientName,
          whatsapp: data.clientPhone,
          origin: "Agendamento"
        }
      });
    } else if (existingLead.name !== data.clientName) {
      // Atualiza o nome caso tenha mudado
      await prisma.bioLead.update({
        where: { id: existingLead.id },
        data: { name: data.clientName }
      });
    }

    // Disparar WhatsApp se a automação estiver ligada
    try {
      const site = await prisma.bioSite.findUnique({
        where: { id: data.bioSiteId }
      });
      if (site?.whatsappAutomationEnabled && site?.whatsappInstanceStatus === "connected" && site?.whatsappInstanceName) {
        // Fetch global evolution config
        const settings = await prisma.globalSetting.findMany({
          where: { key: { in: ["evolution_api_url", "evolution_api_key"] } }
        });
        const url = settings.find(s => s.key === "evolution_api_url")?.value?.replace(/\/$/, "");
        const key = settings.find(s => s.key === "evolution_api_key")?.value;

        if (url && key) {
          const service = await prisma.bioService.findUnique({ where: { id: data.serviceId } });
          const serviceName = service ? service.name : "serviço";
          
          const confirmLink = `https://noeflow.com/api/confirm-booking?id=${booking.id}&action=confirm`;

          let msg = site.whatsappConfirmationMsg || "Olá {nome_cliente}! Seu agendamento para {servico} no dia {data} às {hora} foi confirmado com sucesso. Obrigado!";
          msg = msg.replace(/\{nome_cliente\}/g, data.clientName)
                   .replace(/\{servico\}/g, serviceName)
                   .replace(/\{data\}/g, data.date)
                   .replace(/\{hora\}/g, data.time)
                   .replace(/\{link_confirmacao\}/g, confirmLink);

          // Clean phone number
          const phone = data.clientPhone.replace(/\D/g, "");
          if (phone.length >= 10) {
            const sendReq = await fetch(`${url}/message/sendText/${site.whatsappInstanceName}`, {
              method: "POST",
              headers: { "Content-Type": "application/json", apikey: key },
              body: JSON.stringify({
                number: `55${phone}`, // assuming Brazil 55 for now as the rest of the project
                text: msg,
                delay: 1200
              })
            });
            if (!sendReq.ok) {
              console.warn("Falha ao enviar mensagem de confirmação via Evolution:", await sendReq.text());
            }
          }
        }
      }
    } catch (evoErr) {
      console.warn("Erro ao processar automação do WhatsApp:", evoErr);
    }

    return { success: true, booking };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
