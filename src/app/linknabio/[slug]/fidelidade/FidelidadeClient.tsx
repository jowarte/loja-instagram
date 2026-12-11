"use client";

import React, { useState, useEffect } from "react";
import { Gift, Phone, User, Loader2, CheckCircle2, ShieldCheck, Ticket } from "lucide-react";
import { registerLoyaltyCustomerAction, getLoyaltyCustomerAction, addLoyaltyStampAction, redeemLoyaltyRewardAction } from "@/app/admin/linknabio/actions";
import confetti from "canvas-confetti";

export default function FidelidadeClient({ program }: { program: any }) {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<any>(null);
  
  // Registration state
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [registering, setRegistering] = useState(false);

  // Validation modal state
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [validating, setValidating] = useState(false);
  const [pinError, setPinError] = useState("");

  const STORAGE_KEY = `loyalty_customer_${program.id}`;

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    if (savedId) {
      loadCustomer(savedId);
    } else {
      setLoading(false);
    }
  }, []);

  async function loadCustomer(id: string) {
    const res = await getLoyaltyCustomerAction(id);
    if (res.success) {
      setCustomer(res.customer);
    } else {
      localStorage.removeItem(STORAGE_KEY); // Invalid id
    }
    setLoading(false);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !whatsapp) return;
    
    setRegistering(true);
    const res = await registerLoyaltyCustomerAction(program.id, name, whatsapp);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      localStorage.setItem(STORAGE_KEY, res.customer.id);
    }
    setRegistering(false);
  }

  async function handleValidate(e: React.FormEvent) {
    e.preventDefault();
    if (!pin) return;
    
    setValidating(true);
    setPinError("");
    
    const res = await addLoyaltyStampAction(customer.id, pin);
    if (res.success) {
      // Success! Update customer data
      await loadCustomer(customer.id);
      setShowPinModal(false);
      setPin("");
      
      // Celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [program.primaryColor, '#ffffff']
      });
    } else {
      setPinError(res.error || "Erro ao validar");
    }
    
    setValidating(false);
  }

  async function handleRedeem() {
    const confirm = window.confirm("Atenção: Apenas o funcionário deve clicar neste botão ao entregar seu prêmio. Deseja resgatar?");
    if (!confirm) return;
    
    setValidating(true);
    const res = await redeemLoyaltyRewardAction(customer.id);
    if (res.success) {
      await loadCustomer(customer.id);
      alert("Prêmio resgatado com sucesso!");
    }
    setValidating(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: program.bgColor }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: program.primaryColor }} />
      </div>
    );
  }

  // Se não está logado
  if (!customer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: program.bgColor, color: program.textColor }}>
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: `${program.primaryColor}22` }}>
            <Gift className="w-10 h-10" style={{ color: program.primaryColor }} />
          </div>
          
          <div>
            <h1 className="text-2xl font-black mb-2">{program.siteName}</h1>
            <p className="text-sm opacity-80">Cadastre-se no nosso Clube de Fidelidade e ganhe prêmios exclusivos!</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-xs font-bold opacity-80">Seu Nome</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como gostaria de ser chamada?"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/20 border border-white/10 focus:border-white/30 outline-none text-sm transition-all"
                  style={{ color: program.textColor }}
                />
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold opacity-80">Seu WhatsApp</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                <input
                  required
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/20 border border-white/10 focus:border-white/30 outline-none text-sm transition-all"
                  style={{ color: program.textColor }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={registering}
              className="w-full py-3.5 rounded-2xl font-bold text-sm mt-4 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-70"
              style={{ backgroundColor: program.primaryColor, color: "#fff" }}
            >
              {registering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Entrar no Clube"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Cartão Fidelidade
  const isWinner = customer.stampsCount >= program.stampsRequired;

  return (
    <div className="min-h-screen p-6 flex flex-col max-w-md mx-auto" style={{ backgroundColor: program.bgColor, color: program.textColor }}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black">{program.siteName}</h2>
          <p className="text-xs opacity-70">Olá, {customer.name}!</p>
        </div>
        <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: `${program.primaryColor}22` }}>
          <Gift className="w-6 h-6" style={{ color: program.primaryColor }} />
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl p-6 shadow-2xl relative overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: `1px solid ${program.primaryColor}33` }}>
        {/* Decorator */}
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-30" style={{ backgroundColor: program.primaryColor }} />
        
        <div className="relative z-10 text-center space-y-2 mb-8">
          {isWinner ? (
            <>
              <h3 className="text-2xl font-black" style={{ color: program.primaryColor }}>Parabéns! 🎉</h3>
              <p className="text-sm opacity-90">Você completou sua cartela e ganhou:</p>
              <div className="inline-block mt-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/10">
                {program.rewardText}
              </div>
            </>
          ) : (
            <>
              <h3 className="text-xl font-bold">Faltam {program.stampsRequired - customer.stampsCount} selos</h3>
              <p className="text-sm opacity-70">Complete para ganhar: <strong style={{ color: program.primaryColor }}>{program.rewardText}</strong></p>
            </>
          )}
        </div>

        {/* Stamps Grid */}
        <div className="grid grid-cols-5 gap-3 mb-8">
          {Array.from({ length: program.stampsRequired }).map((_, i) => {
            const hasStamp = i < customer.stampsCount;
            return (
              <div 
                key={i} 
                className="aspect-square rounded-full flex items-center justify-center relative shadow-inner"
                style={{ 
                  backgroundColor: hasStamp ? program.primaryColor : 'rgba(0,0,0,0.2)',
                  border: `2px solid ${hasStamp ? program.primaryColor : 'rgba(255,255,255,0.1)'}`
                }}
              >
                {hasStamp && (
                  <CheckCircle2 className="w-1/2 h-1/2 text-white" />
                )}
              </div>
            );
          })}
        </div>

        {/* Action Button */}
        {isWinner ? (
          <button
            onClick={handleRedeem}
            disabled={validating}
            className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all active:scale-95 disabled:opacity-50"
            style={{ backgroundColor: program.primaryColor, color: '#fff' }}
          >
            <Ticket className="w-5 h-5" />
            RESGATAR PRÊMIO
          </button>
        ) : (
          <button
            onClick={() => setShowPinModal(true)}
            className="w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: program.textColor }}
          >
            <ShieldCheck className="w-5 h-5" style={{ color: program.primaryColor }} />
            Sou funcionário: Validar Visita
          </button>
        )}
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-zinc-900 rounded-3xl p-6 shadow-2xl relative" style={{ border: `1px solid ${program.primaryColor}44` }}>
            <button 
              onClick={() => setShowPinModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              x
            </button>
            <h3 className="text-lg font-bold text-white text-center mb-1">Acesso Restrito</h3>
            <p className="text-xs text-zinc-400 text-center mb-6">Peça ao funcionário para digitar o PIN.</p>
            
            <form onSubmit={handleValidate} className="space-y-4">
              <input
                autoFocus
                type="password"
                pattern="[0-9]*"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full bg-black/50 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-4 text-2xl text-center text-white font-mono tracking-[1em] outline-none"
              />
              {pinError && <p className="text-xs text-red-400 text-center">{pinError}</p>}
              
              <button
                type="submit"
                disabled={validating || pin.length < 4}
                className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: program.primaryColor, color: '#fff' }}
              >
                {validating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirmar"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
