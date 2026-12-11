"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import confetti from "canvas-confetti";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Gift,
  Smartphone,
  MessageCircle,
  User,
  Building,
  Mail,
  Lock,
  Loader2,
  ExternalLink,
  ShieldCheck,
  Zap,
  Scissors,
  Heart,
  Utensils,
  ShoppingBag,
  Activity,
  Smile,
  Briefcase,
  Eye,
  RefreshCw,
  X,
  PartyPopper,
  Flame,
  HelpCircle,
  MapPin,
  Camera,
  Upload,
  Star,
} from "lucide-react";
import { BrandInstagramIcon } from "@/components/linknabio/BioIcon";
import { NICHE_PRESETS } from "@/lib/bioflow/onboardingPresets";
import { sanitizeInstagramHandle } from "@/lib/bioflow/instagramScraper";
import {
  saveOnboardingLeadStepAction,
  fetchInstagramPreviewAction,
  getOnboardingPublicConfigAction,
} from "./actions";
import { getBioSitePixelAction } from "@/app/admin/linknabio/actions";

// Ícones mapeados para os nichos
const NICHE_ICONS: Record<string, React.ReactNode> = {
  festas: <PartyPopper className="w-5 h-5 text-purple-400" />,
  beleza: <Sparkles className="w-5 h-5 text-pink-400" />,
  barbearia: <Scissors className="w-5 h-5 text-amber-400" />,
  estetica: <Heart className="w-5 h-5 text-emerald-400" />,
  tatuagem: <Flame className="w-5 h-5 text-rose-400" />,
  comida: <Utensils className="w-5 h-5 text-red-400" />,
  moda: <ShoppingBag className="w-5 h-5 text-fuchsia-400" />,
  saude: <Activity className="w-5 h-5 text-violet-400" />,
  pet: <Smile className="w-5 h-5 text-cyan-400" />,
  outro: <HelpCircle className="w-5 h-5 text-blue-400" />,
};

const NICHE_KEYS = [
  "festas",
  "beleza",
  "barbearia",
  "estetica",
  "tatuagem",
  "comida",
  "moda",
  "saude",
  "pet",
  "outro",
];

export default function CriarMiniSitePage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Configurações dinâmicas vindas do Super Admin
  const [config, setConfig] = useState({
    pageTitle: "Crie seu Mini-Site com Agenda e Clube",
    pageSubtitle: "Sua máquina de vendas digital pronta para captar clientes e faturar mais todo mês.",
    badgeText: "🚀 Gerador Instantâneo com IA",
    popupTitle: "🎉 PARABÉNS! Sua máquina de vendas está pronta!",
    popupDescription: "Agora você pode captar clientes de forma automática e faturar mais todo mês, mesmo enquanto dorme.",
    checkoutButtonText: "Publicar meu Mini-Site",
    checkoutUrl: "/biosite/planos",
    checkoutButtons: [
      {
        id: "btn-1",
        text: "Publicar meu Mini-Site",
        url: "/biosite/planos",
        isHighlighted: true,
        badgeText: "MAIS VENDIDO",
      },
    ],
    enableWhatsappSupport: true,
    whatsappSupportNumber: "5511999999999",
    whatsappSupportText: "Tirar dúvidas no WhatsApp",
    whatsappSupportMessage: "Olá! Criei meu mini-site no Bio Flow e gostaria de tirar uma dúvida.",
    enableCountdown: true,
    countdownMinutes: 15,
  });

  // Campos do Formulário - Separados: personalName (Passo 1) e businessName (Passo 2)
  const [personalName, setPersonalName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [niche, setNiche] = useState(""); // NENHUM segmento selecionado por padrão
  const [customNiche, setCustomNiche] = useState("");

  const [businessName, setBusinessName] = useState(""); // Campo VAZIO no Passo 2
  const [instagram, setInstagram] = useState("");
  const [address, setAddress] = useState(""); // Endereço opcional para mapa do Google
  const [description, setDescription] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Dados do Instagram
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [fetchingIg, setFetchingIg] = useState(false);
  const [igSuccess, setIgSuccess] = useState(false);
  const lastFetchedHandleRef = useRef<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status de Construção com IA (Passo 4)
  const [progress, setProgress] = useState(10);
  const [statusMessage, setStatusMessage] = useState("Iniciando inteligência de criação...");

  // Resultado Final
  const [generatedResult, setGeneratedResult] = useState<{
    siteId: string;
    slug: string;
    enablePopup?: boolean;
    checkoutUrl: string;
    popupTitle: string;
    popupDescription: string;
    checkoutButtonText: string;
    checkoutButtons?: {
      id: string;
      text: string;
      subtext?: string;
      url: string;
      isHighlighted?: boolean;
      badgeText?: string;
      styleType?: "annual_gold" | "primary" | "secondary" | "outline";
    }[];
    enableWhatsappSupport?: boolean;
    whatsappSupportNumber: string;
    whatsappSupportText: string;
    whatsappSupportMessage: string;
  } | null>(null);

  const [isPopupOpen, setIsPopupOpen] = useState(true);
  const [countdownSeconds, setCountdownSeconds] = useState(15 * 60);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Detecção se está embutido em iframe / na página de vendas
  const [isEmbedded, setIsEmbedded] = useState(false);
  // Rastreamento automático de parceiro/afiliado (?ref=...)
  const [affiliateRef, setAffiliateRef] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const inFrame = window.self !== window.top;
        const hasEmbedParam =
          window.location.search.includes("embed=true") ||
          window.location.search.includes("embed=1");
        if (inFrame || hasEmbedParam) {
          setIsEmbedded(true);
        }

        const params = new URLSearchParams(window.location.search);
        const ref = (params.get("ref") || params.get("src") || "").trim();
        if (ref) {
          setAffiliateRef(ref);
          sessionStorage.setItem("noe_partner_ref", ref);
        } else {
          const stored = sessionStorage.getItem("noe_partner_ref");
          if (stored) setAffiliateRef(stored);
        }
      } catch {
        setIsEmbedded(true);
      }
    }
  }, []);

  // Funções de auxílio para maiúsculas e formatação
  const capitalizeFirst = (val: string) => {
    if (!val) return "";
    return val.charAt(0).toUpperCase() + val.slice(1);
  };

  const capitalizeWords = (val: string) => {
    if (!val) return "";
    return val
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const getBusinessPlaceholder = () => {
    if (niche === "barbearia") return "Ex: Barbearia do João";
    if (niche === "beleza") return "Ex: Studio Maria";
    if (niche === "festas") return "Ex: Espaço Maria Festas";
    if (niche === "estetica") return "Ex: Espaço Bela Estética";
    if (niche === "tatuagem") return "Ex: Arte Viva Tattoo";
    if (niche === "comida") return "Ex: Restaurante & Bar";
    if (niche === "moda") return "Ex: Boutique Bella Moda";
    if (niche === "saude") return "Ex: CT Performance Fit";
    if (niche === "pet") return "Ex: Pet Shop Cão & Gato";
    if (niche === "outro" && customNiche.trim()) return `Ex: ${customNiche.trim()} Central`;
    return "Ex: Nome do seu negócio";
  };

  // 1. Carrega as configurações públicas do Super Admin
  useEffect(() => {
    getOnboardingPublicConfigAction().then((cfg) => {
      if (cfg) {
        setConfig((prev) => ({ ...prev, ...cfg }));
        if (cfg.countdownMinutes) {
          setCountdownSeconds(cfg.countdownMinutes * 60);
        }
      }
      setLoadingConfig(false);
    });

    // Inicializa o Pixel do Facebook (com ID configurado ou padrão 1116856220833635)
    getBioSitePixelAction().then((res) => {
      const pixelId = (res?.success && res?.pixelId ? res.pixelId : "1116856220833635").replace(/[^0-9]/g, "") || "1116856220833635";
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
      w.fbq("init", pixelId);
      w.fbq("track", "PageView");
    });
  }, []);

  // Helper para rastrear clique em botões de planos (InitiateCheckout)
  const trackInitiateCheckout = (buttonLabel: string) => {
    try {
      const w = window as any;
      if (w.fbq) {
        w.fbq("track", "InitiateCheckout", {
          content_name: buttonLabel || "Plano Mini-Site",
        });
      }
    } catch (e) {}
  };

  // 2. Atualiza a bio sugerida quando o nicho muda (caso a bio esteja vazia ou padrão)
  useEffect(() => {
    if (!niche) return;
    const p = NICHE_PRESETS[niche];
    if (p) {
      if (
        !description ||
        Object.values(NICHE_PRESETS).some((preset) => preset.defaultBio === description) ||
        description.startsWith("Especialista em ")
      ) {
        if (niche === "outro" && customNiche.trim()) {
          setDescription(
            `Especialista em ${customNiche.trim()}. Atendimento de alta qualidade, dedicação e serviços personalizados.`
          );
        } else {
          setDescription(p.defaultBio);
        }
      }
      if (
        !bannerUrl ||
        Object.values(NICHE_PRESETS).some((preset) => preset.coverImageUrl === bannerUrl)
      ) {
        setBannerUrl(p.coverImageUrl);
      }
    }
  }, [niche, customNiche]);

  // 3. Temporizador regressivo de escassez
  useEffect(() => {
    if (step !== 5) return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  // Formatação de minutos:segundos
  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Máscara de WhatsApp: (XX) XXXXX-XXXX
  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 11) val = val.slice(0, 11);

    if (val.length > 6) {
      val = `(${val.slice(0, 2)}) ${val.slice(2, 7)}-${val.slice(7)}`;
    } else if (val.length > 2) {
      val = `(${val.slice(0, 2)}) ${val.slice(2)}`;
    } else if (val.length > 0) {
      val = `(${val}`;
    }
    setWhatsapp(val);
  };

  // Disparo de confetes celebrativos
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"],
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
      }, 350);
    } catch (e) {}
  };

  // ─── AÇÕES DE NAVEGAÇÃO ENTRE OS PASSOS ─────────────────────────

  // Passo 1 -> Passo 2 (Salva lead quente)
  const handleNextStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const clean = whatsapp.replace(/\D/g, "");
    if (!personalName.trim()) {
      setError("Por favor, digite seu nome completo.");
      return;
    }
    if (clean.length < 10) {
      setError("Digite um número de WhatsApp válido com DDD.");
      return;
    }
    if (!niche) {
      setError("Por favor, selecione o segmento do seu negócio para continuar.");
      return;
    }
    if (niche === "outro" && !customNiche.trim()) {
      setError("Por favor, informe qual é o seu segmento.");
      return;
    }

    const formattedPersonal = capitalizeWords(personalName);
    setPersonalName(formattedPersonal);

    // Salva lead em background para não perder contato (Saudação do WhatsApp usa personalName)
    saveOnboardingLeadStepAction({
      name: formattedPersonal,
      whatsapp: clean,
      niche: niche === "outro" && customNiche.trim() ? customNiche.trim() : niche,
    });

    // SEPARAR variáveis: personalName (Passo 1) e businessName (Passo 2).
    // NUNCA auto-popular businessName com personalName.
    // Campo NOME DA SUA EMPRESA deve vir VAZIO no Passo 2.
    setStep(2);
  };

  // Busca perfil do Instagram automática (debounce ou blur)
  const triggerFetchInstagram = async (rawHandle: string) => {
    const clean = sanitizeInstagramHandle(rawHandle);
    if (!clean || clean.length < 2) return;
    if (clean === lastFetchedHandleRef.current && avatarUrl) return;

    lastFetchedHandleRef.current = clean;
    setFetchingIg(true);
    setError("");

    try {
      const res = await fetchInstagramPreviewAction(clean, niche || "outro", businessName);
      if (res.source === "instagram" && res.avatarUrl) {
        setAvatarUrl(res.avatarUrl);
        setIgSuccess(true);
      } else {
        setAvatarUrl("");
        setIgSuccess(false);
      }

      // Se achar bio do Instagram, auto-preencher o campo DESCRIÇÃO / BIO DO NEGÓCIO com a bio
      if (res.source === "instagram" && res.bio && res.bio.trim()) {
        setDescription(res.bio.trim());
      }

      if (res.bannerUrl && !bannerUrl) {
        setBannerUrl(res.bannerUrl);
      }
    } catch (err) {
      console.error(err);
      setAvatarUrl("");
      setIgSuccess(false);
    } finally {
      setFetchingIg(false);
    }
  };

  // Debounce de 800ms para disparar busca automática do Instagram
  useEffect(() => {
    const clean = sanitizeInstagramHandle(instagram);
    if (!clean || clean.length < 2) {
      if (!clean) {
        setAvatarUrl("");
        setIgSuccess(false);
        lastFetchedHandleRef.current = "";
      }
      return;
    }

    const timer = setTimeout(() => {
      triggerFetchInstagram(clean);
    }, 800);

    return () => clearTimeout(timer);
  }, [instagram, niche, businessName]);

  // Passo 2 -> Passo 3
  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!businessName.trim()) {
      setError("Por favor, informe o nome da sua empresa / negócio.");
      return;
    }
    setBusinessName(capitalizeWords(businessName));
    setStep(3);
  };

  // Passo 3 -> GERAÇÃO FINAL DO MINI-SITE COM IA
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Digite um e-mail válido para acessar seu painel.");
      return;
    }

    setIsSubmitting(true);
    setStep(4); // Tela de carregamento animada

    const timer1 = setTimeout(() => {
      setProgress(30);
      setStatusMessage(`Conectando com ${instagram ? `@${sanitizeInstagramHandle(instagram)}` : 'sua marca'}...`);
    }, 700);

    const timer2 = setTimeout(() => {
      setProgress(55);
      setStatusMessage("Extraindo paleta de cores e gerando banner em alta resolução...");
    }, 1600);

    const timer3 = setTimeout(() => {
      setProgress(78);
      setStatusMessage("Configurando robô de Agendamento Online e Clube de Fidelidade...");
    }, 2500);

    const timer4 = setTimeout(() => {
      setProgress(95);
      setStatusMessage("Sua máquina de vendas está quase pronta...");
    }, 3400);

    try {
      const response = await fetch("/api/linknabio/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: personalName,
          personalName,
          whatsapp,
          businessName: capitalizeWords(businessName),
          niche: niche === "outro" && customNiche.trim() ? "outro" : niche,
          customNiche: customNiche.trim() || undefined,
          description,
          instagram: sanitizeInstagramHandle(instagram),
          address: address.trim() || undefined,
          email,
          password: password || undefined,
          customAvatarUrl: avatarUrl || undefined,
          customBannerUrl: bannerUrl || undefined,
          partnerRef: affiliateRef || undefined,
        }),
      });

      const res = await response.json();

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);

      if (res.success && res.slug) {
        setProgress(100);
        setStatusMessage("🎉 Prontinho! Autenticando e abrindo o painel do seu Bio Site...");

        // 🎯 DISPARO DO EVENTO DO PIXEL: Cadastro concluído com sucesso
        try {
          const w = window as any;
          if (w.fbq) {
            w.fbq("track", "CompleteRegistration", {
              content_name: "Mini-Site Criado",
              status: true,
              value: 0,
              currency: "BRL",
            });
            w.fbq("track", "Lead", {
              content_name: "Cadastro Mini-Site Concluído",
            });
          }
        } catch (pixelErr) {
          console.error("Erro ao disparar pixel:", pixelErr);
        }

        // 🔐 AUTO-LOGIN COM E-MAIL E SENHA CADASTRADOS (SE HABILITADO NAS CONFIGURAÇÕES)
        const shouldAutoLogin =
          (res as any)?.autoLoginAfterRegister !== undefined
            ? Boolean((res as any).autoLoginAfterRegister)
            : (config as any)?.autoLoginAfterRegister === true;

        if (shouldAutoLogin && email && password) {
          try {
            await signIn("credentials", {
              email: email.toLowerCase().trim(),
              password,
              redirect: false,
            });
          } catch (authErr) {
            console.warn("Aviso no auto-login:", authErr);
          }
        }

        const shouldRedirectToAdmin =
          shouldAutoLogin &&
          ((res as any).autoRedirectToAdminOnRegister !== undefined
            ? Boolean((res as any).autoRedirectToAdminOnRegister)
            : (config as any)?.autoRedirectToAdminOnRegister === true);

        if (shouldRedirectToAdmin && res.siteId) {
          const adminUrl = `/admin/linknabio/${res.siteId}?welcome=1`;
          setTimeout(() => {
            try {
              if (window.top && window.top !== window.self) {
                window.top.location.href = adminUrl;
              } else {
                window.location.href = adminUrl;
              }
            } catch {
              window.location.href = adminUrl;
            }
          }, 500);
          return;
        }

        // Se configurado para redirecionar diretamente para o mini-site gerado:
        const shouldRedirectToPreview =
          (config as any)?.redirectToPreviewAfterRegister !== false && res.slug;

        if (shouldRedirectToPreview && !shouldRedirectToAdmin) {
          const previewUrl = `/biosite/${res.slug}?welcome=1`;
          setTimeout(() => {
            try {
              if (window.top && window.top !== window.self) {
                window.top.location.href = previewUrl;
              } else {
                window.location.href = previewUrl;
              }
            } catch {
              window.location.href = previewUrl;
            }
          }, 700);
          return;
        }

        setGeneratedResult({
          siteId: res.siteId!,
          slug: res.slug,
          enablePopup: (res as any).enablePopup !== undefined ? (res as any).enablePopup : (config as any).enablePopup !== false,
          checkoutUrl: res.checkoutUrl || config.checkoutUrl,
          popupTitle: res.popupTitle || config.popupTitle,
          popupDescription: res.popupDescription || config.popupDescription,
          checkoutButtonText: res.checkoutButtonText || config.checkoutButtonText,
          checkoutButtons: (res as any).checkoutButtons || config.checkoutButtons || [],
          enableWhatsappSupport:
            res.enableWhatsappSupport !== undefined
              ? res.enableWhatsappSupport
              : config.enableWhatsappSupport !== false,
          whatsappSupportNumber: res.whatsappSupportNumber || config.whatsappSupportNumber,
          whatsappSupportText: res.whatsappSupportText || config.whatsappSupportText,
          whatsappSupportMessage: res.whatsappSupportMessage || config.whatsappSupportMessage,
        });

        setTimeout(() => {
          setStep(5);
          const shouldShowPopup = (res as any).enablePopup !== undefined ? (res as any).enablePopup : (config as any).enablePopup !== false;
          setIsPopupOpen(shouldShowPopup);
          triggerConfetti();

          try {
            if (typeof window !== "undefined" && window.history) {
              window.history.pushState(null, "", "/biosite/criar?etapa=sucesso");
            }
          } catch {}
        }, 600);
      } else {
        setStep(3);
        setError(res.error || "Ocorreu um erro ao gerar o mini-site. Tente novamente.");
        setIsSubmitting(false);
      }
    } catch (err: any) {
      setStep(3);
      const rawMsg = err?.message || "";
      if (
        rawMsg.includes("Server Action") ||
        rawMsg.includes("failed-to-find-server-action") ||
        rawMsg.includes("was not found on the server")
      ) {
        setError(
          "Uma nova versão da plataforma acabou de ser atualizada. Por favor, recarregue a página (pressione F5) para continuar com seus dados."
        );
      } else if (
        rawMsg.includes("Server Components render") ||
        rawMsg.includes("digest") ||
        rawMsg.includes("An error occurred")
      ) {
        setError(
          "Não foi possível concluir a criação do mini-site no momento. Se você carregou uma foto muito pesada, tente uma menor ou continue sem foto (você poderá alterar a qualquer momento no seu painel)."
        );
      } else {
        setError(rawMsg || "Erro de conexão ao gerar mini-site.");
      }
      setIsSubmitting(false);
    }
  };

  const selectedPreset =
    (niche && NICHE_PRESETS[niche])
      ? NICHE_PRESETS[niche]
      : NICHE_PRESETS["outro"];

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col justify-between selection:bg-fuchsia-500 selection:text-white relative overflow-x-hidden">
      {/* Luzes de Fundo (Glow Effect) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-violet-600/15 via-fuchsia-600/10 to-transparent blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-0 w-[500px] h-[400px] bg-fuchsia-600/10 blur-[140px] pointer-events-none -z-10" />

      {/* Header Superior Limpo (ocultado se embutido em iframe na landing page) */}
      {!isEmbedded && (
        <header className="border-b border-zinc-800/60 bg-zinc-950/60 backdrop-blur-md sticky top-0 z-40 px-4 py-3.5">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <Link href="/biosite/pg" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center font-black text-sm shadow-md shadow-fuchsia-500/20 group-hover:scale-105 transition-transform">
                ⚡
              </div>
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-zinc-200 transition-colors">
                Bio Flow
              </span>
            </Link>

            <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Geração 100% Segura & Automática</span>
            </div>
          </div>
        </header>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center">
        {step < 4 && (
          <div className="text-center mb-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 text-xs font-semibold text-violet-300">
              <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
              <span>{config.badgeText || "🚀 Gerador Instantâneo com IA"}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-100 to-zinc-400">
              {config.pageTitle || "Crie seu Mini-Site com Agenda e Clube"}
            </h1>

            <p className="text-zinc-400 text-sm max-w-xl mx-auto">
              {config.pageSubtitle || "Preencha as informações do seu negócio abaixo e veja sua máquina de vendas pronta no celular em instantes."}
            </p>

            {/* Barra de Progresso das Etapas */}
            <div className="pt-4 max-w-xs mx-auto flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-zinc-800 w-full -z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-fuchsia-500 to-violet-500 transition-all duration-300 -z-0"
                style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
              />

              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all relative z-10 ${
                    step >= s
                      ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white shadow-lg shadow-fuchsia-500/30 scale-105"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-500"
                  }`}
                >
                  {s}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[11px] font-semibold text-zinc-400 max-w-xs mx-auto pt-1">
              <span>Contato & Nicho</span>
              <span>Negócio & Instagram</span>
              <span>Conclusão</span>
            </div>
          </div>
        )}

        {/* Mensagem de Erro Geral */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center font-semibold">
            {error}
          </div>
        )}

        {/* ━━━ ETAPA 1: NOME, WHATSAPP & NICHO ━━━━━━━━━━━━━━━━━━━ */}
        {step === 1 && (
          <form
            onSubmit={handleNextStep1}
            className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-fuchsia-400" />
                  Seu Nome
                </label>
                <input
                  type="text"
                  value={personalName}
                  onChange={(e) => setPersonalName(capitalizeFirst(e.target.value))}
                  onBlur={() => {
                    if (personalName.trim()) setPersonalName(capitalizeWords(personalName));
                  }}
                  placeholder="Ex: Maria Fernandes"
                  required
                  className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all capitalize"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Seu WhatsApp Comercial
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-500">
                    🇧🇷 +55
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={handleWhatsappChange}
                    placeholder="(11) 99999-9999"
                    required
                    className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-2xl pl-20 pr-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all font-mono"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">
                  O botão de WhatsApp do seu mini-site apontará diretamente para este número.
                </p>
              </div>
            </div>

            {/* Seleção do Nicho / Categoria */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                <span>Qual é o segmento do seu negócio?</span>
                <span className="text-[10px] text-zinc-500 font-normal">
                  (Personaliza a agenda, clube e visual)
                </span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {NICHE_KEYS.map((k) => {
                  const p = NICHE_PRESETS[k];
                  if (!p) return null;
                  const isSelected = niche === p.id;
                  const cardTitle =
                    p.id === "festas"
                      ? "Salão de Festas / Eventos"
                      : p.id === "tatuagem"
                      ? "Tatuagem, Piercing"
                      : p.id === "outro"
                      ? "Outro"
                      : p.name.split("&")[0].trim();

                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => {
                        setNiche(p.id);
                        setError("");
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between group relative overflow-hidden min-h-[96px] ${
                        isSelected
                          ? "bg-gradient-to-br from-violet-600/30 via-fuchsia-600/25 to-zinc-900 border-fuchsia-500 ring-2 ring-fuchsia-500/40 shadow-lg shadow-fuchsia-500/20"
                          : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/40">
                          {NICHE_ICONS[p.id] || <Sparkles className="w-4 h-4 text-zinc-400" />}
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-fuchsia-400 shrink-0" />
                        )}
                      </div>
                      <span className={`text-xs font-bold leading-tight ${isSelected ? "text-white" : "text-zinc-300"}`}>
                        {cardTitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Campo Aberto quando seleciona Outro */}
              {niche === "outro" && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-950/40 to-fuchsia-950/30 border border-violet-500/40 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-xs font-bold text-violet-300 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-violet-400" />
                    Qual seu segmento?
                  </label>
                  <input
                    type="text"
                    value={customNiche}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomNiche(val);
                      if (val.trim()) {
                        setDescription(`Especialista em ${val.trim()}. Atendimento de alta qualidade, dedicação e serviços personalizados.`);
                      }
                    }}
                    placeholder="Qual seu segmento? Ex: Confeitaria, Mecânica, Fotografia..."
                    required
                    className="w-full bg-zinc-900/90 border border-zinc-700 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all"
                  />
                </div>
              )}
            </div>

            {/* Botão de Avanço */}
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 hover:opacity-95 text-white font-black text-sm tracking-wide shadow-xl shadow-fuchsia-500/25 flex items-center justify-center gap-2 group transition-all"
            >
              <span>Continuar para Dados do Negócio</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        )}

        {/* ━━━ ETAPA 2: NOME DO NEGÓCIO, @ INSTAGRAM & BIO ━━━━━━━━ */}
        {step === 2 && (
          <form
            onSubmit={handleNextStep2}
            className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-violet-400" />
                  Nome da sua Empresa / Negócio
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(capitalizeFirst(e.target.value))}
                  onBlur={() => {
                    if (businessName.trim()) setBusinessName(capitalizeWords(businessName));
                  }}
                  placeholder={getBusinessPlaceholder()}
                  required
                  className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all capitalize"
                />
              </div>

              {/* Instagram Handle com Busca Automática */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <BrandInstagramIcon className="w-3.5 h-3.5 text-pink-400" />
                    @ do seu Instagram
                  </span>
                  <span className="text-[10px] text-pink-400 font-semibold">Puxa foto e bio automático</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-500 pointer-events-none">
                    @
                  </span>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\s+/g, "");
                      if (val.startsWith("@")) {
                        val = val.slice(1);
                      }
                      setInstagram(val);
                    }}
                    onBlur={() => {
                      const clean = sanitizeInstagramHandle(instagram);
                      if (clean && clean.length >= 2 && clean !== lastFetchedHandleRef.current) {
                        triggerFetchInstagram(clean);
                      }
                    }}
                    placeholder="seuinstagram ou @seuinstagram"
                    className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 rounded-2xl pl-9 pr-10 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all font-mono"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                    {fetchingIg ? (
                      <Loader2 className="w-4 h-4 animate-spin text-pink-400" />
                    ) : igSuccess ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          lastFetchedHandleRef.current = "";
                          triggerFetchInstagram(instagram);
                        }}
                        disabled={!instagram.trim() || fetchingIg}
                        title="Buscar perfil do Instagram"
                        className="text-zinc-500 hover:text-pink-400 transition-colors disabled:opacity-30"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[10px] text-zinc-500">
                  Aceita com ou sem @. Puxamos sua foto oficial e bio em segundos.
                </p>
              </div>
            </div>

            {/* Preview do Avatar Puxado ou Gerado + Opção de Carregar Foto */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 15 * 1024 * 1024) {
                    setError("A imagem deve ter no máximo 15MB.");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      const img = new Image();
                      img.onload = () => {
                        const canvas = document.createElement("canvas");
                        const maxDim = 600;
                        let w = img.width;
                        let h = img.height;
                        if (w > maxDim || h > maxDim) {
                          if (w > h) {
                            h = Math.round((h * maxDim) / w);
                            w = maxDim;
                          } else {
                            w = Math.round((w * maxDim) / h);
                            h = maxDim;
                          }
                        }
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                          ctx.drawImage(img, 0, 0, w, h);
                          const compressed = canvas.toDataURL("image/jpeg", 0.85);
                          setAvatarUrl(compressed);
                          setIgSuccess(true);
                        } else {
                          setAvatarUrl(reader.result as string);
                          setIgSuccess(true);
                        }
                      };
                      img.src = reader.result;
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />

              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-zinc-800 border-2 border-fuchsia-500/40 shrink-0 flex items-center justify-center shadow-lg">
                {fetchingIg ? (
                  <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-1 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-pink-400" />
                    <span className="text-[8px] text-zinc-400 font-bold mt-1 leading-tight">Buscando...</span>
                  </div>
                ) : avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-fuchsia-600 to-violet-600 flex items-center justify-center font-black text-2xl text-white">
                    {businessName.trim()
                      ? businessName.trim().charAt(0).toUpperCase()
                      : (niche === "outro" && customNiche.trim()
                          ? customNiche.trim().charAt(0).toUpperCase()
                          : (selectedPreset?.name ? selectedPreset.name.charAt(0).toUpperCase() : "N"))}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {businessName.trim() || "Nome da sua Empresa"}
                  </h4>
                  {igSuccess && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Foto Carregada
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 truncate">
                  {fetchingIg ? (
                    <span className="text-pink-400 font-semibold animate-pulse flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Buscando sua foto no Instagram...
                    </span>
                  ) : instagram ? (
                    `@${sanitizeInstagramHandle(instagram)}`
                  ) : (
                    "Foto e logo da empresa"
                  )}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-[11px] font-bold transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-pink-400" />
                    <span>{avatarUrl ? "Trocar foto" : "Carregar foto / logo"}</span>
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarUrl("");
                        setIgSuccess(false);
                      }}
                      className="text-[11px] text-zinc-500 hover:text-rose-400 transition-colors"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Endereço do Negócio (Opcional - Ativa o Mapa do Google Maps e Rotas) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  Endereço do seu Negócio
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold bg-zinc-800/80 px-2 py-0.5 rounded-full border border-zinc-700/50">
                  Opcional
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Av. Paulista, 1000 - Bela Vista, São Paulo - SP"
                  className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all"
                />
              </div>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1">
                <span>📍</span>
                <span>Se preenchido, o mapa interativo do Google Maps e botão de rotas aparecem automaticamente no seu mini-site.</span>
              </p>
            </div>

            {/* Descrição do Negócio */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                <span>Descrição / Bio do Negócio</span>
                <span className="text-[10px] text-zinc-500">Exibida no topo do mini-site</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Conte brevemente o que sua empresa oferece e quais são seus diferenciais..."
                className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 rounded-2xl p-4 text-xs sm:text-sm text-white placeholder-zinc-500 outline-none transition-all resize-none"
              />
            </div>

            {/* Botões Voltar / Avançar */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar</span>
              </button>

              <button
                type="submit"
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 hover:opacity-95 text-white font-black text-sm tracking-wide shadow-xl shadow-fuchsia-500/25 flex items-center justify-center gap-2 group transition-all"
              >
                <span>Avançar para Concluir Acesso</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </form>
        )}

        {/* ━━━ ETAPA 3: CONTA & GERAÇÃO FINAL ━━━━━━━━━━━━━━━━━━━━ */}
        {step === 3 && (
          <form
            onSubmit={handleFinalSubmit}
            className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 rounded-[2rem] p-6 sm:p-8 shadow-2xl space-y-6"
          >
            {/* Card de Resumo do que será criado */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-950/30 via-zinc-900 to-zinc-950 border border-violet-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                  Resumo da sua Máquina de Vendas
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  Pronto para Gerar
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Agenda Online 24h</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Clube de Fidelidade</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>WhatsApp Integrado</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Design Responsivo</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-violet-400" />
                  Seu E-mail de Acesso
                </label>
                <input
                  type="email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  required
                  className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-fuchsia-400" />
                    Crie sua Senha
                  </span>
                  <span className="text-[10px] text-zinc-500">Mínimo 6 caracteres</span>
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full bg-zinc-900/90 border border-zinc-800 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-zinc-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 hover:opacity-95 text-white font-black text-sm tracking-wide shadow-xl shadow-fuchsia-500/30 flex items-center justify-center gap-2 group transition-all animate-pulse disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>CRIAR MEU MINI-SITE COM AGENDA E CLUBE AGORA</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </form>
        )}

        {/* ━━━ ETAPA 4: CARREGAMENTO GAMIFICADO ("IA CONSTRUINDO") ━━━ */}
        {step === 4 && (
          <div className="bg-zinc-950/90 backdrop-blur-2xl border border-zinc-800 rounded-[2.5rem] p-8 sm:p-12 text-center max-w-lg mx-auto shadow-2xl space-y-6">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-fuchsia-500 to-violet-500 animate-spin blur-md opacity-70" />
              <div className="relative w-full h-full rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center shadow-inner">
                <Sparkles className="w-10 h-10 text-fuchsia-400 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Construindo seu Mini-Site...
              </h2>
              <p className="text-zinc-400 text-xs sm:text-sm font-medium transition-all">
                {statusMessage}
              </p>
            </div>

            {/* Barra de Progresso Real */}
            <div className="space-y-2">
              <div className="w-full bg-zinc-900 rounded-full h-3 p-0.5 overflow-hidden border border-zinc-800">
                <div
                  className="bg-gradient-to-r from-fuchsia-500 via-pink-500 to-violet-500 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-bold text-zinc-500">
                <span>Configurando módulos</span>
                <span className="text-fuchsia-400">{progress}%</span>
              </div>
            </div>
          </div>
        )}

        {/* ━━━ ETAPA 5: PREVIEW AO VIVO + POP-UP CELEBRATIVO ━━━━━━━ */}
        {step === 5 && generatedResult && (
          <div className="relative w-full flex flex-col items-center">
            {/* Barra Superior de Status da Prévia */}
            <div className="w-full max-w-2xl mb-4 p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-bold text-zinc-300">
                  Prévia ao Vivo: <span className="text-white">/biosite/{generatedResult.slug}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!isPopupOpen && (
                  <button
                    onClick={() => {
                      setIsPopupOpen(true);
                      triggerConfetti();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white font-black text-xs shadow-md shadow-fuchsia-500/20 hover:opacity-90 transition-opacity"
                  >
                    🎉 Abrir Oferta de Publicação
                  </button>
                )}
                <a
                  href={`/biosite/${generatedResult.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <span>Abrir em Nova Aba</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                </a>
              </div>
            </div>

            {/* Mockup de Celular 3D com o Mini-Site Funcionando ao Fundo */}
            <div className="relative w-full max-w-[380px] aspect-[9/19] rounded-[48px] bg-zinc-950 border-[8px] border-zinc-800 shadow-[0_0_50px_rgba(139,92,246,0.25)] overflow-hidden flex flex-col">
              {/* Dynamic Island / Notch */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-between px-3">
                <div className="w-2 h-2 rounded-full bg-zinc-900" />
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
              </div>

              {/* Iframe Real do Mini-Site Criado */}
              <iframe
                src={`/biosite/${generatedResult.slug}?in_frame=1`}
                className="w-full h-full border-0 rounded-[40px] pt-2"
                title="Prévia do Mini-Site"
              />
            </div>

            {/* ━━━ POP-UP CELEBRATIVO DE CONVERSÃO / DOPAMINA ━━━━━━━ */}
            {isPopupOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300">
                <div className="relative w-full max-w-lg max-h-[92vh] my-auto flex flex-col bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-950 border-2 border-fuchsia-500/40 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 text-center shadow-[0_0_80px_rgba(217,70,239,0.35)] overflow-hidden animate-in zoom-in-95 duration-300">
                  {/* Botão fechar para explorar (X) fixado no topo superior direito */}
                  <button
                    type="button"
                    onClick={() => setIsPopupOpen(false)}
                    className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-all border border-zinc-700/60 shadow-lg hover:scale-105"
                    title="Fechar pop-up (X)"
                    aria-label="Fechar pop-up (X)"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Conteúdo rolável interno com scroll suave se necessário */}
                  <div className="overflow-y-auto pr-1 -mr-1 space-y-3.5 sm:space-y-4 max-h-full py-1">
                    {/* Ícone Celebrativo compacto e elegante */}
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-fuchsia-600 via-pink-600 to-amber-500 p-0.5 mx-auto shadow-lg shadow-fuchsia-500/30 shrink-0">
                      <div className="w-full h-full bg-zinc-950 rounded-[14px] sm:rounded-[22px] flex items-center justify-center text-2xl sm:text-3xl">
                        🎉
                      </div>
                    </div>

                    {/* Textos Principais Solicitados */}
                    <div className="space-y-1.5 sm:space-y-2">
                      <h2 className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-100 to-zinc-300 leading-snug">
                        {generatedResult.popupTitle || "🎉 PARABÉNS! Sua máquina de vendas está pronta!"}
                      </h2>
                      <p className="text-zinc-300 text-xs sm:text-sm font-medium leading-relaxed max-w-md mx-auto">
                        {generatedResult.popupDescription || "Agora você pode captar clientes de forma automática e faturar mais todo mês, mesmo enquanto dorme."}
                      </p>
                    </div>

                    {/* Contador de Escassez */}
                    {config.enableCountdown && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
                        <Clock className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        <span>
                          Seu link exclusivo está reservado por:{" "}
                          <span className="font-mono text-sm font-black text-amber-300">
                            {formatCountdown(countdownSeconds)}
                          </span>
                        </span>
                      </div>
                    )}

                    {/* Botões de Ação */}
                    <div className="space-y-2.5 pt-1">
                      {/* Botões de Checkout (1 a 4 botões com estilos diferenciados para evitar confusão) */}
                      {(
                        generatedResult.checkoutButtons && generatedResult.checkoutButtons.length > 0
                          ? generatedResult.checkoutButtons.slice(0, 4)
                          : [
                              {
                                id: "btn-default",
                                text: generatedResult.checkoutButtonText || "Publicar meu Mini-Site",
                                subtext: "",
                                url: generatedResult.checkoutUrl || "/biosite/planos",
                                isHighlighted: true,
                                badgeText: "MAIS VENDIDO",
                                styleType: "primary" as const,
                              },
                            ]
                      ).map((btn, index) => {
                        const rawUrl = btn.url || generatedResult.checkoutUrl || "/biosite/planos";
                        const partnerParam = affiliateRef
                          ? `&ref=${encodeURIComponent(affiliateRef)}&src=${encodeURIComponent(affiliateRef)}`
                          : "";
                        const finalUrl = `${rawUrl}${
                          rawUrl.includes("?") ? "&" : "?"
                        }email=${encodeURIComponent(email)}&slug=${encodeURIComponent(
                          generatedResult.slug
                        )}${partnerParam}`;
                        const styleType = btn.styleType || (btn.isHighlighted ? "primary" : "secondary");
                        const showBadge = Boolean(btn.isHighlighted || btn.badgeText);
                        const badgeLabel = btn.badgeText || (styleType === "annual_gold" ? "MELHOR VALOR" : "MAIS VENDIDO");

                        if (styleType === "annual_gold") {
                          return (
                            <div key={btn.id || index} className="relative w-full pt-1.5">
                              {showBadge && (
                                <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-950 text-amber-300 text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-xl border border-amber-400/80">
                                  <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                                  <span>{badgeLabel}</span>
                                </div>
                              )}
                              <a
                                href={finalUrl}
                                target={isEmbedded ? "_top" : undefined}
                                onClick={() => trackInitiateCheckout(btn.text || "Assinar Plano Anual")}
                                className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-zinc-950 font-black shadow-lg shadow-amber-500/25 ring-2 ring-amber-300/90 hover:scale-[1.01] hover:shadow-amber-500/40"
                              >
                                <div className="flex flex-col text-left">
                                  <span className="text-xs sm:text-sm font-black tracking-tight text-zinc-950 flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5 fill-zinc-950 text-zinc-950 shrink-0" />
                                    <span>{btn.text || "Assinar Plano Anual"}</span>
                                  </span>
                                  {btn.subtext && (
                                    <span className="text-[10px] sm:text-[11px] font-bold text-zinc-900/85 mt-0.5">
                                      {btn.subtext}
                                    </span>
                                  )}
                                </div>
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-950/15 flex items-center justify-center text-zinc-950 shrink-0 group-hover:translate-x-1 group-hover:bg-zinc-950 group-hover:text-amber-300 transition-all">
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </div>
                              </a>
                            </div>
                          );
                        }

                        if (styleType === "primary") {
                          return (
                            <div key={btn.id || index} className="relative w-full pt-1.5">
                              {showBadge && (
                                <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-lg shadow-amber-500/30 border border-amber-300">
                                  <Sparkles className="w-3 h-3 fill-black text-black" />
                                  <span>{badgeLabel}</span>
                                </div>
                              )}
                              <a
                                href={finalUrl}
                                target={isEmbedded ? "_top" : undefined}
                                onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                                className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 hover:opacity-95 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-fuchsia-500/30 ring-2 ring-fuchsia-400/50 hover:scale-[1.01]"
                              >
                                <div className="flex flex-col text-left">
                                  <span className="text-xs sm:text-sm font-black text-white">{btn.text || `Opção ${index + 1}`}</span>
                                  {btn.subtext && (
                                    <span className="text-[10px] sm:text-[11px] font-medium text-pink-100/90 mt-0.5">
                                      {btn.subtext}
                                    </span>
                                  )}
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                              </a>
                            </div>
                          );
                        }

                        if (styleType === "outline") {
                          return (
                            <div key={btn.id || index} className="relative w-full pt-1.5">
                              {showBadge && (
                                <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[9px] font-black uppercase tracking-wider border border-zinc-700">
                                  <span>{badgeLabel}</span>
                                </div>
                              )}
                              <a
                                href={finalUrl}
                                target={isEmbedded ? "_top" : undefined}
                                onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                                className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-transparent hover:bg-zinc-850/50 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium text-xs sm:text-sm hover:scale-[1.01]"
                              >
                                <div className="flex flex-col text-left">
                                  <span className="text-xs sm:text-sm font-medium">{btn.text || `Opção ${index + 1}`}</span>
                                  {btn.subtext && (
                                    <span className="text-[10px] text-zinc-500 mt-0.5">{btn.subtext}</span>
                                  )}
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-1 transition-transform" />
                              </a>
                            </div>
                          );
                        }

                        // Default: secondary
                        return (
                          <div key={btn.id || index} className="relative w-full pt-1.5">
                            {showBadge && (
                              <div className="absolute top-0 right-4 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-[9px] font-black uppercase tracking-wider border border-zinc-700">
                                <span>{badgeLabel}</span>
                              </div>
                            )}
                            <a
                              href={finalUrl}
                              target={isEmbedded ? "_top" : undefined}
                              onClick={() => trackInitiateCheckout(btn.text || `Opção ${index + 1}`)}
                              className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 group transition-all bg-zinc-900/90 hover:bg-zinc-850 border border-zinc-700/80 hover:border-zinc-500 text-zinc-200 hover:text-white font-bold text-xs sm:text-sm shadow-md hover:scale-[1.01]"
                            >
                              <div className="flex flex-col text-left">
                                <span className="text-xs sm:text-sm font-bold text-zinc-200 group-hover:text-white">
                                  {btn.text || `Opção ${index + 1}`}
                                </span>
                                {btn.subtext && (
                                  <span className="text-[10px] sm:text-[11px] font-medium text-zinc-400 mt-0.5">
                                    {btn.subtext}
                                  </span>
                                )}
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0 text-zinc-400 group-hover:text-white group-hover:translate-x-1 transition-transform" />
                            </a>
                          </div>
                        );
                      })}

                      {/* Botão 2: Falar no WhatsApp com o Suporte */}
                      {generatedResult.enableWhatsappSupport !== false &&
                        Boolean(generatedResult.whatsappSupportNumber?.trim()) && (
                        <a
                          href={`https://wa.me/${(generatedResult.whatsappSupportNumber || "").replace(
                            /\D/g,
                            ""
                          )}?text=${encodeURIComponent(
                            `Olá! Meu nome é ${personalName}. Acabei de criar o mini-site da minha empresa (${businessName}) no Bio Flow e gostaria de tirar uma dúvida. (Meu site gerado: /biosite/${generatedResult.slug})`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{generatedResult.whatsappSupportText || "Tirar dúvidas no WhatsApp"}</span>
                        </a>
                      )}

                      {/* Botão 3: Ver como ficou meu Mini-Site (Minimizar) */}
                      <button
                        type="button"
                        onClick={() => setIsPopupOpen(false)}
                        className="w-full text-center text-xs text-zinc-400 hover:text-white font-semibold transition-colors pt-1 pb-0.5"
                      >
                        👁️ Quero explorar meu mini-site no celular primeiro
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer Mínimo (ocultado se embutido em iframe na landing page) */}
      {!isEmbedded && (
        <footer className="border-t border-zinc-800/40 py-4 px-4 text-center text-zinc-500 text-xs">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} Bio Flow — Plataforma de Vendas e Fidelização</span>
            <span className="text-[11px] text-zinc-600">
              Mini-site com Agenda Online, Clube de Fidelidade e Automação de WhatsApp
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}
