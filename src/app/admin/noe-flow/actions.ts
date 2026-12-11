"use server";

// TODO: implementação original ausente. Stubs para permitir o build (nenhum anúncio é exibido).
export async function getActiveAdForPlacementAction(_placement: string): Promise<any | null> {
  return null;
}

export async function recordAdImpressionAction(_adId: string) {
  return { success: true };
}

export async function recordAdClickAction(_adId: string) {
  return { success: true };
}
