"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Loader2, Link2, Sparkles } from "lucide-react";
import { registerBioFlowAction } from "./actions";
import { getBioSitePixelAction } from "@/app/admin/linknabio/actions";

export default function RegisterBioFlowPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("plan");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getBioSitePixelAction().then((res) => {
      if (res.success && res.pixelId) {
        const cleanId = res.pixelId.replace(/[^0-9]/g, "");
        if (!cleanId) return;
        const w = window as any;
        if (!w.fbq) {
          const n: any = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
          };
          if (!w._fbq) w._fbq = n;
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          w.fbq = n;
          const s = document.createElement("script");
          s.async = true;
          s.src = "https://connect.facebook.net/en_US/fbevents.js";
          const first = document.getElementsByTagName("script")[0];
          if (first && first.parentNode) {
            first.parentNode.insertBefore(s, first);
          } else {
            document.head.appendChild(s);
          }
        }
        w.fbq("init", cleanId);
        w.fbq("track", "PageView");
      }
    });
  }, []);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await registerBioFlowAction({ name, email, password, whatsapp, planId: planId || undefined });

      if (!res.success) {
        setError(res?.error || "Ocorreu um erro no cadastro.");
        setLoading(false);
      } else {
        setSuccess(true);
        try {
          await signIn("credentials", {
            email: email.toLowerCase().trim(),
            password,
            redirect: false,
          });
        } catch (signInErr) {
          console.warn("Auto-login warning:", signInErr);
        }

        const targetUrl = (res as any).siteId
          ? `/admin/linknabio/${(res as any).siteId}?welcome=1`
          : "/biosite?welcome=1";

        setTimeout(() => {
          try {
            if (window.top && window.top !== window.self) {
              window.top.location.href = targetUrl;
            } else {
              window.location.href = targetUrl;
            }
          } catch {
            window.location.href = targetUrl;
          }
        }, 800);
      }
    } catch (err) {
      setError("Erro interno ao tentar cadastrar.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4 text-white">
      {/* Elementos visuais de fundo */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/50 p-8 rounded-[2rem] space-y-8 shadow-2xl">
          
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20 mx-auto mb-6 relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
              <Link2 className="w-8 h-8 text-white relative z-10" />
            </div>
            <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
              Criar Conta Grátis
            </h1>
            <p className="text-zinc-400 text-sm">
              Cadastre-se agora para criar seu primeiro Bio Site
            </p>
          </div>

          {success ? (
            <div className="p-8 text-center space-y-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-emerald-400">Conta Criada!</h3>
              <p className="text-zinc-400 text-sm">Entrando automaticamente no painel do seu Bio Site...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 pl-1">Seu Nome</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#18181b]/80 border-2 border-violet-500/50 rounded-xl px-4 py-3.5 text-white placeholder:text-zinc-500 shadow-[0_0_15px_rgba(139,92,246,0.2)] focus:outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/40 focus:shadow-[0_0_25px_rgba(217,70,239,0.5)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:border-violet-400 transition-all duration-300"
                    placeholder="João Silva"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 pl-1">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#18181b]/80 border-2 border-violet-500/50 rounded-xl px-4 py-3.5 text-white placeholder:text-zinc-500 shadow-[0_0_15px_rgba(139,92,246,0.2)] focus:outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/40 focus:shadow-[0_0_25px_rgba(217,70,239,0.5)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:border-violet-400 transition-all duration-300"
                    placeholder="seu@email.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 pl-1">WhatsApp</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full bg-[#18181b]/80 border-2 border-violet-500/50 rounded-xl px-4 py-3.5 text-white placeholder:text-zinc-500 shadow-[0_0_15px_rgba(139,92,246,0.2)] focus:outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/40 focus:shadow-[0_0_25px_rgba(217,70,239,0.5)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:border-violet-400 transition-all duration-300"
                    placeholder="(11) 99999-9999"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 pl-1">Criar Senha</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#18181b]/80 border-2 border-violet-500/50 rounded-xl px-4 py-3.5 text-white placeholder:text-zinc-500 shadow-[0_0_15px_rgba(139,92,246,0.2)] focus:outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/40 focus:shadow-[0_0_25px_rgba(217,70,239,0.5)] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:border-violet-400 transition-all duration-300"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold rounded-xl px-4 py-4 transition-all flex items-center justify-center disabled:opacity-50 shadow-lg shadow-violet-500/25 mt-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Criar Conta e Acessar Painel"
                )}
              </button>

              <div className="text-center pt-4 mt-4">
                <span className="text-zinc-500 text-sm">Já possui uma conta? </span>
                <Link 
                  href="/biosite/login" 
                  className="text-violet-400 hover:text-violet-300 text-sm font-black transition-colors"
                >
                  Fazer Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
