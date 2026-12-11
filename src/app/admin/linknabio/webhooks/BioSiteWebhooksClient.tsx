"use client";

import React, { useState, useTransition } from "react";
import { Plus, Trash2, Webhook, CheckCircle2, Play, Pause, Loader2, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createBioSiteWebhook, deleteBioSiteWebhook, toggleBioSiteWebhook, updateBioSiteWebhook } from "../webhook-actions";

export function BioSiteWebhooksClient({ bioSiteId, initialWebhooks }: { bioSiteId: string, initialWebhooks: any[] }) {
  const [webhooks, setWebhooks] = useState(initialWebhooks);
  const [isAdding, setIsAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [newUrl, setNewUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(["NEW_VISIT", "NEW_APPOINTMENT", "NEW_CONTACT", "FORM_SUBMISSION"]);
  const [isPending, startTransition] = useTransition();

  const allEvents = [
    { id: "NEW_VISIT", label: "Nova Visita" },
    { id: "NEW_APPOINTMENT", label: "Novo Agendamento" },
    { id: "NEW_CONTACT", label: "Novo Lead/Contato" },
    { id: "FORM_SUBMISSION", label: "Envio de Formulário" }
  ];

  const handleToggleEvent = (eventId: string) => {
    setSelectedEvents(prev => 
      prev.includes(eventId) ? prev.filter(e => e !== eventId) : [...prev, eventId]
    );
  };

  const handleSaveWebhook = () => {
    if (!newUrl) return;
    
    startTransition(async () => {
      if (editId) {
        const res = await updateBioSiteWebhook(editId, newUrl, selectedEvents);
        if (res.success && res.webhook) {
          setWebhooks(webhooks.map(w => w.id === editId ? res.webhook : w));
          setIsAdding(false);
          setEditId(null);
          setNewUrl("");
        } else {
          alert("Erro ao salvar webhook: " + (res.error || "Desconhecido"));
        }
      } else {
        const res = await createBioSiteWebhook(bioSiteId, newUrl, selectedEvents);
        if (res.success && res.webhook) {
          setWebhooks([res.webhook, ...webhooks]);
          setIsAdding(false);
          setNewUrl("");
        } else {
          alert("Erro ao criar webhook: " + (res.error || "Desconhecido"));
        }
      }
    });
  };

  const handleEdit = (webhook: any) => {
    let eventsArr = [];
    try { eventsArr = JSON.parse(webhook.events); } catch(e) {}
    setNewUrl(webhook.url);
    setSelectedEvents(eventsArr);
    setEditId(webhook.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteBioSiteWebhook(id);
      if (res.success) {
        setWebhooks(webhooks.filter(w => w.id !== id));
      }
    });
  };

  const handleToggleActive = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const res = await toggleBioSiteWebhook(id, !currentStatus);
      if (res.success) {
        setWebhooks(webhooks.map(w => w.id === id ? { ...w, isActive: !currentStatus } : w));
      }
    });
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
            <Webhook className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Integrações do Mini Site</h2>
            <p className="text-sm text-zinc-400">Envie dados de visitas e agendamentos para outras ferramentas.</p>
          </div>
        </div>
        <button 
          onClick={() => {
            setEditId(null);
            setNewUrl("");
            setSelectedEvents(["NEW_VISIT", "NEW_APPOINTMENT", "NEW_CONTACT", "FORM_SUBMISSION"]);
            setIsAdding(!isAdding);
          }}
          className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-zinc-950 px-4 py-2 rounded-xl font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Webhook
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden"
          >
            <div className="bg-zinc-950 p-5 rounded-2xl border border-yellow-500/30 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">URL do Webhook (POST)</label>
                <input 
                  type="url"
                  placeholder="https://sua-automacao.com/webhook/..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Eventos que disparam o webhook</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {allEvents.map(event => (
                    <div 
                      key={event.id}
                      onClick={() => handleToggleEvent(event.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        selectedEvents.includes(event.id) 
                          ? "bg-yellow-500/10 border-yellow-500/50 text-white" 
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${selectedEvents.includes(event.id) ? "bg-yellow-500" : "bg-zinc-800"}`}>
                        {selectedEvents.includes(event.id) && <CheckCircle2 className="w-3.5 h-3.5 text-zinc-950" />}
                      </div>
                      <span className="text-sm font-medium">{event.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  onClick={() => {
                    setIsAdding(false);
                    setEditId(null);
                  }}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white font-bold transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveWebhook}
                  disabled={isPending}
                  className="px-6 py-2 bg-yellow-500 hover:bg-yellow-400 text-zinc-950 rounded-xl font-black transition-colors shadow-lg shadow-yellow-500/20 disabled:opacity-50"
                >
                  {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (editId ? "Salvar Alterações" : "Salvar Webhook")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {webhooks.length === 0 && !isAdding ? (
          <div className="text-center py-12 border border-dashed border-zinc-800 rounded-2xl">
            <Webhook className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 font-medium">Nenhum webhook configurado para o Mini Site.</p>
          </div>
        ) : (
          webhooks.map((webhook) => {
            let eventsArr = [];
            try { eventsArr = JSON.parse(webhook.events); } catch(e) {}
            
            return (
              <div key={webhook.id} className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border transition-all ${webhook.isActive ? 'bg-zinc-900/80 border-zinc-800' : 'bg-zinc-900/30 border-zinc-800/50 opacity-75'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${webhook.isActive ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]' : 'bg-zinc-600'}`} />
                    <span className="font-mono text-sm text-zinc-300 truncate">{webhook.url}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {eventsArr.map((ev: string) => {
                      const evtObj = allEvents.find(e => e.id === ev);
                      return (
                        <span key={ev} className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md bg-zinc-800 text-zinc-400">
                          {evtObj?.label || ev}
                        </span>
                      );
                    })}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => handleToggleActive(webhook.id, webhook.isActive)}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    title={webhook.isActive ? "Pausar" : "Ativar"}
                  >
                    {webhook.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400" />}
                  </button>
                  <button 
                    onClick={() => handleEdit(webhook)}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(webhook.id)}
                    className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
