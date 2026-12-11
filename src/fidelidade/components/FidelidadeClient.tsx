/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Gift, Phone, User, Loader2, CheckCircle2, ShieldCheck, Ticket, QrCode, ArrowUpRight, ArrowDownRight, History, Coins, Stamp, X } from "lucide-react";
import { registerFidelityCustomerAction, getFidelityCustomerAction, creditFidelityActivityAction, redeemFidelityRewardAction } from "../actions";
import confetti from "canvas-confetti";

export default function FidelidadeClient({ program }: { program: any }) {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState<any>(null);
  
  // Registration state
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState("");

  // Validation PIN modal state (fallback validation)
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [validating, setValidating] = useState(false);
  const [pinError, setPinError] = useState("");

  // QR Code display modal state
  const [showQrModal, setShowQrModal] = useState(false);

  const STORAGE_KEY = `loyalty_customer_${program.id}`;

  const loadCustomer = useCallback(async (id: string) => {
    const res = await getFidelityCustomerAction(id);
    if (res.success) {
      setCustomer(res.customer);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoading(false);
  }, [STORAGE_KEY]);

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    if (savedId) {
      loadCustomer(savedId);
    } else {
      setTimeout(() => setLoading(false), 0);
    }
  }, [STORAGE_KEY, loadCustomer]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !whatsapp) return;
    
    setRegistering(true);
    setRegisterError("");
    const res = await registerFidelityCustomerAction(program.id, name, whatsapp);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      localStorage.setItem(STORAGE_KEY, res.customer.id);
    } else {
      setRegisterError(res.error || "Erro desconhecido ao cadastrar.");
    }
    setRegistering(false);
  }

  // Fallback: validate stamp with employee PIN directly on client screen
  async function handleValidatePIN(e: React.FormEvent) {
    e.preventDefault();
    if (!pin) return;
    
    setValidating(true);
    setPinError("");
    
    const res = await creditFidelityActivityAction(customer.id, { 
      type: "STAMPS",
      pin 
    });
    
    if (res.success) {
      await loadCustomer(customer.id);
      setShowPinModal(false);
      setPin("");
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [program.primaryColor, '#ffffff']
      });
    } else {
      setPinError(res.error || "Erro ao validar PIN");
    }
    
    setValidating(false);
  }

  async function handleRedeemReward() {
    const confirm = window.confirm("Atenção: Apenas o funcionário deve clicar neste botão ao entregar seu prêmio. Deseja prosseguir com o resgate?");
    if (!confirm) return;
    
    setValidating(true);
    const res = await redeemFidelityRewardAction(customer.id, program.type);
    if (res.success) {
      await loadCustomer(customer.id);
      alert("Prêmio resgatado com sucesso! 🎉");
    } else {
      alert(res.error || "Erro ao efetuar o resgate");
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

  // Client is not logged in / registered
  if (!customer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: program.bgColor, color: program.textColor }}>
        <div className="w-full max-w-sm text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: `${program.primaryColor}22` }}>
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

            {registerError && (
              <p className="text-red-400 text-xs font-semibold text-center mt-2">{registerError}</p>
            )}

            <button
              type="submit"
              disabled={registering}
              className="w-full py-3.5 rounded-2xl font-bold text-sm mt-4 flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-70 shadow-lg"
              style={{ backgroundColor: program.primaryColor, color: "#fff" }}
            >
              {registering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Entrar no Clube"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Program variables
  const isStamps = program.type === "STAMPS";
  const isCashback = program.type === "CASHBACK";
  const isPoints = program.type === "POINTS";

  // Check rewards availability
  const hasRewardReady = isStamps
    ? customer.stampsCount >= program.stampsRequired
    : isCashback
    ? customer.cashbackBalance >= program.minRedeemAmount && customer.cashbackBalance > 0
    : isPoints
    ? customer.pointsBalance >= program.pointsRewardThreshold
    : false;

  return (
    <div className="min-h-screen p-6 flex flex-col max-w-md mx-auto" style={{ backgroundColor: program.bgColor, color: program.textColor }}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black">{program.siteName}</h2>
          <p className="text-xs opacity-75">Olá, {customer.name}!</p>
        </div>
        <button
          onClick={() => setShowQrModal(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 bg-white/10 border border-white/10"
          title="Meu QR Code"
        >
          <QrCode className="w-6 h-6" style={{ color: program.primaryColor }} />
        </button>
      </div>

      {/* Main card */}
      <div className="rounded-3xl p-6 shadow-2xl relative overflow-hidden mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: `1px solid ${program.primaryColor}33` }}>
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-30" style={{ backgroundColor: program.primaryColor }} />
        
        {/* Render dynamically based on type */}
        {isStamps && (
          <div className="relative z-10 text-center space-y-6">
            <div className="space-y-1">
              {hasRewardReady ? (
                <>
                  <h3 className="text-2xl font-black" style={{ color: program.primaryColor }}>Parabéns! 🎉</h3>
                  <p className="text-sm opacity-90">Sua cartela está completa! Recompensa:</p>
                  <div className="inline-block mt-2 px-4 py-2 rounded-xl text-sm font-bold bg-white/10">
                    {program.rewardText}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold">Faltam {program.stampsRequired - customer.stampsCount} selos</h3>
                  <p className="text-sm opacity-70">Ganhe para receber: <strong style={{ color: program.primaryColor }}>{program.rewardText}</strong></p>
                </>
              )}
            </div>

            {/* Stamps Grid */}
            <div className="grid grid-cols-5 gap-3">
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
                    {hasStamp ? (
                      <X strokeWidth={4} className="w-1/2 h-1/2 text-white" />
                    ) : (
                      <div className="flex flex-col items-center justify-center opacity-30 text-white">
                        <Stamp className="w-1/3 h-1/3 mb-1" />
                        <span className="text-[10px] font-black">{i + 1}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Validate/Redeem stamp buttons */}
            {hasRewardReady ? (
              <button
                onClick={handleRedeemReward}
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
                className="w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 bg-white/10 text-white"
              >
                <ShieldCheck className="w-4 h-4" style={{ color: program.primaryColor }} />
                Digitar PIN do funcionário
              </button>
            )}
          </div>
        )}

        {isCashback && (
          <div className="relative z-10 space-y-6 text-center">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-widest opacity-60">Seu Saldo Cashback</p>
              <h3 className="text-4xl font-black" style={{ color: program.primaryColor }}>
                R$ {customer.cashbackBalance.toFixed(2)}
              </h3>
              <p className="text-xs opacity-75">
                {program.minRedeemAmount > 0 
                  ? `Mínimo de R$ ${program.minRedeemAmount.toFixed(2)} para resgate (status: ${customer.cashbackBalance >= program.minRedeemAmount ? "Liberado" : "Bloqueado"})`
                  : "Disponível para desconto no próximo serviço"}
              </p>
            </div>

            {hasRewardReady ? (
              <button
                onClick={handleRedeemReward}
                disabled={validating}
                className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: program.primaryColor, color: '#fff' }}
              >
                <Coins className="w-5 h-5" />
                RESGATAR SALDO NO CAIXA
              </button>
            ) : (
              <div className="text-xs text-white/50 bg-white/5 p-3 rounded-xl">
                Apresente seu QR Code no caixa ao realizar o pagamento para acumular mais cashback!
              </div>
            )}
          </div>
        )}

        {isPoints && (
          <div className="relative z-10 space-y-6 text-center">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-widest opacity-60">Seus Pontos Acumulados</p>
              <h3 className="text-4xl font-black animate-pulse" style={{ color: program.primaryColor }}>
                {customer.pointsBalance} <span className="text-lg font-bold">pts</span>
              </h3>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mt-3">
                <div 
                  className="h-full rounded-full transition-all duration-500" 
                  style={{ 
                    backgroundColor: program.primaryColor, 
                    width: `${Math.min((customer.pointsBalance / program.pointsRewardThreshold) * 100, 100)}%` 
                  }} 
                />
              </div>
              <p className="text-xs opacity-75 mt-1">
                {customer.pointsBalance} de {program.pointsRewardThreshold} pontos necessários para resgate
              </p>
            </div>

            {hasRewardReady ? (
              <button
                onClick={handleRedeemReward}
                disabled={validating}
                className="w-full py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: program.primaryColor, color: '#fff' }}
              >
                <Ticket className="w-5 h-5" />
                RESGATAR: {program.rewardText}
              </button>
            ) : (
              <div className="text-xs text-white/50 bg-white/5 p-3 rounded-xl">
                Ganhe {program.pointsPerReal} pontos para cada R$ 1,00 gasto no salão!
              </div>
            )}
          </div>
        )}
      </div>

      {/* Transaction History */}
      {customer.transactions && customer.transactions.length > 0 && (
        <div className="flex-1 flex flex-col min-h-[160px]">
          <div className="flex items-center gap-2 mb-3 opacity-80">
            <History className="w-4 h-4" />
            <h4 className="text-sm font-bold">Histórico de Atividades</h4>
          </div>
          <div className="space-y-2.5 overflow-y-auto max-h-56 pr-1">
            {customer.transactions.map((t: any) => {
              const isCredit = t.type.startsWith("CREDIT");
              return (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-bold opacity-90">{t.description || "Transação de Fidelidade"}</p>
                    <p className="text-[10px] opacity-50">{new Date(t.createdAt).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold">
                    {isCredit ? (
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {isCashback ? `+R$ ${t.valueAmount.toFixed(2)}` : isPoints ? `+${t.pointsAmount} pts` : "+1"}
                      </span>
                    ) : (
                      <span className="text-red-400 flex items-center gap-0.5">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {isCashback ? `-R$ ${t.valueAmount.toFixed(2)}` : isPoints ? `-${t.pointsAmount} pts` : "Resgatado"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-zinc-900 rounded-3xl p-6 shadow-2xl relative text-center" style={{ border: `1px solid ${program.primaryColor}44`, color: '#fff' }}>
            <button 
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white text-lg font-bold"
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-white mb-2">Crachá de Fidelidade</h3>
            <p className="text-xs text-zinc-400 mb-6">Apresente este código para a manicure escanear e lançar seus pontos.</p>
            
            <div className="flex justify-center p-4 bg-white rounded-2xl inline-block mb-4">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${customer.id}`}
                alt="Meu QR Code"
                className="w-44 h-44"
              />
            </div>
            
            <p className="text-[10px] text-zinc-500 font-mono tracking-wider break-all">{customer.id}</p>
          </div>
        </div>
      )}

      {/* validation PIN input modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-zinc-900 rounded-3xl p-6 shadow-2xl relative" style={{ border: `1px solid ${program.primaryColor}44`, color: '#fff' }}>
            <button 
              onClick={() => setShowPinModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white text-lg font-bold"
            >
              ×
            </button>
            <h3 className="text-lg font-bold text-white text-center mb-1">Acesso Restrito</h3>
            <p className="text-xs text-zinc-400 text-center mb-6">Peça ao funcionário para digitar o PIN.</p>
            
            <form onSubmit={handleValidatePIN} className="space-y-4">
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
