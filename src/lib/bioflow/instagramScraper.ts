import { NICHE_PRESETS } from "./onboardingPresets";

export interface InstagramScrapedProfile {
  success: boolean;
  username: string;
  fullName: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  source: "instagram" | "preset";
}

/**
 * Limpa o handle do Instagram (remove @, https://, instagram.com/)
 */
export function sanitizeInstagramHandle(input: string): string {
  if (!input) return "";
  let cleaned = input.trim();
  cleaned = cleaned.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  cleaned = cleaned.replace(/^[#@]+/, "");
  cleaned = cleaned.split("/")[0].split("?")[0].trim().toLowerCase();
  return cleaned;
}

/**
 * Baixa uma imagem e converte para base64 data URI (evita bloqueio de CORS / hotlink / expiração de token do Instagram)
 */
async function fetchImageAsDataUri(url: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
        Referer: "https://www.instagram.com/",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = res.headers.get("content-type") || "image/jpeg";
      return `data:${contentType};base64,${buffer.toString("base64")}`;
    }
  } catch (err) {
    // Falha silenciosa no download do buffer
  }
  return url;
}

/**
 * Busca dados do perfil do Instagram de forma pública, com fallback resiliente para presets do nicho
 */
export async function fetchInstagramProfile(
  rawHandle: string,
  nicheId: string = "beleza",
  businessNameFallback: string = ""
): Promise<InstagramScrapedProfile> {
  const username = sanitizeInstagramHandle(rawHandle);
  const preset = NICHE_PRESETS[nicheId] || NICHE_PRESETS["beleza"];

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    businessNameFallback || username || "Meu Negocio"
  )}&background=7c3aed&color=ffffff&size=256&bold=true`;

  if (!username) {
    return {
      success: false,
      username: "",
      fullName: businessNameFallback || preset.name,
      bio: preset.defaultBio,
      avatarUrl: defaultAvatar,
      bannerUrl: preset.coverImageUrl,
      source: "preset",
    };
  }

  // Lista de User-Agents resilientes (WhatsApp Web e Twitterbot contornam a tela de login do Instagram com eficácia máxima)
  const candidateUserAgents = [
    "WhatsApp/2.21.12.21 i",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Twitterbot/1.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
  ];

  for (const ua of candidateUserAgents) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000); // 7s timeout por tentativa

      const res = await fetch(`https://www.instagram.com/${username}/`, {
        signal: controller.signal,
        headers: {
          "User-Agent": ua,
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
        },
        cache: "no-store",
        redirect: "follow",
      });

      clearTimeout(timeout);

      if (res.ok) {
        const html = await res.text();

        // Extrai OpenGraph e Twitter meta tags (ordem flexível de atributos)
        const ogImageMatch =
          html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);

        const ogTitleMatch =
          html.match(/<meta[^>]+(?:property|name)=["'](?:og:title|twitter:title)["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:title|twitter:title)["']/i);

        const ogDescMatch =
          html.match(/<meta[^>]+(?:property|name)=["'](?:og:description|twitter:description)["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:description|twitter:description)["']/i);

        let avatarUrl = ogImageMatch ? ogImageMatch[1].replace(/&amp;/g, "&") : "";
        let fullName = businessNameFallback;
        let bio = "";

        // 1. Tenta extrair a biografia exata do JSON embutido na página do perfil
        const bioJsonMatch = html.match(/"biography":"((?:\\.|[^"\\])*)"/);
        if (bioJsonMatch && bioJsonMatch[1]) {
          try {
            bio = JSON.parse(`"${bioJsonMatch[1]}"`);
          } catch {
            bio = bioJsonMatch[1].replace(/\\n/g, "\n");
          }
        }

        // 2. Fallback para og:description caso não tenha o JSON
        if (!bio && ogDescMatch && ogDescMatch[1]) {
          const descText = ogDescMatch[1];
          const bioPart =
            descText.split(" &#x2014; ")[1] ||
            descText.split(" — ")[1] ||
            descText.split(" - ")[1];
          if (bioPart && bioPart.trim().length > 5 && !bioPart.includes("Veja as fotos")) {
            bio = bioPart.trim();
          }
        }

        // 3. Tenta extrair full_name do JSON
        const fullNameJsonMatch = html.match(/"full_name":"((?:\\.|[^"\\])*)"/);
        if (fullNameJsonMatch && fullNameJsonMatch[1]) {
          try {
            fullName = JSON.parse(`"${fullNameJsonMatch[1]}"`);
          } catch {
            fullName = fullNameJsonMatch[1];
          }
        } else if (ogTitleMatch && ogTitleMatch[1]) {
          const titleText = ogTitleMatch[1];
          const namePart = titleText.split("(@")[0]?.split("(&#064;")[0]?.trim();
          if (namePart && !namePart.includes("Instagram")) {
            fullName = namePart;
          }
        }

        if (avatarUrl && avatarUrl.startsWith("http")) {
          // Baixa a foto e converte em base64 persistente para nunca quebrar por expiração ou bloqueio de CDN
          const permanentAvatar = await fetchImageAsDataUri(avatarUrl);

          return {
            success: true,
            username,
            fullName: fullName || businessNameFallback || username,
            bio: bio || preset.defaultBio,
            avatarUrl: permanentAvatar,
            bannerUrl: preset.coverImageUrl,
            source: "instagram",
          };
        }
      }
    } catch (e) {
      // Tenta o próximo User-Agent caso ocorra timeout ou erro de rede
    }
  }

  // Fallback seguro caso Instagram limite ou seja privado
  return {
    success: false,
    username,
    fullName: businessNameFallback || username,
    bio: preset.defaultBio,
    avatarUrl: "",
    bannerUrl: preset.coverImageUrl,
    source: "preset",
  };
}
