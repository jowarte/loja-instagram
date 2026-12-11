"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { FidelityAdminPanel } from "@/fidelidade/components/FidelityAdminPanel";

interface BioSiteSummary {
  id: string;
  businessName: string | null;
  slug: string;
}

interface FidelityPageClientProps {
  sites: BioSiteSummary[];
}

export function FidelityPageClient({ sites }: FidelityPageClientProps) {
  const [selectedSiteId, setSelectedSiteId] = useState<string>(sites[0]?.id || "");

  if (sites.length === 0) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
        <div className="bg-white text-zinc-500 p-8 rounded-3xl border border-zinc-200 text-center text-sm shadow-md max-w-sm">
          Nenhum Mini-site cadastrado ainda. Crie um Mini-site para configurar o programa de fidelidade.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-6xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Link
            href="/admin/linknabio"
            className="inline-flex items-center gap-2 text-zinc-600 hover:text-zinc-950 font-bold text-xs bg-white border border-zinc-200 hover:border-zinc-300 px-4 py-2.5 rounded-xl transition-all shadow-sm self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos Mini-sites
          </Link>

          {/* Selector Dropdown if there are multiple sites */}
          {sites.length > 1 && (
            <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-3 py-1.5 shadow-sm">
              <LayoutGrid className="w-4 h-4 text-violet-500" />
              <span className="text-xs font-bold text-zinc-500">Site Ativo:</span>
              <select
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value)}
                className="bg-transparent border-0 text-xs text-zinc-800 outline-none font-black cursor-pointer pr-4"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName || s.slug}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm">
          <FidelityAdminPanel key={selectedSiteId} bioSiteId={selectedSiteId} />
        </div>
      </div>
    </div>
  );
}
