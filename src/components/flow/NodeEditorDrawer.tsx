"use client";

import React, { useState, useEffect } from 'react';
import { X, Save, MessageSquare, Sparkles, Zap, Brain, Split, Play, Loader2, Music, Image as ImageIcon, Video, FileText, Library, Plus, AlertCircle, HelpCircle, ChevronRight, Share2, ExternalLink, MousePointer2, Bell, Table, GitBranch, ShieldCheck, Code2, Globe, Database, Settings2, ArrowRight, Users, StickyNote, ArrowRightLeft, UserCheck, Phone, Trash2, KeyRound, Disc3, Radio, Check, Copy, Scissors, CheckCircle2, AlertTriangle, Key, Eye, EyeOff, Send } from 'lucide-react';
import { MediaPicker } from '@/components/media/MediaPicker';
import { getDepartmentsAction, getVendorUsersAction } from '@/app/admin/settings/departments/actions';
import { checkAiKeyStatusAction, saveVendorAiKeyAction, testAiConnectionAction } from '@/app/bot-flows/ai-actions';
import EmojiPicker from 'emoji-picker-react';

interface NodeEditorDrawerProps {
  node: any;
  isOpen: boolean;
  onClose: () => void;
  onSave: (nodeId: string, newData: any) => void;
}

export function NodeEditorDrawer({ node, isOpen, onClose, onSave }: NodeEditorDrawerProps) {
  const [data, setData] = useState<any>({});
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [testInput, setTestInput] = useState('');
  const [testResult, setTestResult] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [isGeneratingSpintax, setIsGeneratingSpintax] = useState<string | null>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [openEmojiPickerId, setOpenEmojiPickerId] = useState<string | null>(null);

  // Estados de Verificação e Conexão de IA
  const [keyStatus, setKeyStatus] = useState<{
    checking: boolean;
    hasKey: boolean;
    source: 'node' | 'vendor' | 'global' | 'env' | 'none';
    sourceLabel: string;
    maskedKey?: string | null;
  }>({
    checking: false,
    hasKey: false,
    source: 'none',
    sourceLabel: 'Verificando...',
    maskedKey: null,
  });
  const [newApiKeyInput, setNewApiKeyInput] = useState('');
  const [showNewApiKey, setShowNewApiKey] = useState(false);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [saveKeySuccess, setSaveKeySuccess] = useState(false);
  const [testResultTime, setTestResultTime] = useState<number | null>(null);
  const [isTestingPing, setIsTestingPing] = useState(false);
  const [showKeyForm, setShowKeyForm] = useState(false);

  useEffect(() => {
    if (node && isOpen) {
      const initialData = { ...(node.data || {}) };
      // Migração automática de label para items se necessário (apenas para textNode)
      if (!initialData.items && initialData.label && node.type === 'textNode') {
        initialData.items = [{ id: 'migrated-' + Date.now(), type: 'text', content: initialData.label }];
      }
      setData(initialData);
      setTestResult('');
      setTestInput('');
    }
  }, [node, isOpen]);

  useEffect(() => {
    async function loadData() {
      if (node && isOpen && node.type === 'transferNode') {
        try {
          const [depts, users] = await Promise.all([
            getDepartmentsAction(),
            getVendorUsersAction()
          ]);
          setDepartments(depts || []);
          setAgents(users || []);
        } catch (err) {
          console.error("Erro ao carregar dados do transbordo:", err);
        }
      }
    }
    loadData();
  }, [node, isOpen]);

  const verifyAiKey = async (provider: string, nodeKey?: string) => {
    setKeyStatus((prev) => ({ ...prev, checking: true }));
    try {
      const res = await checkAiKeyStatusAction(provider, nodeKey);
      setKeyStatus({
        checking: false,
        hasKey: !!res.hasKey,
        source: res.source || 'none',
        sourceLabel: res.sourceLabel || '',
        maskedKey: res.maskedKey || null,
      });
      if (!res.hasKey) {
        setShowKeyForm(true);
      }
    } catch (err) {
      setKeyStatus({
        checking: false,
        hasKey: false,
        source: 'none',
        sourceLabel: 'Erro ao verificar chave',
        maskedKey: null,
      });
    }
  };

  useEffect(() => {
    if (node && isOpen && node.type === 'aiNode') {
      const provider = data.provider || 'google';
      const currentKey = data.useCustomApiKey ? data.customApiKey : undefined;
      verifyAiKey(provider, currentKey);
    }
  }, [node?.id, isOpen, data.provider, data.useCustomApiKey, data.customApiKey]);

  if (!node || !isOpen) return null;

  const handleChange = (field: string, value: any) => {
    setData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSave(node.id, data);
    onClose();
  };

  const addItem = (type: string) => {
    const currentItems = [...(data.items || [])];
    const newItem: any = { id: Math.random().toString(36).substr(2, 9), type };
    
    if (type === 'text') {
      newItem.content = '';
    } else if (type === 'interval') {
      newItem.min = 2;
      newItem.max = 5;
    } else if (type === 'contact') {
      newItem.fullName = '';
      newItem.contactNumber = '';
    } else {
      // Media types (image, video, audio, file, sticker)
      newItem.type = 'media';
      newItem.mediaType = type === 'file' ? 'document' : type;
      newItem.mediaUrl = '';
    }
    
    const newItems = [...currentItems, newItem];
    setData((prev: any) => ({ ...prev, items: newItems }));
  };

  const removeItem = (id: string) => {
    const newItems = (data.items || []).filter((item: any) => item.id !== id);
    handleChange('items', newItems);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...(data.items || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;
    
    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];
    handleChange('items', newItems);
  };

  const updateItem = (id: string, updates: any) => {
    const newItems = (data.items || []).map((item: any) => 
      item.id === id ? { ...item, ...updates } : item
    );
    handleChange('items', newItems);
  };

  const parseUrls = (urlStr: string | null | undefined): string[] => {
    if (!urlStr) return [];
    const trimmed = urlStr.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return trimmed.slice(1, -1).split('|').map(s => s.trim()).filter(Boolean);
    }
    return [trimmed];
  };

  const handleSelectMedia = (media: any) => {
    if (activeItemId) {
      const currentItems = data.items || [];
      const currentItem = currentItems.find((i: any) => i.id === activeItemId);
      if (currentItem && currentItem.mediaUrl) {
        let newUrl = currentItem.mediaUrl;
        if (newUrl.startsWith('{') && newUrl.endsWith('}')) {
          newUrl = `{${newUrl.slice(1, -1)}|${media.url}}`;
        } else {
          newUrl = `{${newUrl}|${media.url}}`;
        }
        updateItem(activeItemId, {
          mediaUrl: newUrl,
          mediaType: media.type,
          fileName: 'Múltiplas Mídias (Spintax)'
        });
      } else {
        updateItem(activeItemId, {
          mediaUrl: media.url,
          mediaType: media.type,
          fileName: media.name
        });
      }
      setActiveItemId(null);
    } else {
      if (data.mediaUrl) {
        let newUrl = data.mediaUrl;
        if (newUrl.startsWith('{') && newUrl.endsWith('}')) {
          newUrl = `{${newUrl.slice(1, -1)}|${media.url}}`;
        } else {
          newUrl = `{${newUrl}|${media.url}}`;
        }
        setData((prev: any) => ({
          ...prev,
          mediaUrl: newUrl,
          mediaType: media.type,
          fileName: 'Múltiplas Mídias (Spintax)'
        }));
      } else {
        setData((prev: any) => ({
          ...prev,
          mediaUrl: media.url,
          mediaType: media.type,
          fileName: media.name
        }));
      }
    }
    setIsPickerOpen(false);
  };

  const handleSaveKeyToAccount = async () => {
    if (!newApiKeyInput.trim()) return;
    setIsSavingKey(true);
    try {
      const provider = data.provider || 'google';
      const res = await saveVendorAiKeyAction(provider, newApiKeyInput.trim());
      if (res.success) {
        setSaveKeySuccess(true);
        setTimeout(() => setSaveKeySuccess(false), 3000);
        setNewApiKeyInput('');
        setShowKeyForm(false);
        await verifyAiKey(provider);
      } else {
        alert(res.error || 'Erro ao salvar chave.');
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao conectar com o servidor.');
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleSaveKeyToNode = () => {
    if (!newApiKeyInput.trim()) return;
    handleChange('useCustomApiKey', true);
    handleChange('customApiKey', newApiKeyInput.trim());
    setNewApiKeyInput('');
    setShowKeyForm(false);
  };

  const handleTestConnection = async (overrideKey?: string) => {
    setIsTestingPing(true);
    setTestResult('');
    setTestResultTime(null);
    try {
      const provider = data.provider || 'google';
      const model = data.model;
      const keyToTest = overrideKey || (data.useCustomApiKey ? data.customApiKey : undefined);
      const res = await testAiConnectionAction(provider, model, keyToTest, data.customBaseUrl);
      if (res.success) {
        setTestResult(res.response || 'Conexão bem sucedida!');
        setTestResultTime(res.elapsedMs || 0);
      } else {
        setTestResult(`Erro: ${res.error || 'Falha ao responder'}`);
      }
    } catch (err: any) {
      setTestResult(`Erro de rede ou servidor: ${err.message || 'Falha na requisição'}`);
    } finally {
      setIsTestingPing(false);
    }
  };

  const handleTestAI = async () => {
    if (!testInput) return;
    setIsTesting(true);
    setTestResult('');
    setTestResultTime(null);

    const startTime = Date.now();
    try {
      const keyToUse = data.useCustomApiKey ? data.customApiKey : undefined;
      const response = await fetch('/api/ai/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: data.provider || 'google',
          model: data.model,
          systemPrompt: data.prompt,
          userPrompt: testInput,
          apiKey: keyToUse,
        }),
      });

      const result = await response.json();
      setTestResultTime(Date.now() - startTime);
      if (result.success) {
        setTestResult(result.content);
      } else {
        setTestResult(`Erro: ${result.error}`);
      }
    } catch (err: any) {
      setTestResult(`Erro: ${err.message || 'Erro ao conectar com a API'}`);
    } finally {
      setIsTesting(false);
    }
  };

  const handleGenerateSpintax = async (itemId: string, content: string) => {
    if (!content || content.trim() === '') {
      const newContent = ' {Opção 1 | Opção 2 | Opção 3}';
      updateItem(itemId, { content: newContent });
      return;
    }

    setIsGeneratingSpintax(itemId);
    try {
      const response = await fetch('/api/ai/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'google',
          systemPrompt: 'Você é um especialista em Copywriting e Anti-Ban para WhatsApp. Reescreva o texto do usuário utilizando a sintaxe Spintax. Mantenha exatamente o mesmo sentido, as variáveis {{nome}}, emojis e asteriscos. Use chaves { } e barras verticais | para criar de 3 a 5 variações sinônimas ou construções diferentes para cada bloco de frase. Retorne EXCLUSIVAMENTE o texto final pronto em Spintax. Não retorne aspas em volta, nem explicações.',
          userPrompt: content,
        }),
      });

      const result = await response.json();
      if (result.success && result.content) {
        updateItem(itemId, { content: result.content.trim() });
      } else {
        alert('Erro ao gerar Spintax: ' + result.error);
      }
    } catch (err) {
      alert('Erro de conexão ao gerar Spintax.');
    } finally {
      setIsGeneratingSpintax(null);
    }
  };

  return (
    <div className={`fixed inset-y-0 right-0 w-96 bg-[#09090b] border-l border-zinc-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Configurar Nó
            </h2>
            <p className="text-xs text-zinc-500 mt-1">ID: {node.id}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

         <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {/* Base Info */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                 <FileText className="w-3.5 h-3.5 text-blue-400" />Identificador do Bloco
              </label>
              <input 
                type="text" 
                value={data.label || ''} 
                onChange={(e) => handleChange('label', e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 shadow-inner"
                placeholder="Ex: Saudação Inicial"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                 <Library className="w-3.5 h-3.5 text-emerald-500" />Etiqueta Automática (CRM)
              </label>
              <select 
                value={data.autoTag || ''} 
                onChange={(e) => handleChange('autoTag', e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-all appearance-none"
              >
                <option value="">-- Nenhuma (Manter Atual) --</option>
                <option value="lead">Novo Lead</option>
                <option value="interessado">Interessado</option>
                <option value="cliente_vip">Cliente VIP</option>
                <option value="suporte">Suporte Necessário</option>
              </select>
              <p className="text-[13px] text-zinc-300 font-medium leading-relaxed">O lead receberá esta etiqueta automaticamente ao chegar neste bloco.</p>
            </div>
          </div>

          {/* AI Specific Config */}
          {node.type === 'aiNode' && (
            <div className="space-y-6">
              {/* Provider & Model */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Provedor</label>
                  <select 
                    value={data.provider || 'google'} 
                    onChange={(e) => handleChange('provider', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="google">Google Gemini</option>
                    <option value="openai">OpenAI ChatGPT</option>
                    <option value="meta">Meta Llama (Groq)</option>
                    <option value="custom">API Geral / Custom</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Modelo</label>
                  <select 
                    value={data.model || (data.provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash')} 
                    onChange={(e) => handleChange('model', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {data.provider === 'openai' ? (
                      <>
                        <option value="gpt-4o-mini">GPT-4o Mini</option>
                        <option value="gpt-4o">GPT-4o (Premium)</option>
                      </>
                    ) : data.provider === 'meta' ? (
                      <>
                        <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Rápido)</option>
                        <option value="llama-3.1-8b-instant">Llama 3.1 8B (Ultra Rápido)</option>
                        <option value="meta-llama/llama-4-scout-17b-16e-instruct">Llama 4 Scout 17B</option>
                      </>
                    ) : data.provider === 'custom' ? (
                      <>
                        <option value="gpt-4o-mini">Modelo Padrão (config. abaixo)</option>
                      </>
                    ) : (
                      <>
                        <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                        <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Custom API Base URL — only visible when provider is 'custom' */}
              {data.provider === 'custom' && (
                <div className="space-y-2 p-3 bg-zinc-900/50 border border-zinc-700/50 rounded-xl">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">URL Base da API (ex: https://api.deepseek.com/v1)</label>
                  <input
                    type="text"
                    value={data.customBaseUrl || ''}
                    onChange={(e) => handleChange('customBaseUrl', e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                    placeholder="https://api.deepseek.com/v1"
                  />
                  <input
                    type="text"
                    value={data.model || ''}
                    onChange={(e) => handleChange('model', e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                    placeholder="Nome do modelo (ex: deepseek-chat)"
                  />
                  <p className="text-[10px] text-zinc-500">Configure a chave desta API em Configurações → IA → API Geral.</p>
                </div>
              )}

              {/* Status da Chave e Conexão da IA */}
              <div className="space-y-3 pt-2 border-t border-zinc-800/50 mt-4">
                {keyStatus.checking ? (
                  <div className="p-4 bg-zinc-900/60 rounded-xl border border-zinc-800 flex items-center gap-3 text-zinc-400 text-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                    <span>Verificando conexão da IA no sistema...</span>
                  </div>
                ) : keyStatus.hasKey ? (
                  /* Card Verde: Conectado */
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            IA Conectada & Operacional
                          </h4>
                          <p className="text-[11px] text-zinc-300 mt-0.5">
                            Origem: <strong className="text-white">{keyStatus.sourceLabel}</strong>
                            {keyStatus.maskedKey && <span className="font-mono text-emerald-400 ml-1">({keyStatus.maskedKey})</span>}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowKeyForm(!showKeyForm)}
                        className="text-[10px] text-zinc-400 hover:text-white underline"
                      >
                        {showKeyForm ? 'Ocultar' : 'Alterar Chave'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleTestConnection()}
                        disabled={isTestingPing}
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition-all disabled:opacity-50"
                      >
                        {isTestingPing ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Testando Resposta da IA...
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5 text-amber-300" />
                            Testar Conexão da IA Agora
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Card Alerta: Sem Chave */
                  <div className="p-4 bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl space-y-3 animate-in fade-in">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Nenhuma Chave de IA Detectada!</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      Para este robô responder automaticamente no WhatsApp com <strong>{data.provider === 'openai' ? 'OpenAI ChatGPT' : data.provider === 'meta' ? 'Meta Llama' : 'Google Gemini'}</strong>, adicione sua chave de API abaixo:
                    </p>

                    {/* Formulário de inserção rápida */}
                    <div className="space-y-2 pt-1">
                      <div className="relative">
                        <input
                          type={showNewApiKey ? "text" : "password"}
                          value={newApiKeyInput}
                          onChange={(e) => setNewApiKeyInput(e.target.value)}
                          placeholder={data.provider === 'openai' ? "sk-..." : "Cole sua chave AIzaSy..."}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white pr-10 focus:outline-none focus:border-amber-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewApiKey(!showNewApiKey)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                        >
                          {showNewApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleSaveKeyToAccount}
                          disabled={!newApiKeyInput.trim() || isSavingKey}
                          className="py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                        >
                          {isSavingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                          Salvar na Minha Conta
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTestConnection(newApiKeyInput)}
                          disabled={!newApiKeyInput.trim() || isTestingPing}
                          className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                        >
                          {isTestingPing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                          Testar Chave
                        </button>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={handleSaveKeyToNode}
                          disabled={!newApiKeyInput.trim()}
                          className="text-zinc-400 hover:text-amber-300 underline disabled:opacity-30"
                        >
                          Usar apenas neste bloco (BYOK)
                        </button>
                        <a
                          href={
                            data.provider === 'openai' ? 'https://platform.openai.com/api-keys' :
                            data.provider === 'google' ? 'https://aistudio.google.com/app/apikey' :
                            data.provider === 'meta' ? 'https://console.groq.com/keys' : '#'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium"
                        >
                          Gerar chave gratuita ↗
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Formulário inline para alterar chave quando já conectada */}
                {keyStatus.hasKey && showKeyForm && (
                  <div className="p-3.5 bg-zinc-900/80 border border-zinc-700/60 rounded-xl space-y-2.5 animate-in fade-in zoom-in-95">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Key className="w-3 h-3 text-purple-400" /> Substituir ou Adicionar Nova Chave
                    </label>
                    <div className="relative">
                      <input
                        type={showNewApiKey ? "text" : "password"}
                        value={newApiKeyInput}
                        onChange={(e) => setNewApiKeyInput(e.target.value)}
                        placeholder="Cole a nova chave de API aqui..."
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white pr-9 focus:outline-none focus:border-purple-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewApiKey(!showNewApiKey)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      >
                        {showNewApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveKeyToAccount}
                        disabled={!newApiKeyInput.trim() || isSavingKey}
                        className="flex-1 py-1.5 px-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40"
                      >
                        {isSavingKey ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        Salvar na Conta
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveKeyToNode}
                        disabled={!newApiKeyInput.trim()}
                        className="py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold disabled:opacity-40"
                      >
                        Neste Bloco
                      </button>
                    </div>
                  </div>
                )}

                {/* Feedback de Salvamento */}
                {saveKeySuccess && (
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Chave salva com sucesso nas Configurações da sua Conta!
                  </div>
                )}

                {/* Resultado do Teste de Conexão Rápida */}
                {testResult && (
                  <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 animate-in fade-in ${
                    testResult.startsWith('Erro') 
                      ? 'bg-red-500/10 border-red-500/30 text-red-300' 
                      : 'bg-zinc-950 border-emerald-500/30 text-emerald-300'
                  }`}>
                    <div className="flex items-center justify-between font-bold text-[10px] uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        {testResult.startsWith('Erro') ? '❌ Falha na Conexão' : '🤖 Teste de Conexão OK'}
                      </span>
                      {testResultTime !== null && (
                        <span className="text-zinc-400 font-mono">{testResultTime}ms</span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-200 italic mt-1 leading-relaxed">
                      "{testResult}"
                    </p>
                  </div>
                )}

                {/* Opção Avançada: BYOK Local */}
                <div className="pt-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                      <label className="text-xs font-medium text-zinc-400">Usar Chave Específica neste Bloco (BYOK)</label>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={!!data.useCustomApiKey}
                        onChange={(e) => handleChange('useCustomApiKey', e.target.checked)}
                      />
                      <div className="w-8 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>
                  
                  {data.useCustomApiKey && (
                    <div className="space-y-2 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl mt-2 animate-in fade-in zoom-in-95">
                      <label className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Chave Local Deste Bloco</label>
                      <input
                        type="password"
                        value={data.customApiKey || ''}
                        onChange={(e) => handleChange('customApiKey', e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                        placeholder="sk-... ou AIzaSy..."
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* IQ Capacities */}
              <div className="space-y-4 pt-2">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Capacidades da IA</label>
                <div className="space-y-2">
                   <div className="flex items-center gap-3 p-3 bg-zinc-900/50 rounded-xl border border-zinc-800/50 hover:bg-zinc-900 transition-colors">
                      <input 
                        type="checkbox" 
                        checked={!!data.canVision} 
                        onChange={(e) => handleChange('canVision', e.target.checked)}
                        className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-purple-500"
                      />
                      <div className="flex-1">
                        <p className="text-[13px] text-zinc-300 font-medium">Entender Imagens/PDF</p>
                        <p className="text-xs text-zinc-400 leading-snug">Permite que a IA 'leia' arquivos enviados pelo lead.</p>
                      </div>
                   </div>
                   
                   <div className="p-3 bg-red-500/5 rounded-xl border border-red-500/20 space-y-2">
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={!!data.detectReceipt} 
                          onChange={(e) => handleChange('detectReceipt', e.target.checked)}
                          className="w-4 h-4 rounded border-red-500/30 bg-zinc-950 text-red-500"
                        />
                        <div className="flex-1">
                          <p className="text-[13px] text-zinc-300 font-bold">Identificar Comprovante</p>
                          <p className="text-xs text-red-400/80 leading-snug">Valida comprovantes de pagamento e extrai ID da transação automaticamente.</p>
                        </div>
                      </div>
                   </div>
                </div>
              </div>

              {/* Smart Conditionals */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                   <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Condicionais Inteligentes</label>
                   <span className="text-[9px] text-zinc-600 font-bold">ATÉ 10</span>
                </div>
                <div className="space-y-2">
                   {(data.aiConditions || []).map((cond: string, i: number) => (
                      <div key={i} className="flex gap-2 animate-in">
                         <input 
                           type="text" 
                           value={cond} 
                           onChange={(e) => {
                               const newConds = [...data.aiConditions];
                               newConds[i] = e.target.value;
                               handleChange('aiConditions', newConds);
                           }}
                           className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                           placeholder="Ex: Usuário quer cancelar"
                         />
                         <button 
                           onClick={() => {
                               const newConds = data.aiConditions.filter((_: any, idx: number) => idx !== i);
                               handleChange('aiConditions', newConds);
                           }}
                           className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                         >
                            <X className="w-3.5 h-3.5" />
                         </button>
                      </div>
                   ))}
                   <button 
                     onClick={() => handleChange('aiConditions', [...(data.aiConditions || []), ''])}
                     className="w-full py-2 bg-zinc-900 border border-zinc-800/50 rounded-xl text-[10px] font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
                   >
                      <Plus className="w-3 h-3" /> Adicionar Condicional
                   </button>
                </div>
              </div>

              {/* Context & Delay */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Contexto (Últimas)</label>
                    <div className="flex items-center gap-3">
                       <input 
                         type="range" min="1" max="20" 
                         value={data.contextSize || 5} 
                         onChange={(e) => handleChange('contextSize', parseInt(e.target.value))}
                         className="flex-1 accent-purple-500"
                       />
                       <span className="text-xs font-bold text-purple-400 w-4">{data.contextSize || 5}</span>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Atraso ao Digitar (Fixo)</label>
                    <div className="flex items-center gap-3">
                       <input 
                         type="range" min="0" max="20" 
                         value={data.typingDelay || 2} 
                         onChange={(e) => handleChange('typingDelay', parseInt(e.target.value))}
                         className="flex-1 accent-emerald-500"
                       />
                       <span className="text-xs font-bold text-emerald-400 w-6">{data.typingDelay || 2}s</span>
                    </div>
                  </div>
               </div>

               {/* Random Delay Safety */}
               <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                  <div className="flex items-center justify-between">
                     <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />Simulação Humana (Delay Randômico)
                     </label>
                     <div className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 text-[8px] font-bold rounded border border-amber-500/20 uppercase tracking-widest animate-pulse">Account Safety</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">Mínimo (segundos)</p>
                        <input 
                          type="number" min="1" max="60"
                          value={data.minDelay || 3} 
                          onChange={(e) => handleChange('minDelay', parseInt(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                     </div>
                     <div className="space-y-2">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">Máximo (segundos)</p>
                        <input 
                          type="number" min="1" max="60"
                          value={data.maxDelay || 10} 
                          onChange={(e) => handleChange('maxDelay', parseInt(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                     </div>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">Sorteia um tempo de espera entre o mínimo e máximo antes de disparar.</p>
               </div>

              {/* Data Extraction */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Extrair Dados (JSON)</label>
                      <div className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[8px] font-bold rounded border border-emerald-500/20 uppercase tracking-widest">Decisões de Fluxo</div>
                   </div>
                   <button 
                     onClick={() => handleChange('extractFields', '{"valor": "VALOR_PIX", "transacao": "ID_TRANSACAO", "banco": "NOME_BANCO"}')}
                     className="text-[9px] font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/20 transition-all"
                   >
                     + Sugestão Pix 2.0
                   </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                   <textarea 
                     value={data.extractFields || ''} 
                     onChange={(e) => handleChange('extractFields', e.target.value)}
                     className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-zinc-400 font-mono min-h-[60px] focus:outline-none focus:border-purple-500"
                     placeholder='Ex: {"nome": "NOME_DO_LEAD"}'
                   />
                   <div className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-800/50 text-xs text-zinc-300 leading-relaxed">
                      Descreva aqui o que a IA deve buscar na conversa e qual variável do CRM preencher.
                   </div>
                </div>
              </div>

              {/* System Prompt */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Instruções de Personalidade (System Prompt)</label>
                <textarea 
                  value={data.prompt || ''} 
                  onChange={(e) => handleChange('prompt', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[140px] focus:outline-none focus:border-purple-500 resize-y shadow-inner"
                  placeholder="Ex: Você é um atendente de pizzaria atencioso. Responda sempre em português..."
                />
              </div>

              {/* Main Message Preview & Interactive Tester */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Testar Resposta do Robô
                  </label>
                  <span className="text-[10px] text-zinc-500 font-mono">Simulador em Tempo Real</span>
                </div>

                <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-3 shadow-xl">
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Envie uma dúvida real que um cliente enviaria no WhatsApp para ver como sua IA responderá:
                  </p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleTestAI();
                      }}
                      placeholder="Ex: Quanto custa o Fit App? Tem parcelamento?"
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={handleTestAI}
                      disabled={!testInput.trim() || isTesting}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-40"
                    >
                      {isTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Testar
                    </button>
                  </div>

                  {testResult && (
                    <div className="mt-3 p-3 bg-zinc-900/80 border border-emerald-500/30 rounded-xl space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                        <span>🤖 Resposta da IA</span>
                        {testResultTime !== null && <span className="font-mono text-zinc-400">{testResultTime}ms</span>}
                      </div>
                      <p className="text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed mt-1">
                        {testResult}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Text Node Config (NOW MULTI-CONTENT) */}
          {node.type === 'textNode' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-blue-400 uppercase tracking-wider">Sequência de Conteúdo</label>
                <span className="text-[10px] text-zinc-500 font-bold">{(data.items || []).length} itens</span>
              </div>

              <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex flex-col gap-3">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <Trash2 className="w-4 h-4 text-red-400" />
                       <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Apagar após envio (Curiosidade)</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={!!data.isDeleted}
                        onChange={(e) => handleChange('isDeleted', e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                    </label>
                 </div>
                 {data.isDeleted && (
                    <div className="flex items-center gap-3 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800">
                       <span className="text-[10px] text-zinc-400 font-bold uppercase w-24">Aguardar (s)</span>
                       <input 
                         type="number"
                         min="1"
                         value={data.deletedDelay || 5}
                         onChange={(e) => handleChange('deletedDelay', parseInt(e.target.value))}
                         className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-red-500 transition-colors"
                       />
                    </div>
                 )}
              </div>

              <div className="space-y-4">
                {(data.items || []).map((item: any, index: number) => {
                  return (
                    <div key={item.id} className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300">
                      {/* Item Header */}
                      <div className="px-4 py-2 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {item.type === 'text' && <MessageSquare className="w-3.5 h-3.5 text-blue-400" />}
                          {item.type === 'media' && (
                            <>
                              {item.mediaType === 'image' && <ImageIcon className="w-3.5 h-3.5 text-blue-400" />}
                              {item.mediaType === 'video' && <Video className="w-3.5 h-3.5 text-purple-400" />}
                              {item.mediaType === 'audio' && <Music className="w-3.5 h-3.5 text-pink-400" />}
                              {item.mediaType === 'document' && <FileText className="w-3.5 h-3.5 text-amber-400" />}
                              {item.mediaType === 'sticker' && <StickyNote className="w-3.5 h-3.5 text-emerald-400" />}
                            </>
                          )}
                          {item.type === 'interval' && <Zap className="w-3.5 h-3.5 text-amber-500" />}
                          {item.type === 'contact' && <Users className="w-3.5 h-3.5 text-pink-500" />}
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            {item.type === 'text' && 'Mensagem de Texto'}
                            {item.type === 'media' && `${item.mediaType === 'document' ? 'Arquivo' : item.mediaType}`}
                            {item.type === 'interval' && 'Intervalo de Segurança'}
                            {item.type === 'contact' && 'Cartão de Contato'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveItem(index, 'up')} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-white transition-colors">
                            <ChevronRight className="w-3 h-3 -rotate-90" />
                          </button>
                          <button onClick={() => removeItem(item.id)} className="p-1.5 hover:bg-red-500/10 rounded text-zinc-600 hover:text-red-500 transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Item Body */}
                      <div className="p-4">
                        {item.type === 'text' && (
                          <div className="space-y-3">
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: 'Nome', value: 'nome' },
                                { label: 'Link Player', value: 'preview_url' },
                                { label: 'Link Música', value: 'link_musica' },
                                { label: 'Pix Copia/Cola', value: 'pix_copia_cola' },
                              ].map((v) => (
                                <button
                                  key={v.value}
                                  onClick={() => {
                                    const newContent = (item.content || '') + ` {{${v.value}}}`;
                                    updateItem(item.id, { content: newContent });
                                  }}
                                  className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] font-bold text-zinc-300 hover:text-blue-400 hover:border-blue-400 transition-all active:scale-95 shadow-sm"
                                >
                                  + {v.label}
                                </button>
                              ))}

                              <div className="relative">
                                <button
                                  onClick={() => setOpenEmojiPickerId(openEmojiPickerId === item.id ? null : item.id)}
                                  className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] font-bold text-zinc-300 hover:text-amber-400 hover:border-amber-400 transition-all active:scale-95 shadow-sm flex items-center gap-1"
                                >
                                  😀 Emoji
                                </button>
                                {openEmojiPickerId === item.id && (
                                  <div className="absolute top-[calc(100%+8px)] left-0 z-[100] shadow-2xl">
                                    <div className="fixed inset-0 z-[90]" onClick={() => setOpenEmojiPickerId(null)} />
                                    <div className="relative z-[100]">
                                      <EmojiPicker
                                        theme={"dark" as any}
                                        onEmojiClick={(emojiData) => {
                                          const newContent = (item.content || '') + emojiData.emoji;
                                          updateItem(item.id, { content: newContent });
                                        }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => handleGenerateSpintax(item.id, item.content || '')}
                                disabled={isGeneratingSpintax === item.id}
                                className={`px-3 py-1.5 border rounded-lg text-[11px] font-black transition-all shadow-sm flex items-center gap-1 ml-auto ${
                                  isGeneratingSpintax === item.id 
                                    ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-500/50 cursor-not-allowed' 
                                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500 active:scale-95'
                                }`}
                                title="Reescreve seu texto atual criando variações automáticas com Inteligência Artificial"
                              >
                                {isGeneratingSpintax === item.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Sparkles className="w-3 h-3" />
                                )}
                                {item.content?.trim() ? 'Gerar Spintax com IA' : 'Usar Spintax'}
                              </button>
                            </div>
                            <div>
                               <textarea 
                                 value={item.content || ''} 
                                 onChange={(e) => updateItem(item.id, { content: e.target.value })}
                                 className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-[15px] leading-relaxed text-white placeholder:text-zinc-600 focus:border-blue-500 outline-none transition-all resize-y min-h-[120px] shadow-inner font-medium"
                                 placeholder="Digite sua mensagem aqui..."
                               />
                               <p className="text-[10px] text-zinc-500 mt-1.5 font-medium">
                                 <span className="text-emerald-500/80 font-bold uppercase tracking-widest mr-1">Anti-Ban:</span> 
                                 Para evitar bloqueios, varie suas mensagens. Ex: <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">{"{Oi|Olá}, tudo bem?"}</span>
                               </p>
                            </div>
                          </div>
                        )}

                        {item.type === 'interval' && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase">Mín (s)</p>
                                <input 
                                  type="number" 
                                  value={item.min || 2} 
                                  onChange={(e) => updateItem(item.id, { min: parseInt(e.target.value) })}
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase">Máx (s)</p>
                                <input 
                                  type="number" 
                                  value={item.max || 5} 
                                  onChange={(e) => updateItem(item.id, { max: parseInt(e.target.value) })}
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                                />
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-500 italic leading-snug">O bot simulará digitação por {item.min}-{item.max}s antes do próximo item.</p>
                          </div>
                        )}

                        {item.type === 'media' && (
                          <div className="space-y-3 animate-in">
                            {item.mediaUrl ? (
                              <div className="space-y-2">
                                {parseUrls(item.mediaUrl).map((url, idx, arr) => {
                                  const fn = url.split('/').pop() || `Mídia ${idx + 1}`;
                                  return (
                                    <div key={idx} className="flex items-center gap-3 p-2 bg-zinc-950 rounded-xl border border-zinc-800 animate-in fade-in slide-in-from-bottom-1">
                                      <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-850">
                                        {item.mediaType === 'image' && <ImageIcon className="w-4 h-4 text-blue-400" />}
                                        {item.mediaType === 'video' && <Video className="w-4 h-4 text-purple-400" />}
                                        {item.mediaType === 'audio' && <Music className="w-4 h-4 text-pink-400" />}
                                        {item.mediaType === 'document' && <FileText className="w-4 h-4 text-amber-400" />}
                                        {item.mediaType === 'sticker' && <StickyNote className="w-4 h-4 text-emerald-400" />}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-[10px] font-bold text-zinc-300 truncate">{decodeURIComponent(fn)}</p>
                                        <p className="text-[8px] text-zinc-500 truncate font-mono">{url}</p>
                                      </div>
                                      <button 
                                        onClick={() => {
                                          const urls = arr.filter((_, i) => i !== idx);
                                          if (urls.length === 0) {
                                            updateItem(item.id, { mediaUrl: '', fileName: '' });
                                          } else if (urls.length === 1) {
                                            const name = urls[0].split('/').pop() || 'Link Externo';
                                            updateItem(item.id, { mediaUrl: urls[0], fileName: decodeURIComponent(name) });
                                          } else {
                                            updateItem(item.id, { mediaUrl: `{${urls.join('|')}}`, fileName: 'Múltiplas Mídias (Spintax)' });
                                          }
                                        }} 
                                        className="p-1 text-zinc-600 hover:text-red-500 transition-colors"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  );
                                })}

                                <button
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    setIsPickerOpen(true);
                                  }}
                                  className="w-full py-2 bg-purple-500/10 border border-dashed border-purple-500/30 rounded-xl flex items-center justify-center gap-1.5 hover:bg-purple-500/20 hover:border-purple-500 text-[10px] font-black text-purple-400 transition-all active:scale-[0.97]"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  Adicionar outra Mídia ao Rodízio
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <button 
                                  onClick={() => {
                                    setActiveItemId(item.id);
                                    setIsPickerOpen(true);
                                  }}
                                  className="w-full py-4 border-2 border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center gap-1 hover:border-purple-500/50 transition-colors"
                                >
                                  <Plus className="w-5 h-5 text-zinc-600" />
                                  <span className="text-[10px] font-bold text-zinc-500">Escolher {item.mediaType === 'document' ? 'Arquivo' : item.mediaType}</span>
                                </button>
                              </div>
                            )}

                            {/* Campo de link manual / Spintax para o item de mídia interno do bloco de texto */}
                            <div className="space-y-1 pl-2 border-l border-zinc-800/80">
                              <label className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                                <span>Link manual / Spintax de Mídias</span>
                                <span className="text-emerald-500/80 font-bold uppercase tracking-tighter">{"{A|B}"}</span>
                              </label>
                              <input 
                                type="text" 
                                value={item.mediaUrl || ''} 
                                onChange={(e) => {
                                  let fileName = 'Link Externo';
                                  if (e.target.value.includes('{')) {
                                    fileName = 'Múltiplas Mídias (Spintax)';
                                  } else {
                                    const parts = e.target.value.split('/');
                                    fileName = parts[parts.length - 1] || 'Link Externo';
                                  }
                                  updateItem(item.id, { mediaUrl: e.target.value, fileName });
                                }}
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-[10px] text-zinc-400 placeholder:text-zinc-700 focus:outline-none focus:border-purple-500/50 font-mono"
                                placeholder="{/api/media/file/a.mp3|/api/media/file/b.mp3}"
                              />
                            </div>

                            {item.mediaType === 'audio' && (
                              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Bloquear Velocidade (Anti-Pulo)</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={!!item.disableSpeed}
                                    onChange={(e) => updateItem(item.id, { disableSpeed: e.target.checked })}
                                  />
                                  <div className="w-7 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[12px] peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-pink-500"></div>
                                </label>
                              </div>
                            )}
                          </div>
                        )}

                        {item.type === 'contact' && (
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <p className="text-[9px] font-bold text-zinc-500 uppercase">Nome do Contato</p>
                              <input 
                                type="text" 
                                value={item.fullName || ''} 
                                onChange={(e) => updateItem(item.id, { fullName: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-pink-500 outline-none"
                                placeholder="Ex: Suporte VIP"
                              />
                            </div>
                            <div className="space-y-1">
                              <p className="text-[9px] font-bold text-zinc-500 uppercase">Número (com DDD)</p>
                              <input 
                                type="text" 
                                value={item.contactNumber || ''} 
                                onChange={(e) => updateItem(item.id, { contactNumber: e.target.value })}
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-pink-500 outline-none"
                                placeholder="Ex: 11999999999"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Adicionar Conteúdo</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'text', label: 'Texto', icon: MessageSquare, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { id: 'image', label: 'Imagem', icon: ImageIcon, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { id: 'video', label: 'Vídeo', icon: Video, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                    { id: 'audio', label: 'Áudio', icon: Music, color: 'text-pink-400', bg: 'bg-pink-500/10' },
                    { id: 'interval', label: 'Intervalo', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                    { id: 'contact', label: 'Contato', icon: Users, color: 'text-pink-500', bg: 'bg-pink-500/10' },
                    { id: 'file', label: 'Arquivo', icon: FileText, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    { id: 'sticker', label: 'Sticker', icon: StickyNote, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => addItem(btn.id)}
                      className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 flex flex-col items-center gap-1.5 transition-all hover:scale-105 active:scale-95 group"
                    >
                      <div className={`p-1.5 rounded-lg ${btn.bg} ${btn.color} group-hover:scale-110 transition-transform`}>
                        <btn.icon className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-bold text-zinc-400">{btn.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Call Node Config */}
          {node.type === 'callNode' && (
            <div className="space-y-8">
              <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-green-500 rounded-2xl shadow-lg shadow-green-500/20">
                    <Phone className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-green-500 uppercase tracking-widest mt-1">Simulador de Chamada</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Ao chegar neste bloco, o navegador simulará uma tela de chamada recebida do WhatsApp. Quando o usuário "Atender", o áudio abaixo será reproduzido.</p>
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Áudio da Chamada (Pitch de Vendas)</label>
                  <button 
                    onClick={() => {
                      setActiveItemId(null);
                      setIsPickerOpen(true);
                    }}
                    className="text-[10px] font-bold text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors bg-green-500/5 px-2 py-1 rounded-lg border border-green-500/20"
                  >
                    <Library className="w-3 h-3" />
                    Selecionar Áudio
                  </button>
                </div>
                
                {data.audioUrl ? (
                   <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-850">
                        <Music className="w-4 h-4 text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                         <p className="text-[10px] font-bold text-zinc-200 truncate">{decodeURIComponent(data.audioUrl.split('/').pop() || "Áudio")}</p>
                         <p className="text-[8px] text-zinc-600 truncate font-mono">{data.audioUrl}</p>
                      </div>
                      <button 
                        onClick={() => handleChange('audioUrl', '')}
                        className="p-1.5 text-zinc-600 hover:text-red-400 transition-colors"
                      >
                         <X className="w-3.5 h-3.5" />
                      </button>
                   </div>
                ) : (
                  <div className="p-6 bg-zinc-900/50 border border-zinc-800/50 rounded-xl flex flex-col items-center justify-center gap-2 border-dashed">
                     <Music className="w-6 h-6 text-zinc-600" />
                     <p className="text-[10px] font-medium text-zinc-500 text-center">Nenhum áudio selecionado.<br/>Clique em "Selecionar Áudio" acima.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Video Call Node Config */}
          {node.type === 'videoCallNode' && (
            <div className="space-y-8">
              <div className="p-4 bg-green-400/5 border border-green-400/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-green-400 rounded-2xl shadow-lg shadow-green-400/20">
                    <Video className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-green-400 uppercase tracking-widest mt-1">Simulador de Vídeo Chamada</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Simula uma chamada de vídeo recebida. Quando o usuário atender, o vídeo selecionado será exibido em tela cheia.</p>
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Vídeo da Chamada</label>
                  <button 
                    onClick={() => {
                      setActiveItemId(null);
                      setIsPickerOpen(true);
                    }}
                    className="text-[10px] font-bold text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors bg-green-400/5 px-2 py-1 rounded-lg border border-green-400/20"
                  >
                    <Library className="w-3 h-3" />
                    Selecionar Vídeo
                  </button>
                </div>
                
                {data.videoUrl ? (
                   <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-850">
                        <Video className="w-4 h-4 text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                         <p className="text-[10px] font-bold text-zinc-200 truncate">{decodeURIComponent(data.videoUrl.split('/').pop() || "Vídeo")}</p>
                         <p className="text-[8px] text-zinc-600 truncate font-mono">{data.videoUrl}</p>
                      </div>
                      <button 
                        onClick={() => handleChange('videoUrl', '')}
                        className="p-1.5 text-zinc-600 hover:text-red-400 transition-colors"
                      >
                         <X className="w-3.5 h-3.5" />
                      </button>
                   </div>
                ) : (
                  <div className="p-6 bg-zinc-900/50 border border-zinc-800/50 rounded-xl flex flex-col items-center justify-center gap-2 border-dashed">
                     <Video className="w-6 h-6 text-zinc-600" />
                     <p className="text-[10px] font-medium text-zinc-500 text-center">Nenhum vídeo selecionado.<br/>Clique em "Selecionar Vídeo" acima.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Input Node Config */}
          {node.type === 'inputNode' && (
            <div className="space-y-8">
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-amber-500 rounded-2xl shadow-lg shadow-amber-500/20">
                    <MousePointer2 className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-amber-500 uppercase tracking-widest mt-1">Captura de Dados</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Este bloco pausa o fluxo até que o usuário envie uma mensagem. A resposta do usuário será salva na variável abaixo.</p>
                 </div>
              </div>
              
              <div className="space-y-4">
                 <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Salvar resposta na variável</label>
                 <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">@</span>
                    <input 
                      type="text" 
                      value={data.variableName || ''} 
                      onChange={(e) => handleChange('variableName', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                      placeholder="nome, email, telefone..."
                    />
                 </div>
                 <p className="text-[11px] text-zinc-500 leading-tight">
                    Você pode usar essa variável nos próximos textos digitando <strong className="text-amber-500">{`{{variavel}}`}</strong>.
                 </p>
              </div>
            </div>
          )}

          {/* Media Node Config */}
          {node.type === 'mediaNode' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tipo de Conteúdo</label>
                <div className="grid grid-cols-4 gap-2">
                   {[
                     { id: 'image', icon: ImageIcon, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                     { id: 'audio', icon: Music, color: 'text-pink-400', bg: 'bg-pink-500/10' },
                     { id: 'video', icon: Video, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                     { id: 'document', icon: FileText, color: 'text-amber-400', bg: 'bg-amber-500/10' }
                   ].map((type) => (
                     <button
                       key={type.id}
                       onClick={() => handleChange('mediaType', type.id)}
                       className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${data.mediaType === type.id ? `${type.bg} border-zinc-400 ${type.color}` : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                     >
                       <type.icon className="w-5 h-5" />
                       <span className="text-[8px] font-black uppercase tracking-tighter">{type.id}</span>
                     </button>
                   ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Arquivo de Mídia</label>
                  <button 
                    onClick={() => {
                      setActiveItemId(null);
                      setIsPickerOpen(true);
                    }}
                    className="text-[10px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors bg-blue-500/5 px-2 py-1 rounded-lg border border-blue-500/20"
                  >
                    <Library className="w-3 h-3" />
                    Selecionar Arquivo
                  </button>
                </div>
                
                {data.mediaUrl ? (
                   <div className="space-y-2">
                     {parseUrls(data.mediaUrl).map((url, index, arr) => {
                       const fileName = url.split('/').pop() || `Mídia ${index + 1}`;
                       return (
                         <div key={index} className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-1">
                            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-850">
                              {data.mediaType === 'image' && <ImageIcon className="w-4 h-4 text-blue-400" />}
                              {data.mediaType === 'audio' && <Music className="w-4 h-4 text-pink-400" />}
                              {data.mediaType === 'video' && <Video className="w-4 h-4 text-purple-400" />}
                              {data.mediaType === 'document' && <FileText className="w-4 h-4 text-amber-400" />}
                            </div>
                            <div className="flex-1 min-w-0">
                               <p className="text-[10px] font-bold text-zinc-200 truncate">{decodeURIComponent(fileName)}</p>
                               <p className="text-[8px] text-zinc-600 truncate font-mono">{url}</p>
                            </div>
                            <button 
                              onClick={() => {
                                const urls = arr.filter((_, idx) => idx !== index);
                                if (urls.length === 0) {
                                  handleChange('mediaUrl', '');
                                  handleChange('fileName', '');
                                } else if (urls.length === 1) {
                                  handleChange('mediaUrl', urls[0]);
                                  const fn = urls[0].split('/').pop() || 'Link Externo';
                                  handleChange('fileName', decodeURIComponent(fn));
                                } else {
                                  handleChange('mediaUrl', `{${urls.join('|')}}`);
                                  handleChange('fileName', 'Múltiplas Mídias (Spintax)');
                                }
                              }}
                              className="p-1.5 text-zinc-600 hover:text-red-400 transition-colors"
                            >
                               <X className="w-3.5 h-3.5" />
                            </button>
                         </div>
                       );
                     })}

                     <button
                       onClick={() => {
                         setActiveItemId(null);
                         setIsPickerOpen(true);
                       }}
                       className="w-full py-2.5 bg-blue-500/10 border border-dashed border-blue-500/30 rounded-xl flex items-center justify-center gap-1.5 hover:bg-blue-500/20 hover:border-blue-500 text-[10px] font-black text-blue-400 transition-all active:scale-[0.97]"
                     >
                       <Plus className="w-3.5 h-3.5" />
                       Adicionar outra Mídia ao Rodízio (Spintax)
                     </button>
                   </div>
                ) : (
                  <div className="w-full bg-zinc-900 border-2 border-dashed border-zinc-800 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 group hover:border-blue-500/40 transition-colors cursor-pointer" onClick={() => setIsPickerOpen(true)}>
                     <div className="p-3 bg-zinc-800 rounded-full text-zinc-500 group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6" />
                     </div>
                     <p className="text-xs font-bold text-zinc-500">Nenhum arquivo selecionado</p>
                  </div>
                )}

                {/* URL Manual e Spintax de Mídias */}
                <div className="space-y-2 mt-2 pt-2 border-t border-zinc-800/30">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                    <span>Ou digite link manual / Spintax de Mídias</span>
                    <span className="text-emerald-500/80 font-bold uppercase tracking-tighter">{"{A|B}"}</span>
                  </label>
                  <input 
                    type="text" 
                    value={data.mediaUrl || ''} 
                    onChange={(e) => {
                      handleChange('mediaUrl', e.target.value);
                      if (e.target.value.includes('{')) {
                        handleChange('fileName', 'Múltiplas Mídias (Spintax)');
                      } else {
                        const parts = e.target.value.split('/');
                        handleChange('fileName', parts[parts.length - 1] || 'Link Externo');
                      }
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 font-mono"
                    placeholder="Ex: {/api/media/file/a.mp3|/api/media/file/b.mp3}"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold text-amber-500 uppercase tracking-wider">Legenda (Opcional)</label>
                <textarea 
                  value={data.caption || ''} 
                  onChange={(e) => handleChange('caption', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3 text-sm text-white min-h-[100px] focus:outline-none focus:border-amber-500 resize-y font-medium"
                  placeholder="Se for imagem ou vídeo, você pode adicionar uma legenda aqui..."
                />
              </div>

              {/* Random Delay Safety */}
              <div className="space-y-4 pt-4 border-t border-zinc-800/50">
                  <div className="flex items-center justify-between">
                     <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />Simulação Humana (Delay Randômico)
                     </label>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">Mínimo (segundos)</p>
                        <input 
                          type="number" min="1" max="60"
                          value={data.minDelay || 3} 
                          onChange={(e) => handleChange('minDelay', parseInt(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                     </div>
                     <div className="space-y-2">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase">Máximo (segundos)</p>
                        <input 
                          type="number" min="1" max="60"
                          value={data.maxDelay || 10} 
                          onChange={(e) => handleChange('maxDelay', parseInt(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                     </div>
                  </div>
              </div>
            </div>
          )}

           {/* Conditional Node Config */}
           {node.type === 'conditionalNode' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-red-400 uppercase tracking-wider">Palavra-chave / Gatilho</label>
                <input 
                  type="text" 
                  value={data.condition || ''} 
                  onChange={(e) => handleChange('condition', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-4 text-xs text-zinc-300 focus:outline-none focus:border-red-500 font-bold"
                  placeholder="Ex: SIM, QUERO, ACEITO"
                />
                <p className="text-xs text-zinc-300 leading-relaxed">Se a mensagem do lead corresponder a alguma dessas frases, o fluxo seguirá pelo caminho correspondente.</p>
              </div>
              
              <div className="p-4 bg-red-500/5 rounded-2xl border border-red-500/10 space-y-3">
                 <div className="flex items-center gap-2 text-red-400">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Lógica do Bloco</span>
                 </div>
                 <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-zinc-950 rounded-lg border border-zinc-800">
                       <span className="text-[10px] text-zinc-400 font-bold uppercase">Corresponde?</span>
                       <span className="text-[10px] text-emerald-400 font-bold uppercase">Verdadeiro</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-zinc-950 rounded-lg border border-zinc-800">
                       <span className="text-[10px] text-zinc-400 font-bold uppercase">Não Corresponde?</span>
                       <span className="text-[10px] text-red-500 font-bold uppercase">Falso</span>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* Awaiting Response Node Config */}
          {node.type === 'awaitingResponseNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-orange-600/5 border border-orange-600/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-600/20">
                    <HelpCircle className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-orange-500 uppercase tracking-widest mt-1">Aguarda Resposta</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">O bot pausará aqui até o lead enviar uma mensagem, imagem ou comprovante.</p>
                 </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-orange-500 uppercase tracking-wider">Campo para salvar a informação</label>
                <input 
                  type="text" 
                  value={data.saveField || 'resposta'} 
                  onChange={(e) => handleChange('saveField', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500 font-mono"
                  placeholder="Ex: resposta"
                />
                <div className="flex gap-2 mt-2">
                   <button onClick={() => handleChange('saveField', 'nome')} className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] rounded border border-zinc-700">nome</button>
                   <button onClick={() => handleChange('saveField', 'email')} className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] rounded border border-zinc-700">email</button>
                   <button onClick={() => handleChange('saveField', 'telefone')} className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] rounded border border-zinc-700">telefone</button>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">Use apenas o nome do campo aqui (sem chaves). Na IA você usará {`{{${data.saveField || 'resposta'}}}`}.</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Tempo Máximo Aguardando</label>
                <div className="flex items-center gap-2">
                   <input 
                     type="number" 
                     value={data.timeoutAmount || '30'} 
                     onChange={(e) => handleChange('timeoutAmount', e.target.value)}
                     className="w-1/2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500"
                   />
                   <select 
                     value={data.timeoutUnit || 'Minutos'} 
                     onChange={(e) => handleChange('timeoutUnit', e.target.value)}
                     className="w-1/2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500 appearance-none shadow-inner"
                   >
                     <option value="Minutos">Minutos</option>
                     <option value="Horas">Horas</option>
                     <option value="Dias">Dias</option>
                   </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Mensagem antes de aguardar (Opcional)</label>
                <textarea 
                  value={data.preMessage || ''} 
                  onChange={(e) => handleChange('preMessage', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[80px] focus:outline-none focus:border-orange-500 resize-none"
                  placeholder="Ex: Por favor, envie uma foto do seu comprovante..."
                />
              </div>

              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3">
                 <div className="flex items-center gap-2">
                    <Split className="w-3.5 h-3.5 text-zinc-500" />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Saídas do Bloco</span>
                 </div>
                 <div className="space-y-2">
                    <div className="flex items-center justify-between p-2.5 bg-zinc-900/50 rounded-xl border border-emerald-500/10">
                       <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-tight">Lead respondeu</span>
                       <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">RECEBIDA</span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-zinc-900/50 rounded-xl border border-zinc-500/10">
                       <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-tight">Tempo esgotado</span>
                       <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">TIMEOUT</span>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* PIX Node Config */}
          {node.type === 'pixNode' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Chave PIX (Para o Cliente Pagar)</label>
                <input 
                  type="text" 
                  value={data.pixKey || ''} 
                  onChange={(e) => handleChange('pixKey', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-cyan-400 font-mono focus:outline-none focus:border-cyan-500"
                  placeholder="Ex: 123.456.789-00 ou seuemail@pix.com"
                />
                <p className="text-[11px] text-zinc-500">Cole aqui sua chave PIX (CPF, Celular, E-mail ou Chave Aleatória).</p>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Valor do PIX (R$)</label>
                <input 
                  type="text" 
                  value={data.value || ''} 
                  onChange={(e) => handleChange('value', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-cyan-400 font-mono focus:outline-none focus:border-cyan-500"
                  placeholder="Ex: 37.00"
                />
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Descrição do Produto</label>
                <input 
                  type="text" 
                  value={data.title || ''} 
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                  placeholder="Ex: Música Completa em Alta Fidelidade HD"
                />
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Mensagem de Cobrança Personalizada (Opcional)</label>
                <textarea 
                  rows={4}
                  value={data.message || ''} 
                  onChange={(e) => handleChange('message', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300 focus:outline-none focus:border-cyan-500 font-sans resize-none"
                  placeholder="Deixe em branco para usar o modelo automático com valor, chave e pedido do comprovante."
                />
              </div>
            </div>
          )}

          {/* Scheduling Node Config */}
          {node.type === 'schedulingNode' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Tempo de Atraso</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" 
                    value={data.delayAmount || ''} 
                    onChange={(e) => handleChange('delayAmount', e.target.value)}
                    className="w-1/2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500"
                    placeholder="Ex: 15"
                  />
                  <select 
                    value={data.delayUnit || 'minutos'} 
                    onChange={(e) => handleChange('delayUnit', e.target.value)}
                    className="w-1/2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="segundos">Segundos</option>
                    <option value="minutos">Minutos</option>
                    <option value="horas">Horas</option>
                    <option value="dias">Dias</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Pixel / Webhook Node Config */}
          {node.type === 'pixelNode' && (
            <div className="space-y-6">
              <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800">
                 <button 
                   onClick={() => handleChange('pixelType', 'webhook')}
                   className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-bold transition-all ${(!data.pixelType || data.pixelType === 'webhook') ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                 >
                    WEBHOOK
                 </button>
                 <button 
                   onClick={() => handleChange('pixelType', 'facebook')}
                   className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-bold transition-all ${data.pixelType === 'facebook' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                 >
                    FACEBOOK PIXEL
                 </button>
              </div>

              {(!data.pixelType || data.pixelType === 'webhook') ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider">URL do Webhook</label>
                    <input 
                      type="text" 
                      value={data.url || ''} 
                      onChange={(e) => handleChange('url', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
                      placeholder="https://zapier.com/hooks/catch/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Método HTTP</label>
                    <select 
                      value={data.method || 'POST'} 
                      onChange={(e) => handleChange('method', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 appearance-none"
                    >
                      <option value="POST">POST (Enviar Dados)</option>
                      <option value="GET">GET (Puxar Dados)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-in">
                  <div className="p-4 bg-blue-600/5 border border-blue-600/20 rounded-2xl flex items-center gap-3">
                     <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <span className="text-xl font-black text-white italic">f</span>
                     </div>
                     <div>
                        <p className="text-[11px] font-black text-blue-400 uppercase tracking-widest">Conversions API</p>
                        <p className="text-[9px] text-zinc-500 leading-tight">Rastreie vendas e eventos do Facebook diretamente pelo servidor.</p>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Pixel ID</label>
                       <input 
                         type="text" 
                         value={data.fbPixelId || ''} 
                         onChange={(e) => handleChange('fbPixelId', e.target.value)}
                         className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                         placeholder="Ex: 123456789"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Evento</label>
                       <select 
                         value={data.fbEventName || 'Purchase'} 
                         onChange={(e) => handleChange('fbEventName', e.target.value)}
                         className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                       >
                         <option value="Purchase">Pedido Pago (Purchase)</option>
                         <option value="Lead">Novo Lead</option>
                         <option value="AddToCart">Adicionou ao Carrinho</option>
                         <option value="InitiateCheckout">Iniciou Checkout</option>
                         <option value="Contact">Contato Realizado</option>
                       </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Token de Acesso (CAPI)</label>
                    <textarea 
                      value={data.fbAccessToken || ''} 
                      onChange={(e) => handleChange('fbAccessToken', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-[10px] text-white focus:outline-none focus:border-blue-500 min-h-[60px] font-mono"
                      placeholder="EAAB..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Valor</label>
                       <div className="relative group/field">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px]">R$</span>
                          <input 
                            type="text" 
                            value={data.fbValue || ''} 
                            onChange={(e) => handleChange('fbValue', e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-24 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                            placeholder="0,00"
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                             <button 
                               onClick={() => handleChange('fbValue', '{{comprovante.valor}}')}
                               className="px-2 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-[8px] font-black text-blue-400 rounded-lg border border-blue-500/20 transition-all"
                               title="Usar valor extraído pela IA"
                             >
                                {`{ }`} VAR
                             </button>
                          </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Moeda</label>
                       <input 
                         type="text" 
                         value={data.fbCurrency || 'BRL'} 
                         onChange={(e) => handleChange('fbCurrency', e.target.value)}
                         className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                         placeholder="BRL"
                       />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

           {/* Flow Connection Node Config */}
           {node.type === 'flowConnectionNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-600/5 border border-indigo-600/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/20">
                    <Share2 className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-indigo-500 uppercase tracking-widest mt-1">Conectar Fluxo</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Este bloco transfere o lead para um fluxo de automação diferente.</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">ID do Fluxo Destino</label>
                    <div className="relative">
                       <input 
                         type="text" 
                         value={data.targetFlowId || ''} 
                         onChange={(e) => handleChange('targetFlowId', e.target.value)}
                         className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                         placeholder="ID do fluxo..."
                       />
                       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700">
                          <ExternalLink className="w-4 h-4" />
                       </span>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Nome do Fluxo (Para sua referência)</label>
                    <input 
                      type="text" 
                      value={data.targetFlowName || ''} 
                      onChange={(e) => handleChange('targetFlowName', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                      placeholder="Ex: Entrega de Conteúdo"
                    />
                 </div>
              </div>

              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3">
                 <div className="flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-zinc-300 leading-relaxed">
                       Ao chegar aqui, o robô atual será encerrado para este lead e o novo fluxo selecionado começará do primeiro bloco.
                    </p>
                 </div>
              </div>
            </div>
          )}

          {/* Interactive Node Config */}
          {node.type === 'interactiveNode' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Pergunta / Texto Superior</label>
                  <button
                    onClick={async () => {
                      if (!data.title || data.title.trim() === '') {
                        handleChange('title', ' {Olá|Oi}! {{nome}}, tudo bem?');
                        return;
                      }

                      setIsGeneratingSpintax('interactive-title');
                      try {
                        const response = await fetch('/api/ai/process', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            provider: 'google',
                            systemPrompt: 'Você é um especialista em Copywriting e Anti-Ban para WhatsApp. Reescreva o texto do usuário utilizando a sintaxe Spintax. Mantenha exatamente o mesmo sentido, as variáveis {{nome}}, emojis e asteriscos. Use chaves { } e barras verticais | para criar de 3 a 5 variações sinônimas ou construções diferentes para cada bloco de frase. Retorne EXCLUSIVAMENTE o texto final pronto em Spintax. Não retorne aspas em volta, nem explicações.',
                            userPrompt: data.title,
                          }),
                        });

                        const result = await response.json();
                        if (result.success && result.content) {
                          handleChange('title', result.content.trim());
                        } else {
                          alert('Erro ao gerar Spintax: ' + result.error);
                        }
                      } catch (err) {
                        alert('Erro de conexão ao gerar Spintax.');
                      } finally {
                        setIsGeneratingSpintax(null);
                      }
                    }}
                    disabled={isGeneratingSpintax === 'interactive-title'}
                    className={`px-3 py-1.5 border rounded-lg text-[11px] font-black transition-all shadow-sm flex items-center gap-1 ${
                      isGeneratingSpintax === 'interactive-title'
                        ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-500/50 cursor-not-allowed'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500 active:scale-95'
                    }`}
                  >
                    {isGeneratingSpintax === 'interactive-title' ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    {data.title?.trim() ? 'Gerar Spintax com IA' : 'Usar Spintax'}
                  </button>
                </div>
                <textarea 
                  value={data.title || ''} 
                  onChange={(e) => handleChange('title', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-4 text-sm text-white min-h-[100px] focus:outline-none focus:border-indigo-500 resize-none shadow-inner"
                  placeholder="Qual pergunta o bot deve fazer antes de mostrar os botões?"
                />
              </div>

              {/* Mídia do Cabeçalho (Opcional) */}
              <div className="space-y-4 border-t border-zinc-800/50 pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Mídia do Cabeçalho (Opcional)</label>
                  {data.mediaUrl && (
                    <button onClick={() => {
                      handleChange('mediaUrl', '');
                      handleChange('mediaType', '');
                    }} className="text-[9px] font-bold text-red-500 hover:text-red-400 uppercase">Remover</button>
                  )}
                </div>
                
                {!data.mediaUrl ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'image', icon: ImageIcon, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Imagem' },
                      { id: 'video', icon: Video, color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Vídeo' },
                      { id: 'audio', icon: Music, color: 'text-pink-400', bg: 'bg-pink-500/10', label: 'Áudio' },
                      { id: 'document', icon: FileText, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Doc' }
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => {
                          handleChange('mediaType', type.id);
                          setIsPickerOpen(true);
                        }}
                        className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col items-center gap-1.5 hover:border-zinc-600 transition-all group"
                      >
                        <type.icon className={`w-4 h-4 ${type.color} group-hover:scale-110 transition-transform`} />
                        <span className="text-[8px] font-bold text-zinc-500 uppercase">{type.label}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-zinc-950 rounded-xl border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
                    <div className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-800">
                      {data.mediaType === 'image' && <ImageIcon className="w-5 h-5 text-blue-400" />}
                      {data.mediaType === 'video' && <Video className="w-5 h-5 text-purple-400" />}
                      {data.mediaType === 'audio' && <Music className="w-5 h-5 text-pink-400" />}
                      {data.mediaType === 'document' && <FileText className="w-5 h-5 text-amber-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-zinc-300 truncate">{data.fileName || 'Arquivo selecionado'}</p>
                      <p className="text-[8px] text-zinc-500 uppercase font-black">{data.mediaType}</p>
                    </div>
                    <button onClick={() => setIsPickerOpen(true)} className="p-2 text-zinc-500 hover:text-indigo-400">
                      <Settings2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                   <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Botões de Resposta rápido</label>
                   <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">Máximo 3</span>
                </div>
                <div className="space-y-3">
                   {(data.buttons || ['Opção 1']).map((btn: any, i: number) => (
                      <div key={i} className="space-y-2 group animate-in">
                        <div className="flex gap-2">
                           <div className="w-8 h-10 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-[10px] font-bold text-zinc-600 shrink-0">
                              {i + 1}
                           </div>
                           <div className="flex-1 relative flex items-center">
                             <input 
                               type="text" 
                               value={typeof btn === 'string' ? btn : btn.text} 
                               onChange={(e) => {
                                   const newBtns = [...(data.buttons || [])];
                                   if (typeof btn === 'string') {
                                       newBtns[i] = { text: e.target.value, url: '' };
                                   } else {
                                       newBtns[i] = { ...btn, text: e.target.value };
                                   }
                                   handleChange('buttons', newBtns);
                               }}
                               placeholder="Texto do Botão"
                               className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-4 pr-16 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-medium"
                             />
                             <button
                               onClick={async () => {
                                 const currentText = typeof btn === 'string' ? btn : btn.text;
                                 if (!currentText || currentText.trim() === '') {
                                   const newText = '{Sim|Quero|Com certeza}';
                                   const newBtns = [...(data.buttons || [])];
                                   if (typeof btn === 'string') {
                                     newBtns[i] = { text: newText, url: '' };
                                   } else {
                                     newBtns[i] = { ...btn, text: newText };
                                   }
                                   handleChange('buttons', newBtns);
                                   return;
                                 }

                                 setIsGeneratingSpintax(`btn-${i}`);
                                 try {
                                   const response = await fetch('/api/ai/process', {
                                     method: 'POST',
                                     headers: { 'Content-Type': 'application/json' },
                                     body: JSON.stringify({
                                       provider: 'google',
                                       systemPrompt: 'Você é um especialista em WhatsApp. Reescreva o texto curto do botão usando Spintax de no MÁXIMO 20 caracteres por variação. Use chaves { } e barras verticais |. Retorne EXCLUSIVAMENTE o texto final pronto em Spintax sem aspas, explicações ou markdown.',
                                       userPrompt: currentText,
                                     }),
                                   });
                                   const result = await response.json();
                                   if (result.success && result.content) {
                                     const newBtns = [...(data.buttons || [])];
                                     if (typeof btn === 'string') {
                                       newBtns[i] = { text: result.content.trim(), url: '' };
                                     } else {
                                       newBtns[i] = { ...btn, text: result.content.trim() };
                                     }
                                     handleChange('buttons', newBtns);
                                   }
                                 } catch (err) {
                                   alert('Erro de conexão ao gerar Spintax.');
                                 } finally {
                                    setIsGeneratingSpintax(null);
                                 }
                               }}
                               disabled={isGeneratingSpintax === `btn-${i}`}
                               className="absolute right-2 px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all active:scale-95"
                               title="Gerar Spintax com IA para este botão"
                             >
                               {isGeneratingSpintax === `btn-${i}` ? (
                                 <Loader2 className="w-2.5 h-2.5 animate-spin" />
                               ) : (
                                 <Sparkles className="w-2.5 h-2.5" />
                               )}
                               IA
                             </button>
                           </div>
                           <button 
                             onClick={() => {
                                 const newBtns = (data.buttons || []).filter((_: any, idx: number) => idx !== i);
                                 handleChange('buttons', newBtns);
                             }}
                             className="p-2 text-zinc-600 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all"
                           >
                              <X className="w-4 h-4" />
                           </button>
                        </div>
                        
                        <div className="flex items-center gap-2 pl-10">
                           <div className={`p-2 rounded-xl border transition-all duration-300 ${typeof btn !== 'string' && btn.url ? 'bg-indigo-600/20 border-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.2)]' : 'bg-zinc-950 border-zinc-800'}`}>
                              <ExternalLink className={`w-4 h-4 ${typeof btn !== 'string' && btn.url ? 'text-indigo-300 animate-pulse' : 'text-zinc-600'}`} />
                           </div>
                           <input 
                             type="text" 
                             value={typeof btn === 'string' ? '' : (btn.url || '')} 
                             onChange={(e) => {
                                 const newBtns = [...(data.buttons || [])];
                                 const text = typeof btn === 'string' ? btn : btn.text;
                                 newBtns[i] = { text, url: e.target.value };
                                 handleChange('buttons', newBtns);
                             }}
                             placeholder="🔗 COLE O LINK AQUI (Ex: https://...)"
                             className={`flex-1 rounded-xl px-4 py-2.5 text-[11px] font-black transition-all duration-300 border outline-none font-mono
                               ${typeof btn !== 'string' && btn.url 
                                 ? 'bg-indigo-600/10 border-indigo-400 text-indigo-200 shadow-[0_0_20px_rgba(129,140,248,0.15)] placeholder:text-indigo-400/50' 
                                 : 'bg-zinc-950 border-zinc-800 text-zinc-400 placeholder:text-zinc-600 focus:border-indigo-500 focus:bg-zinc-900'
                               }`}
                           />
                        </div>
                        {(typeof btn !== 'string' && btn.url) && (
                           <div className="pl-12 flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
                              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Botão de Redirecionamento Ativo</span>
                           </div>
                        )}
                      </div>
                   ))}
                   
                   {(data.buttons?.length || 1) < 3 && (
                      <button 
                        onClick={() => handleChange('buttons', [...(data.buttons || []), { text: `Opção ${(data.buttons?.length || 0) + 1}`, url: '' }])}
                        className="w-full py-4 bg-indigo-500/10 border-2 border-indigo-500/30 border-dashed rounded-2xl text-[11px] font-black text-indigo-400 hover:bg-indigo-500/20 hover:border-indigo-400 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                      >
                         <Plus className="w-4 h-4" /> Adicionar Novo Botão
                      </button>
                   )}
                </div>
              </div>

              <div className="p-5 bg-indigo-500/5 rounded-[32px] border border-indigo-500/10 flex items-start gap-4 shadow-inner">
                 <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
                    <MousePointer2 className="w-6 h-6 text-indigo-300 shadow-[0_0_10px_rgba(129,140,248,0.5)]" />
                 </div>
                 <div>
                    <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest mb-1">Dica de Conversão</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                       Botões com Link levam o lead direto para o site. Botões sem link permitem que o robô continue a conversa automaticamente no WhatsApp.
                    </p>
                 </div>
              </div>
            </div>
          )}

          {/* Notification Node Config */}
          {node.type === 'notificationNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-amber-500 rounded-2xl shadow-lg shadow-amber-500/20">
                    <Bell className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-amber-500 uppercase tracking-widest mt-1">Ferramenta de Notificação</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Envie alertas automáticos para você ou sua equipe em momentos críticos do funil.</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Canal</label>
                  <select 
                    value={data.channel || 'whatsapp_admin'} 
                    onChange={(e) => handleChange('channel', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-amber-500 appearance-none shadow-inner"
                  >
                    <option value="whatsapp_admin">WhatsApp Admin</option>
                    <option value="email">E-mail</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Prioridade</label>
                  <select 
                    value={data.priority || 'standard'} 
                    onChange={(e) => handleChange('priority', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-amber-500 appearance-none shadow-inner"
                  >
                    <option value="standard">Padrão (Amarelo)</option>
                    <option value="success">Sucesso (Verde)</option>
                    <option value="error">Urgente (Vermelho)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-amber-500 uppercase tracking-wider">Destinatário (Número ou E-mail)</label>
                <input 
                  type="text" 
                  value={data.recipient || ''} 
                  onChange={(e) => handleChange('recipient', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="Ex: 5511999999999"
                />
                <p className="text-xs text-zinc-300 leading-relaxed">Deixe vazio para enviar para o número padrão do administrador.</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                   <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Mensagem do Alerta</label>
                   <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{`{{VAR}} DISPONÍVEIS`}</span>
                </div>
                <textarea 
                  value={data.message || ''} 
                  onChange={(e) => handleChange('message', e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[120px] focus:outline-none focus:border-amber-500 resize-none shadow-inner"
                  placeholder="Ex: O lead {{nome}} acabou de chegar no checkout!"
                />
                <div className="flex flex-wrap gap-1 mt-2">
                   {['lead_name', 'product_name', 'value', 'error_msg'].map(v => (
                     <button 
                       key={v}
                       onClick={() => handleChange('message', (data.message || '') + ` {{${v}}}`)}
                       className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-zinc-200 hover:bg-zinc-700 hover:text-white transition-all font-medium"
                     >
                       +{v}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          )}

          {/* Google Sheets Node Config */}
          {node.type === 'googleSheetsNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
                    <Table className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-emerald-500 uppercase tracking-widest mt-1">Integração Planilhas</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Salve dados dos leads diretamente no Google Sheets sem intermediários.</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <button className="w-full py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2">
                    <Globe className="w-4 h-4" /> Conectar Conta Google
                 </button>
                 
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Selecionar Planilha</label>
                    <select className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-zinc-500">
                       <option>Aguardando conexão...</option>
                    </select>
                 </div>

                 <div className="space-y-4 pt-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Mapeamento de Colunas</label>
                    <div className="space-y-2">
                       {['Nome', 'Telefone', 'Email', 'Valor'].map(col => (
                         <div key={col} className="flex items-center gap-2 p-2 bg-zinc-950 rounded-xl border border-zinc-900">
                            <span className="text-xs text-zinc-400 font-bold w-16">{col}</span>
                            <ArrowRight className="w-3 h-3 text-zinc-700" />
                            <input 
                              type="text" 
                              className="flex-1 bg-transparent text-xs text-emerald-400 font-mono focus:outline-none" 
                              placeholder={`{{${col.toLowerCase()}}}`}
                            />
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* AB Test Node Config */}
          {node.type === 'abTestNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-purple-500 rounded-2xl shadow-lg shadow-purple-500/20">
                    <GitBranch className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-purple-500 uppercase tracking-widest mt-1">Teste A/B (Split)</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Divida o tráfego para testar diferentes abordagens e aumentar o ROI.</p>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Distribuição</label>
                       <span className="text-xs font-black text-purple-400">{data.splitA || 50}% / {100 - (data.splitA || 50)}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="100" step="5"
                      value={data.splitA || 50} 
                      onChange={(e) => handleChange('splitA', parseInt(e.target.value))}
                      className="w-full accent-purple-500"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">
                       <span>Caminho A</span>
                       <span>Caminho B</span>
                    </div>
                 </div>

                 <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-900 space-y-3">
                    <div className="flex items-center gap-2">
                       <Settings2 className="w-3.5 h-3.5 text-zinc-500" />
                       <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Configuração Avançada</span>
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer group">
                       <input 
                         type="checkbox" 
                         className="w-4 h-4 rounded border-zinc-800 bg-zinc-900 text-purple-500 focus:ring-0"
                         checked={data.stickySession}
                         onChange={(e) => handleChange('stickySession', e.target.checked)}
                       />
                       <div className="flex-1">
                          <p className="text-[11px] font-bold text-zinc-300 group-hover:text-white transition-colors">Sessão Persistente</p>
                          <p className="text-xs text-zinc-300">O mesmo lead sempre cairá no mesmo caminho se voltar ao bot.</p>
                       </div>
                    </label>
                 </div>
              </div>
            </div>
          )}

          {/* Validator Node Config */}
          {node.type === 'validatorNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-cyan-500 rounded-2xl shadow-lg shadow-cyan-500/20">
                    <ShieldCheck className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-cyan-500 uppercase tracking-widest mt-1">Validador de Dados</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Garanta que o lead digitou dados corretos antes de avançar.</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">O que validar?</label>
                    <select 
                      value={data.validationType || 'email'} 
                      onChange={(e) => handleChange('validationType', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-white"
                    >
                       <option value="email">E-mail (Ex: nome@dominio.com)</option>
                       <option value="phone">Telefone (Ex: 11999999999)</option>
                       <option value="cpf">CPF (Somente números)</option>
                       <option value="cep">CEP (Brasil)</option>
                       <option value="number">Somente Números</option>
                    </select>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-red-500 uppercase tracking-wider">Mensagem de Erro</label>
                    <textarea 
                      value={data.errorMessage || ''} 
                      onChange={(e) => handleChange('errorMessage', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[80px] focus:outline-none focus:border-red-500"
                      placeholder="Ops! Esse e-mail parece inválido. Pode digitar novamente?"
                    />
                 </div>
                 
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Tentativas Máximas</label>
                    <input 
                      type="number" min="1" max="10"
                      value={data.maxTries || 3} 
                      onChange={(e) => handleChange('maxTries', parseInt(e.target.value))}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white"
                    />
                 </div>
              </div>
            </div>
          )}

          {/* API Request Node Config */}
          {node.type === 'apiRequestNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-zinc-500/5 border border-zinc-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-zinc-800 rounded-2xl shadow-lg shadow-zinc-800/20">
                    <Code2 className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-zinc-400 uppercase tracking-widest mt-1">Requisição API</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Integração avançada com sistemas externos via HTTP.</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="grid grid-cols-3 gap-2">
                    <select 
                      value={data.method || 'POST'} 
                      onChange={(e) => handleChange('method', e.target.value)}
                      className="bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-3 text-[10px] font-black text-emerald-400"
                    >
                       <option value="GET">GET</option>
                       <option value="POST">POST</option>
                       <option value="PUT">PUT</option>
                       <option value="DELETE">DELETE</option>
                    </select>
                    <input 
                      type="text" 
                      value={data.url || ''} 
                      onChange={(e) => handleChange('url', e.target.value)}
                      className="col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none font-mono"
                      placeholder="https://api.site.com/v1"
                    />
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Cabeçalhos (JSON)</label>
                    <textarea 
                      value={data.headers || ''} 
                      onChange={(e) => handleChange('headers', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-300 font-mono min-h-[60px]"
                      placeholder='{"Authorization": "Bearer ..."}'
                    />
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Corpo (JSON)</label>
                    <textarea 
                      value={data.body || ''} 
                      onChange={(e) => handleChange('body', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-300 font-mono min-h-[100px]"
                      placeholder='{"lead": "{{nome}}", "acao": "compra"}'
                    />
                 </div>

                 <div className="p-3 bg-zinc-950/50 rounded-xl border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2">
                       <Database className="w-3.5 h-3.5 text-zinc-500" />
                       <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Salvar Resposta</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] text-zinc-600 font-bold">Variável:</span>
                       <input 
                         type="text" 
                         value={data.saveAs || 'api_response'} 
                         onChange={(e) => handleChange('saveAs', e.target.value)}
                         className="flex-1 bg-transparent text-[10px] text-white font-mono focus:outline-none border-b border-zinc-800"
                       />
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* Transfer Node Config */}
          {node.type === 'transferNode' && (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl flex items-start gap-4">
                 <div className="p-3 bg-indigo-500 rounded-2xl shadow-lg shadow-indigo-500/20">
                    <ArrowRightLeft className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <p className="text-[13px] font-black text-indigo-500 uppercase tracking-widest mt-1">Transbordo Humano</p>
                    <p className="text-xs text-zinc-300 leading-snug mt-1">Transfira a conversa automaticamente do bot para sua equipe humana.</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Tipo de Destino</label>
                    <select 
                      value={data.transferType || 'department'} 
                      onChange={(e) => {
                        handleChange('transferType', e.target.value);
                        if (e.target.value === 'agent') {
                          handleChange('distributionMode', '');
                        } else {
                          handleChange('distributionMode', 'queue');
                        }
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="department">Setor / Departamento</option>
                      <option value="agent">Atendente Direto</option>
                    </select>
                 </div>

                 {/* Configurações para Setor */}
                 {(data.transferType === 'department' || !data.transferType) && (
                   <>
                     <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Departamento</label>
                        <select 
                          value={data.departmentId || ''} 
                          onChange={(e) => {
                            const val = e.target.value;
                            const dept = departments.find(d => d.id === val);
                            handleChange('departmentId', val);
                            handleChange('departmentName', dept ? dept.name : '');
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="">-- Escolha um Setor --</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                     </div>

                     <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Modo de Distribuição</label>
                        <select 
                          value={data.distributionMode || 'queue'} 
                          onChange={(e) => handleChange('distributionMode', e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="queue">Fila Geral (Fica pendente sem atendente)</option>
                          <option value="round_robin">Rodízio Inteligente (Por carga de trabalho)</option>
                        </select>
                     </div>
                   </>
                 )}

                 {/* Configurações para Atendente Direto */}
                 {data.transferType === 'agent' && (
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Atendente Responsável</label>
                      <select 
                        value={data.agentId || ''} 
                        onChange={(e) => {
                          const val = e.target.value;
                          const user = agents.find(a => a.id === val);
                          handleChange('agentId', val);
                          handleChange('agentName', user ? `${user.firstName} ${user.lastName}` : '');
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Escolha um Atendente --</option>
                        {agents.map((a) => (
                          <option key={a.id} value={a.id}>{a.firstName} {a.lastName} ({a.role})</option>
                        ))}
                      </select>
                   </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Mensagem de Transição (WhatsApp)</label>
                    <textarea 
                      value={data.transferMessage || ''} 
                      onChange={(e) => handleChange('transferMessage', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[100px] focus:outline-none focus:border-indigo-500"
                      placeholder="Ex: Aguarde um momento, vou transferir você para o setor comercial... 😊"
                    />
                 </div>
              </div>
            </div>
          )}
          {/* Agenda Node Config */}
          {node.type === 'agendaNode' && (
            <div className="space-y-6">
              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Modo de Agendamento</label>
                    <select 
                      value={data.mode || 'ai'} 
                      onChange={(e) => handleChange('mode', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-fuchsia-500"
                    >
                      <option value="ai">Inteligência Artificial (Conversacional)</option>
                      <option value="link">Bot Tradicional (Enviar Link)</option>
                    </select>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      {data.mode === 'link' 
                        ? 'O bot enviará uma mensagem com o link do seu calendário online.'
                        : 'A IA vai conversar com o cliente para negociar um horário disponível na sua agenda.'}
                    </p>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex justify-between items-center">
                      <span>Mensagem Inicial</span>
                      {data.mode === 'link' && <span className="text-[9px] text-fuchsia-500 font-bold bg-fuchsia-500/10 px-2 py-1 rounded">{"{link_agenda}"} será substituído</span>}
                    </label>
                    <textarea 
                      value={data.initialMessage || ''} 
                      onChange={(e) => handleChange('initialMessage', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white min-h-[100px] focus:outline-none focus:border-fuchsia-500"
                      placeholder={data.mode === 'link' ? "Para agendar seu horário, acesse: {link_agenda}" : "Ótimo! Vamos agendar sua consulta. Qual dia você prefere?"}
                    />
                 </div>
              </div>
            </div>
          )}

          {/* Music AI Node Config (Suno + GPT Individual) */}
          {node.type === 'musicNode' && (
            <div className="space-y-6">
              {/* Card de Destaque / Identificação */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-950/40 via-fuchsia-950/20 to-purple-950/40 border border-violet-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-violet-500/20 text-violet-400 rounded-xl border border-violet-500/30">
                    <Disc3 className="w-5 h-5 animate-spin-slow" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      Música com IA (Suno + GPT)
                      <span className="text-[9px] bg-violet-500/20 text-violet-300 border border-violet-500/30 px-2 py-0.5 rounded-full font-mono uppercase">
                        APIs Individuais
                      </span>
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Gere a letra com ChatGPT e a canção completa com Suno (sunoapi.org). Cada bloco tem chaves próprias para fluxos isolados!
                    </p>
                  </div>
                </div>
              </div>

              {/* Seção 1: OpenAI GPT (Chave Exclusiva) */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">1. OpenAI GPT (Letra Exclusiva)</h4>
                      <p className="text-[10px] text-zinc-400">Chave da OpenAI exclusiva para este bloco de música</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-zinc-300 flex items-center justify-between">
                    <span>API KEY OPENAI (sk-...)</span>
                    <span className="text-[9px] text-emerald-400 font-mono">Exclusiva deste nó</span>
                  </label>
                  <input
                    type="password"
                    value={data.openaiApiKey || ''}
                    onChange={(e) => handleChange('openaiApiKey', e.target.value)}
                    placeholder="sk-proj-..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <p className="text-[10px] text-zinc-500">
                    Se deixar em branco, usará a chave OpenAI configurada globalmente no sistema.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Modelo GPT</label>
                    <select
                      value={data.openaiModel || 'gpt-4o-mini'}
                      onChange={(e) => handleChange('openaiModel', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="gpt-4o-mini">GPT-4o Mini (Ultra Rápido & Barato)</option>
                      <option value="gpt-4o">GPT-4o (Composição de Elite)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Criatividade (Temp)</label>
                    <select
                      value={data.openaiTemperature || '0.7'}
                      onChange={(e) => handleChange('openaiTemperature', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="0.7">Equilibrada (0.7)</option>
                      <option value="0.9">Poética e Criativa (0.9)</option>
                      <option value="0.5">Fiel aos Fatos (0.5)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Instrução de Composição (Prompt da Letra)</span>
                    <span className="text-[9px] text-zinc-500 font-mono">Suporta variáveis {'{nome}'}, {'{historia}'}</span>
                  </label>
                  <textarea
                    value={data.lyricsPrompt || ''}
                    onChange={(e) => handleChange('lyricsPrompt', e.target.value)}
                    rows={4}
                    placeholder={`Você é um compositor de elite e poeta contemporâneo. Crie uma canção emocionante com seções [Verse 1], [Chorus], [Verse 2], [Outro] para {nome}. Estilo: {estilo}. História real: {historia}.`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['{nome_homenageado}', '{homenageado}', '{estilo}', '{clima}', '{voz}', '{autor}', '{qualidades}', '{momentos}', '{mensagem_especial}', '{historia}'].map((variable) => (
                      <button
                        key={variable}
                        type="button"
                        onClick={() => handleChange('lyricsPrompt', (data.lyricsPrompt || '') + ' ' + variable)}
                        className="px-2 py-0.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 rounded text-[9px] font-mono border border-zinc-700"
                      >
                        +{variable}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Seção 2: Suno API (sunoapi.org Exclusivo) */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20">
                      <Radio className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">2. Suno API (sunoapi.org)</h4>
                      <p className="text-[10px] text-zinc-400">Chave e parâmetros de produção musical</p>
                    </div>
                  </div>
                  <a
                    href="https://sunoapi.org/pt"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-violet-400 hover:text-violet-300 flex items-center gap-1 font-semibold"
                  >
                    Painel Suno <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-zinc-300 flex items-center justify-between">
                    <span>API KEY SUNO (Bearer Token)</span>
                    <span className="text-[9px] text-violet-400 font-mono">Exclusiva deste nó</span>
                  </label>
                  <input
                    type="password"
                    value={data.sunoApiKey || ''}
                    onChange={(e) => handleChange('sunoApiKey', e.target.value)}
                    placeholder="Sua API Key do sunoapi.org..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Modelo Suno</label>
                    <select
                      value={data.sunoModel || 'V3_5'}
                      onChange={(e) => handleChange('sunoModel', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                      <option value="V3_5">Suno v3.5 (Mais Rápido & Estável)</option>
                      <option value="V4">Suno v4 (Alta Fidelidade Musical)</option>
                      <option value="V4_5ALL">Suno v4.5 (Última Geração)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Vocal / Tipo</label>
                    <select
                      value={data.instrumental ? 'instrumental' : 'vocal'}
                      onChange={(e) => handleChange('instrumental', e.target.value === 'instrumental')}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
                    >
                      <option value="vocal">Com Voz Cantada (Letra GPT)</option>
                      <option value="instrumental">Apenas Instrumental</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Estilo Musical / Tags</label>
                  <input
                    type="text"
                    value={data.sunoStyle || ''}
                    onChange={(e) => handleChange('sunoStyle', e.target.value)}
                    placeholder="Ex: sertanejo acústico, voz masculina, emocionante ou {estilo}"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500"
                  />
                  <p className="text-[10px] text-zinc-500">
                    Dica: use termos em inglês ou português com vírgulas (ex: <i>acoustic pop, gentle male vocals, emotional ballad</i>) ou a variável <code>{'{estilo}'}</code>.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Título da Música</label>
                  <input
                    type="text"
                    value={data.sunoTitle || ''}
                    onChange={(e) => handleChange('sunoTitle', e.target.value)}
                    placeholder="Ex: Canção Especial para {nome}"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* Seção 3: Conexão Webhook criarmusica.store */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">3. Conexão criarmusica.store (Webhook)</h4>
                    <p className="text-[10px] text-zinc-400">Sincronize a música com o seu site ou player web</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    URL do Webhook do seu site (criarmusica.store)
                  </label>
                  <input
                    type="text"
                    value={data.webhookUrl || ''}
                    onChange={(e) => handleChange('webhookUrl', e.target.value)}
                    placeholder="https://criarmusica.store/api/webhook ou Make.com"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-zinc-500">
                    Quando a música estiver gerada, o NoeFlow enviará os dados (áudio MP3, letra, telefone) para esta URL.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    Base URL do Player no Site (Variável {'{preview_url}'})
                  </label>
                  <input
                    type="text"
                    value={data.sitePlayerBaseUrl || 'https://criarmusica.store/index.html?u='}
                    onChange={(e) => handleChange('sitePlayerBaseUrl', e.target.value)}
                    placeholder="https://criarmusica.store/index.html?u="
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-zinc-500">
                    O ID ou telefone do contato será concatenado no final para gerar o link do player web do cliente.
                  </p>
                </div>
              </div>

              {/* Seção 4: Entrega Automática no WhatsApp */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Music className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wider">4. Envio no WhatsApp do Cliente</h4>
                    <p className="text-[10px] text-zinc-400">Como o áudio gerado chegará na conversa</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                  <div>
                    <p className="text-xs font-bold text-white">Enviar Áudio Automaticamente</p>
                    <p className="text-[10px] text-zinc-400">Envia o áudio MP3 no WhatsApp assim que o Suno terminar</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.sendAudioDirectly !== false}
                    onChange={(e) => handleChange('sendAudioDirectly', e.target.checked)}
                    className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                  />
                </div>

                {/* Bloco de Corte de Prévia / Degustação */}
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5 text-amber-400" />
                        <p className="text-xs font-bold text-white">Cortar Música (Prévia / Degustação)</p>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        Envia apenas uma prévia no WhatsApp para incentivar a compra da versão completa
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(data.trimAudio)}
                      onChange={(e) => handleChange('trimAudio', e.target.checked)}
                      className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
                    />
                  </div>

                  {Boolean(data.trimAudio) && (
                    <div className="pt-2 border-t border-zinc-800/80 grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          Duração da Prévia (Segundos)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={data.previewSeconds ?? 35}
                          onChange={(e) => handleChange('previewSeconds', Math.max(5, parseInt(e.target.value) || 30))}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                          placeholder="Ex: 35"
                        />
                        <p className="text-[9px] text-zinc-500">Ex: 30, 40 ou 45 segundos</p>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          Começar do Segundo
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={data.previewStartSeconds ?? 0}
                          onChange={(e) => handleChange('previewStartSeconds', Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                          placeholder="0"
                        />
                        <p className="text-[9px] text-zinc-500">Normalmente 0 (início)</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Formato do Áudio</label>
                    <select
                      value={data.audioFormat || 'audio'}
                      onChange={(e) => handleChange('audioFormat', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="audio">Música / Faixa MP3</option>
                      <option value="ptt">Nota de Voz gravada (PTT)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Enviar Letra Escrita</label>
                    <select
                      value={data.sendLyricsText ? 'yes' : 'no'}
                      onChange={(e) => handleChange('sendLyricsText', e.target.value === 'yes')}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="no">Não enviar letra em texto</option>
                      <option value="yes">Enviar letra como mensagem</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    Mensagem de Acompanhamento (Legenda do Áudio)
                  </label>
                  <textarea
                    value={data.captionMessage || ''}
                    onChange={(e) => handleChange('captionMessage', e.target.value)}
                    rows={3}
                    placeholder={`Sua canção exclusiva ficou pronta! 🎵✨ Ouça a prévia no áudio acima!\n\nVocê também pode acessar seu player no link:\n{preview_url}`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-[10px] text-zinc-500">
                    Use <code>{'{preview_url}'}</code> para incluir o link direto para a página do seu site.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-800 bg-zinc-900/30">
          <button 
            onClick={handleSave}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-600/20 group"
          >
            <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Salvar Configurações
          </button>
        </div>
      </div>
      {isPickerOpen && (
        <MediaPicker 
          filterType={data.mediaType} 
          onSelect={handleSelectMedia} 
          onClose={() => setIsPickerOpen(false)} 
        />
      )}
    </div>
  );
}
