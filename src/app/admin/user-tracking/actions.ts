"use server";

import prisma from "@/lib/prisma";

export async function logUserActivityAction(data: {
  vendorId: string;
  userId?: string | null;
  email: string;
  action: string;
  feature?: string | null;
  metadata?: string | Record<string, unknown> | null;
}) {
  try {
    if (!data?.vendorId || !data?.email) return { success: false };
    await prisma.userActivityLog.create({
      data: {
        vendorId: data.vendorId,
        userId: data.userId ?? null,
        email: data.email,
        action: data.action || "PAGE_VIEW",
        feature: data.feature ?? null,
        metadata: typeof data.metadata === "string" ? data.metadata : data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });
    return { success: true };
  } catch {
    return { success: false };
  }
}
