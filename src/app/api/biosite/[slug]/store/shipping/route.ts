import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { parseStoreSettings } from "@/lib/bioflow/storeUtils";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const cep = String(body.cep || "").replace(/\D/g, "");
    const subtotal = Number(body.subtotal || 0);
    const weightGrams = Math.max(200, Number(body.weightGrams || 350));

    if (cep.length !== 8) {
      return NextResponse.json({ error: "Informe um CEP válido com 8 dígitos." }, { status: 400 });
    }

    const site = await prisma.bioSite.findUnique({ where: { slug }, select: { storeSettings: true } });
    if (!site) return NextResponse.json({ error: "Loja não encontrada." }, { status: 404 });

    const settings = parseStoreSettings(site.storeSettings);

    // Consulta endereço no ViaCEP para preencher cidade/UF/rua automaticamente
    let addressInfo: { logradouro?: string; bairro?: string; localidade?: string; uf?: string } = {};
    try {
      const viaRes = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(3500) });
      if (viaRes.ok) {
        const viaData = await viaRes.json();
        if (!viaData.erro) addressInfo = viaData;
      }
    } catch {}

    // Verifica regra de Frete Grátis
    const freeMin = Number(settings.freeShippingMinAmount || 0);
    if (freeMin > 0 && subtotal >= freeMin) {
      return NextResponse.json({
        cep,
        addressInfo,
        options: [
          { id: "FREE", name: "Frete Grátis (Promoção)", price: 0, days: "4 a 7 dias úteis" },
          { id: "SEDEX", name: "Correios SEDEX", price: 29.9, days: "1 a 3 dias úteis" },
        ],
      });
    }

    // Se taxa fixa estiver configurada
    if (settings.flatShippingFee && settings.flatShippingFee > 0) {
      const flat = Number(settings.flatShippingFee);
      return NextResponse.json({
        cep,
        addressInfo,
        options: [
          { id: "FLAT", name: "Entrega Padrão", price: flat, days: "3 a 6 dias úteis" },
          { id: "SEDEX", name: "Correios SEDEX", price: Number((flat * 1.65).toFixed(2)), days: "1 a 3 dias úteis" },
        ],
      });
    }

    // Cálculo estimado estilo Correios por faixa regional de CEP + peso
    const originPrefix = parseInt(String(settings.shippingOriginCep || "01000000").replace(/\D/g, "").slice(0, 2) || "1", 10);
    const destPrefix = parseInt(cep.slice(0, 2), 10);
    const regionDiff = Math.abs(originPrefix - destPrefix);
    const weightKg = weightGrams / 1000;

    const pacPrice = Number((16.9 + Math.min(regionDiff * 0.45, 28) + weightKg * 4.5).toFixed(2));
    const sedexPrice = Number((pacPrice * 1.75 + 6).toFixed(2));
    const pacDays = regionDiff < 10 ? "3 a 5 dias úteis" : regionDiff < 35 ? "5 a 8 dias úteis" : "7 a 12 dias úteis";
    const sedexDays = regionDiff < 10 ? "1 a 2 dias úteis" : regionDiff < 35 ? "2 a 4 dias úteis" : "3 a 6 dias úteis";

    const c = settings.carriers;
    const options: { id: string; name: string; price: number; days: string }[] = [];
    if (!c || c.superfrete) {
      options.push({ id: "SUPERFRETE", name: "SuperFrete", price: Number((pacPrice * 0.88).toFixed(2)), days: pacDays });
    }
    if (!c || c.melhorEnvio) {
      options.push({ id: "MELHOR_ENVIO", name: "Melhor Envio", price: Number((pacPrice * 0.94).toFixed(2)), days: pacDays });
    }
    if (!c || c.correiosPac) {
      options.push({ id: "PAC", name: "Correios PAC", price: pacPrice, days: pacDays });
    }
    if (c?.jadlog) {
      options.push({ id: "JADLOG", name: "Jadlog Expresso", price: Number((sedexPrice * 0.85).toFixed(2)), days: sedexDays });
    }
    if (c?.motoboy) {
      options.push({ id: "MOTOBOY", name: "Motoboy (Mesmo dia)", price: 15.0, days: "Entrega hoje" });
    }
    options.push({ id: "SEDEX", name: "Correios SEDEX", price: sedexPrice, days: sedexDays });

    return NextResponse.json({ cep, addressInfo, options });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro ao calcular frete." }, { status: 500 });
  }
}
