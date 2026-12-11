"use client";
import "./loja.css";

import { useState } from "react";
import { Check, ChevronDown, ShieldCheck, X, ArrowDown, Play } from "lucide-react";
const heroLojaUrl = "/loja-assets/ba10789251ba68ae-image_20261210_231810.webp";
const semiJoiasUrl = "/loja-assets/3dc19247e014da09-image_20261210_224803_1.webp";
const confeitariaUrl = "/loja-assets/46f2b8501e4a5203-image_20261210_224805.webp";
const artesanatoUrl = "/loja-assets/2665adfd7a83150d-image_20261210_224803.webp";
const catalogoPagamentoFreteUrl = "/loja-assets/226f85171259c4c8-image_20261210_225353.webp";
const monteSuaLojaUrl = "/loja-assets/50fdd39ca43a3db5-image_20261210_225353_1.webp";
const videoCapaUrl = "/loja-assets/52bdc6ea169ec471-image_20261210_232149.webp";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const dores = [
  { emoji: "ðŸ”", text: "VocÃª responde o mesmo preÃ§o dez vezes no mesmo dia." },
  { emoji: "ðŸ§®", text: "Calcula frete na mÃ£o, erra a conta e sai no prejuÃ­zo." },
  { emoji: "ðŸ’³", text: "A cliente quer passar no cartÃ£o â€” e vocÃª nÃ£o tem como aceitar." },
  { emoji: "ðŸ‘»", text: "VocÃª manda as fotos, ela visualizaâ€¦ e some." },
];

const passos = [
  { n: "1", emoji: "ðŸ“¸", title: "Monte sua loja na bio em minutos", text: "Coloca seus produtos: foto, preÃ§o e variaÃ§Ã£o. Do seu jeito, sem complicaÃ§Ã£o." },
  { n: "2", emoji: "ðŸ’¸", title: "Liga pagamento e frete", text: "PIX, cartÃ£o e frete calculado pelo CEP da cliente." },
  { n: "3", emoji: "ðŸ”—", title: "Manda seu endereÃ§o", text: "No WhatsApp, no Instagram ou num QR colado na embalagem." },
  { n: "4", emoji: "ðŸŽ‰", title: "Recebe pedido arrumado", text: "Chega organizado no seu painel, pronto pra vocÃª produzir e enviar." },
];

const perguntasAntes = [
  { q: "Aceita cartÃ£o?", a: "Se nÃ£o aceita, vocÃª perde quem sÃ³ compra parcelando." },
  { q: "Calcula frete sozinho?", a: "Se o frete ainda sai da sua cabeÃ§a, nada foi automatizado." },
  { q: "Tem limite escondido?", a: "Aqui nÃ£o tem. O que estÃ¡ nesta pÃ¡gina Ã© o que vocÃª leva." },
];

const nichos = ["ðŸ‘— Roupas", "ðŸŽ‚ Bolo e doce", "ðŸ’ Semi-joia", "ðŸŽ¨ Artesanato", "ðŸ§¶ CrochÃª", "ðŸ’„ CosmÃ©tico", "ðŸ§º Cesta", "ðŸ“’ Papelaria", "â˜• Caneca", "ðŸ•¯ï¸ Vela", "ðŸ± Marmita", "ðŸ‘œ Bolsa"];

const recursos = [
  ["ðŸ›’", "Carrinho completo", "Com variaÃ§Ã£o e cupom de desconto"],
  ["âš¡", "PIX e cartÃ£o automÃ¡tico", "A cliente paga sem vocÃª conferir comprovante"],
  ["ðŸ“¦", "Frete pelo CEP", "Calculado na hora, sem conta na mÃ£o"],
  ["ðŸ—‚ï¸", "Pedidos organizados", "Tudo num painel sÃ³, sem se perder no chat"],
  ["ðŸ‘©", "Cadastro de cliente", "Nome, endereÃ§o e histÃ³rico guardados"],
  ["ðŸ’°", "Financeiro", "Veja quanto entrou e quanto falta receber"],
  ["ðŸ§®", "Calculadora de preÃ§o", "PreÃ§o certo, sem vender no prejuÃ­zo"],
  ["ðŸ“", "OrÃ§amento pelo WhatsApp", "Monte e envie em poucos toques"],
  ["ðŸ“…", "Agenda de encomenda", "Nenhum prazo esquecido"],
  ["ðŸ­", "Fornecedor", "Contatos e compras no mesmo lugar"],
  ["ðŸ·ï¸", "Cupom", "Desconto pra atrair e fazer voltar"],
  ["ðŸŽ", "Brinde por meta", "Comprou tanto, ganhou um mimo"],
  ["ðŸ“±", "Instala como app", "Direto na tela do seu celular"],
  ["ðŸŽ¨", "Sua cara", "Sua logo, suas cores, seu nome"],
  ["ðŸ’š", "Desconto no PIX", "E parcelamento pra quem prefere cartÃ£o"],
  ["ðŸŽ¯", "Pixel", "Pra anunciar pra quem jÃ¡ visitou sua loja"],
  ["ðŸ–¼ï¸", "EndereÃ§o com sua foto", "Quando vocÃª manda no WhatsApp, aparece bonito"],
];

const comparacao: [string, string, string][] = [
  ["PreÃ§o", "R$ 47 ou R$ 97 por ano, sem mensalidade", "R$ 39 todo mÃªs"],
  ["Produtos", "Sem limite", "Limite de 200"],
  ["Fotos por produto", "Sem limite", "SÃ³ 2 fotos"],
  ["Pagamento", "PIX + cartÃ£o", "SÃ³ PIX"],
  ["Frete", "AutomÃ¡tico pelo CEP", "Sem cÃ¡lculo de frete"],
  ["Garantia", "15 dias", "7 dias"],
];

const recap: [string, number][] = [
  ["Sua loja na bio completa, com seu endereÃ§o", 197],
  ["Carrinho com variaÃ§Ã£o e cupom", 97],
  ["Financeiro e cadastro de clientes", 87],
  ["Calculadora de preÃ§o e orÃ§amento", 67],
  ["Agenda de encomenda e fornecedor", 77],
  ["PersonalizaÃ§Ã£o com sua cara + app no celular", 79],
  ["Montagem guiada, passo a passo", 70],
];

const basicoDestaques = [
  "Produtos sem limite. Fotos sem limite por produto.",
  "PIX com QR Code dinÃ¢mico + pedidos, clientes e financeiro completo.",
  "1 venda jÃ¡ paga tudo.",
];
const basico = [
  "Produtos sem limite",
  "Fotos sem limite por produto",
  "PIX com QR Code dinÃ¢mico",
  "Carrinho completo com variaÃ§Ãµes â€” tamanho, cor, preÃ§o por opÃ§Ã£o",
  "Parcelamento + desconto pra quem paga no PIX",
  "Pedidos organizados: novo â†’ em produÃ§Ã£o â†’ enviado â†’ entregue",
  "PersonalizaÃ§Ã£o completa â€” logo, cor, fonte, banner, selos",
  "Link com prÃ©via profissional no WhatsApp â€” sua logo aparece automÃ¡tico",
  "Cadastro de clientes + histÃ³rico de compras",
  "Financeiro completo â€” entradas, saÃ­das, saldo",
  "OrÃ§amentos profissionais pelo WhatsApp",
  "Agenda de encomendas, consultas e festas com lembrete",
  "Cadastro de fornecedores",
  "Cupons de desconto â€” %, valor fixo, validade, limite de uso",
  "Calculadora de preÃ§o certo",
  "Painel para equipe",
  "ImportaÃ§Ã£o do Elo7 â€” traz seu catÃ¡logo em minutos",
  "Funciona em 4 idiomas â€” portuguÃªs Brasil, portuguÃªs Portugal, espanhol, inglÃªs",
  "Instala como app no celular",
  "Acesso anual + todas as atualizaÃ§Ãµes incluÃ­das",
];
const proDestaques: [string, string][] = [
  ["ðŸ’³", "PIX e cartÃ£o com confirmaÃ§Ã£o automÃ¡tica"],
  ["ðŸ“¦", "Frete Correios + SuperFrete calculado pelo CEP antes de fechar"],
  ["ðŸ“²", "Rastreio enviado pelo WhatsApp em 1 clique"],
  ["ðŸ”—", "SubdomÃ­nio prÃ³prio e sacolinha do Instagram"],
];
const proExtra = [
  "Tudo do plano BÃ¡sico +",
  "Mercado Pago + InfinityPay ligados â€” PIX e cartÃ£o automÃ¡ticos",
  "Sem taxa de venda extra pra sua cliente â€” sÃ³ a taxa normal do meio de pagamento",
  "Parcela em atÃ© 24x no cartÃ£o",
  "Pagamento confirma sozinho, sem vocÃª precisar ficar olhando",
  "Frete Correios automÃ¡tico pelo CEP â€” ela jÃ¡ vÃª o valor antes de fechar",
  "SuperFrete ligado â€” Jadlog, Sedex, PAC, Motoboy. VocÃª manda o rastreio em 1 clique no WhatsApp. Ela acompanha sozinha. Acaba o â€œcadÃª meu pedido?â€",
  "Entrada nas encomendas â€” receba 50% antes de comeÃ§ar a produzir. Nunca mais produza sem garantia",
  "Aviso de venda na hora â€” cada compra aparece no painel na hora. Sem precisar abrir o WhatsApp pra saber se vendeu",
  "Brinde por meta â€” vocÃª escolhe a regra e a cliente ganha um mimo quando bate a meta",
  "SubdomÃ­nio sÃ³ seu",
  "Sacolinha do Instagram ligada",
  "VÃ­deo por produto â€” mostra o bordado, o movimento do tecido, o brilho da peÃ§a. Quem vÃª em vÃ­deo, nÃ£o discute preÃ§o",
  "Pixel do Facebook e Google â€” mostra de verdade qual anÃºncio trouxe cliente",
  "Painel de onde vÃªm as vendas â€” Instagram, WhatsApp, Google",
  "Suporte direto pelo WhatsApp, com pessoa real",
  "Grupo da comunidade fechado",
  "Acesso anual + todas as atualizaÃ§Ãµes incluÃ­das",
];

const faqs: [string, string][] = [
  ["Preciso saber tecnologia?", "NÃ£o. Se vocÃª usa WhatsApp, vocÃª monta sua loja na bio. Ã‰ tudo em portuguÃªs e passo a passo."],
  ["Ã‰ mensalidade?", "NÃ£o. VocÃª paga uma vez e usa o ano inteiro: R$ 47 no BÃ¡sico ou R$ 97 no PRO."],
  ["Qual a diferenÃ§a do BÃ¡sico pro PRO?", "O BÃ¡sico jÃ¡ vende com PIX. O PRO soma cartÃ£o automÃ¡tico, frete pelo CEP, rastreio, entrada de 50%, vÃ­deo por produto e mais."],
  ["Posso trocar de plano depois?", "Pode. Comece no BÃ¡sico e suba pro PRO quando sentir que estÃ¡ perdendo venda."],
  ["Como recebo o dinheiro?", "Direto na sua conta. No PIX, cai na hora. No cartÃ£o, pelo Mercado Pago."],
  ["Funciona no celular?", "Funciona â€” e instala como app na tela inicial, pra vocÃª abrir num toque."],
  ["Quanto tempo pra montar?", "Uma tarde tranquila jÃ¡ deixa sua loja no ar com seus produtos."],
  ["Como recebo o acesso?", "Na hora, logo depois da confirmaÃ§Ã£o do pagamento."],
  ["Serve pra qualquer produto?", "Se vocÃª vende produto fÃ­sico â€” roupa, bolo, crochÃª, cosmÃ©tico â€” serve pra vocÃª."],
  ["Aceita PIX e cartÃ£o?", "Sim. PIX nos dois planos; cartÃ£o automÃ¡tico no PRO."],
  ["E se eu nÃ£o gostar?", "VocÃª tem 15 dias de garantia. NÃ£o serviu, devolvo 100% do valor."],
  ["Tem limite escondido?", "NÃ£o tem. Produtos e fotos sem limite, nos dois planos."],
  ["O suporte Ã© pessoa real?", "Ã‰ gente de verdade, que entende de quem vende pelo celular."],
];

export default function App() {
  const [nicho, setNicho] = useState<string | null>(null);
  const [plano, setPlano] = useState<"basico" | "pro" | null>(null);
  const [faqAberta, setFaqAberta] = useState<number | null>(0);
  const [videoAberto, setVideoAberto] = useState(false);

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      {/* topo fixo */}
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-base font-black tracking-tight">ðŸ›ï¸ Loja na Bio</span>
          <button onClick={() => scrollTo("planos")} className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-extrabold text-white active:scale-95">
            Ver planos Â· R$ 47/ano
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-28">
        {/* 1 TOPO */}
        <section className="pt-8 text-center sm:pt-12">
          <p className="mx-auto inline-block rounded-full bg-[var(--mint)] px-4 py-1.5 text-sm font-extrabold text-[var(--primary-dark)]">âœ¨ Pra quem vende pelo WhatsApp</p>
          <h1 className="font-display mx-auto mt-5 max-w-3xl text-[clamp(2.4rem,9vw,4.5rem)] font-black leading-[1.02]">
            Sua loja na bio por <span className="text-[var(--primary)]">R$ 47</span> por ano ðŸ’š
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg font-semibold leading-relaxed text-[var(--muted)] sm:text-xl">
            Sua loja no link da bio, pronta em 10 minutos. Ela vÃª, escolhe e paga sozinha.
          </p>
          <img src={heroLojaUrl} alt="Loja na Bio com logo e coroa dourada no topo: laptop com o painel da loja e trÃªs celulares mostrando lojas de bebÃª e joias" className="mx-auto mt-7 w-full max-w-4xl rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]" />
          <p className="mt-4 text-sm font-extrabold text-[var(--muted)]">âš¡ Acesso na hora Â· ðŸ›¡ï¸ Garantia 15 dias Â· ðŸš« Sem mensalidade</p>
        </section>

        {/* VÃDEO DE EXPLICAÃ‡ÃƒO */}
        <section className="pt-14 text-center sm:pt-16">
          <h2 className="font-display text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Assista como funciona em 1 minuto</h2>
          <div className="relative mx-auto mt-7 w-full max-w-4xl overflow-hidden rounded-[2rem] border-4 border-white bg-[var(--ink)] shadow-[0_24px_60px_rgba(29,43,35,0.18)]">
            <img src={videoCapaUrl} alt="Capa do vÃ­deo de explicaÃ§Ã£o da Loja na Bio" className="aspect-video w-full object-cover" />
            {!videoAberto ? (
              <button
                type="button"
                onClick={() => setVideoAberto(true)}
                aria-label="Assistir ao vÃ­deo de explicaÃ§Ã£o"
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
                    ["1", "ðŸ“¸ VocÃª monta", "Foto, preÃ§o e variaÃ§Ã£o dos seus produtos."],
                    ["2", "ðŸ›ï¸ Ela compra sozinha", "Escolhe e paga sem depender do chat."],
                    ["3", "ðŸŽ‰ VocÃª recebe o pedido", "Organizado no painel, pronto pra enviar."],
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
                  Voltar Ã  capa do vÃ­deo
                </button>
              </div>
            )}
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-sm font-bold leading-relaxed text-[var(--muted)] sm:text-base">
            VÃ­deo de explicaÃ§Ã£o â€” sua loja na bio em 3 passos: vocÃª monta, ela compra sozinha, vocÃª recebe o pedido.
          </p>
        </section>

        {/* 2 DOR */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">VocÃª vende, mas vive apagando incÃªndio no chat ðŸ”¥</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {dores.map((d) => (
              <div key={d.text} className="flex items-start gap-3 rounded-3xl bg-[var(--surface)] p-5 text-lg font-bold leading-snug shadow-sm">
                <span className="text-3xl" aria-hidden>{d.emoji}</span><span>{d.text}</span>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl rounded-[2rem] bg-[var(--ink)] p-6 text-center text-xl font-extrabold leading-snug text-white sm:text-2xl">
            NÃ£o Ã© que vocÃª nÃ£o sabe vender. Ã‰ que vocÃª nÃ£o tem uma loja na bio que vende por vocÃª. ðŸ’¡
          </p>
        </section>

        {/* 3 COMO FUNCIONA */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Como funciona, em 4 passos ðŸ‘‡</h2>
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
            <img src={monteSuaLojaUrl} alt="Notebook com o catÃ¡logo de produtos ao lado de um celular com a loja aberta" className="w-full rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]" />
            <figcaption className="mt-4 text-center text-lg font-extrabold">ðŸ“¸ Passo 1: monte sua loja na bio em minutos, do computador ou do celular</figcaption>
          </figure>
          <figure className="mx-auto mt-8 max-w-3xl">
            <img src={catalogoPagamentoFreteUrl} alt="TrÃªs celulares mostrando o catÃ¡logo da loja, o pagamento e o cÃ¡lculo do frete" className="w-full rounded-[2rem] border-4 border-white object-cover shadow-[0_24px_60px_rgba(29,43,35,0.18)]" />
            <figcaption className="mt-4 text-center text-lg font-extrabold">ðŸ’š Sua cliente escolhe, paga e vocÃª recebe organizado</figcaption>
          </figure>
        </section>

        {/* EXEMPLOS DE CATÃLOGO */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Veja como sua loja na bio pode ficar ðŸ‘€</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              { src: semiJoiasUrl, titulo: "ðŸ’ Semi-joias e acessÃ³rios", alt: "Exemplo de loja de semi-joias e acessÃ³rios na Loja na Bio" },
              { src: confeitariaUrl, titulo: "ðŸŽ‚ Confeitaria e doces", alt: "Exemplo de loja de confeitaria e doces na Loja na Bio" },
              { src: artesanatoUrl, titulo: "ðŸ§¶ Artesanato e crochÃª", alt: "Exemplo de loja de artesanato e crochÃª na Loja na Bio" },
            ].map((exemplo) => (
              <figure key={exemplo.titulo} className="overflow-hidden rounded-[2rem] bg-[var(--surface)] shadow-sm">
                <img src={exemplo.src} alt={exemplo.alt} className="aspect-[4/5] w-full object-cover" />
                <figcaption className="p-5 text-center">
                  <h3 className="text-xl font-black leading-tight">{exemplo.titulo}</h3>
                  <p className="mt-1.5 font-bold text-[var(--muted)]">Sua loja na bio pode ficar assim âœ¨</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 4 ANTES DE ESCOLHER */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Antes de escolher, olhe isso ðŸ‘€</h2>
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
          <h2 className="font-display text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Serve pro seu nicho? ðŸ¤”</h2>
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
              âœ… {nicho.split(" ").slice(1).join(" ")} na loja na bio: foto bonita, preÃ§o claro, pedido montado e pago â€” sem vocÃª digitar tudo no chat.
            </p>
          )}
          <p className="mt-7 text-xl font-black">Se vocÃª vende produto, foi feito pra vocÃª. ðŸ™Œ</p>
        </section>

        {/* 6 RECURSOS */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">O que vem dentro ðŸŽ</h2>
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

        {/* 7 COMPARAÃ‡ÃƒO */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Comparando sem enrolaÃ§Ã£o âš–ï¸</h2>
          <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-[2rem] bg-[var(--surface)] shadow-sm">
            <div className="grid grid-cols-[0.8fr_1.2fr_1fr] gap-2 bg-[var(--primary)] p-4 text-sm font-black text-white sm:text-base">
              <span></span><span>ðŸ’š Loja na Bio</span><span>Outras ferramentas</span>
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
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Recapitulando ðŸ§¾</h2>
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
              Hoje: R$ 47 ou R$ 97 por ano. ðŸŽ‰
            </p>
            <p className="mt-5 text-center text-xl font-extrabold leading-snug">1 venda jÃ¡ paga o ano todo.<br />A segunda jÃ¡ Ã© lucro. ðŸ’¸</p>
          </div>
        </section>

        {/* 9 PLANOS */}
        <section id="planos" className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Escolha seu plano ðŸ‘‡</h2>
          <p className="mt-3 text-center text-lg font-bold text-[var(--muted)]">Uma vez por ano. Sem mensalidade. Sem surpresa.</p>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
            {/* BÃ¡sico */}
            <article className={`rounded-[2rem] bg-[var(--surface)] p-7 shadow-sm ring-4 transition ${plano === "basico" ? "ring-[var(--primary)]" : "ring-transparent"}`}>
              <h3 className="text-xl font-black">ðŸŒ± BÃSICO</h3>
              <p className="mt-1 font-semibold leading-relaxed text-[var(--muted)]">Para quem quer a loja profissional no ar hoje</p>
              <p className="mt-4"><span className="font-display text-6xl font-black">R$ 47</span> <span className="text-lg font-extrabold text-[var(--muted)]">por ano</span></p>
              <ul className="mt-5 space-y-2.5 rounded-3xl bg-[var(--mint)] p-5">
                {basicoDestaques.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[15px] font-extrabold leading-snug text-[var(--primary-dark)] [overflow-wrap:anywhere] sm:text-base">
                    <span className="shrink-0" aria-hidden>âœ…</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 space-y-3 text-[15px] font-semibold leading-relaxed sm:text-base">
                {basico.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 [overflow-wrap:anywhere]">
                    <span className="shrink-0" aria-hidden>âœ…</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mx-auto mt-8 w-fit max-w-full rounded-full bg-[#fce7f3] px-4 py-2 text-center text-sm font-black leading-snug text-[#9d174d]">
                1 venda jÃ¡ paga o plano inteiro
              </p>
              <button onClick={() => setPlano("basico")} className="mx-auto mt-3 block w-full max-w-md rounded-full bg-[#db2777] px-5 py-5 text-center text-[clamp(1rem,4.6vw,1.3rem)] font-black leading-tight tracking-tight text-white shadow-[0_14px_30px_rgba(219,39,119,0.38)] transition hover:bg-[#be185d] active:scale-[0.98]">
                QUERO MINHA LOJA NA BIO â€” R$ 47 POR ANO
              </button>
              <p className="mt-3 text-center text-xs font-bold leading-relaxed text-[var(--muted)] sm:text-sm">
                Garantia 15 dias â€¢ Acesso imediato â€¢ Sem mensalidade
              </p>
            </article>

            {/* PRO */}
            <article className={`relative rounded-[2rem] bg-[var(--ink)] p-7 text-white shadow-xl ring-4 transition ${plano === "pro" ? "ring-[var(--gold)]" : "ring-transparent"}`}>
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--gold)] px-4 py-1.5 text-sm font-black text-[var(--ink)]">â­ MAIS ESCOLHIDO</span>
              <h3 className="mt-2 text-xl font-black">ðŸš€ PRO</h3>
              <p className="mt-1 font-semibold text-white/70">Pra quem jÃ¡ vende e quer parar de perder venda</p>
              <p className="mt-4"><span className="font-display text-6xl font-black">R$ 97</span> <span className="text-lg font-extrabold text-white/70">por ano</span></p>
              <p className="mt-2 text-base font-extrabold leading-snug text-[var(--gold)]">Menos de R$ 8 por mÃªs â€” 1 venda paga os 12 meses.</p>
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
                    <span className="shrink-0" aria-hidden>âš¡</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mx-auto mt-8 w-fit max-w-full rounded-full bg-[#9d174d] px-4 py-2 text-center text-sm font-black leading-snug text-white">
                1 venda jÃ¡ paga os 12 meses inteiros
              </p>
              <button onClick={() => setPlano("pro")} className="mx-auto mt-3 block w-full max-w-md rounded-full bg-[#16a34a] px-5 py-5 text-center text-[clamp(1rem,4.6vw,1.3rem)] font-black leading-tight tracking-tight text-white shadow-[0_14px_30px_rgba(22,163,74,0.42)] transition hover:bg-[#15803d] active:scale-[0.98]">
                QUERO MINHA LOJA NA BIO PRO â€” R$ 97 POR ANO
              </button>
              <p className="mt-3 text-center text-xs font-bold leading-relaxed text-white/70 sm:text-sm">
                Garantia 15 dias â€¢ Acesso imediato â€¢ Sem mensalidade
              </p>
            </article>
          </div>

          {plano && (
            <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] border-2 border-[var(--primary)] bg-[var(--mint)] p-6 text-center">
              <p className="text-2xl font-black">{plano === "pro" ? "ðŸš€ PRO escolhido: R$ 97 por ano" : "ðŸŒ± BÃ¡sico escolhido: R$ 47 por ano"}</p>
              <p className="mx-auto mt-2 max-w-md font-semibold text-[var(--primary-dark)]">
                Boa escolha! O acesso Ã© liberado na hora apÃ³s o pagamento â€” e vocÃª tem 15 dias de garantia pra testar sem risco.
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
            <h2 className="font-display mt-4 text-[clamp(1.8rem,6.5vw,2.6rem)] font-black leading-tight">15 dias de garantia, sem letra pequena ðŸ›¡ï¸</h2>
            <p className="mx-auto mt-4 max-w-md text-lg font-semibold leading-relaxed text-[var(--muted)]">
              Se em 15 dias sua loja nÃ£o estiver no ar, devolvo 100% do seu dinheiro. Sem formulÃ¡rio, sem pergunta, sem enrolaÃ§Ã£o.
            </p>
          </div>
        </section>

        {/* 11 FAQ */}
        <section className="pt-20">
          <h2 className="font-display text-center text-[clamp(1.9rem,7vw,3rem)] font-black leading-tight">Perguntas frequentes â“</h2>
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
          <p className="font-display mx-auto max-w-2xl text-[clamp(1.8rem,6.5vw,2.8rem)] font-black leading-tight">Sua prÃ³xima cliente jÃ¡ estÃ¡ no seu WhatsApp. Manda o endereÃ§o pra ela. ðŸ’š</p>
          <button onClick={() => scrollTo("planos")} className="mt-7 w-full max-w-xl rounded-full bg-[var(--accent)] px-6 py-5 text-lg font-black leading-tight text-white shadow-[0_14px_30px_rgba(255,107,53,0.35)] transition active:scale-[0.98] sm:text-xl">
            QUERO MINHA LOJA NA BIO â€” R$ 47 POR ANO â†’
          </button>
          <p className="mt-4 text-sm font-extrabold text-[var(--muted)]">âš¡ Acesso na hora Â· ðŸ›¡ï¸ Garantia 15 dias Â· ðŸš« Sem mensalidade</p>
        </section>
      </main>

      {/* CTA fixo mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--bg)]/95 px-4 py-3 backdrop-blur sm:hidden">
        <button onClick={() => scrollTo("planos")} className="w-full rounded-full bg-[var(--primary)] py-4 text-base font-black text-white active:scale-[0.98]">
          Quero minha loja na bio Â· R$ 47/ano
        </button>
      </div>
    </div>
  );
}

