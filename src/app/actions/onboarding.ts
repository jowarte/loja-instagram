"use server";

// TODO: implementação original ausente. Stub: onboarding considerado concluído (wizard não aparece).
export async function getOnboardingStatusAction(): Promise<any> {
  return { completed: true, isDismissed: true };
}

export async function dismissOnboardingAction() {
  return { success: true };
}
