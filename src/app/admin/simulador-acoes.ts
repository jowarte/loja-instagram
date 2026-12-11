"use server";

import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

const COOKIE = "admin_simulated_plan_id";

export async function iniciarSimulacao(planId: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE, planId, { path: "/", httpOnly: true, sameSite: "lax" });
}

export async function encerrarSimulacao() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE);
}

export async function getPlanosSimulacao(): Promise<{ id: string; title: string }[]> {
  try {
    return await prisma.plan.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } });
  } catch {
    return [];
  }
}
