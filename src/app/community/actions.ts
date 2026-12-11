"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function getPollsAction(): Promise<any[]> {
  try {
    return await prisma.poll.findMany({ orderBy: { createdAt: "desc" } });
  } catch {
    return [];
  }
}

export async function submitVoteAction(pollId: string, option: string) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id || session?.user?.email || "anonymous";
  await prisma.pollVote.create({ data: { pollId, userId, option } });
  return { success: true };
}

export async function submitSuggestionAction(name: string | null | undefined, content: string) {
  await prisma.suggestion.create({ data: { name: name || "Anônimo", content } });
  return { success: true };
}
