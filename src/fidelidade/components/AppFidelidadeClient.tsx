"use client";

import React, { useState, useEffect } from "react";
import { 
  Gift, Phone, User, Loader2, CheckCircle2, ShieldCheck, 
  Search, Compass, Clock, Smartphone, Plus, ArrowLeft, 
  X, LogOut, Sparkles, Receipt, Wallet, Star, ChevronRight, Stamp, Share2, Copy, CheckCircle,
  Download, Share
} from "lucide-react";
import { 
  getFidelityCustomerDataAction, 
  searchFidelityProgramsAction, 
  registerCustomerDirectAction,
  getTransactionsAction,
  getAllActiveProgramsAction
} from "@/fidelidade/actions";
import { createReferralLinkAction } from "@/fidelidade/referral-actions";
import confetti from "canvas-confetti";

export default function AppFidelidadeClient() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"wallet" | "search" | "history" | "referral" | "pwa">("wallet");
  
  // Referral state
  const [referralLink, setReferralLink] = useState<any>(null);
  const [loadingReferral, setLoadingReferral] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  
  // Auth state
  const [whatsapp, setWhatsapp] = useState("");
  const [userName, setUserName] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState("");

  // Loyalty data
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  // Search/Discover state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [registeringProgram, setRegisteringProgram] = useState<string | null>(null);

  // Available programs (auto-loaded when wallet is empty)
  const [availablePrograms, setAvailablePrograms] = useState<any[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);

  // PWA Install state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showInstallPopup, setShowInstallPopup] = useState(false);

  // Storage keys
  const STORAGE_PHONE = "appfidelidade_whatsapp";
  const STORAGE_NAME = "appfidelidade_name";

  // Initialize PWA detection & event listeners
  useEffect(() => {
    const isStandaloneMode = 
      typeof window !== "undefined" && (
        window.matchMedia("(display-mode: standalone)").matches || 
        ("standalone" in window.navigator && (window.navigator as any).standalone)
      );
    setIsStandalone(!!isStandaloneMode);

    const userAgent = typeof window !== "undefined" ? window.navigator.userAgent.toLowerCase() : "";
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(console.error);
    }

    if (typeof window !== "undefined" && (window as any).deferredPwaPrompt) {
      setDeferredPrompt((window as any).deferredPwaPrompt);
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (typeof window !== "undefined") {
        (window as any).deferredPwaPrompt = e;
      }
    };

    const handlePromptAvailable = () => {
      if (typeof window !== "undefined" && (window as any).deferredPwaPrompt) {
        setDeferredPrompt((window as any).deferredPwaPrompt);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-prompt-available", handlePromptAvailable);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-prompt-available", handlePromptAvailable);
    };
  }, []);

  useEffect(() => {
    const savedPhone = localStorage.getItem(STORAGE_PHONE);
    const savedName = localStorage.getItem(STORAGE_NAME);
    if (savedPhone) {
      setWhatsapp(savedPhone);
      if (savedName) setUserName(savedName);
      loadLoyaltyData(savedPhone).then(() => {
        const isStandaloneMode = 
          typeof window !== "undefined" && (
            window.matchMedia("(display-mode: standalone)").matches || 
            ("standalone" in window.navigator && (window.navigator as any).standalone)
          );
        if (!isStandaloneMode && !sessionStorage.getItem("pwa_install_dismissed_session")) {
          setTimeout(() => setShowInstallPopup(true), 800);
        }
      });
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch all programs for this user
  async function loadLoyaltyData(phoneNum: string) {
    setLoading(true);
    const res = await getFidelityCustomerDataAction(phoneNum);
    if (res.success && res.customers) {
      setCustomers(res.customers);
      setIsLoggedIn(true);
      // Pre-select first customer program if available
      if (res.customers.length > 0) {
        // If we already had one selected, preserve it
        if (selectedCustomer) {
          const updated = res.customers.find((c: any) => c.id === selectedCustomer.id);
          if (updated) setSelectedCustomer(updated);
        }
      } else {
        // No programs yet — auto-load available programs so user can register
        await loadAvailablePrograms();
      }
    } else {
      setIsLoggedIn(true);
      // Even if fetch failed, load available programs
      await loadAvailablePrograms();
    }
    setLoading(false);
  }

  // Load all available active programs
  async function loadAvailablePrograms() {
    setLoadingPrograms(true);
    const res = await getAllActiveProgramsAction();
    if (res.success && res.programs) {
      setAvailablePrograms(res.programs);
    }
    setLoadingPrograms(false);
  }

  // Handle Login / Registration
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!whatsapp) return;
    setLoggingIn(true);
    setAuthError("");

    const formatted = whatsapp.replace(/\D/g, "");
    if (formatted.length < 10) {
      setAuthError("Digite um número de WhatsApp válido com DDD.");
      setLoggingIn(false);
      return;
    }

    localStorage.setItem(STORAGE_PHONE, formatted);
    if (userName) {
      localStorage.setItem(STORAGE_NAME, userName);
    }

    await loadLoyaltyData(formatted);
    setLoggingIn(false);

    // Quando a pessoa logar, abre o popup pra instalar o app
    const isStandaloneMode = 
      typeof window !== "undefined" && (
        window.matchMedia("(display-mode: standalone)").matches || 
        ("standalone" in window.navigator && (window.navigator as any).standalone)
      );
    if (!isStandaloneMode) {
      setTimeout(() => {
        setShowInstallPopup(true);
      }, 350);
    }
  }

  // Trigger PWA installation prompt or iOS / manual instructions
  const handleTriggerInstall = async () => {
    if (isStandalone) {
      alert("O aplicativo já está instalado no seu dispositivo!");
      return;
    }

    const promptToUse = deferredPrompt || (typeof window !== "undefined" ? (window as any).deferredPwaPrompt : null);

    if (promptToUse) {
      try {
        promptToUse.prompt();
        const { outcome } = await promptToUse.userChoice;
        if (outcome === "accepted") {
          setShowInstallPopup(false);
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
        }
        setDeferredPrompt(null);
        if (typeof window !== "undefined") {
          (window as any).deferredPwaPrompt = null;
        }
      } catch (err) {
        console.error("Erro ao abrir instalador PWA:", err);
      }
    } else if (isIOS) {
      setShowInstallPopup(true);
    } else {
      setShowInstallPopup(true);
    }
  };

  // Load transactions when customer is selected
  useEffect(() => {
    if (selectedCustomer) {
      loadTransactions(selectedCustomer.id);
    }
  }, [selectedCustomer]);

  async function loadTransactions(customerId: string) {
    setLoadingTransactions(true);
    const res = await getTransactionsAction(customerId);
    if (res.success && res.transactions) {
      setTransactions(res.transactions);
    }
    setLoadingTransactions(false);
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem(STORAGE_PHONE);
    localStorage.removeItem(STORAGE_NAME);
    setWhatsapp("");
    setUserName("");
    setCustomers([]);
    setSelectedCustomer(null);
    setIsLoggedIn(false);
    setActiveTab("wallet");
  }

  // Search programs
  async function handleSearch(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    const res = await searchFidelityProgramsAction(searchQuery);
    if (res.success && res.programs) {
      setSearchResults(res.programs);
    }
    setSearching(false);
  }

  // Quick register to new program from search
  async function handleRegisterToProgram(program: any) {
    const nameToRegister = userName || localStorage.getItem(STORAGE_NAME) || "Cliente";
    setRegisteringProgram(program.id);
    
    const res = await registerCustomerDirectAction(program.id, nameToRegister, whatsapp);
    if (res.success) {
      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      // Refresh user's wallet
      await loadLoyaltyData(whatsapp);
      // Select the new program immediately
      const newCustomer = res.customer;
      if (newCustomer) {
        setSelectedCustomer({
          ...newCustomer,
          program: program
        });
      }
      alert(`Cadastrado com sucesso no Clube de Fidelidade de ${program.bioSite.businessName}!`);
    } else {
      alert(res.error || "Erro ao se cadastrar.");
    }
    setRegisteringProgram(null);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-6 text-white">
        <Loader2 className="w-10 h-10 text-violet-500 animate-spin mb-4" />
        <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Carregando Carteira...</p>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8 bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-fuchsia-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
              <Gift className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">Clube de Fidelidade</h1>
            <p className="text-zinc-400 text-xs max-w-xs mx-auto">
              Acompanhe seus carimbos, pontos e cashback de seus estabelecimentos favoritos em um único lugar.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Seu Nome</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
                <input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Como quer ser chamado?"
                  className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Seu WhatsApp</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
                <input
                  required
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600"
                />
              </div>
            </div>

            {authError && (
              <p className="text-red-400 text-xs font-semibold text-center">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-violet-500/25 transition-all text-sm flex items-center justify-center gap-2"
            >
              {loggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Entrar na Minha Carteira
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-[#09090b]/80 backdrop-blur-md border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-black leading-none">Fidelidade Card</h2>
            <span className="text-[10px] text-zinc-500 font-semibold">{whatsapp}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isStandalone && (
            <button
              onClick={() => {
                setActiveTab("pwa");
                handleTriggerInstall();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600/10 border border-violet-500/30 text-violet-400 hover:bg-violet-600 hover:text-white text-xs font-bold transition-all shadow-sm active:scale-95"
            >
              <Download className="w-3.5 h-3.5 animate-pulse" />
              <span>Baixar App</span>
            </button>
          )}

          <button 
            onClick={handleLogout}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-lg mx-auto w-full">
        {selectedCustomer ? (
          /* DETAILS SCREEN (VIRTUAL CARD DETAIL) */
          <div className="space-y-6">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="flex items-center gap-2 text-zinc-400 hover:text-white text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para a Carteira
            </button>

            {/* Glassmorphic Virtual Card */}
            <div 
              className="relative overflow-hidden rounded-3xl border p-6 shadow-2xl flex flex-col justify-between aspect-[1.58/1] text-white"
              style={{
                background: `linear-gradient(135deg, ${selectedCustomer.program.bioSite.primaryColor || '#8b5cf6'} 0%, #0d0d12 70%)`,
                borderColor: `${selectedCustomer.program.bioSite.primaryColor || '#8b5cf6'}44`
              }}
            >
              <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black tracking-tight">{selectedCustomer.program.bioSite.businessName}</h3>
                  <span className="text-[10px] opacity-75 font-semibold uppercase tracking-wider">
                    {selectedCustomer.program.type === "STAMPS" && "Cartão Fidelidade"}
                    {selectedCustomer.program.type === "CASHBACK" && "Cartão Cashback"}
                    {selectedCustomer.program.type === "POINTS" && "Clube de Pontos"}
                  </span>
                </div>
                {selectedCustomer.program.bioSite.logoUrl ? (
                  <img 
                    src={selectedCustomer.program.bioSite.logoUrl} 
                    alt="Logo" 
                    className="w-10 h-10 rounded-xl object-cover bg-white/10 p-0.5 border border-white/20"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-black text-white/50">
                    {selectedCustomer.program.bioSite.businessName[0]}
                  </div>
                )}
              </div>

              <div className="my-4">
                {selectedCustomer.program.type === "STAMPS" && (
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black">{selectedCustomer.stampsCount}</span>
                    <span className="text-xs opacity-75">/ {selectedCustomer.program.stampsRequired} carimbos</span>
                  </div>
                )}
                {selectedCustomer.program.type === "CASHBACK" && (
                  <div className="space-y-0.5">
                    <span className="text-xs opacity-75">Saldo Disponível</span>
                    <h2 className="text-3xl font-black">R$ {selectedCustomer.cashbackBalance.toFixed(2)}</h2>
                  </div>
                )}
                {selectedCustomer.program.type === "POINTS" && (
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black">{selectedCustomer.pointsBalance}</span>
                    <span className="text-xs opacity-75">pontos</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-end border-t border-white/10 pt-3">
                <div>
                  <span className="text-[9px] opacity-60 uppercase block">Portador</span>
                  <span className="text-xs font-bold">{selectedCustomer.name}</span>
                </div>
                <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] font-bold">Verificado</span>
                </div>
              </div>
            </div>

            {/* QR Code and Validation Section */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 text-center space-y-4">
              <div>
                <h4 className="font-bold text-sm">QR Code do Cliente</h4>
                <p className="text-zinc-500 text-xs mt-1">Apresente este código no estabelecimento para ganhar pontos/carimbos ou resgatar prêmios.</p>
              </div>

              <div className="flex justify-center p-3 bg-white rounded-2xl max-w-[180px] mx-auto">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${selectedCustomer.id}`} 
                  alt="QR Code do Cliente"
                  className="w-40 h-40"
                />
              </div>

              <div className="text-[10px] text-zinc-500 bg-zinc-950/60 rounded-xl py-2 px-3 inline-block">
                ID do Cartão: <span className="font-mono select-all">{selectedCustomer.id}</span>
              </div>
            </div>

            {/* Reward / Goal Section */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-violet-400" />
                <h4 className="font-black text-sm">Regras & Prêmios</h4>
              </div>

              {selectedCustomer.program.type === "STAMPS" && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-400">
                    A cada visita/serviço, você ganha 1 carimbo. Ao completar **{selectedCustomer.program.stampsRequired} carimbos**, você ganha:
                  </p>
                  <div className="p-3 bg-violet-600/10 border border-violet-500/20 rounded-2xl flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />
                    <span className="text-xs font-bold text-white">{selectedCustomer.program.rewardText}</span>
                  </div>

                  {/* Premium Stamp Board visualization */}
                  <div 
                    className="relative overflow-hidden rounded-3xl mt-4 transform transition-transform cursor-default"
                    style={{ 
                      background: "linear-gradient(145deg, #1e1b4b 0%, #312e81 25%, #4c1d95 50%, #6d28d9 75%, #7c3aed 100%)",
                      boxShadow: "0 20px 60px -15px rgba(109, 40, 217, 0.4), 0 0 0 1px rgba(255,255,255,0.08)"
                    }}
                  >
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-400/10 rounded-full blur-xl" />
                    <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-xl" />
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    
                    <div className="relative z-10 p-7">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xl" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
                            <Gift className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-black text-white text-base tracking-tight" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>Cartão Fidelidade</h4>
                            <p className="text-[10px] font-semibold" style={{ color: "#c4b5fd" }}>{selectedCustomer.name}</p>
                          </div>
                        </div>
                        <div className="px-3 py-1.5 rounded-full text-xs font-black" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#fff", boxShadow: "0 4px 15px rgba(245, 158, 11, 0.3)" }}>
                          {selectedCustomer.stampsCount} / {selectedCustomer.program.stampsRequired}
                        </div>
                      </div>
                      
                      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(selectedCustomer.program.stampsRequired, 5)}, 1fr)` }}>
                        {Array.from({ length: selectedCustomer.program.stampsRequired }).map((_, i) => {
                          const isStamped = i < selectedCustomer.stampsCount;
                          const colors = [
                            "from-violet-500 to-purple-600",
                            "from-fuchsia-500 to-pink-600", 
                            "from-pink-500 to-rose-600",
                            "from-amber-400 to-orange-500",
                            "from-emerald-400 to-teal-500",
                            "from-cyan-400 to-blue-500",
                            "from-blue-500 to-indigo-600",
                            "from-rose-400 to-red-500",
                            "from-lime-400 to-green-500",
                            "from-yellow-400 to-amber-500"
                          ];
                          const colorClass = colors[i % colors.length];
                          
                          return (
                            <div key={i} className="flex flex-col items-center gap-1.5">
                              <div 
                                className={`w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden transition-all duration-500 ${
                                  isStamped 
                                    ? `bg-gradient-to-br ${colorClass} shadow-lg scale-110` 
                                    : "bg-white/10 border-2 border-dashed border-white/30"
                                }`}
                                style={isStamped ? { boxShadow: "0 4px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)" } : {}}
                              >
                                {isStamped ? (
                                  <>
                                    <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-2xl" />
                                    <X strokeWidth={4} className="w-8 h-8 text-white relative animate-in zoom-in duration-300" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
                                  </>
                                ) : (
                                  <>
                                    <Stamp className="w-5 h-5 text-white/40 mb-0.5" />
                                    <span className="text-[9px] font-black text-white/30 absolute bottom-1">{i + 1}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="my-5 flex items-center gap-3">
                        <div className="flex-1 h-[1px] bg-white/10" />
                        <Stamp className="w-4 h-4 text-white/30" />
                        <div className="flex-1 h-[1px] bg-white/10" />
                      </div>
                    </div>
                  </div>

                  {selectedCustomer.stampsCount >= selectedCustomer.program.stampsRequired && (
                    <button
                      onClick={() => alert("Apresente seu QR Code acima ao profissional para retirar seu prêmio!")}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
                    >
                      Prêmio Disponível! Retirar no Caixa
                    </button>
                  )}
                </div>
              )}

              {selectedCustomer.program.type === "CASHBACK" && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-400">
                    Você ganha **{selectedCustomer.program.cashbackPercent}%** de volta de todas as suas compras em saldo para gastar na loja.
                  </p>
                  <div className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs">
                    <span className="text-zinc-500">Mínimo para resgate:</span>
                    <span className="font-bold">R$ {selectedCustomer.program.minRedeemAmount.toFixed(2)}</span>
                  </div>

                  {selectedCustomer.cashbackBalance >= selectedCustomer.program.minRedeemAmount && selectedCustomer.cashbackBalance > 0 ? (
                    <button
                      onClick={() => alert("Apresente seu QR Code ao caixa para aplicar seu cashback de R$ " + selectedCustomer.cashbackBalance.toFixed(2) + " na sua próxima compra.")}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
                    >
                      Resgatar Saldo no Caixa
                    </button>
                  ) : (
                    <div className="p-3 bg-zinc-950/60 border border-zinc-800/60 rounded-xl text-center text-[10px] text-zinc-500">
                      O saldo mínimo para resgatar é de R$ {selectedCustomer.program.minRedeemAmount.toFixed(2)}
                    </div>
                  )}
                </div>
              )}

              {selectedCustomer.program.type === "POINTS" && (
                <div className="space-y-4">
                  <p className="text-xs text-zinc-400">
                    Você ganha **{selectedCustomer.program.pointsPerReal} pontos** a cada R$ 1,00 gasto. Acumule pontos e troque por prêmios!
                  </p>
                  
                  {/* Progress bar to threshold */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-400">Progresso do Prêmio</span>
                      <span>{selectedCustomer.pointsBalance} / {selectedCustomer.program.pointsRewardThreshold} pts</span>
                    </div>
                    <div className="w-full bg-zinc-950 border border-zinc-800 h-3 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-violet-600 to-fuchsia-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (selectedCustomer.pointsBalance / selectedCustomer.program.pointsRewardThreshold) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-violet-600/10 border border-violet-500/20 rounded-2xl flex items-center gap-3">
                    <Star className="w-5 h-5 text-violet-400 shrink-0" />
                    <div>
                      <span className="text-[10px] text-zinc-400 block uppercase font-black">Meta de Pontos</span>
                      <span className="text-xs font-bold text-white">{selectedCustomer.program.rewardText}</span>
                    </div>
                  </div>

                  {selectedCustomer.pointsBalance >= selectedCustomer.program.pointsRewardThreshold && (
                    <button
                      onClick={() => alert("Apresente seu QR Code ao profissional para validar e trocar seus pontos pelo prêmio!")}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors text-xs uppercase tracking-wider"
                    >
                      Trocar por Prêmio!
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Transactions / History for this program */}
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-zinc-400" />
                <h4 className="font-bold text-sm">Histórico de Transações</h4>
              </div>

              {loadingTransactions ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                </div>
              ) : transactions.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-4">Nenhuma transação registrada ainda.</p>
              ) : (
                <div className="space-y-3">
                  {transactions.map((t) => {
                    const isCredit = t.type.startsWith("CREDIT");
                    return (
                      <div key={t.id} className="flex justify-between items-center py-2 border-b border-zinc-800/40 last:border-0">
                        <div>
                          <p className="text-xs font-bold text-white">{t.description || "Transação de Fidelidade"}</p>
                          <span className="text-[9px] text-zinc-500">{new Date(t.createdAt).toLocaleDateString("pt-BR", { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-black ${isCredit ? "text-emerald-400" : "text-violet-400"}`}>
                            {isCredit ? "+" : "-"}
                            {selectedCustomer.program.type === "STAMPS" && `${t.valueAmount} stamp(s)`}
                            {selectedCustomer.program.type === "CASHBACK" && `R$ ${t.valueAmount.toFixed(2)}`}
                            {selectedCustomer.program.type === "POINTS" && `${t.pointsAmount} pts`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* GENERAL WALLET TAB VIEW */
          <div>
            {activeTab === "wallet" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black">Minha Carteira</h3>
                    <p className="text-zinc-500 text-xs">Você está cadastrado em {customers.length} programas.</p>
                  </div>
                </div>

                {customers.length === 0 ? (
                  <div className="space-y-6">
                    {/* Available programs to join */}
                    {loadingPrograms ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                      </div>
                    ) : availablePrograms.length > 0 ? (
                      <div className="space-y-4">
                        <div className="text-center space-y-1">
                          <h4 className="text-sm font-bold">Programas Disponíveis</h4>
                          <p className="text-zinc-500 text-xs">Toque em "Entrar" para se cadastrar e começar a ganhar prêmios!</p>
                        </div>
                        <div className="space-y-3">
                          {availablePrograms.map((p) => {
                            const brandColor = p.bioSite?.primaryColor || "#8b5cf6";
                            return (
                              <div key={p.id} className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 flex justify-between items-center gap-4">
                                <div className="flex items-center gap-3">
                                  {p.bioSite?.logoUrl ? (
                                    <img src={p.bioSite.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover" />
                                  ) : (
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white" style={{ backgroundColor: `${brandColor}44` }}>
                                      {p.bioSite?.businessName?.[0] || "?"}
                                    </div>
                                  )}
                                  <div>
                                    <h4 className="font-bold text-sm">{p.bioSite?.businessName || "Estabelecimento"}</h4>
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                                      {p.type === "STAMPS" && "Fidelidade (Carimbos)"}
                                      {p.type === "CASHBACK" && "Cashback"}
                                      {p.type === "POINTS" && "Pontos"}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleRegisterToProgram(p)}
                                  disabled={registeringProgram === p.id}
                                  className="bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1"
                                >
                                  {registeringProgram === p.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <><Plus className="w-3.5 h-3.5" /> Entrar</>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl space-y-4">
                        <div className="mx-auto w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center text-zinc-700">
                          <Wallet className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold">Nenhum programa disponível</h4>
                          <p className="text-zinc-500 text-xs max-w-xs mx-auto px-4">Use a aba "Buscar" ou escaneie o QR Code em um estabelecimento parceiro para começar a ganhar prêmios!</p>
                        </div>
                        <button
                          onClick={() => setActiveTab("search")}
                          className="inline-flex items-center gap-1.5 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/20 text-violet-300 text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
                        >
                          <Compass className="w-4 h-4" />
                          Buscar Estabelecimentos
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {customers.map((c) => {
                      const brandColor = c.program.bioSite.primaryColor || "#8b5cf6";
                      return (
                        <div
                          key={c.id}
                          onClick={() => setSelectedCustomer(c)}
                          className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 hover:border-zinc-700 transition-all cursor-pointer flex justify-between items-center gap-4 hover:shadow-xl hover:shadow-violet-950/10"
                        >
                          <div 
                            className="absolute top-0 left-0 w-1.5 h-full" 
                            style={{ backgroundColor: brandColor }}
                          />

                          <div className="flex items-center gap-3">
                            {c.program.bioSite.logoUrl ? (
                              <img 
                                src={c.program.bioSite.logoUrl} 
                                alt="Logo" 
                                className="w-10 h-10 rounded-xl object-cover"
                              />
                            ) : (
                              <div 
                                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white"
                                style={{ backgroundColor: `${brandColor}44` }}
                              >
                                {c.program.bioSite.businessName[0]}
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-sm group-hover:text-violet-400 transition-colors">{c.program.bioSite.businessName}</h4>
                              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                                {c.program.type === "STAMPS" && "Carimbos"}
                                {c.program.type === "CASHBACK" && "Cashback"}
                                {c.program.type === "POINTS" && "Pontos"}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex items-center gap-2">
                            <div>
                              {c.program.type === "STAMPS" && (
                                <span className="text-sm font-black text-white">{c.stampsCount} / {c.program.stampsRequired}</span>
                              )}
                              {c.program.type === "CASHBACK" && (
                                <span className="text-sm font-black text-emerald-400">R$ {c.cashbackBalance.toFixed(2)}</span>
                              )}
                              {c.program.type === "POINTS" && (
                                <span className="text-sm font-black text-violet-400">{c.pointsBalance} pts</span>
                              )}
                            </div>
                            <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SEARCH TAB VIEW */}
            {activeTab === "search" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black">Adicionar Estabelecimento</h3>
                  <p className="text-zinc-500 text-xs">Busque salões ou lojas e participe de seus programas de fidelidade.</p>
                </div>

                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nome ou slug..."
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-violet-500 rounded-xl pl-9 pr-4 py-3 text-sm text-white outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-violet-600 hover:bg-violet-500 px-5 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
                  >
                    Buscar
                  </button>
                </form>

                {searching ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                  </div>
                ) : searchResults.length === 0 ? (
                  searchQuery ? (
                    <p className="text-xs text-zinc-500 text-center py-8">Nenhum estabelecimento encontrado com este nome.</p>
                  ) : null
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((p) => {
                      const alreadyMember = customers.some((c) => c.loyaltyProgramId === p.id);
                      const brandColor = p.bioSite.primaryColor || "#8b5cf6";
                      return (
                        <div key={p.id} className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4 flex justify-between items-center gap-4">
                          <div className="flex items-center gap-3">
                            {p.bioSite.logoUrl ? (
                              <img src={p.bioSite.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white" style={{ backgroundColor: `${brandColor}44` }}>
                                {p.bioSite.businessName[0]}
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-sm">{p.bioSite.businessName}</h4>
                              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                                {p.type === "STAMPS" && "Fidelidade (Carimbos)"}
                                {p.type === "CASHBACK" && "Cashback"}
                                {p.type === "POINTS" && "Pontos"}
                              </span>
                            </div>
                          </div>

                          {alreadyMember ? (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-lg border border-emerald-500/20">
                              Cadastrado
                            </span>
                          ) : (
                            <button
                              onClick={() => handleRegisterToProgram(p)}
                              disabled={registeringProgram === p.id}
                              className="bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1"
                            >
                              {registeringProgram === p.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" /> Entrar
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* GLOBAL TRANSACTION HISTORY TAB VIEW */}
            {activeTab === "history" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black">Meu Histórico</h3>
                  <p className="text-zinc-500 text-xs">Suas atividades e recompensas resgatadas.</p>
                </div>

                {customers.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-12">Nenhum programa cadastrado para exibir histórico.</p>
                ) : (
                  <div className="space-y-4">
                    {customers.map((c) => (
                      <div key={c.id} className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="font-bold text-xs text-violet-400">{c.program.bioSite.businessName}</h4>
                          <span className="text-[9px] text-zinc-500 uppercase">{c.program.type}</span>
                        </div>
                        <CustomerMiniHistory customerId={c.id} type={c.program.type} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* REFERRAL TAB VIEW */}
            {activeTab === "referral" && (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-900/40">
                    <Share2 className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-black">Indique e Ganhe 🎁</h3>
                  <p className="text-zinc-500 text-xs max-w-xs mx-auto">Compartilhe seu link exclusivo. Quando seu indicado confirmar um serviço, você ganha recompensas na sua carteira!</p>
                </div>

                {!referralLink ? (
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-emerald-950/40 border border-emerald-900/40 rounded-xl">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      <p className="text-xs text-zinc-400">Você só recebe quando o autônomo confirmar o serviço realizado pelo seu indicado. Sistema anti-fraude ativo.</p>
                    </div>
                    <button
                      onClick={async () => {
                        if (!whatsapp || !userName) return;
                        setLoadingReferral(true);
                        // Find a program that the customer is part of to associate referral
                        const programBioSiteId = customers[0]?.program?.bioSiteId;
                        if (!programBioSiteId) {
                          alert("Você precisa estar cadastrado em um programa de fidelidade para criar um link de indicação.");
                          setLoadingReferral(false);
                          return;
                        }
                        const res = await createReferralLinkAction(programBioSiteId, userName, whatsapp);
                        if ((res as any).success) {
                          setReferralLink((res as any).link);
                        } else {
                          alert((res as any).error || "Erro ao criar link");
                        }
                        setLoadingReferral(false);
                      }}
                      disabled={loadingReferral || customers.length === 0}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-black text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {loadingReferral ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gift className="w-4 h-4" />}
                      {loadingReferral ? "Gerando link..." : "Gerar Meu Link de Indicação"}
                    </button>
                    {customers.length === 0 && (
                      <p className="text-xs text-zinc-500 text-center">Cadastre-se em um programa de fidelidade primeiro para criar seu link de indicação.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-3">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Meu Link Exclusivo</p>
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5">
                        <span className="flex-1 text-xs font-mono text-violet-400 truncate">
                          {typeof window !== 'undefined' ? `${window.location.origin}/ref/${referralLink.code}` : `/ref/${referralLink.code}`}
                        </span>
                        <button
                          onClick={() => {
                            const url = typeof window !== 'undefined' ? `${window.location.origin}/ref/${referralLink.code}` : '';
                            navigator.clipboard.writeText(url);
                            setCopiedRef(true);
                            setTimeout(() => setCopiedRef(false), 2000);
                          }}
                          className="shrink-0 text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          {copiedRef ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      
                      <button
                        onClick={() => {
                          const url = typeof window !== 'undefined' ? `${window.location.origin}/ref/${referralLink.code}` : '';
                          const msg = encodeURIComponent(`Olá! Estou te indicando um serviço incrível 🎁 Clique no link e ganhe desconto especial: ${url}`);
                          window.open(`https://wa.me/?text=${msg}`, '_blank');
                        }}
                        className="w-full py-3 rounded-xl bg-emerald-700/20 hover:bg-emerald-700/30 border border-emerald-700/30 text-emerald-400 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                      >
                        📲 Compartilhar no WhatsApp
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-3 text-center">
                        <p className="text-xl font-black text-violet-400">{referralLink.clickCount || 0}</p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Cliques</p>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-3 text-center">
                        <p className="text-xl font-black text-emerald-400">{referralLink.convertedCount || 0}</p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Conversões</p>
                      </div>
                      <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-3 text-center">
                        <p className="text-xl font-black text-yellow-400">R$ {(referralLink.wallet?.availableBalance || 0).toFixed(0)}</p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Ganho</p>
                      </div>
                    </div>

                    <a
                      href={typeof window !== 'undefined' ? `${window.location.origin}/ref/${referralLink.code}/carteira` : `/ref/${referralLink.code}/carteira`}
                      target="_blank"
                      className="w-full py-3 rounded-xl bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-700/50 text-zinc-300 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                    >
                      <Wallet className="w-4 h-4" /> Ver Minha Carteira Completa
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* PWA INSTALL GUIDE VIEW */}
            {activeTab === "pwa" && (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 bg-violet-600/10 rounded-full flex items-center justify-center text-violet-400">
                    <Smartphone className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-black">Baixar no Celular</h3>
                  <p className="text-zinc-500 text-xs max-w-xs mx-auto">
                    Instale este aplicativo na sua tela de início para acessar rapidamente seus prêmios sem precisar abrir o navegador.
                  </p>
                </div>

                {/* BOTÃO PRINCIPAL DE BAIXAR / INSTALAR */}
                <div className="p-1 rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 shadow-2xl shadow-violet-500/25">
                  <button
                    onClick={handleTriggerInstall}
                    className="w-full flex items-center justify-between gap-3 py-4 px-5 bg-zinc-950 hover:bg-zinc-900 active:scale-[0.99] rounded-[22px] text-white transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center text-white shadow-lg shadow-violet-600/30 group-hover:scale-105 transition-transform shrink-0">
                        <Download className="w-6 h-6 animate-bounce" />
                      </div>
                      <div className="text-left">
                        <span className="block font-black text-sm text-white">
                          {isStandalone ? "Aplicativo Já Instalado ✅" : "Baixar / Instalar Aplicativo"}
                        </span>
                        <span className="block text-[11px] text-zinc-400 font-medium">
                          {isStandalone ? "Você já está na versão aplicativo" : "Toque aqui para instalar agora no celular"}
                        </span>
                      </div>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-violet-600 text-white font-black text-xs uppercase tracking-wider shrink-0 group-hover:bg-violet-500 transition-colors shadow-md">
                      {isStandalone ? "Instalado" : "Instalar"}
                    </div>
                  </button>
                </div>

                {/* Card iPhone */}
                <div className="space-y-4 bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-violet-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-violet-500" />
                      No iPhone (iOS / Safari)
                    </h4>
                    <span className="text-[10px] font-semibold text-zinc-500">Safari</span>
                  </div>
                  <ol className="list-decimal list-inside text-xs text-zinc-400 space-y-2 pl-1">
                    <li>Abra este site pelo navegador <strong>Safari</strong>.</li>
                    <li>Toque no botão de <strong>Compartilhar</strong> (ícone com um quadrado e uma seta para cima).</li>
                    <li>Role as opções para baixo e toque em <strong>&quot;Adicionar à Tela de Início&quot;</strong>.</li>
                    <li>Confirme tocando em <strong>&quot;Adicionar&quot;</strong> no canto superior direito.</li>
                  </ol>
                  <button
                    onClick={() => setShowInstallPopup(true)}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-300 text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Share className="w-4 h-4" />
                    Ver Guia Visual do iPhone
                  </button>
                </div>

                {/* Card Android */}
                <div className="space-y-4 bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-fuchsia-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-fuchsia-500" />
                      No Android (Chrome / Samsung Internet)
                    </h4>
                    <span className="text-[10px] font-semibold text-zinc-500">Chrome</span>
                  </div>
                  <ol className="list-decimal list-inside text-xs text-zinc-400 space-y-2 pl-1">
                    <li>Toque nos <strong>três pontinhos</strong> no canto superior direito do navegador.</li>
                    <li>Selecione <strong>&quot;Instalar aplicativo&quot;</strong> ou <strong>&quot;Adicionar à tela de início&quot;</strong>.</li>
                    <li>Confirme a instalação na janela popup que abrir.</li>
                  </ol>
                  <button
                    onClick={handleTriggerInstall}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-fuchsia-600/20 hover:bg-fuchsia-600/30 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Instalar Direto no Android
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Dynamic Glassmorphic Bottom Navigation Bar */}
      {!selectedCustomer && (
        <nav className="fixed bottom-4 left-4 right-4 bg-zinc-900/70 border border-zinc-800/80 rounded-2xl p-2 backdrop-blur-lg flex justify-around items-center z-40 max-w-md mx-auto shadow-2xl">
          {[
            { id: "wallet", label: "Carteira", icon: Wallet },
            { id: "search", label: "Buscar", icon: Compass },
            { id: "history", label: "Histórico", icon: Clock },
            { id: "referral", label: "Indicar", icon: Share2 },
            { id: "pwa", label: "Baixar", icon: Smartphone }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all ${
                  isActive 
                    ? "bg-violet-600/10 text-violet-400 font-bold" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-[9px] uppercase tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* POPUP MODAL PARA INSTALAR O APP (AO LOGAR) */}
      {showInstallPopup && !isStandalone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-center animate-in zoom-in-95 duration-200">
            {/* Background Glows */}
            <div className="absolute -top-12 -right-12 w-44 h-44 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-fuchsia-600/20 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={() => {
                setShowInstallPopup(false);
                sessionStorage.setItem("pwa_install_dismissed_session", "true");
              }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-xl shadow-violet-600/30 mb-3 animate-bounce">
              <Download className="w-8 h-8 text-white" />
            </div>

            <span className="inline-block px-3 py-1 bg-violet-500/10 border border-violet-500/30 rounded-full text-[10px] font-black uppercase tracking-wider text-violet-400 mb-2">
              🎉 Acesso Liberado!
            </span>

            <h3 className="text-xl font-black text-white tracking-tight">
              Instale o App no seu Celular
            </h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              Adicione à tela de início para acessar seus carimbos, pontos e prêmios com 1 toque, sem precisar abrir o navegador!
            </p>

            {/* Benefícios */}
            <div className="my-4 p-3.5 bg-zinc-950/70 border border-zinc-800/80 rounded-2xl text-left space-y-2 text-xs text-zinc-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Acesso direto na tela inicial sem senha</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Notificações de prêmios e novidades</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Super leve, ocupa zero de memória</span>
              </div>
            </div>

            {/* iOS ou Botão Nativo */}
            {isIOS ? (
              <div className="space-y-3">
                <div className="bg-violet-950/40 border border-violet-800/50 rounded-2xl p-4 text-left text-xs text-zinc-200 space-y-2.5">
                  <p className="font-bold text-violet-400 flex items-center gap-1.5">
                    <Share className="w-4 h-4" /> No iPhone (Safari):
                  </p>
                  <p className="flex items-center gap-2 text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-300 text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                    Toque no botão <strong>Compartilhar</strong> (ícone com seta ⬆️ no rodapé).
                  </p>
                  <p className="flex items-center gap-2 text-zinc-300">
                    <span className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-300 text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                    Role e toque em <strong>&quot;Adicionar à Tela de Início&quot;</strong>.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowInstallPopup(false);
                    sessionStorage.setItem("pwa_install_dismissed_session", "true");
                  }}
                  className="w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg"
                >
                  Entendi, vou adicionar
                </button>
              </div>
            ) : (
              <button
                onClick={handleTriggerInstall}
                className="w-full py-3.5 px-5 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black rounded-xl text-sm transition-all shadow-xl shadow-violet-500/30 flex items-center justify-center gap-2.5 active:scale-98"
              >
                <Download className="w-5 h-5" />
                <span>Baixar e Instalar App Agora</span>
              </button>
            )}

            <button
              onClick={() => {
                setShowInstallPopup(false);
                sessionStorage.setItem("pwa_install_dismissed_session", "true");
              }}
              className="mt-3 text-xs text-zinc-500 hover:text-zinc-400 transition-colors block mx-auto py-1"
            >
              Agora não, continuar no navegador
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Mini Component to fetch transactions per customer item in Global History Tab
function CustomerMiniHistory({ customerId, type }: { customerId: string; type: string }) {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTxs() {
      const res = await getTransactionsAction(customerId);
      if (res.success && res.transactions) {
        setTxs(res.transactions);
      }
      setLoading(false);
    }
    fetchTxs();
  }, [customerId]);

  if (loading) {
    return <Loader2 className="w-4 h-4 animate-spin text-zinc-600 mx-auto" />;
  }

  if (txs.length === 0) {
    return <p className="text-[10px] text-zinc-600">Sem atividades recentes.</p>;
  }

  return (
    <div className="space-y-1.5">
      {txs.slice(0, 3).map((t) => {
        const isCredit = t.type.startsWith("CREDIT");
        return (
          <div key={t.id} className="flex justify-between text-[10px]">
            <span className="text-zinc-500 truncate max-w-[150px]">{t.description || "Crédito"}</span>
            <span className={`font-bold ${isCredit ? "text-emerald-500" : "text-violet-500"}`}>
              {isCredit ? "+" : "-"}
              {type === "STAMPS" && `${t.valueAmount} stamp(s)`}
              {type === "CASHBACK" && `R$ ${t.valueAmount.toFixed(2)}`}
              {type === "POINTS" && `${t.pointsAmount} pts`}
            </span>
          </div>
        );
      })}
    </div>
  );
}
