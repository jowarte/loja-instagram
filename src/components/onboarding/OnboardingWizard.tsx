"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Rocket, Smartphone, Key, Workflow, X, 
  CheckCircle2, ArrowRight, Loader2
} from "lucide-react";
import { 
  getOnboardingStatusAction, 
  dismissOnboardingAction 
} from "@/app/actions/onboarding";
import { saveAISettingsAction } from "@/app/settings/ai/actions";

export function OnboardingWizard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<any>(null);
  
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  async function loadStatus() {
    setLoading(true);
    try {
      const data = await getOnboardingStatusAction();
      if (data && !data.completed && !data.isDismissed) {
        setStatus(data);
        setShow(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDismiss = async () => {
    setShow(false);
    await dismissOnboardingAction();
  };

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    try {
      await saveAISettingsAction({ gemini_api_key: apiKeyInput });
      // Refresh status
      await loadStatus();
    } catch (err) {
      alert("Erro ao salvar chave API");
    } finally {
      setSavingKey(false);
    }
  };

  if (loading || !show || !status) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      >
        <motion.div 
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="w-full max-w-2xl bg-[#09090b] border border-zinc-800 rounded-[40px] shadow-2xl shadow-cyan-500/10 overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-8 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-wider">Bem-vindo(a)!</h2>
                <p className="text-sm text-zinc-400 font-medium mt-1">Configure o essencial para sua IA funcionar perfeitamente.</p>
              </div>
            </div>
            <button 
              onClick={handleDismiss}
              className="p-2 text-zinc-500 hover:text-white bg-zinc-900 rounded-full transition-colors border border-zinc-800"
              title="Fazer depois"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
            {/* Step 1: WhatsApp */}
            <div className={`p-6 rounded-3xl border transition-all ${status.hasWhatsApp ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-zinc-900/50 border-zinc-800'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${status.hasWhatsApp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}`}>
                  {status.hasWhatsApp ? <CheckCircle2 className="w-6 h-6" /> : <Smartphone className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-black text-white uppercase tracking-wider">1. Conecte seu WhatsApp</h3>
                  <p className="text-sm text-zinc-400 mt-1">Escaneie o QR Code para conectar seu número ao sistema.</p>
                  
                  {!status.hasWhatsApp && (
                    <button 
                      onClick={() => { setShow(false); router.push("/settings/whatsapp"); }}
                      className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-zinc-200 transition-colors"
                    >
                      Conectar Agora <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: API Key (Only if Free Plan) */}
            {status.isFreePlan && (
              <div className={`p-6 rounded-3xl border transition-all ${status.hasApiKey ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-zinc-900/50 border-zinc-800'}`}>
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${status.hasApiKey ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}`}>
                    {status.hasApiKey ? <CheckCircle2 className="w-6 h-6" /> : <Key className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-white uppercase tracking-wider">2. Configure a API de IA</h3>
                    <p className="text-sm text-zinc-400 mt-1">Seu plano requer que você adicione a sua própria chave (Gemini ou OpenAI).</p>
                    
                    {!status.hasApiKey && (
                      <div className="mt-4 flex flex-col sm:flex-row gap-3">
                        <input 
                          type="text"
                          value={apiKeyInput}
                          onChange={e => setApiKeyInput(e.target.value)}
                          placeholder="Cole sua Chave API aqui..."
                          className="flex-1 bg-[#141417] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                        />
                        <button 
                          onClick={handleSaveApiKey}
                          disabled={savingKey || !apiKeyInput.trim()}
                          className="flex items-center justify-center gap-2 px-6 py-3 bg-cyan-500 text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-cyan-400 transition-colors disabled:opacity-50"
                        >
                          {savingKey ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar Chave"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Flow */}
            <div className={`p-6 rounded-3xl border transition-all ${status.hasFlow ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-zinc-900/50 border-zinc-800'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${status.hasFlow ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}`}>
                  {status.hasFlow ? <CheckCircle2 className="w-6 h-6" /> : <Workflow className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-black text-white uppercase tracking-wider">{status.isFreePlan ? '3' : '2'}. Crie seu Primeiro Fluxo</h3>
                  <p className="text-sm text-zinc-400 mt-1">Configure como o bot deve responder de forma automática.</p>
                  
                  {!status.hasFlow && (
                    <button 
                      onClick={() => { setShow(false); router.push("/flows"); }}
                      className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl hover:bg-zinc-200 transition-colors"
                    >
                      Criar Fluxo <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>

          <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 text-center">
            <button 
              onClick={handleDismiss}
              className="text-xs font-bold text-zinc-500 hover:text-white transition-colors uppercase tracking-widest"
            >
              Pular por enquanto (Fazer depois)
            </button>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
