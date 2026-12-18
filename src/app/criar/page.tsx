"use client";
import "./loja.css";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Check, ChevronDown, ShieldCheck, X, ArrowDown, Play } from "lucide-react";
import { STORE_TEMPLATES } from "@/lib/bioflow/bio-templates";
const heroLojaUrl = "/loja-assets/ba10789251ba68ae-image_20261210_231810.webp";
const semiJoiasUrl = "/loja-assets/3dc19247e014da09-image_20261210_224803_1.webp";
const confeitariaUrl = "/loja-assets/46f2b8501e4a5203-image_20261210_224805.webp";
const artesanatoUrl = "/loja-assets/2665adfd7a83150d-image_20261210_224803.webp";
const catalogoPagamentoFreteUrl = "/loja-assets/226f85171259c4c8-image_20261210_225353.webp";
const monteSuaLojaUrl = "/loja-assets/50fdd39ca43a3db5-image_20261210_225353_1.webp";
const videoCapaUrl = "/loja-assets/52bdc6ea169ec471-image_20261210_232149.webp";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const dores = [
  { emoji: "🔁", text: "Você responde o mesmo preço dez vezes no mesmo dia." },
  { emoji: "🧮", text: "Calcula frete na mão, erra a conta e sai no prejuízo." },
  { emoji: "💳", text: "A cliente quer passar no cartão — e você não tem como aceitar." },
  { emoji: "👻", text: "Você manda as fotos, ela visualiza… e some." },
];

const passos = [
  { n: "1", emoji: "📸", title: "Monte sua loja na bio em minutos", text: "Coloca seus produtos: foto, preço e variação. Do seu jeito, sem complicação." },
  { n: "2", emoji: "💸", title: "Liga pagamento e frete", text: "PIX, cartão e frete calculado pelo CEP da cliente." },
  { n: "3", emoji: "🔗", title: "Manda seu endereço", text: "No WhatsApp, no Instagram ou num QR colado na embalagem." },
  { n: "4", emoji: "🎉", title: "Recebe pedido arrumado", text: "Chega organizado no seu painel, pronto pra você produzir e enviar." },
];

const perguntasAntes = [
  { q: "Aceita cartão?", a: "Se não aceita, você perde quem só compra parcelando." },
  { q: "Calcula frete sozinho?", a: "Se o frete ainda sai da sua cabeça, nada foi automatizado." },
  { q: "Tem limite escondido?", a: "Aqui não tem. O que está nesta página é o que você leva." },
];

const nichos = ["👗 Roupas", "🎂 Bolo e doce", "💍 Semi-joia", "🎨 Artesanato", "🧶 Crochê", "💄 Cosmético", "🧺 Cesta", "📒 Papelaria", "☕ Caneca", "🕯️ Vela", "🍱 Marmita", "👜 Bolsa"];

const recursos = [
  ["🛒", "Carrinho completo", "Com variação e cupom de desconto"],
  ["⚡", "PIX e cartão automático", "A cliente paga sem você conferir comprovante"],
  ["📦", "Frete pelo CEP", "Calculado na hora, sem conta na mão"],
  ["🗂️", "Pedidos organizados", "Tudo num painel só, sem se perder no chat"],
  ["👩", "Cadastro de cliente", "Nome, endereço e histórico guardados"],
  ["💰", "Financeiro", "Veja quanto entrou e quanto falta receber"],
  ["🧮", "Calculadora de preço", "Preço certo, sem vender no prejuízo"],
  ["📝", "Orçamento pelo WhatsApp", "Monte e envie em poucos toques"],
  ["📅", "Agenda de encomenda", "Nenhum prazo esquecido"],
  ["🏭", "Fornecedor", "Contatos e compras no mesmo lugar"],
  ["🏷️", "Cupom", "Desconto pra atrair e fazer voltar"],
  ["🎁", "Brinde por meta", "Comprou tanto, ganhou um mimo"],
  ["📱", "Instala como app", "Direto na tela do seu celular"],
  ["🎨", "Sua cara", "Sua logo, suas cores, seu nome"],
  ["💚", "Desconto no PIX", "E parcelamento pra quem prefere cartão"],
  ["🎯", "Pixel", "Pra anunciar pra quem já visitou sua loja"],
  ["🖼️", "Endereço com sua foto", "Quando você manda no WhatsApp, aparece bonito"],
];

const comparacao: [string, string, string][] = [
  ["Preço", "R$ 47 ou R$ 97 por ano, sem mensalidade", "R$ 39 todo mês"],
  ["Produtos", "Sem limite", "Limite de 200"],
  ["Fotos por produto", "Sem limite", "Só 2 fotos"],
  ["Pagamento", "PIX + cartão", "Só PIX"],
  ["Frete", "Automático pelo CEP", "Sem cálculo de frete"],
  ["Garantia", "15 dias", "7 dias"],
];

const recap: [string, number][] = [
  ["Sua loja na bio completa, com seu endereço", 197],
  ["Carrinho com variação e cupom", 97],
  ["Financeiro e cadastro de clientes", 87],
  ["Calculadora de preço e orçamento", 67],
  ["Agenda de encomenda e fornecedor", 77],
  ["Personalização com sua cara + app no celular", 79],
  ["Montagem guiada, passo a passo", 70],
];

const basicoDestaques = [
  "Produtos sem limite. Fotos sem limite por produto.",
  "PIX com QR Code dinâmico + pedidos, clientes e financeiro completo.",
  "1 venda já paga tudo.",
];
const basico = [
  "Produtos sem limite",
  "Fotos sem limite por produto",
  "PIX com QR Code dinâmico",
  "Carrinho completo com variações — tamanho, cor, preço por opção",
  "Parcelamento + desconto pra quem paga no PIX",
  "Pedidos organizados: novo → em produção → enviado → entregue",
  "Personalização completa — logo, cor, fonte, banner, selos",
  "Link com prévia profissional no WhatsApp — sua logo aparece automático",
  "Cadastro de clientes + histórico de compras",
  "Financeiro completo — entradas, saídas, saldo",
  "Orçamentos profissionais pelo WhatsApp",
  "Agenda de encomendas, consultas e festas com lembrete",
  "Cadastro de fornecedores",
  "Cupons de desconto — %, valor fixo, validade, limite de uso",
  "Calculadora de preço certo",
  "Painel para equipe",
  "Importação do Elo7 — traz seu catálogo em minutos",
  "Funciona em 4 idiomas — português Brasil, português Portugal, espanhol, inglês",
  "Instala como app no celular",
  "Acesso anual + todas as atualizações incluídas",
];
const proDestaques: [string, string][] = [
  ["💳", "PIX e cartão com confirmação automática"],
  ["📦", "Frete Correios + SuperFrete calculado pelo CEP antes de fechar"],
  ["📲", "Rastreio enviado pelo WhatsApp em 1 clique"],
  ["🔗", "Subdomínio próprio e sacolinha do Instagram"],
];
const proExtra = [
  "Tudo do plano Básico +",
  "Mercado Pago + InfinityPay ligados — PIX e cartão automáticos",
  "Sem taxa de venda extra pra sua cliente — só a taxa normal do meio de pagamento",
  "Parcela em até 24x no cartão",
  "Pagamento confirma sozinho, sem você precisar ficar olhando",
  "Frete Correios automático pelo CEP — ela já vê o valor antes de fechar",
  "SuperFrete ligado — Jadlog, Sedex, PAC, Motoboy. Você manda o rastreio em 1 clique no WhatsApp. Ela acompanha sozinha. Acaba o “cadê meu pedido?”",
  "Entrada nas encomendas — receba 50% antes de começar a produzir. Nunca mais produza sem garantia",
  "Aviso de venda na hora — cada compra aparece no painel na hora. Sem precisar abrir o WhatsApp pra saber se vendeu",
  "Brinde por meta — você escolhe a regra e a cliente ganha um mimo quando bate a meta",
  "Subdomínio só seu",
  "Sacolinha do Instagram ligada",
  "Vídeo por produto — mostra o bordado, o movimento do tecido, o brilho da peça. Quem vê em vídeo, não discute preço",
  "Pixel do Facebook e Google — mostra de verdade qual anúncio trouxe cliente",
  "Painel de onde vêm as vendas — Instagram, WhatsApp, Google",
  "Suporte direto pelo WhatsApp, com pessoa real",
  "Grupo da comunidade fechado",
  "Acesso anual + todas as atualizações incluídas",
];

const faqs: [string, string][] = [
  ["Preciso saber tecnologia?", "Não. Se você usa WhatsApp, você monta sua loja na bio. É tudo em português e passo a passo."],
  ["É mensalidade?", "Não. Você paga uma vez e usa o ano inteiro: R$ 47 no Básico ou R$ 97 no PRO."],
  ["Qual a diferença do Básico pro PRO?", "O Básico já vende com PIX. O PRO soma cartão automático, frete pelo CEP, rastreio, entrada de 50%, vídeo por produto e mais."],
  ["Posso trocar de plano depois?", "Pode. Comece no Básico e suba pro PRO quando sentir que está perdendo venda."],
  ["Como recebo o dinheiro?", "Direto na sua conta. No PIX, cai na hora. No cartão, pelo Mercado Pago."],
  ["Funciona no celular?", "Funciona — e instala como app na tela inicial, pra você abrir num toque."],
  ["Quanto tempo pra montar?", "Uma tarde tranquila já deixa sua loja no ar com seus produtos."],
  ["Como recebo o acesso?", "Na hora, logo depois da confirmação do pagamento."],
  ["Serve pra qualquer produto?", "Se você vende produto físico — roupa, bolo, crochê, cosmético — serve pra você."],
  ["Aceita PIX e cartão?", "Sim. PIX nos dois planos; cartão automático no PRO."],
  ["E se eu não gostar?", "Você tem 15 dias de garantia. Não serviu, devolvo 100% do valor."],
  ["Tem limite escondido?", "Não tem. Produtos e fotos sem limite, nos dois planos."],
  ["O suporte é pessoa real?", "É gente de verdade, que entende de quem vende pelo celular."],
];

export default function App() {
  const [nicho, setNicho] = useState<string | null>(null);
  const [plano, setPlano] = useState<"basico" | "pro" | null>(null);
  const [faqAberta, setFaqAberta] = useState<number | null>(0);
  const [videoAberto, setVideoAberto] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [pageConfig, setPageConfig] = useState<{
    checkoutUrl?: string;
    buttonText?: string;
    pixelId?: string;
    fbEvent?: string;
    videoUrl?: string;
    videoCaption?: string;
    heroTitle?: string;
    heroSubtitle?: string;
    hideVideoControls?: boolean;
    showCreatePayLater?: boolean;
  }>({ showCreatePayLater: true, fbEvent: "InitiateCheckout" });

  function trackFbButtonEvent() {
    if (typeof window !== "undefined") {
      const w = window as unknown as { fbq?: (...args: unknown[]) => void };
      if (typeof w.fbq === "function") {
        w.fbq("track", pageConfig.fbEvent || "InitiateCheckout");
      }
    }
  }
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [ownerName, setOwnerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [businessType, setBusinessType] = useState("Moda & Acessórios");
  const [businessName, setBusinessName] = useState("");
  const [templateId, setTemplateId] = useState(STORE_TEMPLATES[0]?.id || "store-minha-loja");
  const [wizardLoading, setWizardLoading] = useState(false);
  const [wizardError, setWizardError] = useState("");
  const [createdStore, setCreatedStore] = useState<{ bioSiteId: string; slug: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"47" | "97">("47");
  const [planUrls, setPlanUrls] = useState<{ p47?: string; p97?: string }>({});

  useEffect(() => {
    fetch("/api/criar/plans")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d?.plans) ? d.plans : [];
        const p47 = list.find((p: { priceYearly?: number; priceMonthly?: number; buttonUrl?: string }) => p.priceYearly === 47 || p.priceMonthly === 47)?.buttonUrl || list[0]?.buttonUrl;
        const p97 = list.find((p: { priceYearly?: number; priceMonthly?: number; buttonUrl?: string }) => p.priceYearly === 97 || p.priceMonthly === 97)?.buttonUrl || list[1]?.buttonUrl;
        setPlanUrls({ p47, p97 });
      })
      .catch(() => {});
  }, []);

  async function handleFinishWizard() {
    setWizardLoading(true);
    setWizardError("");
    try {
      const res = await fetch("/api/criar/wizard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerName, whatsapp, businessType, businessName, templateId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWizardError(data.error || "Erro ao criar sua loja.");
        return;
      }
      setCreatedStore({ bioSiteId: data.bioSiteId, slug: data.slug });
      setWizardStep(4);
    } catch {
      setWizardError("Erro de conexão. Tente novamente.");
    } finally {
      setWizardLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/criar/config")
      .then((r) => r.json())
      .then((d) => {
        setPageConfig(d || {});
        if (d?.pixelId && typeof window !== "undefined") {
          const w = window as unknown as Record<string, unknown>;
          if (!w.fbq) {
            const s = document.createElement("script");
            s.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${d.pixelId}');fbq('track','PageView');`;
            document.head.appendChild(s);
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      {/* topo fixo */}
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" style={{ top: "var(--safe-area-inset-top)" }}><div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-3"><span className="text-base font-black tracking-tight">🛍️ Loja na Bio</span></div></header>

      <main className="mx-auto max-w-5xl px-4 pb-28">
        {/* 1 TOPO */}
        <section className="pt-8 text-center sm:pt-12">
          <p className="mx-auto inline-block rounded-full bg-[var(--mint)] px-4 py-1.5 text-sm font-extrabold text-[var(--primary-dark)]">✨ Pra quem vende pelo WhatsApp</p>
          <h1 className="font-display mx-auto mt-5 max-w-3xl text-[clamp(2.4rem,9vw,4.5rem)] font-black leading-[1.02]">
            {pageConfig.heroTitle ? (
              pageConfig.heroTitle
            ) : (
              <>
                Sua loja na bio + 2 Aplicativos: um para você e um para a sua cliente por{" "}
                <span className="text-[var(--primary)]">45</span> por ano
              </>
            )}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg font-semibold leading-relaxed text-[var(--muted)] sm:text-xl">
            {pageConfig.heroSubtitle || "Sua loja no link da bio, pronta em 5 minutos. Ela vê, escolhe e paga sozinha."}
          </p>
          <Image
            src={heroLojaUrl}
            alt="Sua loja na bio em 5 Minutos + 2 Aplicativos: Seu App e App da sua cliente"
            width={1000}
            height={562}
            priority
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, 896px"
            className="mx-auto mt-7 w-full max-w-4xl h-auto rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]"
          />
          <p className="mt-4 text-sm font-extrabold text-[var(--muted)]">⚡ Acesso na hora · 🛡️ Garantia 15 dias · 🚫 Sem mensalidade</p>
        </section>

        {/* VÍDEO DE EXPLICAÇÃO */}
        <section className="pt-14 text-center sm:pt-16">
          <h2 className="font-display text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Assista como funciona em 1 minuto</h2>
          {pageConfig.videoUrl ? (
            <div className="relative mx-auto mt-7 w-full max-w-[320px] overflow-hidden rounded-[2.2rem] border-[6px] border-zinc-900 bg-black shadow-[0_24px_60px_rgba(29,43,35,0.28)]">
              <video
                id="criar-sales-video"
                src={`${pageConfig.videoUrl}#t=0.5`}
                preload="auto"
                controls={!pageConfig.hideVideoControls}
                playsInline
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                onEnded={() => setVideoPlaying(false)}
                onClick={(e) => {
                  const v = e.currentTarget;
                  if (v.paused) {
                    v.play();
                  } else {
                    v.pause();
                  }
                }}
                className="aspect-[9/16] w-full object-cover cursor-pointer"
              />
              {!videoPlaying && (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("criar-sales-video") as HTMLVideoElement | null;
                    el?.play();
                  }}
                  aria-label="Assistir ao vídeo"
                  className="absolute inset-0 flex items-center justify-center bg-black/25 transition hover:bg-black/35"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
                    <Play className="ml-1 h-9 w-9 fill-[var(--primary)] text-[var(--primary)]" />
                  </span>
                </button>
              )}
            </div>
          ) : (
          <div className="relative mx-auto mt-7 w-full max-w-4xl overflow-hidden rounded-[2rem] border-4 border-white bg-[var(--ink)] shadow-[0_24px_60px_rgba(29,43,35,0.18)]">
            <Image src={videoCapaUrl} alt="Capa do vídeo de explicação da Loja na Bio" width={1280} height={720} sizes="(max-width: 768px) 100vw, 896px" className="aspect-video w-full h-auto object-cover" />
            {!videoAberto ? (
              <button
                type="button"
                onClick={() => setVideoAberto(true)}
                aria-label="Assistir ao vídeo de explicação"
                className="absolute inset-0 flex items-center justify-center bg-black/10 transition hover:bg-black/20 active:scale-[0.99]"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:h-24 sm:w-24">
                  <Play className="ml-1 h-10 w-10 fill-[var(--primary)] text-[var(--primary)] sm:h-12 sm:w-12" aria-hidden />
                </span>
              </button>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90 p-5 text-white sm:gap-4 sm:p-8">
                <p className="font-display text-[clamp(1.4rem,5vw,2.2rem)] font-black leading-tight">Sua loja na bio em 3 passos</p>
                <ol className="grid w-full max-w-2xl gap-2 text-left sm:grid-cols-3 sm:gap-3">
                  {[
                    ["1", "📸 Você monta", "Foto, preço e variação dos seus produtos."],
                    ["2", "🛍️ Ela compra sozinha", "Escolhe e paga sem depender do chat."],
                    ["3", "🎉 Você recebe o pedido", "Organizado no painel, pronto pra enviar."],
                  ].map(([n, titulo, texto]) => (
                    <li key={n} className="rounded-2xl bg-white/10 p-3.5 sm:p-4">
                      <p className="font-black leading-tight">{titulo}</p>
                      <p className="mt-1 text-sm font-semibold leading-snug text-white/75">{texto}</p>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() => setVideoAberto(false)}
                  className="mt-1 rounded-full bg-white px-5 py-2.5 text-sm font-black text-[var(--ink)] transition active:scale-95"
                >
                  Voltar à capa do vídeo
                </button>
              </div>
            )}
          </div>
          )}
          <p className="mx-auto mt-4 max-w-2xl text-sm font-bold leading-relaxed text-[var(--muted)] sm:text-base">
            {pageConfig.videoCaption || "Você cria sua loja primeiro e vê como ela fica. Gostou, você paga R$47 por ano para liberar e publicar. Não gostou, você não paga nada. O risco é zero."}
          </p>
        </section>

        {/* COMO FUNCIONA - 2 APLICATIVOS */}
        <section className="pt-16 sm:pt-20">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[var(--mint)] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--primary-dark)]">
              2 aplicativos incluídos
            </span>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">
              Como Funciona?
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {/* 1 - SEU APP */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-lg font-black text-white">
                    1
                  </span>
                  <h3 className="font-display text-xl font-black leading-snug">
                    Seu App no celular (em 5 minutos)
                  </h3>
                </div>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--muted)]">
                  Você cria sua loja em 5 minutos, baixa o seu aplicativo no celular, acessa quando quiser e compartilha com outras pessoas a sua loja.
                </p>
              </div>

              {/* Ilustração Seu App */}
              <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#F7F3E6] via-[#EFE7D2] to-[#E6DEC5] p-5 border border-[var(--line)]">
                <div className="mx-auto max-w-[250px] rounded-[2rem] border-[4px] border-[#1D2B23] bg-white p-3.5 shadow-[0_18px_40px_rgba(29,43,35,0.18)]">
                  <div className="mx-auto mb-2 flex items-center justify-between px-1 text-[9px] font-bold text-zinc-400">
                    <span>9:41</span>
                    <span className="h-2.5 w-14 rounded-full bg-[#1D2B23]" />
                    <span>5G 🔋</span>
                  </div>
                  <div className="mb-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#FAF7EE] py-1 px-2 border border-[var(--line)]">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[var(--primary)] text-[9px] text-white">🛍️</span>
                    <span className="text-[10px] font-black tracking-tight text-[var(--ink)]">App Loja na Bio</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--mint)] text-xs">👑</span>
                      <div>
                        <p className="text-[11px] font-black leading-none text-[var(--ink)]">Olá, Ana!</p>
                        <p className="text-[9px] font-semibold text-zinc-400">Painel do lojista</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold text-[var(--primary-dark)]">● Online</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-emerald-50/90 p-2 border border-emerald-100">
                      <p className="text-[9px] font-bold text-zinc-500">Vendas hoje</p>
                      <p className="text-xs font-black text-[var(--primary-dark)]">R$ 1.240</p>
                    </div>
                    <div className="rounded-xl bg-amber-50/90 p-2 border border-amber-100">
                      <p className="text-[9px] font-bold text-zinc-500">Pedidos</p>
                      <p className="text-xs font-black text-amber-700">12 novos</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-end justify-between gap-1 rounded-xl bg-zinc-50 px-3 py-2 border border-zinc-100">
                    {[35, 55, 45, 70, 62, 90].map((h, i) => (
                      <div key={i} className="w-4 rounded-t bg-gradient-to-t from-[var(--primary)] to-emerald-400" style={{ height: `${Math.round(h * 0.28)}px` }} />
                    ))}
                  </div>
                  <div className="mt-2.5 rounded-xl bg-[var(--primary)] py-2 text-center text-[10px] font-extrabold text-white shadow-sm">
                    🔗 Compartilhar minha loja
                  </div>
                  <div className="mx-auto mt-2.5 h-1 w-16 rounded-full bg-zinc-300" />
                </div>
              </div>
            </div>

            {/* 2 - APP DA SUA CLIENTE */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--ink)] text-lg font-black text-white">
                    2
                  </span>
                  <h3 className="font-display text-xl font-black leading-snug">
                    App da sua cliente (compra 24h)
                  </h3>
                </div>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--muted)]">
                  Sua cliente baixa o aplicativo no celular dela e pode escolher os produtos e comprar quando quiser e na hora que quiser.
                </p>
              </div>

              {/* Ilustração App da Cliente */}
              <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#F7F3E6] via-[#EFE7D2] to-[#E6DEC5] p-5 border border-[var(--line)]">
                <div className="mx-auto max-w-[250px] rounded-[2rem] border-[4px] border-[#1D2B23] bg-white p-3.5 shadow-[0_18px_40px_rgba(29,43,35,0.18)]">
                  <div className="mx-auto mb-2 flex items-center justify-between px-1 text-[9px] font-bold text-zinc-400">
                    <span>9:41</span>
                    <span className="h-2.5 w-14 rounded-full bg-[#1D2B23]" />
                    <span>5G 🔋</span>
                  </div>
                  <div className="mb-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#FAF7EE] py-1 px-2 border border-[var(--line)]">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[var(--primary)] text-[9px] text-white">🛍️</span>
                    <span className="text-[10px] font-black tracking-tight text-[var(--ink)]">App Loja na Bio</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-xs">🛍️</span>
                      <div>
                        <p className="text-[11px] font-black leading-none text-[var(--ink)]">Sua Vitrine</p>
                        <p className="text-[9px] font-semibold text-zinc-400">App da cliente</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold text-amber-800">24h aberta</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-2 text-center">
                      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-base">💍</div>
                      <p className="mt-1 text-[9px] font-bold text-zinc-700 truncate">Anel Crystal</p>
                      <p className="text-[10px] font-black text-[var(--primary-dark)]">R$ 89,90</p>
                      <span className="mt-1 block rounded-md bg-amber-500 py-0.5 text-[8px] font-extrabold text-white">COMPRAR</span>
                    </div>
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-2 text-center">
                      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-base">🕯️</div>
                      <p className="mt-1 text-[9px] font-bold text-zinc-700 truncate">Vela Lavanda</p>
                      <p className="text-[10px] font-black text-[var(--primary-dark)]">R$ 69,90</p>
                      <span className="mt-1 block rounded-md bg-amber-500 py-0.5 text-[8px] font-extrabold text-white">COMPRAR</span>
                    </div>
                  </div>
                  <div className="mt-2.5 rounded-xl bg-[var(--ink)] py-2 text-center text-[10px] font-extrabold text-white shadow-sm">
                    ⚡ Pagar com PIX ou Cartão
                  </div>
                  <div className="mx-auto mt-2.5 h-1 w-16 rounded-full bg-zinc-300" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] shadow-sm">
              <Image
                src="/loja-assets/passo-1.webp"
                alt="1. Mulher montando loja no celular"
                width={600}
                height={1067}
                sizes="(max-width: 640px) 100vw, 320px"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] shadow-sm">
              <Image
                src="/loja-assets/passo-2.webp"
                alt="2. Cliente compra na sua loja"
                width={600}
                height={800}
                sizes="(max-width: 640px) 100vw, 320px"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] shadow-sm">
              <Image
                src="/loja-assets/passo-3.webp"
                alt="3. Notificação de pedido e pagamento aprovado"
                width={600}
                height={1067}
                sizes="(max-width: 640px) 100vw, 320px"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </section>

        {/* 2 DOR */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Você vende, mas vive apagando incêndio no chat 🔥</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {dores.map((d) => (
              <div key={d.text} className="flex items-start gap-3 rounded-3xl bg-[var(--surface)] p-5 text-lg font-bold leading-snug shadow-sm">
                <span className="text-3xl" aria-hidden>{d.emoji}</span><span>{d.text}</span>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl rounded-[2rem] bg-[var(--ink)] p-6 text-center text-xl font-extrabold leading-snug text-white sm:text-2xl">
            Não é que você não sabe vender. É que você não tem uma loja na bio que vende por você. 💡
          </p>
        </section>

        {/* 3 COMO FUNCIONA */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Como funciona, em 4 passos 👇</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {passos.map((p) => (
              <article key={p.n} className="relative rounded-[2rem] bg-[var(--surface)] p-6 shadow-sm">
                <span className="absolute -top-3 left-5 rounded-full bg-[var(--gold)] px-3 py-1 text-sm font-black">Passo {p.n}</span>
                <div className="mt-3 text-5xl" aria-hidden>{p.emoji}</div>
                <h3 className="mt-3 text-xl font-black leading-tight">{p.title}</h3>
                <p className="mt-2 font-semibold leading-relaxed text-[var(--muted)]">{p.text}</p>
              </article>
            ))}
          </div>
          <figure className="mx-auto mt-8 max-w-3xl">
            <Image src={monteSuaLojaUrl} alt="Notebook com o catálogo de produtos ao lado de um celular com a loja aberta" width={800} height={600} sizes="(max-width: 768px) 100vw, 448px" className="w-full h-auto rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]" />
            <figcaption className="mt-4 text-center text-lg font-extrabold">📸 Passo 1: monte sua loja na bio em minutos, do computador ou do celular</figcaption>
          </figure>
          <figure className="mx-auto mt-8 max-w-3xl">
            <Image src={catalogoPagamentoFreteUrl} alt="Três celulares mostrando o catálogo da loja, o pagamento e o cálculo do frete" width={800} height={600} sizes="(max-width: 768px) 100vw, 448px" className="w-full h-auto rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]" />
            <figcaption className="mt-4 text-center text-lg font-extrabold">💚 Sua cliente escolhe, paga e você recebe organizado</figcaption>
          </figure>
        </section>

        {/* EXEMPLOS DE CATÁLOGO */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Veja como sua loja na bio pode ficar 👀</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              { src: semiJoiasUrl, titulo: "💍 Semi-joias e acessórios", alt: "Exemplo de loja de semi-joias e acessórios na Loja na Bio" },
              { src: confeitariaUrl, titulo: "🎂 Confeitaria e doces", alt: "Exemplo de loja de confeitaria e doces na Loja na Bio" },
              { src: artesanatoUrl, titulo: "🧶 Artesanato e crochê", alt: "Exemplo de loja de artesanato e crochê na Loja na Bio" },
            ].map((exemplo) => (
              <figure key={exemplo.titulo} className="overflow-hidden rounded-[2rem] bg-[var(--surface)] shadow-sm">
                <Image src={exemplo.src} alt={exemplo.alt} width={600} height={750} sizes="(max-width: 640px) 100vw, 33vw" className="aspect-[4/5] w-full h-auto object-cover" />
                <figcaption className="p-5 text-center">
                  <h3 className="text-xl font-black leading-tight">{exemplo.titulo}</h3>
                  <p className="mt-1.5 font-bold text-[var(--muted)]">Sua loja na bio pode ficar assim ✨</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 4 ANTES DE ESCOLHER */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Antes de escolher, olhe isso 👀</h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-3">
            {perguntasAntes.map((p) => (
              <div key={p.q} className="rounded-3xl border-2 border-dashed border-[var(--gold)] bg-[var(--surface2)] p-6">
                <h3 className="text-2xl font-black">{p.q}</h3>
                <p className="mt-1 text-lg font-semibold text-[var(--muted)]">{p.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5 NICHO */}
        <section className="pt-20 text-center">
          <h2 className="font-display text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Serve pro seu nicho? 🤔</h2>
          <p className="mt-3 font-semibold text-[var(--muted)]">Toque no seu pra ver:</p>
          <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2.5">
            {nichos.map((n) => (
              <button key={n} onClick={() => setNicho(nicho === n ? null : n)} aria-pressed={nicho === n}
                className={`rounded-full px-5 py-3 text-base font-extrabold transition active:scale-95 ${nicho === n ? "bg-[var(--primary)] text-white" : "bg-[var(--surface)] shadow-sm"}`}>
                {n}
              </button>
            ))}
          </div>
          {nicho && (
            <p className="mx-auto mt-6 max-w-xl rounded-3xl bg-[var(--mint)] p-5 text-lg font-extrabold text-[var(--primary-dark)]">
              ✅ {nicho.split(" ").slice(1).join(" ")} na loja na bio: foto bonita, preço claro, pedido montado e pago — sem você digitar tudo no chat.
            </p>
          )}
          <p className="mt-7 text-xl font-black">Se você vende produto, foi feito pra você. 🙌</p>
        </section>

        {/* 6 RECURSOS */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">O que vem dentro 🎁</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {recursos.map(([emoji, title, text]) => (
              <article key={title} className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                <div className="text-4xl" aria-hidden>{emoji}</div>
                <h3 className="mt-2 text-base font-black leading-tight sm:text-lg">{title}</h3>
                <p className="mt-1 text-sm font-semibold leading-snug text-[var(--muted)]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 7 COMPARAÇÃO */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Comparando sem enrolação ⚖️</h2>
          <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-[2rem] bg-[var(--surface)] shadow-sm">
            <div className="grid grid-cols-[0.8fr_1.2fr_1fr] gap-2 bg-[var(--primary)] p-4 text-sm font-black text-white sm:text-base">
              <span></span><span>💚 Loja na Bio</span><span>Outras ferramentas</span>
            </div>
            {comparacao.map(([label, aqui, outras], i) => (
              <div key={label} className={`grid grid-cols-[0.8fr_1.2fr_1fr] items-start gap-2 p-4 text-sm font-semibold sm:text-base ${i % 2 ? "bg-[var(--bg)]" : ""}`}>
                <span className="font-black">{label}</span>
                <span className="flex gap-1.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />{aqui}</span>
                <span className="flex gap-1.5 text-[var(--muted)]"><X className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />{outras}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8 RECAP */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Recapitulando 🧾</h2>
          <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
            {recap.map(([item, valor]) => (
              <div key={item} className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--line)] py-3 font-semibold">
                <span>{item}</span>
                <span className="shrink-0 font-black text-[var(--muted)] line-through">R$ {valor}</span>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 pt-4 text-lg font-black">
              <span>Separado, valeria</span><span className="line-through">R$ 674</span>
            </div>
            <p className="mt-4 rounded-3xl bg-[var(--mint)] p-5 text-center text-xl font-black leading-snug text-[var(--primary-dark)]">
              Hoje: R$ 47 ou R$ 97 por ano. 🎉
            </p>
            <p className="mt-5 text-center text-xl font-extrabold leading-snug">1 venda já paga o ano todo.<br />A segunda já é lucro. 💸</p>
          </div>
        </section>

        {/* DEPOIMENTOS E COMENTÁRIOS */}
        <section className="pt-20">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[var(--mint)] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--primary-dark)]">
              Prova real
            </span>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">
              Quem já usa aprova 💬
            </h2>
            <p className="mt-2 text-base font-bold text-[var(--muted)]">
              Comentários reais de lojistas no Instagram e WhatsApp
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { src: "/loja-assets/depoimento-1.webp", w: 520, h: 1156, alt: "Comentários reais de clientes no Instagram" },
              { src: "/loja-assets/depoimento-2.webp", w: 520, h: 1156, alt: "Depoimento de lojista usando o catálogo" },
              { src: "/loja-assets/depoimento-3.webp", w: 520, h: 1156, alt: "Elogios ao suporte e facilidade de uso" },
              { src: "/loja-assets/depoimento-4.webp", w: 520, h: 1156, alt: "Clientes recomendando a loja na bio" },
              { src: "/loja-assets/depoimento-5.webp", w: 520, h: 1074, alt: "Agradecimento de cliente pelo WhatsApp" },
              { src: "/loja-assets/depoimento-6.webp", w: 520, h: 1121, alt: "Feedback positivo sobre o aplicativo no celular" },
              { src: "/loja-assets/depoimento-7.webp", w: 520, h: 880, alt: "Depoimentos sobre domínio próprio e InfinitePay" },
              { src: "/loja-assets/depoimento-8.webp", w: 520, h: 1156, alt: "Mais comentários de lojistas recomendando" },
            ].map((item) => (
              <div key={item.src} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.w}
                  height={item.h}
                  sizes="(max-width: 640px) 50vw, 240px"
                  className="w-full h-auto object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 9 PLANOS */}
        <section id="planos" className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Escolha seu plano 👇</h2>
          <p className="mt-3 text-center text-lg font-bold text-[var(--muted)]">Uma vez por ano. Sem mensalidade. Sem surpresa.</p>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
            {/* Básico */}
            <article className={`rounded-[2rem] bg-[var(--surface)] p-7 shadow-sm ring-4 transition ${plano === "basico" ? "ring-[var(--primary)]" : "ring-transparent"}`}>
              <h3 className="text-xl font-black">🌱 BÁSICO</h3>
              <p className="mt-1 font-semibold leading-relaxed text-[var(--muted)]">Para quem quer a loja profissional no ar hoje</p>
              <p className="mt-4"><span className="font-display text-6xl font-black">R$ 47</span> <span className="text-lg font-extrabold text-[var(--muted)]">por ano</span></p>
              <ul className="mt-5 space-y-2.5 rounded-3xl bg-[var(--mint)] p-5">
                {basicoDestaques.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[15px] font-extrabold leading-snug text-[var(--primary-dark)] [overflow-wrap:anywhere] sm:text-base">
                    <span className="shrink-0" aria-hidden>✅</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 space-y-3 text-[15px] font-semibold leading-relaxed sm:text-base">
                {basico.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 [overflow-wrap:anywhere]">
                    <span className="shrink-0" aria-hidden>✅</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mx-auto mt-8 w-fit max-w-full rounded-full bg-[#fce7f3] px-4 py-2 text-center text-sm font-black leading-snug text-[#9d174d]">
                1 venda já paga o plano inteiro
              </p>
              <button onClick={() => { trackFbButtonEvent(); setPlano("basico"); const url = planUrls.p47 || pageConfig.checkoutUrl; if (url) window.open(url, "_blank", "noopener,noreferrer"); }} className="mx-auto mt-3 block w-full max-w-md rounded-full bg-[#db2777] px-5 py-5 text-center text-[clamp(1rem,4.6vw,1.3rem)] font-black leading-tight tracking-tight text-white shadow-[0_14px_30px_rgba(219,39,119,0.38)] transition hover:bg-[#be185d] active:scale-[0.98]">
                QUERO MINHA LOJA NA BIO — R$ 47 POR ANO
              </button>
              {pageConfig.showCreatePayLater !== false && (
                <button
                  onClick={() => {
                    trackFbButtonEvent();
                    setSelectedPlan("47");
                    setWizardStep(1);
                    setWizardOpen(true);
                  }}
                  className="mx-auto mt-2.5 block w-full max-w-md rounded-full border-2 border-[#db2777] bg-white px-5 py-3 text-center text-sm font-black text-[#db2777] transition hover:bg-pink-50 active:scale-[0.98]"
                >
                  ✨ Criar e pagar depois (R$ 47/ano)
                </button>
              )}
              <p className="mt-3 text-center text-xs font-bold leading-relaxed text-[var(--muted)] sm:text-sm">
                Garantia 15 dias • Acesso imediato • Sem mensalidade
              </p>
            </article>

            {/* PRO */}
            <article className={`relative rounded-[2rem] bg-[var(--ink)] p-7 text-white shadow-xl ring-4 transition ${plano === "pro" ? "ring-[var(--gold)]" : "ring-transparent"}`}>
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--gold)] px-4 py-1.5 text-sm font-black text-[var(--ink)]">⭐ MAIS ESCOLHIDO</span>
              <h3 className="mt-2 text-xl font-black">🚀 PRO</h3>
              <p className="mt-1 font-semibold text-white/70">Pra quem já vende e quer parar de perder venda</p>
              <p className="mt-4"><span className="font-display text-6xl font-black">R$ 97</span> <span className="text-lg font-extrabold text-white/70">por ano</span></p>
              <p className="mt-2 text-base font-extrabold leading-snug text-[var(--gold)]">Menos de R$ 8 por mês — 1 venda paga os 12 meses.</p>
              <ul className="mt-5 space-y-3 rounded-3xl bg-white/10 p-5">
                {proDestaques.map(([emoji, item]) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] font-extrabold leading-snug sm:text-base">
                    <span className="shrink-0 text-xl leading-none" aria-hidden>{emoji}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 space-y-3 text-[15px] font-semibold leading-relaxed sm:text-base">
                {proExtra.map((item, i) => (
                  <li key={item} className={`flex items-start gap-2.5 ${i === 0 ? "text-base font-black text-[var(--gold)] sm:text-lg" : ""}`}>
                    <span className="shrink-0" aria-hidden>⚡</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mx-auto mt-8 w-fit max-w-full rounded-full bg-[#9d174d] px-4 py-2 text-center text-sm font-black leading-snug text-white">
                1 venda já paga os 12 meses inteiros
              </p>
              <button onClick={() => { trackFbButtonEvent(); setPlano("pro"); const url = planUrls.p97 || pageConfig.checkoutUrl; if (url) window.open(url, "_blank", "noopener,noreferrer"); }} className="mx-auto mt-3 block w-full max-w-md rounded-full bg-[#16a34a] px-5 py-5 text-center text-[clamp(1rem,4.6vw,1.3rem)] font-black leading-tight tracking-tight text-white shadow-[0_14px_30px_rgba(22,163,74,0.42)] transition hover:bg-[#15803d] active:scale-[0.98]">
                QUERO MINHA LOJA NA BIO PRO — R$ 97 POR ANO
              </button>
              {pageConfig.showCreatePayLater !== false && (
                <button
                  onClick={() => {
                    trackFbButtonEvent();
                    setSelectedPlan("97");
                    setWizardStep(1);
                    setWizardOpen(true);
                  }}
                  className="mx-auto mt-2.5 block w-full max-w-md rounded-full border-2 border-[#16a34a] bg-transparent px-5 py-3 text-center text-sm font-black text-[#4ade80] transition hover:bg-white/10 active:scale-[0.98]"
                >
                  ✨ Criar e pagar depois (Pro R$ 97/ano)
                </button>
              )}
              <p className="mt-3 text-center text-xs font-bold leading-relaxed text-white/70 sm:text-sm">
                Garantia 15 dias • Acesso imediato • Sem mensalidade
              </p>
            </article>
          </div>

          {plano && (
            <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] border-2 border-[var(--primary)] bg-[var(--mint)] p-6 text-center">
              <p className="text-2xl font-black">{plano === "pro" ? "🚀 PRO escolhido: R$ 97 por ano" : "🌱 Básico escolhido: R$ 47 por ano"}</p>
              <p className="mx-auto mt-2 max-w-md font-semibold text-[var(--primary-dark)]">
                Boa escolha! O acesso é liberado na hora após o pagamento — e você tem 15 dias de garantia pra testar sem risco.
              </p>
              <button onClick={() => scrollTo("garantia")} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3 font-black text-white active:scale-95">
                Ver a garantia <ArrowDown className="h-5 w-5" />
              </button>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-sm font-black text-[var(--muted)]">Pague com:</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black tracking-wide text-[#0f766e] shadow-sm">PIX</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black italic tracking-wide text-[#1a1f71] shadow-sm">VISA</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black text-[var(--ink)] shadow-sm">Mastercard</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black lowercase tracking-wide text-[var(--ink)] shadow-sm">elo</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black tracking-wide text-[#b91c1c] shadow-sm">HIPER</span>
            <span className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-sm font-black tracking-wide text-[#2e77bc] shadow-sm">AMEX</span>
          </div>
        </section>

        {/* 10 GARANTIA */}
        <section id="garantia" className="pt-20">
          <div className="mx-auto max-w-2xl rounded-[2.5rem] bg-[var(--surface2)] p-8 text-center sm:p-10">
            <ShieldCheck className="mx-auto h-16 w-16 text-[var(--primary)]" />
            <h2 className="font-display mt-4 text-[clamp(1.8rem,6.5vw,2.6rem)] font-black leading-tight">15 dias de garantia, sem letra pequena 🛡️</h2>
            <p className="mx-auto mt-4 max-w-md text-lg font-semibold leading-relaxed text-[var(--muted)]">
              Se em 15 dias sua loja não estiver no ar, devolvo 100% do seu dinheiro. Sem formulário, sem pergunta, sem enrolação.
            </p>
          </div>
        </section>

        {/* 11 FAQ */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Perguntas frequentes ❓</h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-3">
            {faqs.map(([q, a], i) => (
              <div key={q} className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
                <button onClick={() => setFaqAberta(faqAberta === i ? null : i)} aria-expanded={faqAberta === i} className="flex w-full items-center justify-between gap-3 p-5 text-left text-lg font-black">
                  {q}
                  <ChevronDown className={`h-6 w-6 shrink-0 text-[var(--primary)] transition-transform ${faqAberta === i ? "rotate-180" : ""}`} />
                </button>
                {faqAberta === i && <p className="px-5 pb-5 font-semibold leading-relaxed text-[var(--muted)]">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* fechamento */}
        <section className="pt-20 text-center">
          <p className="font-display mx-auto max-w-2xl text-[clamp(1.8rem,6.5vw,2.8rem)] font-black leading-tight">Sua próxima cliente já está no seu WhatsApp. Manda o endereço pra ela. 💚</p>
          <button onClick={() => scrollTo("planos")} className="mt-7 w-full max-w-xl rounded-full bg-[var(--accent)] px-6 py-5 text-lg font-black leading-tight text-white shadow-[0_14px_30px_rgba(255,107,53,0.35)] transition active:scale-[0.98] sm:text-xl">
            QUERO MINHA LOJA NA BIO — R$ 47 POR ANO →
          </button>
          {pageConfig.showCreatePayLater !== false && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => {
                  trackFbButtonEvent();
                  setSelectedPlan("47");
                  setWizardStep(1);
                  setWizardOpen(true);
                }}
                className="rounded-full border-2 border-[var(--primary)] bg-white px-5 py-2.5 text-sm font-black text-[var(--primary)] active:scale-[0.98]"
              >
                ✨ Criar e pagar depois (R$ 47/ano)
              </button>
              <button
                onClick={() => {
                  trackFbButtonEvent();
                  setSelectedPlan("97");
                  setWizardStep(1);
                  setWizardOpen(true);
                }}
                className="rounded-full border-2 border-zinc-800 bg-white px-5 py-2.5 text-sm font-black text-zinc-900 active:scale-[0.98]"
              >
                ✨ Criar e pagar depois (Pro R$ 97/ano)
              </button>
            </div>
          )}
          <p className="mt-4 text-sm font-extrabold text-[var(--muted)]">⚡ Acesso na hora · 🛡️ Garantia 15 dias · 🚫 Sem mensalidade</p>
        </section>
      </main>

      {/* CTA fixo mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--bg)]/95 px-4 py-3 backdrop-blur sm:hidden">
        <button onClick={() => scrollTo("planos")} className="w-full rounded-full bg-[var(--primary)] py-4 text-base font-black text-white active:scale-[0.98]">
          Quero minha loja na bio · R$ 47/ano
        </button>
      </div>

      {/* Wizard Passo a Passo: Criar e Pagar Depois */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 text-zinc-900 shadow-2xl">
            <button
              type="button"
              onClick={() => setWizardOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-5 w-5" />
            </button>

            {wizardStep < 4 && (
              <div className="mb-5">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500 mb-2">
                  <span>Passo {wizardStep} de 3</span>
                  <span>{wizardStep === 1 ? "Seus dados" : wizardStep === 2 ? "Seu negócio" : "Escolha o visual"}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] transition-all duration-300"
                    style={{ width: `${(wizardStep / 3) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {wizardStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black">1. Qual é o seu nome e WhatsApp?</h3>
                <p className="text-sm text-zinc-500">Para criar sua loja e enviar os pedidos direto pro seu WhatsApp.</p>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Seu nome</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ex: Maria Silva"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Seu WhatsApp (com DDD)</label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Ex: (11) 99999-9999"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={!ownerName.trim() || !whatsapp.trim()}
                  onClick={() => setWizardStep(2)}
                  className="w-full rounded-full bg-[var(--primary)] py-3.5 text-sm font-black text-white disabled:opacity-40"
                >
                  Continuar →
                </button>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black">2. Sobre o seu negócio</h3>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Modelo do negócio</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
                  >
                    <option>Moda & Acessórios</option>
                    <option>Semi-joias</option>
                    <option>Confeitaria & Doces</option>
                    <option>Artesanato</option>
                    <option>Beleza & Estética</option>
                    <option>Mercado / Delivery</option>
                    <option>Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Nome da sua loja</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Ex: Bella Joias"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-bold text-zinc-700"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    disabled={!businessName.trim()}
                    onClick={() => setWizardStep(3)}
                    className="flex-1 rounded-full bg-[var(--primary)] py-3 text-sm font-black text-white disabled:opacity-40"
                  >
                    Escolher Template →
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <h3 className="text-xl font-black">3. Escolha o template da sua loja</h3>
                <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {STORE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`rounded-2xl border-2 p-2 text-left transition-all overflow-hidden ${
                        templateId === tpl.id
                          ? "border-[var(--primary)] bg-emerald-50 ring-2 ring-[var(--primary)]"
                          : "border-zinc-200 bg-white hover:border-zinc-300"
                      }`}
                    >
                      {tpl.thumbnailUrl && (
                        <Image
                          src={tpl.thumbnailUrl}
                          alt={tpl.name}
                          width={240}
                          height={80}
                          sizes="160px"
                          className="w-full h-20 object-cover rounded-xl mb-2"
                        />
                      )}
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full shrink-0 border border-black/10"
                          style={{ backgroundColor: tpl.primaryColor || "#16a34a" }}
                        />
                        <span className="text-[11px] font-black text-zinc-900 truncate">{tpl.name}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-zinc-500 line-clamp-1">{tpl.category || "Loja Completa"}</div>
                    </button>
                  ))}
                </div>
                {wizardError && <p className="text-xs font-bold text-red-600">{wizardError}</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-bold text-zinc-700"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    disabled={wizardLoading}
                    onClick={handleFinishWizard}
                    className="flex-1 rounded-full bg-[var(--primary)] py-3 text-sm font-black text-white disabled:opacity-50"
                  >
                    {wizardLoading ? "Criando sua loja..." : "Criar Minha Loja Agora ✨"}
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 4 && createdStore && (
              <div className="space-y-4 text-center py-2">
                <div className="text-4xl">🎉</div>
                <h3 className="text-xl font-black">Sua loja foi criada!</h3>
                <p className="text-sm text-zinc-600">
                  Agora é só você adicionar suas fotos e configurar sua chave Pix!
                </p>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-800">
                  ⏳ Seu endereço <strong>lojanabio.online/{createdStore.slug}</strong> está reservado por 15 minutos.
                </div>
                <a
                  href={`/admin/linknabio/${createdStore.bioSiteId}?plan=${selectedPlan}`}
                  className="block w-full rounded-full bg-[var(--primary)] py-3.5 text-sm font-black text-white"
                >
                  Acessar Painel da Minha Loja →
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
