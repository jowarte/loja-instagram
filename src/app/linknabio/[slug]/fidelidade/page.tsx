import { getFidelityProgramPublicAction } from "@/fidelidade/actions";
import FidelidadeClient from "@/fidelidade/components/FidelidadeClient";
import { Zap } from "lucide-react";

export default async function FidelidadePage(props: { params: Promise<{ slug: string }> | { slug: string } }) {
  const resolvedParams = await Promise.resolve(props.params);
  const slug = resolvedParams?.slug;
  
  const res = await getFidelityProgramPublicAction(slug);
  
  if (!res.success || !res.program) {
    const isExpired = (res as any)?.isExpired;
    const upgradeUrl = (res as any)?.upgradeUrl || "/linknabio/pg";

    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="bg-zinc-900/90 border border-amber-500/20 p-8 rounded-3xl max-w-md shadow-2xl space-y-4 backdrop-blur-sm">
          <div className="w-14 h-14 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20 shadow-inner">
            <Zap className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black tracking-tight">
            {isExpired ? "Clube de Fidelidade Suspenso / Fatura Vencida" : "Clube de Fidelidade Indisponível"}
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed font-medium">
            {isExpired
              ? "Este programa de fidelidade está temporariamente suspenso devido à mensalidade pendente. Faça a renovação da sua assinatura para reativá-lo."
              : (res.error || "Este programa de fidelidade não está disponível no momento.")}
          </p>
          {isExpired && (
            <a
              href={upgradeUrl}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-violet-500/20 border border-violet-400/20"
            >
              Pagar Fatura / Renovar
            </a>
          )}
        </div>
      </div>
    );
  }

  return <FidelidadeClient program={res.program} />;
}

