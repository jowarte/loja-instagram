"use client";

import { useState, useEffect } from "react";
import { SlidersHorizontal, Save, Check, Eye, ExternalLink } from "lucide-react";

export function UserPanelVisibilityCard() {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [config, setConfig] = useState({
    showFidelityCard: true,
    showPwaBanner: true,
    showCreateButton: true,
    showStats: true,
    showDeleteButton: true,
    showBookingsTab: true,
    showFlowTriggerTab: true,
  });

  useEffect(() => {
    fetch("/api/admin/panel-visibility")
      .then((r) => r.json())
      .then((d) => setConfig((prev) => ({ ...prev, ...d })))
      .catch(() => {});
  }, []);

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/panel-visibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1800);
      }
    } finally {
      setLoading(false);
    }
  }

  const items: Array<{ key: keyof typeof config; label: string }> = [
    { key: "showFidelityCard", label: "Clube de Fidelidade" },
    { key: "showPwaBanner", label: "Banner Baixar App (PWA)" },
    { key: "showCreateButton", label: "Botão Criar Novo Mini-site" },
    { key: "showStats", label: "Estatísticas (Visitas / Agenda)" },
    { key: "showDeleteButton", label: "Botão Excluir Mini-site" },
    { key: "showBookingsTab", label: "Aba Agenda / Agendamentos" },
    { key: "showFlowTriggerTab", label: "Aba Disparar Fluxo" },
  ];

  return (
    <div className="bg-zinc-900/50 border border-amber-500/30 hover:border-amber-400/50 rounded-3xl p-6 transition-all h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
          <SlidersHorizontal className="w-6 h-6 text-amber-400" />
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
          Painel Usuário
        </span>
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Visibilidade do Painel</h2>
      <p className="text-sm text-zinc-400 mb-4">
        Marque o que pode ou não aparecer no painel do usuário.
      </p>

      <div className="space-y-2 mb-5 flex-1">
        {items.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-950/70 border border-zinc-800 cursor-pointer hover:border-zinc-700"
          >
            <span className="text-xs font-bold text-zinc-200">{item.label}</span>
            <input
              type="checkbox"
              checked={config[item.key]}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
              }
              className="w-4 h-4 accent-amber-500"
            />
          </label>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-auto">
        <button
          type="button"
          disabled={loading}
          onClick={handleSave}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all disabled:opacity-50"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{saved ? "Salvo!" : loading ? "Salvando..." : "Salvar"}</span>
        </button>
        <a
          href="/?previewUser=1"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-amber-300 text-xs font-bold transition-all"
          title="Ver como usuário cadastrado pela página de vendas"
        >
          <Eye className="w-4 h-4" />
          <span>Ver</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
