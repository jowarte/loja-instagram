"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  X, 
  Sparkles, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  Mic, 
  ShieldCheck, 
  Send,
  Loader2,
  Bot,
  Calendar,
  Clock,
  Flame,
  Coffee,
  Headset,
  MessageSquare,
  HelpCircle
} from "lucide-react";

interface CampanhaSimplificadaModalProps {
  isOpen: boolean;
  onClose: () => void;
  flowId?: string | null;
}

export function CampanhaSimplificadaModal({ isOpen, onClose, flowId }: CampanhaSimplificadaModalProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("todos");
  const [senderNumbers, setSenderNumbers] = useState("todos");
  const [isGeneratingSpintax, setIsGeneratingSpintax] = useState(false);
  const [autoHumanize, setAutoHumanize] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [batchRate, setBatchRate] = useState("");
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio' | 'document' | null>(null);
  const [mediaName, setMediaName] = useState<string | null>(null);
  const [acceptType, setAcceptType] = useState<string>("image/*");
  
  const [postAction, setPostAction] = useState<'sales' | 'warmup'>('warmup');
  const [transferNumber, setTransferNumber] = useState('suporte');
  
  // Lista States
  const [isUploadListModalOpen, setIsUploadListModalOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListFile, setNewListFile] = useState<File | null>(null);
  const [isUploadingList, setIsUploadingList] = useState(false);
  const [mockLists, setMockLists] = useState<{id: string, name: string}[]>([]);
  
  const [isAcquireInstanceModalOpen, setIsAcquireInstanceModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMediaPreview(url);
      setMediaName(file.name);
      
      if (file.type.startsWith("image/")) setMediaType("image");
      else if (file.type.startsWith("video/")) setMediaType("video");
      else if (file.type.startsWith("audio/")) setMediaType("audio");
      else setMediaType("document");
    }
  };

  const triggerUpload = (type: 'image' | 'video' | 'audio' | 'document') => {
    if (type === 'image') setAcceptType("image/*");
    else if (type === 'video') setAcceptType("video/*");
    else if (type === 'audio') setAcceptType("audio/*");
    else setAcceptType(".pdf,.doc,.docx");
    
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 10);
  };

  // Fecha no ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // Efeito de Debounce para Auto-Humanização
  useEffect(() => {
    if (!autoHumanize || !message.trim() || message.includes('{') || isGeneratingSpintax) return;

    const timer = setTimeout(() => {
      setIsGeneratingSpintax(true);
      setTimeout(() => {
        // Mock simulando uma chamada à API da OpenAI que pega o texto do usuário e aplica Spintax
        setMessage(`{Oi|Olá|Tudo bem?}\n\n${message.trim()}\n\n{Qualquer dúvida estou à disposição|Me chame se precisar}`);
        setIsGeneratingSpintax(false);
      }, 1200);
    }, 1500); // 1.5 segundos após parar de digitar

    return () => clearTimeout(timer);
  }, [message, autoHumanize, isGeneratingSpintax]);

  if (!isOpen) return null;

  const handleGenerateSpintax = async () => {
    if (!message.trim()) return;
    setIsGeneratingSpintax(true);
    // Simula geração da IA
    setTimeout(() => {
      setMessage(`{Oi|Olá|Tudo bem?}, vi que você {tem interesse|se interessou} nos nossos {lotes|empreendimentos}.\n\nPara facilitar, nosso assistente virtual vai tirar todas as suas dúvidas. {Posso enviar|Quer receber} as informações completas?`);
      setIsGeneratingSpintax(false);
    }, 1500);
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    setIsSending(true);
    
    try {
      const res = await fetch('/api/campaigns/quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          audience,
          senderNumbers,
          autoHumanize,
          scheduledFor,
          batchRate,
          mediaPreview,
          mediaType,
          mediaName,
          postAction,
          transferNumber
        })
      });
      
      if (res.ok) {
        setIsSuccess(true);
      } else {
        alert('Erro ao iniciar disparo rápido.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao iniciar disparo.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-5xl shadow-2xl relative z-10 flex flex-col md:flex-row overflow-hidden max-h-[90vh]">
        
        {/* Botão Fechar Mobile */}
        <button 
          onClick={onClose}
          className="md:hidden absolute top-4 right-4 p-2 bg-zinc-900 rounded-full text-zinc-400 z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Lado Esquerdo: Configuração (Form) */}
        <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto custom-scrollbar border-b md:border-b-0 md:border-r border-zinc-800/60">
          <div className="mb-6 space-y-1">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-orange-400" />
                Campanha Rápida
              </h2>
              <Link
                href="/chat"
                className="bg-blue-600 hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)] border border-blue-400/50 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-white" />
                Inbox Social
              </Link>
            </div>
            <p className="text-sm text-zinc-400">
              Dispare para seus leads. O seu robô assume automaticamente quem responder.
            </p>
          </div>

          <div className="space-y-6 flex-1">
            {/* Público Alvo */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest">
                  Público Alvo
                </label>
                <button 
                  onClick={() => setIsUploadListModalOpen(true)}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg hover:bg-blue-500/20 transition-colors"
                >
                  <FileText className="w-3 h-3" />
                  Subir Lista de Contatos
                </button>
              </div>
              <select 
                value={audience}
                onChange={e => setAudience(e.target.value)}
                className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all appearance-none cursor-pointer"
              >
                <option value="todos">Todos os Contatos e Leads (Geral)</option>
                <option value="frios">Leads Frios (Recuperação)</option>
                <option value="quentes">Leads Quentes (Engajados recentemente)</option>
                <option value="corretores">Corretores Parceiros</option>
                {mockLists.map(list => (
                  <option key={list.id} value={list.id}>{list.name} (Lista)</option>
                ))}
              </select>
            </div>

            {/* Rodízio de Números */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                  Números Remetentes (Rodízio)
                  <button 
                    onClick={() => setIsInfoModalOpen(true)} 
                    className="relative group w-4 h-4 flex items-center justify-center"
                  >
                    <div className="absolute inset-0 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
                    <HelpCircle className="w-3.5 h-3.5 text-yellow-400 relative z-10" />
                  </button>
                </label>
              </div>
              <select
                value={senderNumbers}
                onChange={(e) => {
                  const val = e.target.value;
                  // Simulando que o usuário só tem 1 instância no plano básico, 
                  // então se ele tentar segmentar, pede pra falar com suporte.
                  if (val !== "todos") {
                    setIsAcquireInstanceModalOpen(true);
                  } else {
                    setSenderNumbers(val);
                  }
                }}
                className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all appearance-none cursor-pointer"
              >
                <option value="todos">Automático (Usar todas as conexões ativas)</option>
                <option value="suporte">Apenas números de Suporte</option>
                <option value="vendas">Apenas números de Vendas</option>
                <option value="especifico">Selecionar números específicos...</option>
              </select>
              <p className="text-[10px] text-zinc-500">Distribui as mensagens entre os números selecionados para evitar bloqueios.</p>
            </div>

            {/* Mensagem e Spintax */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest">
                  Mensagem de Abertura (Isca)
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className={`w-8 h-4 rounded-full transition-colors relative ${autoHumanize ? 'bg-orange-500' : 'bg-zinc-800'}`}>
                      <div className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${autoHumanize ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-400 group-hover:text-zinc-300">Auto-Humanizar</span>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={autoHumanize} 
                      onChange={(e) => setAutoHumanize(e.target.checked)} 
                    />
                  </label>
                  <button 
                    onClick={handleGenerateSpintax}
                    disabled={isGeneratingSpintax || !message.trim()}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded-lg hover:bg-orange-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingSpintax ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    Humanizar Agora
                  </button>
                </div>
              </div>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Ex: Olá, tenho uma oportunidade única de loteamento na região..."
                rows={5}
                className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all resize-none"
              />
              <p className="text-[10px] text-zinc-500">
                Ao usar a IA, geramos chaves `{'{Olá|Oi}'}` para que cada lead receba uma variação diferente, evitando bloqueios.
              </p>
            </div>

            {/* Mídia (Falso input, apenas visual para o mockup) */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest">
                Anexar Mídia (Opcional)
              </label>
              <div className="grid grid-cols-4 gap-2">
                <input 
                  type="file" 
                  accept={acceptType} 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <button 
                  onClick={() => triggerUpload('image')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 bg-zinc-900/50 border ${mediaType === 'image' ? 'border-orange-500 bg-orange-500/10' : 'border-zinc-800 hover:border-orange-500/50 hover:bg-orange-500/5'} rounded-xl transition-all group`}
                >
                  <ImageIcon className={`w-5 h-5 ${mediaType === 'image' ? 'text-orange-500' : 'text-zinc-400 group-hover:text-orange-400'} transition-colors`} />
                  <span className={`text-[10px] font-bold ${mediaType === 'image' ? 'text-orange-500' : 'text-zinc-500 group-hover:text-orange-400'}`}>Imagem</span>
                </button>
                <button 
                  onClick={() => triggerUpload('video')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 bg-zinc-900/50 border ${mediaType === 'video' ? 'border-orange-500 bg-orange-500/10' : 'border-zinc-800 hover:border-orange-500/50 hover:bg-orange-500/5'} rounded-xl transition-all group`}
                >
                  <Video className={`w-5 h-5 ${mediaType === 'video' ? 'text-orange-500' : 'text-zinc-400 group-hover:text-orange-400'} transition-colors`} />
                  <span className={`text-[10px] font-bold ${mediaType === 'video' ? 'text-orange-500' : 'text-zinc-500 group-hover:text-orange-400'}`}>Vídeo</span>
                </button>
                <button 
                  onClick={() => triggerUpload('audio')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 bg-zinc-900/50 border ${mediaType === 'audio' ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/5'} rounded-xl transition-all group relative`}
                >
                  <Mic className={`w-5 h-5 ${mediaType === 'audio' ? 'text-emerald-500' : 'text-zinc-400 group-hover:text-emerald-400'} transition-colors`} />
                  <span className={`text-[10px] font-bold ${mediaType === 'audio' ? 'text-emerald-500' : 'text-zinc-500 group-hover:text-emerald-400'}`}>Áudio (Ogg)</span>
                </button>
                <button 
                  onClick={() => triggerUpload('document')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 bg-zinc-900/50 border ${mediaType === 'document' ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800 hover:border-blue-500/50 hover:bg-blue-500/5'} rounded-xl transition-all group`}
                >
                  <FileText className={`w-5 h-5 ${mediaType === 'document' ? 'text-blue-500' : 'text-zinc-400 group-hover:text-blue-400'} transition-colors`} />
                  <span className={`text-[10px] font-bold ${mediaType === 'document' ? 'text-blue-500' : 'text-zinc-500 group-hover:text-blue-400'}`}>Catálogo</span>
                </button>
              </div>
            </div>

            {/* Agendamento */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-3 h-3"/> Agendar Disparo (Opcional)
              </label>
              <input 
                type="datetime-local" 
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all appearance-none"
              />
              <p className="text-[10px] text-zinc-500">Deixe em branco para disparar imediatamente.</p>
            </div>

            {/* Cadência */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3"/> Cadência de Disparo (Rate Limit)
              </label>
              <select
                value={batchRate}
                onChange={(e) => setBatchRate(e.target.value)}
                className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all appearance-none cursor-pointer"
              >
                <option value="">Sem limite (Usa o máximo da API)</option>
                <option value="15">Conservador: ~15 mensagens / minuto</option>
                <option value="30">Moderado: ~30 mensagens / minuto</option>
                <option value="60">Acelerado: ~60 mensagens / minuto</option>
              </select>
              <p className="text-[10px] text-zinc-500">Fraciona o envio em lotes para proteger a reputação do número e evitar gargalos na infraestrutura.</p>
            </div>

            {/* Ação Pós-Disparo */}
            <div className="space-y-3 pt-4 border-t border-zinc-800/80">
              <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest">
                Ação Pós-Disparo
              </label>
              
              <button
                onClick={() => setPostAction(postAction === 'warmup' ? 'sales' : 'warmup')}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${postAction === 'warmup' ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${postAction === 'warmup' ? 'bg-emerald-500/20' : 'bg-zinc-800'}`}>
                    <Bot className={`w-5 h-5 ${postAction === 'warmup' ? 'text-emerald-500' : 'text-zinc-500'}`} />
                  </div>
                  <div>
                    <span className={`text-sm font-bold block ${postAction === 'warmup' ? 'text-emerald-500' : 'text-zinc-400'}`}>Robô Recepcionista com IA</span>
                    <p className="text-[10px] text-zinc-500 leading-relaxed mt-0.5">
                      Ideal para Aquecer Chip. A IA assume as respostas mantendo um diálogo longo e natural com o lead.
                    </p>
                  </div>
                </div>
                <div className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${postAction === 'warmup' ? 'bg-emerald-500' : 'bg-zinc-800'}`}>
                  <div className={`absolute top-1 left-1 w-3 h-3 rounded-full bg-white transition-transform ${postAction === 'warmup' ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
              </button>

              {postAction === 'warmup' && (
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 mt-2 animate-fadeIn">
                  <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2 mb-2">
                    <Headset className="w-3 h-3" />
                    Em caso de necessidade de Humano, transferir para:
                  </label>
                  <select
                    value={transferNumber}
                    onChange={(e) => setTransferNumber(e.target.value)}
                    className="w-full bg-zinc-950 border border-emerald-500/30 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-400 transition-all cursor-pointer"
                  >
                    <option value="suporte">Meu WhatsApp (Principal)</option>
                    <option value="vendas">Minha Fila de Vendas</option>
                    <option value="pausar">Apenas pausar o robô (Sem transferir)</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Rodapé Form */}
          <div className="mt-8 pt-4 border-t border-zinc-800/80 space-y-4">
            {!isSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <p className="text-[11px] text-zinc-400">
                  Disparo Seguro Ativado. Intervalos entre 4 e 8 segundos por mensagem.
                </p>
              </div>
            )}
            
            {isSuccess ? (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mb-2">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h4 className="text-white font-black text-lg">Disparo Iniciado com Sucesso!</h4>
                  <p className="text-xs text-emerald-400/80">Seus leads já estão recebendo as mensagens.</p>
                </div>
                <button 
                  onClick={() => {
                     router.push('/dashboard');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  Ir para o Dashboard
                </button>
              </div>
            ) : (
              <button 
                onClick={handleSend}
                disabled={isSending || !message.trim()}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-orange-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processando Lote...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Disparar Campanha
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Lado Direito: Preview */}
        <div className="w-full md:w-[400px] bg-zinc-900 p-6 md:p-8 flex flex-col relative hidden sm:flex">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-zinc-800 hover:bg-zinc-700 rounded-full text-zinc-400 transition-all z-20"
          >
            <X className="w-4 h-4 font-bold" />
          </button>

          <h3 className="text-[11px] font-black text-zinc-500 uppercase tracking-widest mb-6 text-center">
            Preview no WhatsApp
          </h3>

          <div className="flex-1 flex items-center justify-center">
            {/* Celular Mock */}
            <div className="w-[280px] h-[580px] bg-zinc-950 rounded-[40px] border-[8px] border-zinc-800 flex flex-col relative overflow-hidden shadow-2xl">
              {/* Notch */}
              <div className="absolute top-0 inset-x-0 h-6 bg-zinc-800 rounded-b-2xl w-32 mx-auto z-20" />
              
              {/* Header Zap */}
              <div className="bg-[#202C33] px-4 py-3 pt-8 flex items-center gap-3 z-10">
                <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center overflow-hidden">
                  <div className="w-full h-full bg-orange-500/20 flex items-center justify-center">
                    <span className="text-orange-500 font-bold text-xs">L</span>
                  </div>
                </div>
                <div>
                  <p className="text-white text-sm font-semibold leading-tight">Lead Exemplo</p>
                  <p className="text-[#8696A0] text-xs">visto por último hoje às 14:00</p>
                </div>
              </div>

              {/* Chat Background */}
              <div className="flex-1 bg-[#0B141A] p-4 relative flex flex-col gap-2 overflow-y-auto" style={{
                backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
                backgroundSize: 'cover',
                backgroundBlendMode: 'overlay',
                backgroundColor: 'rgba(11, 20, 26, 0.95)'
              }}>
                <div className="bg-[#182229] self-center px-3 py-1 rounded-lg shadow-sm mb-4">
                  <span className="text-[#8696A0] text-[11px] uppercase">Hoje</span>
                </div>

                {message || mediaPreview ? (
                  <div className="bg-[#005C4B] self-end rounded-lg rounded-tr-none p-2 max-w-[90%] shadow-sm relative group">
                    {mediaPreview && mediaType === 'image' && (
                      <div className="mb-2">
                        <img src={mediaPreview} alt="Preview" className="rounded-md max-w-full h-auto object-cover max-h-48" />
                      </div>
                    )}
                    {mediaPreview && mediaType === 'video' && (
                      <div className="mb-2">
                        <video src={mediaPreview} controls className="rounded-md max-w-full h-auto max-h-48" />
                      </div>
                    )}
                    {mediaPreview && mediaType === 'audio' && (
                      <div className="mb-2 w-48">
                        <audio src={mediaPreview} controls className="w-full h-10" />
                      </div>
                    )}
                    {mediaPreview && mediaType === 'document' && (
                      <div className="mb-2 flex items-center gap-2 bg-black/20 p-3 rounded-lg">
                        <FileText className="w-6 h-6 text-white/80 shrink-0" />
                        <span className="text-white text-xs font-medium truncate max-w-[150px]">{mediaName}</span>
                      </div>
                    )}
                    {message && (
                      <p className="text-[#E9EDEF] text-sm whitespace-pre-wrap leading-relaxed pb-3 break-words">
                        {/* Simulação rápida de Spintax substituindo apenas visualmente */}
                        {message.replace(/\{([^}]+)\}/g, (match, p1) => {
                          const options = p1.split('|');
                          return options[0];
                        })}
                      </p>
                    )}
                    <span className="text-[#8696A0] text-[10px] absolute bottom-1 right-2">
                      agora
                    </span>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 opacity-30">
                    <Bot className="w-10 h-10 text-white" />
                    <p className="text-xs text-white text-center font-medium">Escreva sua mensagem ou adicione mídia<br/>para visualizar aqui</p>
                  </div>
                )}
              </div>

              {/* Input Area Mock */}
              <div className="bg-[#202C33] px-2 py-2 flex items-center gap-2">
                <div className="flex-1 bg-[#2A3942] rounded-full h-10 px-4 flex items-center">
                  <span className="text-[#8696A0] text-sm">Mensagem</span>
                </div>
                <div className="w-10 h-10 bg-[#00A884] rounded-full flex items-center justify-center shrink-0">
                  <Mic className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Modal de Subir Lista */}
      {isUploadListModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
            <h3 className="text-lg font-black text-white mb-4">Nova Lista de Contatos</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Nome da Lista</label>
                <input 
                  type="text"
                  value={newListName}
                  onChange={e => setNewListName(e.target.value)}
                  placeholder="Ex: Leads do Anúncio"
                  className="w-full bg-zinc-900/80 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(52,211,153,0.4)] transition-all"
                />
              </div>
              <div>
                <label className="text-[11px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Arquivo CSV/TXT</label>
                <input 
                  type="file"
                  accept=".csv,.txt"
                  onChange={e => setNewListFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-zinc-800 file:text-white hover:file:bg-zinc-700 transition-all cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-3 mt-6 pt-2">
                <button 
                  onClick={() => setIsUploadListModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-bold rounded-xl transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => {
                    if(!newListName.trim() || !newListFile) return;
                    setIsUploadingList(true);
                    // Simula envio pro motor de backend / criar lista no CRM
                    setTimeout(() => {
                      const newList = { id: `lista-${Date.now()}`, name: newListName };
                      setMockLists([...mockLists, newList]);
                      setAudience(newList.id);
                      setIsUploadingList(false);
                      setIsUploadListModalOpen(false);
                      setNewListName("");
                      setNewListFile(null);
                    }, 1500);
                  }}
                  disabled={isUploadingList || !newListName.trim() || !newListFile}
                  className={`flex-1 py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${isUploadingList || !newListName.trim() || !newListFile ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'}`}
                >
                  {isUploadingList ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  Subir Lista
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Adquirir Instância */}
      {isAcquireInstanceModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-sm p-8 shadow-2xl relative flex flex-col items-center text-center">
            <button 
              onClick={() => setIsAcquireInstanceModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-zinc-900 hover:bg-zinc-800 rounded-full text-zinc-400 transition-all"
            >
              <X className="w-4 h-4 font-bold" />
            </button>
            <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="text-xl font-black text-white mb-2">Nova Instância</h3>
            <p className="text-sm text-zinc-400 mb-8">
              Para adicionar mais números ao seu robô e aumentar a capacidade dos seus disparos, você precisa adquirir uma nova instância.
            </p>
            <a 
              href="https://wa.me/5569993355505?text=Ol%C3%A1%2C%20gostaria%20de%20adquirir%20uma%20nova%20inst%C3%A2ncia%20para%20o%20meu%20rob%C3%B4!"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            >
              Falar com Suporte
            </a>
          </div>
        </div>
      )}

      {/* Modal de Informação - Rodízio */}
      {isInfoModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative">
            <button 
              onClick={() => setIsInfoModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-zinc-900 hover:bg-zinc-800 rounded-full text-zinc-400 transition-all"
            >
              <X className="w-4 h-4 font-bold" />
            </button>
            <div className="w-12 h-12 bg-yellow-500/10 rounded-full flex items-center justify-center mb-4">
              <HelpCircle className="w-6 h-6 text-yellow-500" />
            </div>
            <h3 className="text-xl font-black text-white mb-4">Como funciona o Rodízio?</h3>
            
            <div className="space-y-4 text-sm text-zinc-400 leading-relaxed max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
              <p>
                <strong className="text-white">O que é uma Instância?</strong><br/>
                Uma instância é como se fosse um "celular virtual" conectado ao nosso sistema. Cada instância representa um número de WhatsApp diferente. Se você tem 3 números conectados no painel, você possui 3 instâncias.
              </p>
              <p>
                <strong className="text-white">Por que usar o Rodízio de Números?</strong><br/>
                O WhatsApp possui limites rigorosos de segurança para o envio de mensagens em massa. Se você disparar 1.000 mensagens de uma só vez usando apenas um número, a chance de bloqueio (banimento) do seu chip é extremamente alta. O rodízio resolve esse problema automaticamente.
              </p>
              <p>
                <strong className="text-white">Passo a Passo de como funciona na prática:</strong>
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>O sistema processa a sua lista de contatos (ex: 1.000 leads).</li>
                <li>Ele identifica quantas instâncias (números) você tem ativas na sua conta.</li>
                <li>A <strong className="text-white">primeira mensagem</strong> é enviada pelo seu Número 1.</li>
                <li>O sistema faz uma pausa (respeitando a sua Cadência de Disparo) e envia a <strong className="text-white">segunda mensagem</strong> pelo Número 2.</li>
                <li>A <strong className="text-white">terceira mensagem</strong> vai pelo Número 3, e assim por diante em ciclo.</li>
              </ul>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mt-4">
                <p className="text-emerald-400 font-bold text-xs leading-relaxed">
                  Resultado: Em vez de um único número mandar 1.000 mensagens correndo risco imediato de banimento, o sistema distribui a carga da campanha de forma inteligente. Cada número enviará muito menos mensagens, de forma espaçada, simulando um comportamento 100% humano.
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => setIsInfoModalOpen(false)}
              className="w-full mt-6 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
