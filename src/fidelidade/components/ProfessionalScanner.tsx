/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Camera, Search, UserPlus, Loader2, Award, Gift, ArrowLeft, ShieldAlert } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { getFidelityCustomerAction, findCustomerByWhatsappAction, registerFidelityCustomerAction, creditFidelityActivityAction, redeemFidelityRewardAction } from "../actions";
import confetti from "canvas-confetti";

export default function ProfessionalScanner({ program }: { program: any }) {
  const [activeTab, setActiveTab] = useState<"scan" | "search">("scan");
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Search state
  const [whatsappQuery, setWhatsappQuery] = useState("");
  const [searching, setSearching] = useState(false);

  // Register new customer mode
  const [registerMode, setRegisterMode] = useState(false);
  const [newName, setNewName] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");

  // Transaction form state
  const [pricePaid, setPricePaid] = useState("");
  const [description, setDescription] = useState("");
  const [savingTransaction, setSavingTransaction] = useState(false);

  // Redemption state
  const [redeemValue, setRedeemValue] = useState("");
  const [savingRedeem, setSavingRedeem] = useState(false);

  // Scanner state
  const [showScanner, setShowScanner] = useState(false);
  const [cameraPermissionError, setCameraPermissionError] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error("Erro ao parar a câmera:", err);
      }
    }
    scannerRef.current = null;
  }, []);

  const handleSelectCustomerById = useCallback(async (id: string) => {
    setLoading(true);
    setError("");
    const res = await getFidelityCustomerAction(id);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      setWhatsappQuery("");
      setRegisterMode(false);
    } else {
      setError(res.error || "Cliente não encontrado pelo QR Code.");
    }
    setLoading(false);
  }, []);

  const startScanner = useCallback(async () => {
    setCameraPermissionError("");
    try {
      // Small timeout to ensure the DOM element exists
      setTimeout(async () => {
        try {
          const html5QrCode = new Html5Qrcode("reader");
          scannerRef.current = html5QrCode;
          
          await html5QrCode.start(
            { facingMode: "environment" },
            {
              fps: 10,
              qrbox: { width: 220, height: 220 }
            },
            async (decodedText) => {
              // Successfully decoded QR code (which is the customer ID)
              await handleSelectCustomerById(decodedText);
              stopScanner();
              setShowScanner(false);
            },
            () => {
              // Ignore scan failures (occurs every frame)
            }
          );
        } catch (err: any) {
          console.error("Erro ao iniciar a câmera:", err);
          setCameraPermissionError("Permissão de câmera negada ou câmera não encontrada.");
          setShowScanner(false);
        }
      }, 300);
    } catch (e: any) {
      console.error(e);
    }
  }, [handleSelectCustomerById, stopScanner]);

  // Clean scanner on tab change or showScanner toggle
  useEffect(() => {
    if (activeTab === "scan" && showScanner) {
      startScanner();
    } else {
      stopScanner();
    }
    return () => {
      stopScanner();
    };
  }, [activeTab, showScanner, startScanner, stopScanner]);

  // Look up customer by whatsapp (Plano B)
  async function handleSearchWhatsapp(e: React.FormEvent) {
    e.preventDefault();
    if (!whatsappQuery) return;
    
    setSearching(true);
    setError("");
    const res = await findCustomerByWhatsappAction(program.id, whatsappQuery);
    if (res.success) {
      if (res.customer) {
        setCustomer(res.customer);
        setRegisterMode(false);
      } else {
        // Not found, open registration dialog
        setNewWhatsapp(whatsappQuery);
        setRegisterMode(true);
      }
    } else {
      setError(res.error || "Erro ao buscar cliente.");
    }
    setSearching(false);
  }

  // Register new customer from scanner dashboard
  async function handleRegisterNewCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!newName || !newWhatsapp) return;

    setSearching(true);
    setError("");
    const res = await registerFidelityCustomerAction(program.id, newName, newWhatsapp);
    if (res.success && res.customer) {
      setCustomer(res.customer);
      setRegisterMode(false);
      setNewName("");
      setNewWhatsapp("");
    } else {
      setError(res.error || "Erro ao cadastrar cliente.");
    }
    setSearching(false);
  }

  // Award points/cashback/stamps
  async function handleCreditActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;

    setSavingTransaction(true);
    setError("");

    const priceVal = parseFloat(pricePaid);

    const res = await creditFidelityActivityAction(customer.id, {
      type: program.type,
      pricePaid: isNaN(priceVal) ? undefined : priceVal,
      description: description || undefined
    });

    if (res.success) {
      // Reload customer information
      await handleSelectCustomerById(customer.id);
      setPricePaid("");
      setDescription("");
      
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { y: 0.6 }
      });
      alert("Pontos creditados com sucesso! 🎉");
    } else {
      setError(res.error || "Erro ao lançar pontos.");
    }
    setSavingTransaction(false);
  }

  // Redeem Reward
  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;

    setSavingRedeem(true);
    setError("");

    const redeemAmount = program.type === "CASHBACK" ? parseFloat(redeemValue) : undefined;

    const res = await redeemFidelityRewardAction(
      customer.id, 
      program.type, 
      redeemAmount && !isNaN(redeemAmount) ? redeemAmount : undefined
    );

    if (res.success) {
      await handleSelectCustomerById(customer.id);
      setRedeemValue("");
      alert("Prêmio resgatado e debitado com sucesso! 🎁");
    } else {
      setError(res.error || "Erro ao efetuar o resgate.");
    }
    setSavingRedeem(false);
  }

  function handleClearCustomer() {
    setCustomer(null);
    setRegisterMode(false);
    setError("");
  }

  const isStamps = program.type === "STAMPS";
  const isCashback = program.type === "CASHBACK";
  const isPoints = program.type === "POINTS";

  // Check if customer can redeem
  const hasRewardReady = customer && (
    isStamps
      ? customer.stampsCount >= program.stampsRequired
      : isCashback
      ? customer.cashbackBalance >= program.minRedeemAmount && customer.cashbackBalance > 0
      : isPoints
      ? customer.pointsBalance >= program.pointsRewardThreshold
      : false
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col p-4 max-w-md mx-auto border-x border-zinc-200">
      
      {/* Header */}
      <div className="h-16 flex items-center justify-between border-b border-zinc-200 mb-6 bg-white -mx-4 px-4">
        <div>
          <h2 className="text-sm font-black text-zinc-900 uppercase tracking-widest">{program.siteName}</h2>
          <p className="text-[10px] text-zinc-500 font-bold">Painel do Leitor (Caixa/Manicure)</p>
        </div>
        <div 
          className="px-2.5 py-1 rounded-md text-[9px] font-black text-white"
          style={{ backgroundColor: program.primaryColor }}
        >
          {program.type === "STAMPS" ? "Carimbos" : program.type === "CASHBACK" ? "Cashback" : "Pontos"}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-2xl mb-4 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError("")} className="ml-auto font-black text-zinc-400">×</button>
        </div>
      )}

      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
          <p className="text-xs text-zinc-500 mt-2 font-bold">Identificando cliente...</p>
        </div>
      )}

      {/* STEP 1: Search / Scan tab view */}
      {!customer && !loading && (
        <div className="space-y-6 flex-1 flex flex-col justify-between">
          
          <div className="space-y-5">
            {/* Tabs */}
            <div className="flex bg-zinc-200 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setActiveTab("scan"); setRegisterMode(false); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "scan" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                }`}
              >
                <Camera className="w-3.5 h-3.5" /> Escanear QR Code
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab("search"); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "search" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
                }`}
              >
                <Search className="w-3.5 h-3.5" /> Buscar WhatsApp
              </button>
            </div>

            {/* Render scanner view */}
            {activeTab === "scan" && (
              <div className="space-y-4 text-center">
                {!showScanner ? (
                  <div className="py-8 bg-white border border-zinc-200 rounded-3xl space-y-4 shadow-sm flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center">
                      <Camera className="w-8 h-8 text-violet-600" />
                    </div>
                    <p className="text-xs text-zinc-500 max-w-[200px] mx-auto leading-relaxed">
                      Peça para a cliente abrir o aplicativo dela no celular e clique no botão abaixo para abrir a câmera.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowScanner(true)}
                      className="px-5 py-3 rounded-2xl text-white text-xs font-bold shadow-lg transition-transform active:scale-95"
                      style={{ backgroundColor: program.primaryColor }}
                    >
                      Abrir Câmera do Leitor
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div id="reader" className="w-full aspect-square max-w-[280px] mx-auto rounded-3xl overflow-hidden border border-zinc-300 bg-black shadow-inner" />
                    <button
                      type="button"
                      onClick={() => setShowScanner(false)}
                      className="px-4 py-2 border border-zinc-300 bg-white text-zinc-600 rounded-xl text-xs font-bold"
                    >
                      Cancelar Escaneamento
                    </button>
                  </div>
                )}

                {cameraPermissionError && (
                  <p className="text-[10px] text-red-500 font-bold">{cameraPermissionError}</p>
                )}
              </div>
            )}

            {/* Render manual search / register view */}
            {activeTab === "search" && (
              <div className="space-y-4">
                {!registerMode ? (
                  <form onSubmit={handleSearchWhatsapp} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-600 mb-1.5">Digite o WhatsApp do Cliente</label>
                      <div className="flex gap-2">
                        <input
                          required
                          type="tel"
                          value={whatsappQuery}
                          onChange={(e) => setWhatsappQuery(e.target.value)}
                          placeholder="Ex: 69999999999"
                          className="flex-1 bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-4 py-3 text-sm outline-none shadow-sm"
                        />
                        <button
                          type="submit"
                          disabled={searching}
                          className="px-4 rounded-xl text-white font-bold flex items-center justify-center disabled:opacity-50 shadow-sm"
                          style={{ backgroundColor: program.primaryColor }}
                        >
                          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterNewCustomer} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
                    <div className="flex items-center gap-2 text-violet-700 pb-2 border-b border-zinc-100">
                      <UserPlus className="w-4 h-4" />
                      <span className="text-xs font-bold">Cliente Novo (Cadastrar)</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500 mb-1">Nome do Cliente</label>
                        <input
                          required
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="Nome Completo"
                          className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs outline-none shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500 mb-1">WhatsApp</label>
                        <input
                          required
                          type="tel"
                          value={newWhatsapp}
                          onChange={(e) => setNewWhatsapp(e.target.value)}
                          placeholder="Número de WhatsApp"
                          className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs outline-none shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setRegisterMode(false)}
                        className="flex-1 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-500 hover:text-zinc-800 bg-white"
                      >
                        Voltar
                      </button>
                      <button
                        type="submit"
                        disabled={searching}
                        className="flex-1 py-2 text-white text-xs font-bold rounded-xl disabled:opacity-50"
                        style={{ backgroundColor: program.primaryColor }}
                      >
                        {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar & Abrir"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-800 leading-normal">
              Apenas funcionários autorizados devem manusear este painel. Certifique-se de que a câmera tem permissão para capturar vídeos no navegador.
            </p>
          </div>

        </div>
      )}

      {/* STEP 2: Customer Identified Dashboard */}
      {customer && !loading && (
        <div className="space-y-6 flex-1 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Customer Header */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs font-bold text-zinc-900">{customer.name}</p>
                <p className="text-[10px] text-zinc-500 mt-0.5">{customer.whatsapp}</p>
              </div>
              <button
                onClick={handleClearCustomer}
                className="p-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-400 hover:text-zinc-800 rounded-xl transition-all"
                title="Limpar cliente"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Current Balance Display */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-3 shadow-sm text-center">
              <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Saldo Atual do Cliente</p>
              {isStamps && (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-2xl font-black text-violet-600">{customer.stampsCount}</span>
                  <span className="text-sm font-bold text-zinc-400">/ {program.stampsRequired} carimbos</span>
                </div>
              )}
              {isCashback && (
                <div className="space-y-1">
                  <p className="text-2xl font-black text-violet-600">R$ {customer.cashbackBalance.toFixed(2)}</p>
                  <p className="text-[9px] text-zinc-500">Mínimo para resgate: R$ {program.minRedeemAmount.toFixed(2)}</p>
                </div>
              )}
              {isPoints && (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-2xl font-black text-violet-600">{customer.pointsBalance}</span>
                  <span className="text-sm font-bold text-zinc-400">/ {program.pointsRewardThreshold} pontos</span>
                </div>
              )}
            </div>

            {/* Award points form */}
            <form onSubmit={handleCreditActivity} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-violet-700 pb-2 border-b border-zinc-100">
                <Award className="w-4 h-4" />
                <span className="text-xs font-bold">Lançar Nova Visita/Consumo</span>
              </div>

              <div className="space-y-3.5">
                {/* Price paid input (required for Cashback and Points) */}
                {(!isStamps) && (
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 mb-1">Valor Total Pago (R$)</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      value={pricePaid}
                      onChange={(e) => setPricePaid(e.target.value)}
                      placeholder="Ex: 85.00"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs outline-none shadow-sm"
                    />
                    {isCashback && pricePaid && (
                      <p className="text-[9px] text-emerald-600 font-bold mt-1">
                        + R$ {(parseFloat(pricePaid) * (program.cashbackPercent / 100) || 0).toFixed(2)} de Cashback creditado
                      </p>
                    )}
                    {isPoints && pricePaid && (
                      <p className="text-[9px] text-emerald-600 font-bold mt-1">
                        + {Math.floor(parseFloat(pricePaid) * program.pointsPerReal || 0)} Pontos creditados
                      </p>
                    )}
                  </div>
                )}

                {isStamps && (
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 mb-1">Valor do serviço (Opcional - R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={pricePaid}
                      onChange={(e) => setPricePaid(e.target.value)}
                      placeholder="Ex: 50.00"
                      className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs outline-none shadow-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 mb-1">Descrição do Serviço (Opcional)</label>
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ex: Alongamento em Gel, Pé e Mão..."
                    className="w-full bg-white border border-zinc-300 focus:border-violet-500 rounded-xl px-3 py-2 text-xs outline-none shadow-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingTransaction || (isStamps && customer.stampsCount >= program.stampsRequired)}
                className="w-full py-3 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: program.primaryColor }}
              >
                {savingTransaction ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  `Confirmar & Creditar ${isStamps ? "Carimbo" : isCashback ? "Cashback" : "Pontos"}`
                )}
              </button>
            </form>

            {/* Redeem sub-form */}
            {hasRewardReady && (
              <form onSubmit={handleRedeem} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-700 pb-2 border-b border-emerald-100">
                  <Gift className="w-4 h-4 animate-bounce" />
                  <span className="text-xs font-bold">Resgate de Prêmio Liberado!</span>
                </div>

                <div className="space-y-3">
                  <p className="text-[11px] text-emerald-800 leading-normal">
                    O cliente atingiu a meta para resgate! 
                    {isStamps && ` Prêmio: ${program.rewardText}`}
                    {isPoints && ` Prêmio: ${program.rewardText}`}
                    {isCashback && " Digite o saldo que deseja descontar no pagamento abaixo."}
                  </p>

                  {isCashback && (
                    <div>
                      <label className="block text-[10px] font-bold text-emerald-700 mb-1">Saldo a Descontar (R$)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        max={customer.cashbackBalance}
                        value={redeemValue}
                        onChange={(e) => setRedeemValue(e.target.value)}
                        placeholder={`Máximo de R$ ${customer.cashbackBalance.toFixed(2)}`}
                        className="w-full bg-white border border-emerald-300 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs outline-none text-emerald-900 shadow-sm"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={savingRedeem}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {savingRedeem ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Confirmar Resgate de Prêmio"
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Cancel button */}
          <button
            type="button"
            onClick={handleClearCustomer}
            className="w-full py-3 bg-white border border-zinc-300 rounded-xl text-zinc-600 font-bold text-xs shadow-sm hover:text-zinc-800 transition-colors"
          >
            Voltar e Escanear Outro
          </button>
        </div>
      )}

    </div>
  );
}
