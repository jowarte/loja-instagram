"use server";

// TODO: implementação original ausente. Stubs.
const unavailable = { success: false, error: "Função indisponível" };

export async function getPartnerFunnelsByAdminAction(..._args: any[]): Promise<any> {
  return { success: true, funnels: [] };
}
export async function getMyPartnerFunnelsAction(..._args: any[]): Promise<any> {
  return { success: true, funnels: [] };
}
export async function createPartnerFunnelAction(..._args: any[]): Promise<any> {
  return unavailable;
}
export async function updatePartnerFunnelAction(..._args: any[]): Promise<any> {
  return unavailable;
}
export async function deletePartnerFunnelAction(..._args: any[]): Promise<any> {
  return unavailable;
}
export async function attachFunnelToNoePageAction(..._args: any[]): Promise<any> {
  return unavailable;
}
export async function getPartnerBotFlowStatusAction(..._args: any[]): Promise<any> {
  return { success: true, exists: false };
}
export async function syncMyPartnerBotFlowAction(..._args: any[]): Promise<any> {
  return unavailable;
}
