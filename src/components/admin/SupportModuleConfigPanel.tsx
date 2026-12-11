"use client";

import React, { useState, useEffect } from "react";
import { 
  Headphones, 
  MessageSquare, 
  Smartphone, 
  Bot, 
  Sparkles, 
  Save, 
  RefreshCw, 
  CheckCircle2,
  Globe,
  Link2,
  Zap,
  HelpCircle,
  Users,
  GraduationCap,
  Plus,
  Trash2,
  ListFilter,
  Cpu,
  Layers
} from "lucide-react";
import { getGlobalSettingsAction, saveGlobalSettingsAction } from "@/app/admin/settings/actions";

interface ManualOption {
  id: string;
  label: string;
  answer: string;
}

interface ModuleDef {
  key: string;
  label: string;
  icon: React.ElementType;
  color: string;
  defaultMsg: string;
}

const MODULES: ModuleDef[] = [
  {
    key: "global",
    label: "Geral (Login & Cadastro)",
    icon: Globe,
    color: "text-indigo-400 border-indigo-500/30 bg-indigo-500/10",
    defaultMsg: "Olá! Preciso de ajuda com a plataforma.",
  },
  {
    key: "biosite",
    label: "Criador de Bio Sites",
    icon: Link2,
    color: "text-purple-400 border-purple-500/30 bg-purple-500/10",
    defaultMsg: "Olá! Preciso de suporte referente ao Criador de Bio Sites.",
  },
  {
    key: "biosite_funnel",
    label: "Funil Onboarding (/biosite/criar)",
    icon: Sparkles,
    color: "text-pink-400 border-pink-500/30 bg-pink-500/10",
    defaultMsg: "Olá! Estou criando meu mini-site no Bio Flow e gostaria de tirar uma dúvida.",
  },
  {
    key: "noe_flow",
    label: "Noé Flow (Fluxos)",
    icon: Zap,
    color: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    defaultMsg: "Olá! Preciso de ajuda com o Construtor de Fluxos (Noé Flow).",
  },
  {
    key: "quizzes",
    label: "Quizzes Gamificados",
    icon: HelpCircle,
    color: "text-pink-400 border-pink-500/30 bg-pink-500/10",
    defaultMsg: "Olá! Preciso de suporte referente aos Quizzes Gamificados.",
  },
  {
    key: "crm",
    label: "CRM & Agenda",
    icon: Users,
    color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    defaultMsg: "Olá! Preciso de ajuda com o CRM e Gestão de Leads.",
  },
  {
    key: "cursos",
    label: "Cursos & Vende Mais",
    icon: GraduationCap,
    color: "text-blue-400 border-blue-500/30 bg-blue-500/10",
    defaultMsg: "Olá! Preciso de suporte relativo a Cursos e Conteúdos.",
  },
];

export function SupportModuleConfigPanel() {
  const [activeMod, setActiveMod] = useState<string>("global");
  const [rawSettings, setRawSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // New Manual Option form state
  const [newLabel, setNewLabel] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await getGlobalSettingsAction();
      setRawSettings(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getModField = (modKey: string, field: string, defaultVal: string = ""): string => {
    const key = modKey === "global" ? `support_${field}` : `support_${modKey}_${field}`;
    return rawSettings[key] !== undefined ? rawSettings[key] : defaultVal;
  };

  const getModBool = (modKey: string, field: string, defaultBool: boolean = true): boolean => {
    const key = modKey === "global" ? `support_${field}` : `support_${modKey}_${field}`;
    if (rawSettings[key] !== undefined && rawSettings[key] !== "") {
      return rawSettings[key] !== "false";
    }
    return defaultBool;
  };

  const updateField = (modKey: string, field: string, value: string) => {
    const key = modKey === "global" ? `support_${field}` : `support_${modKey}_${field}`;
    setRawSettings((prev) => ({ ...prev, [key]: value }));
  };

  const getManualOptions = (modKey: string): ManualOption[] => {
    const jsonStr = getModField(modKey, "manual_options", "[]");
    try {
      const parsed = JSON.parse(jsonStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveManualOptions = (modKey: string, options: ManualOption[]) => {
    updateField(modKey, "manual_options", JSON.stringify(options));
  };

  const handleAddOption = () => {
    if (!newLabel.trim() || !newAnswer.trim()) return;
    const current = getManualOptions(activeMod);
    const newOpt: ManualOption = {
      id: Date.now().toString(),
      label: newLabel.trim(),
      answer: newAnswer.trim(),
    };
    saveManualOptions(activeMod, [...current, newOpt]);
    setNewLabel("");
    setNewAnswer("");
  };

  const handleDeleteOption = (id: string) => {
    const current = getManualOptions(activeMod);
    const updated = current.filter((opt) => opt.id !== id);
    saveManualOptions(activeMod, updated);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await saveGlobalSettingsAction(rawSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error("Error saving settings:", e);
    } finally {
      setSaving(false);
    }
  };

  const currentModDef = MODULES.find((m) => m.key === activeMod) || MODULES[0];

  const waEnabled = getModBool(activeMod, "whatsapp_enabled", true);
  const waNumber = getModField(activeMod, "whatsapp_number", "");
  const waMessage = getModField(activeMod, "whatsapp_message", currentModDef.defaultMsg);
  const robotEnabled = getModBool(activeMod, "robot_enabled", true);
  const robotName = getModField(activeMod, "robot_name", "Suporte IA Noé");
  const robotMode = getModField(activeMod, "robot_mode", "hybrid");
  const robotPrompt = getModField(activeMod, "robot_prompt", "");
  const manualOptions = getManualOptions(activeMod);

  return (
    <div className="glass-card p-6 md:p-10 rounded-[40px] border border-zinc-800/50 bg-[#09090b]/40 space-y-8 shadow-2xl">
      {/* Header & Save */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
            <Headphones className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider">
              Suporte Segmentado por Módulo (Manual & IA)
            </h3>
            <p className="text-xs text-zinc-500 font-bold mt-1">
              Configure mensagens do WhatsApp, opções de botões manuais e treinamento da IA para cada ferramenta
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-60"
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" /> SALVO!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> SALVAR CONFIGURAÇÕES
            </>
          )}
        </button>
      </div>

      {/* Module Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800/60 custom-scrollbar">
        {MODULES.map((mod) => {
          const IconComponent = mod.icon;
          const isActive = activeMod === mod.key;
          return (
            <button
              key={mod.key}
              onClick={() => setActiveMod(mod.key)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex-shrink-0 border ${
                isActive
                  ? `${mod.color} border-current shadow-lg`
                  : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800/80"
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{mod.label}</span>
            </button>
          );
        })}
      </div>

      {/* Module Header Badge */}
      <div className="flex items-center justify-between bg-zinc-950/80 p-4 rounded-2xl border border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl border ${currentModDef.color}`}>
            <currentModDef.icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-black text-white uppercase tracking-wider">
              Configurando: {currentModDef.label}
            </h4>
            <p className="text-[10px] text-zinc-400 font-medium">
              {activeMod === "global"
                ? "Usado na tela de Login, Cadastro e como padrão global."
                : `Configurações exclusivas exibidas quando o usuário estiver usando ${currentModDef.label}.`}
            </p>
          </div>
        </div>
      </div>

      {/* Configuration Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Suporte WhatsApp */}
        <div className="space-y-5 bg-zinc-950/60 p-6 rounded-3xl border border-zinc-800/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <span className="font-black text-white uppercase text-sm tracking-wide">Suporte WhatsApp</span>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <div className={`relative w-12 h-6 rounded-full transition-colors ${waEnabled ? "bg-emerald-500" : "bg-zinc-800"}`}>
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${waEnabled ? "translate-x-6" : "translate-x-0"}`} />
                </div>
                <input
                  type="checkbox"
                  checked={waEnabled}
                  onChange={(e) => updateField(activeMod, "whatsapp_enabled", String(e.target.checked))}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Número do WhatsApp (DDD + Número)
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                  <input
                    type="text"
                    value={waNumber}
                    onChange={(e) => updateField(activeMod, "whatsapp_number", e.target.value)}
                    placeholder="Ex: 5511999999999 (Deixe em branco para usar o número Geral)"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-white text-sm font-bold placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Mensagem Inicial Padrão para {currentModDef.label}
                </label>
                <input
                  type="text"
                  value={waMessage}
                  onChange={(e) => updateField(activeMod, "whatsapp_message", e.target.value)}
                  placeholder={currentModDef.defaultMsg}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm font-bold placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Suporte Robô (IA & Bot Manual) */}
        <div className="space-y-5 bg-zinc-950/60 p-6 rounded-3xl border border-zinc-800/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                <Bot className="w-5 h-5" />
              </div>
              <span className="font-black text-white uppercase text-sm tracking-wide">Suporte Robô</span>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`relative w-12 h-6 rounded-full transition-colors ${robotEnabled ? "bg-indigo-600" : "bg-zinc-800"}`}>
                <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${robotEnabled ? "translate-x-6" : "translate-x-0"}`} />
              </div>
              <input
                type="checkbox"
                checked={robotEnabled}
                onChange={(e) => updateField(activeMod, "robot_enabled", String(e.target.checked))}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Nome do Assistente
                </label>
                <input
                  type="text"
                  value={robotName}
                  onChange={(e) => updateField(activeMod, "robot_name", e.target.value)}
                  placeholder="Suporte IA Noé"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm font-bold placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">
                  Modo de Operação do Bot
                </label>
                <select
                  value={robotMode}
                  onChange={(e) => updateField(activeMod, "robot_mode", e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all cursor-pointer"
                >
                  <option value="hybrid">✨ Híbrido (Menu Manual + IA)</option>
                  <option value="manual">📋 Bot Manual (Apenas Botões de Escolha)</option>
                  <option value="ia">🤖 Inteligência Artificial (Chat Livre)</option>
                </select>
              </div>
            </div>

            {/* AI Training Prompt (If Mode is IA or Hybrid) */}
            {(robotMode === "ia" || robotMode === "hybrid") && (
              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1 flex items-center justify-between">
                  <span>Treinamento da IA ({currentModDef.label})</span>
                  <span className="text-indigo-400 flex items-center gap-1 text-[9px]"><Sparkles className="w-3 h-3"/> IA Ativa</span>
                </label>
                <textarea
                  rows={3}
                  value={robotPrompt}
                  onChange={(e) => updateField(activeMod, "robot_prompt", e.target.value)}
                  placeholder={`Digite as instruções e regras exclusivas da IA para ${currentModDef.label}...`}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-white text-xs font-medium placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all resize-y"
                />
              </div>
            )}

            {/* Manual Choice Options Editor (If Mode is Manual or Hybrid) */}
            {(robotMode === "manual" || robotMode === "hybrid") && (
              <div className="space-y-4 pt-4 border-t border-zinc-800/60">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <ListFilter className="w-3.5 h-3.5 text-indigo-400" /> Botões de Escolha & FAQs do Bot Manual ({manualOptions.length})
                  </label>
                </div>

                {/* Options List */}
                <div className="space-y-2.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                  {manualOptions.length === 0 ? (
                    <div className="text-center py-4 bg-zinc-900/40 rounded-2xl border border-dashed border-zinc-800 text-zinc-500 text-xs font-medium">
                      Nenhuma opção manual criada. Adicione um botão de escolha abaixo.
                    </div>
                  ) : (
                    manualOptions.map((opt) => (
                      <div key={opt.id} className="p-3 bg-zinc-900/80 rounded-2xl border border-zinc-800 flex items-start justify-between gap-3 group">
                        <div className="space-y-1">
                          <span className="text-xs font-black text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" /> {opt.label}
                          </span>
                          <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">{opt.answer}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteOption(opt.id)}
                          className="text-zinc-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                          title="Remover opção"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Form to Add Option */}
                <div className="bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800/80 space-y-3">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider block">
                    Criar Novo Botão de Escolha (FAQ)
                  </span>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Texto do Botão (Ex: Como personalizar meu Bio Site?)"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-white text-xs font-bold placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <textarea
                    rows={2}
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Resposta do Robô ao clicar no botão..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-white text-xs font-medium placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-y"
                  />
                  <button
                    onClick={handleAddOption}
                    disabled={!newLabel.trim() || !newAnswer.trim()}
                    className="w-full py-2.5 bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-300 hover:text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" /> Adicionar Botão de Escolha
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
