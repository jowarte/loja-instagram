import React from "react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";
import prisma from "@/lib/prisma";
import { FidelityPageClient } from "./FidelityPageClient";

export default async function standaloneFidelityPage() {
  const session = await getServerSession(authOptions);

  let vendorId = session?.user?.vendorId;

  if (!vendorId) {
    const firstVendor = await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } });
    vendorId = firstVendor?.id;
  }

  if (!vendorId) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
        <div className="bg-white text-zinc-500 p-8 rounded-3xl border border-zinc-200 text-center text-sm shadow-md max-w-sm">
          Acesso não autorizado ou sessão expirada. Por favor, faça login novamente.
        </div>
      </div>
    );
  }

  // Fetch all sites belonging to the user's vendor
  let sites = await prisma.bioSite.findMany({
    where: { vendorId },
    select: {
      id: true,
      businessName: true,
      slug: true,
    },
    orderBy: { createdAt: "asc" },
  });

  // Fallback to first vendor or any existing bioSite if vendorId mismatch occurred
  if (sites.length === 0) {
    const firstVendor = await prisma.vendor.findFirst({ orderBy: { createdAt: "asc" } });
    if (firstVendor && firstVendor.id !== vendorId) {
      sites = await prisma.bioSite.findMany({
        where: { vendorId: firstVendor.id },
        select: {
          id: true,
          businessName: true,
          slug: true,
        },
        orderBy: { createdAt: "asc" },
      });
    }
  }

  if (sites.length === 0) {
    sites = await prisma.bioSite.findMany({
      select: {
        id: true,
        businessName: true,
        slug: true,
      },
      orderBy: { createdAt: "asc" },
      take: 10,
    });
  }

  return <FidelityPageClient sites={sites} />;
}


