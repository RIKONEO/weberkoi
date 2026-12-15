import { getFishMapImage, getOffer } from "@/lib/data";
import { fetchPoster, toThumb } from "@/lib/poster";

/**
 * Miniatura oferty na kafelkach i jako poster odtwarzacza. Kolejno:
 * 1. poster filmiku z Bunny Stream, pobrany przez nasz serwer (z nagłówkiem Referer, więc działa
 *    także przy ograniczeniu domen w Bunny) i zmniejszony;
 * 2. klatka z mapy ryb, gdy postera nie ma albo Bunny go nie oddał;
 * 3. rysunek koi w barwach sklepu, żeby kafelek nigdy nie był pusty.
 * Odpowiedź trzyma CDN Vercela, więc Bunny widzi jedno pobranie zamiast jednego na klienta.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const offer = await getOffer(id);
  if (offer) {
    const poster = await fetchPoster(offer.posterUrl);
    if (poster) return image(await toThumb(poster.data, poster.type), true);
    const map = await getFishMapImage(id);
    // Krócej w pamięci: gdy Marcin poprawi ustawienia Bunny, ma wrócić prawdziwy poster.
    if (map) return image(await toThumb(Buffer.from(map.data), map.mime), false);
  }
  return new Response(PLACEHOLDER, {
    headers: {
      "Content-Type": "image/svg+xml",
      // Krótko: gdy Marcin doda filmik albo mapę, miniatura ma się pojawić szybko.
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function image(img: { data: Buffer; type: string }, poster: boolean) {
  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.type,
      // Adres ma w ?v= skrót adresu postera, więc po wgraniu nowego filmiku zmienia się sam.
      "Cache-Control": poster ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" : "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
<defs><radialGradient id="g" cx="30%" cy="30%" r="80%"><stop offset="0" stop-color="#2a5553"/><stop offset="1" stop-color="#13292a"/></radialGradient></defs>
<rect width="800" height="500" fill="url(#g)"/>
<g transform="translate(250 190) scale(2.5)" fill="#f3eee4" opacity="0.85"><path d="M10 30c18-16 52-18 78-6 6-6 14-9 22-8-5 6-7 11-7 14s2 8 7 14c-8 1-16-2-22-8-26 12-60 10-78-6z"/></g>
</svg>`;
