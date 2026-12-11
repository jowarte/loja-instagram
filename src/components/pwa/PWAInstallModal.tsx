"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Smartphone, 
  X, 
  Download, 
  Share, 
  PlusSquare, 
  CheckCircle2, 
  QrCode, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  ExternalLink
} from "lucide-react";

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PWAInstallModal({ isOpen, onClose }: PWAInstallModalProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [activeTab, setActiveTab] = useState<"install" | "qrcode">("install");
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    setCurrentUrl(window.location.href);

    // Detect user agent
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const iosDevice = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    const androidDevice = /android/i.test(userAgent);
    setIsIOS(iosDevice);
    setIsAndroid(androidDevice);

    // Check if already running in standalone mode (PWA installed)
    if (window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-gradient-to-b from-zinc-900 via-zinc-950 to-black border border-violet-500/30 rounded-3xl shadow-2xl overflow-hidden text-white"
        >
          {/* Top Decorative Lights */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 left-0 w-60 h-60 bg-fuchsia-600/10 rounded-full blur-2xl pointer-events-none" />

          {/* Modal Header */}
          <div className="relative z-10 flex items-center justify-between p-6 border-b border-zinc-800/80 bg-zinc-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-0.5 shadow-lg shadow-violet-500/20 flex items-center justify-center overflow-hidden">
                <img src="/bioflow-logo.png" alt="Bio Flow" className="w-full h-full object-cover rounded-xl" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  App Bio Flow no Celular
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">PWA</span>
                </h3>
                <p className="text-xs text-zinc-400">Instale no celular para acessar com 1 clique</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="relative z-10 p-6 space-y-6">
            
            {/* Phone Screen Mockup & Logo Highlight */}
            <div className="relative bg-gradient-to-r from-violet-950/40 via-zinc-900/80 to-fuchsia-950/40 border border-violet-500/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-6 overflow-hidden">
              
              {/* Smartphone Mockup with Icon */}
              <div className="relative shrink-0 w-32 h-44 bg-zinc-950 border-4 border-zinc-800 rounded-[28px] p-2 shadow-2xl flex flex-col justify-between items-center overflow-hidden">
                {/* Speaker Notch */}
                <div className="w-10 h-2 bg-zinc-800 rounded-full mx-auto mb-2" />
                
                {/* App Tiles Grid inside Smartphone */}
                <div className="w-full grid grid-cols-2 gap-2 p-1 my-auto">
                  {/* Bio Flow Main App Tile */}
                  <motion.div 
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="flex flex-col items-center col-span-2 bg-violet-600/20 border border-violet-400/50 p-2 rounded-xl text-center shadow-lg"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md mb-1 border border-violet-400/40">
                      <img src="/bioflow-logo.png" alt="Bio Flow Icon" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-black text-white tracking-tight">Bio Flow</span>
                  </motion.div>
                </div>

                {/* Home Indicator */}
                <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto" />
              </div>

              {/* Text Info */}
              <div className="space-y-2 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-bold text-violet-300">
                  <Zap className="w-3.5 h-3.5 text-violet-400" /> Sem precisar digitar a URL
                </div>
                <h4 className="text-base font-bold text-white leading-tight">
                  Seu painel profissional como um App nativo no smartphone
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Adicione o ícone do **Bio Flow** na tela inicial do seu celular Android ou iPhone. Abra sua agenda e mini-sites direto pelo ícone!
                </p>
              </div>
            </div>

            {/* Tab Selector */}
            <div className="flex bg-zinc-900/90 rounded-2xl p-1 border border-zinc-800">
              <button
                onClick={() => setActiveTab("install")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                  activeTab === "install"
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Download className="w-4 h-4" /> Instalar neste Aparelho
              </button>
              <button
                onClick={() => setActiveTab("qrcode")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                  activeTab === "qrcode"
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <QrCode className="w-4 h-4" /> Abrir no Celular (QR Code)
              </button>
            </div>

            {/* Tab 1: Install Instructions & Direct Trigger */}
            {activeTab === "install" && (
              <div className="space-y-4">
                
                {/* Automatic PWA Trigger if Browser Supported */}
                {deferredPrompt && !isInstalled && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleInstallClick}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-sm shadow-xl shadow-violet-600/30 border border-white/20 flex items-center justify-center gap-3"
                  >
                    <Download className="w-5 h-5" />
                    INSTALAR APP BIO FLOW COM 1 CLIQUE
                  </motion.button>
                )}

                {isInstalled && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-1">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                    <p className="text-sm font-bold text-emerald-300">Bio Flow já está instalado no seu dispositivo!</p>
                    <p className="text-xs text-zinc-400">Você já pode abri-lo pela tela inicial do seu celular ou computador.</p>
                  </div>
                )}

                {/* Manual Instructions for iPhone / Android */}
                <div className="space-y-3 bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800">
                  <h5 className="text-xs font-black uppercase text-zinc-400 tracking-wider flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-violet-400" /> Passos no Navegador do Celular:
                  </h5>

                  {/* iOS Instructions */}
                  <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <span className="w-5 h-5 rounded-full bg-violet-600/40 text-violet-300 flex items-center justify-center text-[10px]">1</span>
                      No iPhone (Safari):
                    </div>
                    <p className="text-xs text-zinc-300 pl-7">
                      Toque no botão <span className="inline-flex items-center gap-1 font-bold text-violet-300 bg-zinc-800 px-2 py-0.5 rounded"><Share className="w-3.5 h-3.5" /> Compartilhar</span> na barra inferior do Safari.
                    </p>
                    <p className="text-xs text-zinc-300 pl-7">
                      Role para baixo e selecione <span className="inline-flex items-center gap-1 font-bold text-violet-300 bg-zinc-800 px-2 py-0.5 rounded"><PlusSquare className="w-3.5 h-3.5" /> Adicionar à Tela de Início</span>.
                    </p>
                  </div>

                  {/* Android Instructions */}
                  <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <span className="w-5 h-5 rounded-full bg-fuchsia-600/40 text-fuchsia-300 flex items-center justify-center text-[10px]">2</span>
                      No Android (Chrome / Edge):
                    </div>
                    <p className="text-xs text-zinc-300 pl-7">
                      Toque no menu de 3 pontinhos <span className="font-bold text-fuchsia-300 bg-zinc-800 px-2 py-0.5 rounded">⋮</span> no canto superior do navegador.
                    </p>
                    <p className="text-xs text-zinc-300 pl-7">
                      Selecione <span className="font-bold text-fuchsia-300 bg-zinc-800 px-2 py-0.5 rounded">Instalar aplicativo</span> ou <span className="font-bold text-fuchsia-300 bg-zinc-800 px-2 py-0.5 rounded">Adicionar à tela inicial</span>.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* Tab 2: QR Code */}
            {activeTab === "qrcode" && (
              <div className="text-center space-y-4 py-2">
                <p className="text-xs text-zinc-300">
                  Aponta a câmera do seu celular para o QR Code abaixo para abrir o Bio Flow no smartphone:
                </p>

                <div className="inline-block p-4 bg-white rounded-2xl shadow-xl border-4 border-violet-500/40">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(currentUrl)}`} 
                    alt="QR Code Bio Flow" 
                    className="w-44 h-44 mx-auto"
                  />
                </div>

                <div className="flex items-center justify-center gap-3 max-w-md mx-auto">
                  <input
                    readOnly
                    value={currentUrl}
                    className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs px-3 py-2 rounded-xl flex-1 outline-none truncate"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl transition-all shrink-0"
                  >
                    {copied ? "Link Copiado! ✓" : "Copiar Link"}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Modal Footer */}
          <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Acesso seguro e sem ocupar memória
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors"
            >
              Fechar
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
