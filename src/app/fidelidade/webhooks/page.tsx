import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import { FidelityWebhooksClient } from "./FidelityWebhooksClient";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const prisma = new PrismaClient();

export default async function FidelityWebhooksPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect("/auth/login");
  }

  const vendorId = (session.user as any).vendorId;
  
  const bioSite = await prisma.bioSite.findFirst({
    where: { vendorId },
    include: {
      loyaltyProgram: {
        include: {
          webhooks: true,
        }
      }
    }
  });

  if (!bioSite || !bioSite.loyaltyProgram) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white p-6">
        <div className="max-w-4xl mx-auto text-center mt-20">
          <h1 className="text-2xl font-black mb-4">Ative o Clube de Fidelidade no seu Link na Bio primeiro.</h1>
          <Link href="/admin/linknabio/config" className="text-violet-400 hover:underline">Voltar</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 pb-24 lg:pb-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link href="/admin/linknabio/config" className="inline-flex items-center text-zinc-400 hover:text-white transition-colors mb-4 text-sm font-bold">
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar para Configurações
          </Link>
          <h1 className="text-3xl font-black mb-2">Webhooks de Fidelidade</h1>
          <p className="text-zinc-400 text-sm">Dispare integrações externas sempre que seu cliente interagir com o Clube de Fidelidade.</p>
        </div>
        
        <FidelityWebhooksClient 
          loyaltyProgramId={bioSite.loyaltyProgram.id} 
          initialWebhooks={bioSite.loyaltyProgram.webhooks} 
        />
      </div>
    </div>
  );
}
