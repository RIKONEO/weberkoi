// Miniatury filmików (poster z Bunny Stream) pobierane przez nasz serwer. Tylko po stronie serwera.
import "server-only";
import { SITE_DOMAIN } from "./site";

/**
 * Bunny z włączonymi „Allowed domains” albo „Block direct URL access” wpuszcza tylko zapytania
 * z nagłówkiem Referer z dozwolonej domeny. Próbujemy po kolei: weberkoi.pl, adres projektu
 * na Vercelu, bez nagłówka. Zwraca obrazek albo undefined (wtedy w logach jest powód).
 */
export async function fetchPoster(url: string | undefined): Promise<{ data: Buffer; type: string } | undefined> {
  if (!url || !/^https:\/\//.test(url)) return undefined;
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const referers = [`https://${SITE_DOMAIN}/`, site && `https://${site}/`, undefined].filter((r, i, a) => a.indexOf(r) === i);
  const fails: string[] = [];
  for (const referer of referers) {
    try {
      const res = await fetch(url, {
        headers: referer ? { Referer: referer } : {},
        signal: AbortSignal.timeout(5000),
        cache: "no-store",
      });
      const type = (res.headers.get("content-type") ?? "").split(";")[0];
      if (res.ok && type.startsWith("image/")) return { data: Buffer.from(await res.arrayBuffer()), type };
      fails.push(`${referer ?? "bez Referer"}: ${res.status} ${type}`);
    } catch (err) {
      fails.push(`${referer ?? "bez Referer"}: ${(err as Error).message}`);
    }
  }
  console.warn("Miniatura filmiku: Bunny nie oddał obrazka", { url, fails });
  return undefined;
}

/** Zmniejsza obrazek do miniatury kafelka (JPEG). Gdy sharp zawiedzie, oddaje oryginał. */
export async function toThumb(data: Buffer, type: string, width = 800): Promise<{ data: Buffer; type: string }> {
  try {
    const { default: sharp } = await import("sharp");
    const out = await sharp(data).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
    return { data: out, type: "image/jpeg" };
  } catch (err) {
    console.error("Miniatura: sharp nie przetworzył obrazka", err);
    return { data, type };
  }
}
