"use server";

// TODO: implementação original ausente. Stubs para permitir o build.

export type PartnerClient = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  planName?: string | null;
  planPrice?: number | string | null;
  vendorStatus: string;
  systemOrigin?: string | null;
  invoiceStatus?: string | null;
  invoiceDueDate?: string | Date | null;
  daysRemainingOrOverdue?: number | null;
  paymentUrl?: string | null;
  frontCommission?: number | null;
  recurringCommission?: number | null;
  [key: string]: any;
};

export type PartnerClientsStats = {
  totalClients: number;
  totalPaid: number;
  totalTrial: number;
  totalOverdue: number;
  totalBlocked: number;
  monthlyRecurringEarned: number;
  countNoeFlow: number;
  countNoePage: number;
  countBioSite: number;
  countMineApp: number;
};

export type PartnerSupportConfig = {
  whatsappNumber?: string;
  consultantName?: string;
  welcomeMessage?: string;
  [key: string]: any;
};

const emptyStats: PartnerClientsStats = {
  totalClients: 0, totalPaid: 0, totalTrial: 0, totalOverdue: 0, totalBlocked: 0,
  monthlyRecurringEarned: 0, countNoeFlow: 0, countNoePage: 0, countBioSite: 0, countMineApp: 0,
};

export async function getPartnerClientsAction(_partnerUserId: string, _refCode?: string): Promise<{
  success: boolean; clients?: PartnerClient[]; stats?: PartnerClientsStats; error?: string;
}> {
  return { success: true, clients: [], stats: emptyStats };
}

export async function togglePartnerClientBlockAction(_clientId: string, currentStatus: string, _refCode?: string): Promise<{
  success: boolean; newStatus?: string; error?: string;
}> {
  return { success: false, newStatus: currentStatus, error: "Função indisponível" };
}

export async function createTestPartnerClientAction(_partnerUserId: string, _refCode?: string, _type?: string): Promise<{
  success: boolean; error?: string;
}> {
  return { success: false, error: "Função indisponível" };
}

export async function getPartnerSupportConfigAction(_partnerUserId: string, _refCode?: string): Promise<{
  success: boolean; config?: PartnerSupportConfig | null; error?: string;
}> {
  return { success: true, config: null };
}

export async function savePartnerSupportConfigAction(_data: Record<string, any>): Promise<{
  success: boolean; error?: string;
}> {
  return { success: false, error: "Função indisponível" };
}

export async function getClientPartnerSupportWidgetDataAction(): Promise<{
  showWidget: boolean; whatsappNumber?: string; consultantName?: string; welcomeMessage?: string;
} | null> {
  return { showWidget: false };
}
