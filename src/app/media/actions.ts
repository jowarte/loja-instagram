"use server";

import prisma from "@/lib/prisma";

// TODO: implementação original ausente. Versão simplificada.
export async function getMediasAction(..._args: any[]): Promise<any[]> {
  try {
    return await (prisma as any).media.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  } catch {
    return [];
  }
}
