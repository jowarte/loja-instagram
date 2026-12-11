"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { LandingBlock } from "@/lib/bioflow/landingPageTypes";

interface ExtraBlocksEditorProps {
  block: LandingBlock;
  data: any;
  onChange: (key: string, value: any) => void;
}

export const EXTRA_BLOCK_TYPES = [
  "testimonials",
  "countdown",
  "leadForm",
  "whatsappFloat",
  "columns",
  "beforeAfter",
  "logos",
  "statsCounter",
  "timeline",
  "comparisonTable",
  "guarantee",
];

const inputCls =
  "w-full bg-white text-zinc-900 border border-zinc-300 rounded-xl px-3 py-2 text-xs font-medium focus:border-violet-500 focus:outline-none shadow-sm";
const labelCls = "block text-xs font-bold text-zinc-700 mb-1";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="text-[11px] text-zinc-400 mt-1">{hint}</p>}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200 bg-zinc-50 cursor-pointer">
      <span className="text-xs font-bold text-zinc-700">{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-violet-600" />
    </label>
  );
}

function ThemeField({ data, onChange }: { data: any; onChange: (k: string, v: any) => void }) {
  return (
    <Field label="Tema do bloco">
      <select value={data.theme || "light"} onChange={(e) => onChange("theme", e.target.value)} className={inputCls}>
        <option value="light">Claro</option>
        <option value="dark">Escuro</option>
      </select>
    </Field>
  );
}

function ListItemCard({ index, onRemove, children }: { index: number; onRemove: () => void; children: React.ReactNode }) {
  return (
    <div className="p-3 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500">Item {index + 1}</span>
        <button type="button" onClick={onRemove} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" title="Remover">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {children}
    </div>
  );
}

export function ExtraBlocksEditor({ block, data, onChange }: ExtraBlocksEditorProps) {
  // ─────────────── DEPOIMENTOS ───────────────
  if (block.type === "testimonials") {
    const items: any[] = data.items || [];
    const setItem = (i: number, patch: any) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      onChange("items", next);
    };
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <p className="text-[11px] text-zinc-400">💡 Os textos também podem ser editados clicando direto na página.</p>
        {items.map((it, i) => (
          <ListItemCard key={i} index={i} onRemove={() => onChange("items", items.filter((_, x) => x !== i))}>
            <input className={inputCls} placeholder="Nome" value={it.name || ""} onChange={(e) => setItem(i, { name: e.target.value })} />
            <input className={inputCls} placeholder="Cargo / Cidade" value={it.role || ""} onChange={(e) => setItem(i, { role: e.target.value })} />
            <textarea rows={3} className={`${inputCls} resize-none`} placeholder="Depoimento" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} />
            <input className={inputCls} placeholder="URL da foto (opcional)" value={it.avatarUrl || ""} onChange={(e) => setItem(i, { avatarUrl: e.target.value })} />
            <select className={inputCls} value={it.rating ?? 5} onChange={(e) => setItem(i, { rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{"★".repeat(n)} ({n} estrelas)</option>
              ))}
            </select>
          </ListItemCard>
        ))}
        <button
          type="button"
          onClick={() => onChange("items", [...items, { name: "Nome do Cliente", role: "", text: "Depoimento...", rating: 5 }])}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Adicionar depoimento
        </button>
      </div>
    );
  }

  // ─────────────── CONTADOR REGRESSIVO ───────────────
  if (block.type === "countdown") {
    const mode = data.mode || "evergreen";
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <Field label="Tipo de contador">
          <select value={mode} onChange={(e) => onChange("mode", e.target.value)} className={inputCls}>
            <option value="evergreen">Individual por visitante (recomeça para cada pessoa)</option>
            <option value="fixed">Data e hora fixas (para todos)</option>
          </select>
        </Field>

        {mode === "fixed" ? (
          <Field label="Termina em" hint="Se ficar vazio, a prévia usa 24h a partir de agora.">
            <input type="datetime-local" className={inputCls} value={data.targetDate || ""} onChange={(e) => onChange("targetDate", e.target.value)} />
          </Field>
        ) : (
          <Field label="Duração para cada visitante (minutos)">
            <input
              type="number"
              min={1}
              className={inputCls}
              value={data.evergreenMinutes ?? 15}
              onChange={(e) => onChange("evergreenMinutes", Number(e.target.value))}
            />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Texto do botão">
            <input className={inputCls} value={data.buttonText || ""} onChange={(e) => onChange("buttonText", e.target.value)} />
          </Field>
          <Field label="Link do botão">
            <input className={inputCls} value={data.buttonUrl || ""} onChange={(e) => onChange("buttonUrl", e.target.value)} placeholder="#planos ou https://..." />
          </Field>
        </div>

        <Field label="Mensagem quando o tempo acabar">
          <textarea rows={2} className={`${inputCls} resize-none`} value={data.expiredText || ""} onChange={(e) => onChange("expiredText", e.target.value)} />
        </Field>
      </div>
    );
  }

  // ─────────────── FORMULÁRIO DE CAPTURA ───────────────
  if (block.type === "leadForm") {
    const mode = data.submitMode || "whatsapp";
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <Field label="O que acontece quando a pessoa envia?">
          <select value={mode} onChange={(e) => onChange("submitMode", e.target.value)} className={inputCls}>
            <option value="whatsapp">Abrir WhatsApp com os dados preenchidos</option>
            <option value="webhook">Enviar para um Webhook (Zapier, Make, n8n...)</option>
            <option value="both">Os dois: Webhook + WhatsApp</option>
          </select>
        </Field>

        {(mode === "whatsapp" || mode === "both") && (
          <Field label="Número do WhatsApp que recebe" hint="Com DDI e DDD, só números. Ex: 5511999999999">
            <input className={inputCls} value={data.whatsappNumber || ""} onChange={(e) => onChange("whatsappNumber", e.target.value)} placeholder="5511999999999" />
          </Field>
        )}

        {(mode === "webhook" || mode === "both") && (
          <Field label="URL do Webhook" hint="Recebe: name, phone, email, message, page, ref, plan, src, createdAt.">
            <input className={inputCls} value={data.webhookUrl || ""} onChange={(e) => onChange("webhookUrl", e.target.value)} placeholder="https://hooks.zapier.com/..." />
          </Field>
        )}

        <Field label="Mensagem de sucesso">
          <input className={inputCls} value={data.successMessage || ""} onChange={(e) => onChange("successMessage", e.target.value)} />
        </Field>

        <Toggle label="Pedir e-mail" checked={data.showEmail !== false} onChange={(v) => onChange("showEmail", v)} />
        <Toggle label="Mostrar campo de mensagem" checked={!!data.showMessage} onChange={(v) => onChange("showMessage", v)} />
      </div>
    );
  }

  // ─────────────── WHATSAPP FLUTUANTE ───────────────
  if (block.type === "whatsappFloat") {
    return (
      <div className="space-y-4">
        <Field label="Número do WhatsApp" hint="Com DDI e DDD, só números. Ex: 5511999999999">
          <input className={inputCls} value={data.phone || ""} onChange={(e) => onChange("phone", e.target.value)} placeholder="5511999999999" />
        </Field>
        <Field label="Mensagem pré-pronta">
          <textarea rows={3} className={`${inputCls} resize-none`} value={data.message || ""} onChange={(e) => onChange("message", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Texto do botão">
            <input className={inputCls} value={data.label || ""} onChange={(e) => onChange("label", e.target.value)} />
          </Field>
          <Field label="Posição">
            <select className={inputCls} value={data.position || "right"} onChange={(e) => onChange("position", e.target.value)}>
              <option value="right">Canto direito</option>
              <option value="left">Canto esquerdo</option>
            </select>
          </Field>
        </div>
        <Field label="Cor do botão">
          <input type="color" className="w-full h-10 rounded-xl border border-zinc-300 cursor-pointer" value={data.color || "#25D366"} onChange={(e) => onChange("color", e.target.value)} />
        </Field>
        <Toggle label="Mostrar texto ao lado do ícone" checked={data.showLabel !== false} onChange={(v) => onChange("showLabel", v)} />
        <Toggle label="Efeito pulsante" checked={data.pulse !== false} onChange={(v) => onChange("pulse", v)} />
        <Toggle label="Enviar o código de indicação (?ref=) na mensagem" checked={data.appendRef !== false} onChange={(v) => onChange("appendRef", v)} />
      </div>
    );
  }

  // ─────────────── COLUNAS ───────────────
  if (block.type === "columns") {
    const items: any[] = data.items || [];
    const setItem = (i: number, patch: any) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      onChange("items", next);
    };
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <ThemeField data={data} onChange={onChange} />
          <Field label="Quantidade de colunas">
            <select className={inputCls} value={data.columns || 3} onChange={(e) => onChange("columns", Number(e.target.value))}>
              <option value={2}>2 colunas</option>
              <option value={3}>3 colunas</option>
              <option value={4}>4 colunas</option>
            </select>
          </Field>
        </div>
        {items.map((it, i) => (
          <ListItemCard key={i} index={i} onRemove={() => onChange("items", items.filter((_, x) => x !== i))}>
            <div className="grid grid-cols-4 gap-2">
              <input className={`${inputCls} text-center`} placeholder="😀" value={it.icon || ""} onChange={(e) => setItem(i, { icon: e.target.value })} />
              <input className={`${inputCls} col-span-3`} placeholder="Título" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} />
            </div>
            <textarea rows={2} className={`${inputCls} resize-none`} placeholder="Texto" value={it.text || ""} onChange={(e) => setItem(i, { text: e.target.value })} />
            <input className={inputCls} placeholder="URL da imagem (opcional, substitui o emoji)" value={it.imageUrl || ""} onChange={(e) => setItem(i, { imageUrl: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <input className={inputCls} placeholder="Texto do botão (opcional)" value={it.buttonText || ""} onChange={(e) => setItem(i, { buttonText: e.target.value })} />
              <input className={inputCls} placeholder="Link do botão" value={it.buttonUrl || ""} onChange={(e) => setItem(i, { buttonUrl: e.target.value })} />
            </div>
          </ListItemCard>
        ))}
        <button
          type="button"
          onClick={() => onChange("items", [...items, { icon: "⭐", title: "Novo item", text: "Descreva este item." }])}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Adicionar coluna
        </button>
      </div>
    );
  }

  // ─────────────── ANTES × DEPOIS ───────────────
  if (block.type === "beforeAfter") {
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Rótulo Antes">
            <input className={inputCls} value={data.beforeLabel || ""} onChange={(e) => onChange("beforeLabel", e.target.value)} />
          </Field>
          <Field label="Rótulo Depois">
            <input className={inputCls} value={data.afterLabel || ""} onChange={(e) => onChange("afterLabel", e.target.value)} />
          </Field>
        </div>
        <Field label="URL Foto Antes (opcional)" hint="Se preencher Antes e Depois, exibe um comparador deslizante.">
          <input className={inputCls} placeholder="https://..." value={data.beforeImageUrl || ""} onChange={(e) => onChange("beforeImageUrl", e.target.value)} />
        </Field>
        <Field label="URL Foto Depois (opcional)">
          <input className={inputCls} placeholder="https://..." value={data.afterImageUrl || ""} onChange={(e) => onChange("afterImageUrl", e.target.value)} />
        </Field>
        <p className="text-[11px] text-zinc-400">💡 Clique direto nos itens da lista na página para editar, adicionar ou remover pontos.</p>
      </div>
    );
  }

  // ─────────────── LOGOS DE CLIENTES ───────────────
  if (block.type === "logos") {
    const items: any[] = data.items || [];
    const setItem = (i: number, patch: any) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      onChange("items", next);
    };
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        {items.map((it, i) => (
          <ListItemCard key={i} index={i} onRemove={() => onChange("items", items.filter((_, x) => x !== i))}>
            <input className={inputCls} placeholder="Nome da Marca / Cliente" value={it.name || ""} onChange={(e) => setItem(i, { name: e.target.value })} />
            <input className={inputCls} placeholder="Segmento (ex: Barbearia)" value={it.tag || ""} onChange={(e) => setItem(i, { tag: e.target.value })} />
            <input className={inputCls} placeholder="URL da Logo (opcional)" value={it.logoUrl || ""} onChange={(e) => setItem(i, { logoUrl: e.target.value })} />
          </ListItemCard>
        ))}
        <button
          type="button"
          onClick={() => onChange("items", [...items, { name: "Nova Marca", tag: "Parceiro" }])}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Adicionar logo
        </button>
      </div>
    );
  }

  // ─────────────── NÚMEROS / MÉTRICAS ───────────────
  if (block.type === "statsCounter") {
    const items: any[] = data.items || [];
    const setItem = (i: number, patch: any) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      onChange("items", next);
    };
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        {items.map((it, i) => (
          <ListItemCard key={i} index={i} onRemove={() => onChange("items", items.filter((_, x) => x !== i))}>
            <input className={inputCls} placeholder="Número (ex: +10.000)" value={it.value || ""} onChange={(e) => setItem(i, { value: e.target.value })} />
            <input className={inputCls} placeholder="Título (ex: Clientes Atendidos)" value={it.label || ""} onChange={(e) => setItem(i, { label: e.target.value })} />
            <input className={inputCls} placeholder="Subtítulo (opcional)" value={it.sublabel || ""} onChange={(e) => setItem(i, { sublabel: e.target.value })} />
          </ListItemCard>
        ))}
        <button
          type="button"
          onClick={() => onChange("items", [...items, { value: "+100%", label: "Nova Métrica", sublabel: "Detalhe" }])}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Adicionar número
        </button>
      </div>
    );
  }

  // ─────────────── LINHA DO TEMPO ───────────────
  if (block.type === "timeline") {
    const items: any[] = data.items || [];
    const setItem = (i: number, patch: any) => {
      const next = [...items];
      next[i] = { ...next[i], ...patch };
      onChange("items", next);
    };
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        {items.map((it, i) => (
          <ListItemCard key={i} index={i} onRemove={() => onChange("items", items.filter((_, x) => x !== i))}>
            <input className={inputCls} placeholder="Etapa (ex: PASSO 1)" value={it.step || ""} onChange={(e) => setItem(i, { step: e.target.value })} />
            <input className={inputCls} placeholder="Título da etapa" value={it.title || ""} onChange={(e) => setItem(i, { title: e.target.value })} />
            <textarea rows={2} className={`${inputCls} resize-none`} placeholder="Descrição" value={it.desc || ""} onChange={(e) => setItem(i, { desc: e.target.value })} />
          </ListItemCard>
        ))}
        <button
          type="button"
          onClick={() => onChange("items", [...items, { step: `PASSO ${items.length + 1}`, title: "Nova etapa", desc: "Descrição da etapa." }])}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Adicionar etapa
        </button>
      </div>
    );
  }

  // ─────────────── TABELA COMPARATIVA ───────────────
  if (block.type === "comparisonTable") {
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Coluna 1 (Você)">
            <input className={inputCls} value={data.usLabel || ""} onChange={(e) => onChange("usLabel", e.target.value)} />
          </Field>
          <Field label="Coluna 2 (Outros)">
            <input className={inputCls} value={data.themLabel || ""} onChange={(e) => onChange("themLabel", e.target.value)} />
          </Field>
        </div>
        <p className="text-[11px] text-zinc-400">💡 Clique direto nos ícones ✓ e ✕ na tabela para alternar, ou edite os nomes das linhas na página.</p>
      </div>
    );
  }

  // ─────────────── GARANTIA / SELO ───────────────
  if (block.type === "guarantee") {
    return (
      <div className="space-y-4">
        <ThemeField data={data} onChange={onChange} />
        <Field label="Dias de Garantia (ex: 7, 15, 30)">
          <input
            type="number"
            min={1}
            className={inputCls}
            value={data.days ?? 7}
            onChange={(e) => onChange("days", Number(e.target.value))}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Texto do botão">
            <input className={inputCls} value={data.buttonText || ""} onChange={(e) => onChange("buttonText", e.target.value)} />
          </Field>
          <Field label="Link do botão">
            <input className={inputCls} value={data.buttonUrl || ""} onChange={(e) => onChange("buttonUrl", e.target.value)} placeholder="#planos" />
          </Field>
        </div>
      </div>
    );
  }

  return null;
}

