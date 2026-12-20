import { getBasketScreenshot } from "@/lib/data";
import { BASKET_KEY } from "@/lib/enquiry";

/** Stopklatka na stronie potwierdzenia zgłoszenia: tylko dla kogoś, kto zna klucz koszyka. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string; id: string }> }) {
  const { key, id } = await params;
  const n = Number(id);
  const shot = BASKET_KEY.test(key) && Number.isInteger(n) ? await getBasketScreenshot(key, n) : undefined;
  if (!shot) return new Response("Nie ma takiego zdjęcia", { status: 404 });
  return new Response(new Uint8Array(shot.data), {
    headers: {
      "Content-Type": shot.mime,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
