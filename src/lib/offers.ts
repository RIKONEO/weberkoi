// Typ oferty i funkcje pomocnicze wspólne dla sklepu i panelu. Dane są w bazie
// (src/lib/data.ts); przykładowe oferty do startu są w src/db/seed.ts.

/** Nazwa odmiany; lista odmian jest w bazie (tabela varieties). */
export type Variety = string;

/** „ryba” = grupa żywych koi z filmikiem, „obraz” = obraz ze stali (Koi Art) ze zdjęciami. */
export type OfferKind = "ryba" | "obraz";

export type Offer = {
  id: string;
  kind: OfferKind;
  variety: Variety;
  title: string;
  breeder: string;
  age: string;
  /** Przedsprzedaż: dzień (RRRR-MM-DD), od którego ryby są gotowe do odbioru; null = od razu. */
  readyFrom: string | null;
  /** Zakres długości ryb w grupie, w cm. */
  sizeCm: [number, number];
  /** Liczba ryb na filmiku, numerowanych od 1. */
  count: number;
  /** Numery ryb już sprzedanych albo zarezerwowanych. */
  sold: number[];
  /** Ryby sprzedane „z grupy”, bez wskazanego numeru. */
  groupSold: number;
  /** Cena za sztukę w złotych; null oznacza „zapytaj o cenę”. */
  price: number | null;
  /** Adres filmiku (np. Bunny Stream). Brak = zaślepka, dopóki nie wgramy filmików. */
  videoUrl?: string;
  posterUrl?: string;
  videoLength?: string;
  description: string;
  published: boolean;
  /** Wyróżniona: pokazywana na górze strony głównej i katalogu. */
  featured: boolean;
  /** Obrazy: wymiary, np. „60 × 120 cm”; puste = nie podano. */
  dimensions: string;
  /** Obrazy: adresy zdjęć, pierwsze = główne. */
  photos: string[];
  addedAt: string;
  /**
   * Stan ryb z mapy pod filmikiem (tylko oferty z mapą). Wtedy mapa jest jedynym źródłem prawdy:
   * `total` = ryby na mapie, `free` = ryby bez rezerwacji i sprzedaży, dokładnie te zielone na mapie.
   */
  stock?: { total: number; free: number };
};

/** Nazwa działu z obrazami z metalu i jego adres; zmiana nazwy działu = zmiana tutaj. */
export const ART = { name: "Koi Art", short: "Koi Art", tagline: "Obrazy ze stali cięte laserem", path: "/koi-art" } as const;

/** Adres strony oferty w sklepie: ryby pod /oferta, obrazy w dziale Koi Art. */
export function offerPath(o: Pick<Offer, "id" | "kind">): string {
  return o.kind === "obraz" ? `${ART.path}/${o.id}` : `/oferta/${o.id}`;
}

/**
 * Adres miniatury oferty (kafelki i poster odtwarzacza): poster z Bunny pobrany przez nasz serwer,
 * a gdy go nie ma, klatka z mapy ryb albo rysunek koi. `?v=` zmienia się razem z posterem.
 */
export function thumbPath(o: Pick<Offer, "id" | "posterUrl" | "videoUrl">): string {
  let h = 5381;
  for (const c of `${o.posterUrl ?? ""}|${o.videoUrl ?? ""}`) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return `/miniatura/${o.id}?v=${h.toString(36)}`;
}

/** Krótki opis obrazu do podglądu linku. */
export function artworkSummary(o: Offer): string {
  const facts = ["Obraz ze stali cięty laserem", o.dimensions, o.price ? formatPLN(o.price) : "cena na zapytanie"].filter(Boolean).join(" · ");
  return o.description ? `${o.description.trim().split(/(?<=[.!?])\s/)[0]} ${facts}.` : `${facts}. Odbiór osobisty w Zakrzewie.`;
}

/** Stopklatka z rybą, którą ktoś już wybrał z filmiku; pokazujemy ją pod filmikiem. */
export type TakenFish = { shot: number; fish: "zarezerwowana" | "sprzedana" };

/** Znacznik ryby na mapie: numer i położenie jako ułamek szerokości i wysokości klatki (0–1). */
export type MapMarker = { n: number; x: number; y: number };

/** Mapa ryb oferty bez samego obrazka (obrazek jest pod /mapa/<id>?v=<version>). */
export type FishMap = { offerId: string; width: number; height: number; markers: MapMarker[]; version: string };

/** Stan ryby z mapy: brak wpisu = wolna. */
export type MapStatus = "zarezerwowana" | "sprzedana";
export type MapStatuses = Record<number, MapStatus>;

/** Najmniejszy wolny numer dla nowej ryby na mapie (numery usuniętych ryb wracają do użycia). */
export function nextMarkerNo(markers: MapMarker[]): number {
  const used = new Set(markers.map((m) => m.n));
  let n = 1;
  while (used.has(n)) n++;
  return n;
}

export const SIZE_FILTERS = [
  { id: "do-20", label: "do 20 cm", test: (o: Offer) => o.sizeCm[1] <= 20 },
  { id: "20-35", label: "20–35 cm", test: (o: Offer) => o.sizeCm[1] > 20 && o.sizeCm[1] <= 35 },
  { id: "od-35", label: "powyżej 35 cm", test: (o: Offer) => o.sizeCm[1] > 35 },
] as const;

/**
 * Ile ryb można jeszcze wybrać. Przy ofercie z mapą liczymy z mapy (ta sama liczba co zielone
 * znaczniki), bez mapy z liczby ryb na filmiku minus sprzedane.
 */
export function available(o: Offer): number {
  if (o.stock) return o.stock.free;
  return Math.max(0, o.count - o.sold.length - o.groupSold);
}

/** Ile ryb jest w grupie: przy ofercie z mapą tyle, ile znaczników na mapie. */
export function groupSize(o: Offer): number {
  return o.stock ? o.stock.total : o.count;
}

/** Stan ryb z mapy: wolne = znaczniki bez rezerwacji i bez sprzedaży. */
export function mapStock(markers: MapMarker[], statuses: MapStatuses): { total: number; free: number } {
  return { total: markers.length, free: markers.filter((m) => !statuses[m.n]).length };
}

export function sizeLabel(o: Offer): string {
  return `${o.sizeCm[0]}–${o.sizeCm[1]} cm`;
}

export function formatPLN(n: number): string {
  return `${n.toLocaleString("pl-PL")} zł`;
}

/** Krótki opis oferty do podglądu linku: opis od sprzedawcy albo same konkrety. */
export function offerSummary(o: Offer): string {
  const facts = [o.variety, sizeLabel(o), o.age, o.price ? `${formatPLN(o.price)} za sztukę` : "cena do ustalenia", `${available(o)} z ${groupSize(o)} dostępnych`]
    .filter(Boolean)
    .join(" · ");
  return o.description ? `${o.description.trim().replace(/[.!?\s]*$/, ".")} ${facts}.` : `${facts}. Każda ryba na filmiku, odbiór osobisty w Zakrzewie.`;
}

/** Polska odmiana po liczbie, np. plural(3, "ryba", "ryby", "ryb") → „ryby”. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10, t = n % 100;
  return d >= 2 && d <= 4 && (t < 10 || t >= 20) ? few : many;
}
