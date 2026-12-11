"use server";

// TODO: implementação original ausente. Stubs.

export type PartnerTrainingItem = { id: string; title: string; url?: string; [key: string]: any };
export type PartnerPromoMaterialItem = { id: string; title: string; url?: string; type?: string; [key: string]: any };

export async function getTeamAffiliateHubDataAction(..._args: any[]): Promise<any> {
  return { success: false, error: "Função indisponível" };
}

export async function saveSharedPlanAffiliateConfigAction(..._args: any[]): Promise<any> {
  return { success: false, error: "Função indisponível" };
}

export async function getPartnerResourcesAction(..._args: any[]): Promise<any> {
  return { success: true, trainings: [], promoMaterials: [] };
}

export async function savePartnerResourcesAction(..._args: any[]): Promise<any> {
  return { success: false, error: "Função indisponível" };
}
