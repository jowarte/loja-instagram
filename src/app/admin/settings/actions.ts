"use server";

import prisma from "@/lib/prisma";

export async function getGlobalSettingsAction(): Promise<Record<string, string>> {
  try {
    const rows = await prisma.globalSetting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
}

export async function saveGlobalSettingsAction(settings: Record<string, string>) {
  for (const [key, value] of Object.entries(settings || {})) {
    await prisma.globalSetting.upsert({
      where: { key },
      update: { value: String(value ?? "") },
      create: { key, value: String(value ?? "") },
    });
  }
  return { success: true };
}
