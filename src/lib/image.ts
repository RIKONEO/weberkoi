// Obróbka obrazków wgrywanych przez klientów i panel. Tylko po stronie serwera.
import "server-only";

/** JPEG, PNG albo WebP po pierwszych bajtach; przeglądarka i tak wysyła JPEG ze stopklatki. */
export function imageMime(b: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 4).toString("hex") === "89504e47") return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

export type CleanImage = { mime: string; data: Buffer; width?: number; height?: number };

/**
 * Przepuszcza obrazek przez sharp: sprawdza, że to naprawdę obrazek, obraca według EXIF i zmniejsza.
 * Gdyby sharp zawiódł, a plik to zwykły JPEG/PNG/WebP (obrazek z przeglądarki jest już zmniejszony),
 * bierzemy go bez zmian, żeby nic nie przepadło. Wtedy wymiarów nie znamy.
 */
export async function normalizeImage(file: File, maxSide = 1600, label = "obrazek"): Promise<CleanImage | null> {
  const input = Buffer.from(await file.arrayBuffer());
  try {
    // Ładowany dopiero tutaj: gdyby natywna biblioteka sharp nie wczytała się na serwerze, przy imporcie
    // na górze pliku padałaby cała trasa (goły błąd 500), a tak zapis i tak się uda.
    const { default: sharp } = await import("sharp");
    const { data, info } = await sharp(input)
      .rotate()
      .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { mime: "image/jpeg", data, width: info.width, height: info.height };
  } catch (err) {
    console.error(`${label}: sharp nie przetworzył obrazka`, { type: file.type, size: file.size, err });
    // Typ bierzemy z bajtów pliku, nigdy z tego, co podała przeglądarka: inaczej ktoś mógłby wgrać
    // „obrazek” z typem text/html, który potem otwierałby się na naszej stronie jako strona ze skryptem.
    const mime = imageMime(input);
    return mime ? { mime, data: input } : null;
  }
}

/**
 * Odpowiedź z obrazkiem z bazy. Typ ustalamy z bajtów, a nie z zapisanej kolumny `mime`, więc nawet
 * stary wpis z błędnym typem nigdy nie zostanie podany jako strona HTML. Nagłówek CSP „sandbox”
 * dodatkowo blokuje skrypty, gdyby ktoś otworzył taki adres bezpośrednio.
 */
export function imageResponse(data: Buffer | Uint8Array, cacheControl: string) {
  const buf = Buffer.from(data);
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": imageMime(buf) ?? "application/octet-stream",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
