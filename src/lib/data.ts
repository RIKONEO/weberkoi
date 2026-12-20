// Dostęp do bazy dla sklepu i panelu. Tylko po stronie serwera.
import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, sql as dsql } from "drizzle-orm";
import { db, schema } from "@/db";
import { mapStock, type FishMap, type MapMarker, type MapStatuses, type Offer, type OfferKind, type TakenFish } from "./offers";
import type { Contact, EnquiryItem } from "./enquiry";
import { randomUUID } from "node:crypto";

const { offers, orders, orderItems, enquiries, enquiryScreenshots, varieties, fishMaps, offerPhotos } = schema;
type OfferRow = typeof offers.$inferSelect;

function toOffer(r: OfferRow): Offer {
  return {
    id: r.id,
    kind: r.kind === "obraz" ? "obraz" : "ryba",
    variety: r.variety,
    title: r.title,
    breeder: r.breeder,
    age: r.age,
    readyFrom: r.readyFrom ?? null,
    sizeCm: [r.sizeMin, r.sizeMax],
    count: r.count,
    sold: [...r.sold].sort((a, b) => a - b),
    groupSold: r.groupSold,
    price: r.price,
    videoUrl: r.videoUrl ?? undefined,
    posterUrl: r.posterUrl ?? undefined,
    videoLength: r.videoLength ?? undefined,
    description: r.description,
    published: r.published,
    featured: r.featured,
    dimensions: r.dimensions,
    photos: [...r.photos],
    addedAt: r.addedAt.toISOString(),
  };
}

/** Oferty jednego rodzaju: domyślnie ryby (katalog, odmiany), z `kind: "obraz"` obrazy z metalu. */
export async function listOffers({ includeHidden = false, kind = "ryba" as OfferKind } = {}): Promise<Offer[]> {
  const rows = await db
    .select()
    .from(offers)
    .where(and(eq(offers.kind, kind), includeHidden ? undefined : eq(offers.published, true)))
    .orderBy(desc(offers.featured), desc(offers.addedAt), asc(offers.title));
  return withStock(rows.map(toOffer));
}

/**
 * Dla ofert z mapą ryb dopisuje stan z mapy (`stock`), żeby nagłówek oferty, kafelki, koszyk
 * i mapa pokazywały tę samą liczbę wolnych ryb. Dwa zapytania na całą listę.
 */
async function withStock(list: Offer[]): Promise<Offer[]> {
  const ids = list.filter((o) => o.kind === "ryba").map((o) => o.id);
  if (!ids.length) return list;
  const maps = await db.select({ offerId: fishMaps.offerId, markers: fishMaps.markers }).from(fishMaps).where(inArray(fishMaps.offerId, ids));
  if (!maps.length) return list;
  const rows = await db
    .select({ offerId: enquiries.offerId, n: enquiries.fishNo, fish: enquiries.fish })
    .from(enquiries)
    .where(and(inArray(enquiries.offerId, maps.map((m) => m.offerId)), isNotNull(enquiries.fishNo), inArray(enquiries.fish, TAKEN)));
  const byId = new Map(maps.map((m) => [m.offerId, m.markers]));
  return list.map((o) => {
    const markers = byId.get(o.id);
    if (!markers || !markers.length) return o;
    const statuses = statusesFrom(rows.filter((r) => r.offerId === o.id), o.sold);
    return { ...o, stock: mapStock(markers, statuses) };
  });
}

/** Stan ryb z mapy ze zgłoszeń z numerem ryby i z numerów sprzedanych wpisanych w ofercie. */
function statusesFrom(rows: { n: number | null; fish: string }[], sold: number[]): MapStatuses {
  const out: MapStatuses = {};
  for (const r of rows) if (r.n != null && out[r.n] !== "sprzedana") out[r.n] = r.fish as "zarezerwowana" | "sprzedana";
  for (const n of sold) out[n] = "sprzedana";
  return out;
}

export const listArtworks = (opts: { includeHidden?: boolean } = {}) => listOffers({ ...opts, kind: "obraz" });

export async function getOffer(id: string, { includeHidden = false } = {}): Promise<Offer | undefined> {
  const [r] = await db.select().from(offers).where(eq(offers.id, id));
  if (!r || !(includeHidden || r.published)) return undefined;
  const [o] = await withStock([toOffer(r)]);
  return o;
}

/** Odmiany w kolejności ustalonej w panelu. */
export async function listVarieties(): Promise<string[]> {
  const rows = await db.select({ name: varieties.name }).from(varieties).orderBy(asc(varieties.position), asc(varieties.name));
  return rows.map((r) => r.name);
}

/**
 * Zapisuje zgłoszenie z koszyka: po jednym wierszu na rybę, wszystkie ze wspólnym kluczem `basket`
 * i danymi klienta. Zwraca id wierszy w kolejności ryb i klucz koszyka (adres strony potwierdzenia).
 */
export async function createEnquiries(contact: Contact, items: { item: EnquiryItem; screenshots: { mime: string; data: Buffer }[] }[]) {
  const basket = randomUUID();
  return db.transaction(async (tx) => {
    const ids: number[] = [];
    for (const { item, screenshots } of items) {
      const [row] = await tx
        .insert(enquiries)
        .values({ ...contact, ...item, fishNo: item.fishNo ?? null, picks: null, basket })
        .returning({ id: enquiries.id });
      if (screenshots.length) await tx.insert(enquiryScreenshots).values(screenshots.map((s) => ({ enquiryId: row.id, ...s })));
      ids.push(row.id);
    }
    return { ids, basket };
  });
}

/**
 * Zgłoszenie klienta do strony potwierdzenia /zgloszenie/<klucz>. Klucz to losowy UUID koszyka,
 * znany tylko klientowi (adres strony po wysłaniu i link w mailu), więc obcy go nie zgadną.
 */
export async function getBasket(basket: string) {
  const rows = await db
    .select({
      e: enquiries,
      offer: { id: offers.id, kind: offers.kind, title: offers.title, price: offers.price, readyFrom: offers.readyFrom },
    })
    .from(enquiries)
    .leftJoin(offers, eq(offers.id, enquiries.offerId))
    .where(eq(enquiries.basket, basket))
    .orderBy(asc(enquiries.id));
  if (!rows.length) return undefined;
  const shots = await db
    .select({ id: enquiryScreenshots.id, enquiryId: enquiryScreenshots.enquiryId })
    .from(enquiryScreenshots)
    .where(inArray(enquiryScreenshots.enquiryId, rows.map((r) => r.e.id)))
    .orderBy(asc(enquiryScreenshots.id));
  return rows.map((r) => ({ ...r, screenshots: shots.filter((x) => x.enquiryId === r.e.id).map((x) => x.id) }));
}

/** Stopklatka ze zgłoszenia, tylko gdy należy do koszyka o tym kluczu (strona potwierdzenia). */
export async function getBasketScreenshot(basket: string, id: number) {
  const [r] = await db
    .select({ mime: enquiryScreenshots.mime, data: enquiryScreenshots.data })
    .from(enquiryScreenshots)
    .innerJoin(enquiries, eq(enquiries.id, enquiryScreenshots.enquiryId))
    .where(and(eq(enquiryScreenshots.id, id), eq(enquiries.basket, basket)));
  return r;
}

/** Wiersz i wszystkie ryby wysłane razem z nim (stare zgłoszenia nie mają koszyka, więc tylko on sam). */
async function sameBasket(id: number) {
  const [e] = await db.select({ basket: enquiries.basket }).from(enquiries).where(eq(enquiries.id, id));
  if (!e) return undefined;
  return e.basket ? eq(enquiries.basket, e.basket) : eq(enquiries.id, id);
}

/**
 * Usuwa całe zgłoszenie (wszystkie ryby z koszyka) razem ze stopklatkami: dane osobowe klienta,
 * np. na jego prośbę albo po czasie z polityki prywatności. Sprzedane ryby zostają odjęte z oferty,
 * bo sprzedaż się odbyła.
 */
export async function deleteEnquiry(id: number) {
  const where = await sameBasket(id);
  if (!where) return;
  await db.transaction(async (tx) => {
    // Ryba z mapy sprzedana: jej numer zostaje w ofercie jako sprzedany, żeby po usunięciu danych
    // klienta mapa dalej pokazywała ją na szaro.
    const soldOnMap = await tx
      .select({ offerId: enquiries.offerId, n: enquiries.fishNo })
      .from(enquiries)
      .where(and(where, eq(enquiries.fish, "sprzedana"), isNotNull(enquiries.fishNo)));
    for (const r of soldOnMap) {
      if (r.n == null) continue;
      await tx
        .update(offers)
        .set({ sold: dsql`array(select distinct unnest(${offers.sold} || array[${r.n}]::int[]) order by 1)` })
        .where(eq(offers.id, r.offerId));
    }
    await tx.delete(enquiries).where(where);
  });
}

// --- panel admina ---

export const ENQUIRY_STATUSES = { nowe: "Nowe", odpowiedziano: "Odpisaliśmy", zamkniete: "Zamknięte" } as const;
export type EnquiryStatus = keyof typeof ENQUIRY_STATUSES;

export async function listEnquiries(status?: EnquiryStatus) {
  const rows = await db
    .select({ e: enquiries, offerTitle: offers.title, price: offers.price, readyFrom: offers.readyFrom })
    .from(enquiries)
    .leftJoin(offers, eq(offers.id, enquiries.offerId))
    .where(status ? eq(enquiries.status, status) : undefined)
    .orderBy(desc(enquiries.createdAt), asc(enquiries.id));
  const ids = rows.map((r) => r.e.id);
  const shots = ids.length
    ? await db.select({ id: enquiryScreenshots.id, enquiryId: enquiryScreenshots.enquiryId }).from(enquiryScreenshots).where(inArray(enquiryScreenshots.enquiryId, ids))
    : [];
  return rows.map((r) => ({ ...r, screenshots: shots.filter((s) => s.enquiryId === r.e.id).map((s) => s.id) }));
}

export type EnquiryRow = Awaited<ReturnType<typeof listEnquiries>>[number];
/** Zgłoszenie klienta: dane kontaktowe i ryby z koszyka (w starych zgłoszeniach jedna). */
export type EnquiryRequest = { key: string; first: EnquiryRow["e"]; items: EnquiryRow[] };

/** Zgłoszenia pogrupowane po koszyku, najnowsze na górze; ryby w kolejności z koszyka. */
export async function listRequests(status?: EnquiryStatus): Promise<EnquiryRequest[]> {
  const groups = new Map<string, EnquiryRequest>();
  for (const r of await listEnquiries(status)) {
    const key = r.e.basket ?? `z${r.e.id}`;
    const g = groups.get(key);
    if (g) g.items.push(r);
    else groups.set(key, { key, first: r.e, items: [r] });
  }
  return [...groups.values()];
}

export async function getScreenshot(id: number) {
  const [r] = await db.select({ mime: enquiryScreenshots.mime, data: enquiryScreenshots.data }).from(enquiryScreenshots).where(eq(enquiryScreenshots.id, id));
  return r;
}

export const FISH_STATES = { zarezerwowana: "Zarezerwowana", sprzedana: "Sprzedana", wolna: "Wolna" } as const;
export type FishState = keyof typeof FISH_STATES;
const TAKEN: FishState[] = ["zarezerwowana", "sprzedana"];

/**
 * Zmienia stan ryby ze zgłoszenia. Przy „sprzedana” odejmujemy ryby od dostępnych w ofercie
 * (pole groupSold), a gdy Marcin cofnie sprzedaż, oddajemy je z powrotem. Ryby z mapy (z numerem)
 * liczymy wprost ze zgłoszenia, więc ich nie dopisujemy do groupSold: inaczej nagłówek oferty
 * pokazywałby mniej wolnych ryb niż mapa.
 */
export async function setEnquiryFish(id: number, fish: FishState) {
  await db.transaction(async (tx) => {
    const [e] = await tx
      .select({ fish: enquiries.fish, qty: enquiries.qty, offerId: enquiries.offerId, fishNo: enquiries.fishNo })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .for("update");
    if (!e || e.fish === fish) return;
    const delta = e.fishNo != null ? 0 : (fish === "sprzedana" ? e.qty : 0) - (e.fish === "sprzedana" ? e.qty : 0);
    await tx.update(enquiries).set({ fish }).where(eq(enquiries.id, id));
    if (delta) {
      await tx
        .update(offers)
        .set({ groupSold: dsql`greatest(0, least(${offers.count} - cardinality(${offers.sold}), ${offers.groupSold} + ${delta}))` })
        .where(eq(offers.id, e.offerId));
    }
  });
}

/** Stopklatki ryb zarezerwowanych i sprzedanych z danej oferty, najpierw najnowsze. */
export async function listTakenFish(offerId: string): Promise<TakenFish[]> {
  const rows = await db
    .select({ shot: enquiryScreenshots.id, fish: enquiries.fish })
    .from(enquiryScreenshots)
    .innerJoin(enquiries, eq(enquiries.id, enquiryScreenshots.enquiryId))
    // Ryby wybrane z mapy widać już na mapie (kolorem), więc nie powtarzamy ich w galerii.
    .where(and(eq(enquiries.offerId, offerId), inArray(enquiries.fish, TAKEN), isNull(enquiries.fishNo)))
    .orderBy(desc(enquiries.createdAt), asc(enquiryScreenshots.id));
  return rows as TakenFish[];
}

// --- mapa ryb ---

/** Kod błędu Postgresa (drizzle opakowuje błąd sterownika w `cause`). */
export function pgCode(err: unknown): string | undefined {
  const e = err as { code?: string; cause?: { code?: string } } | undefined;
  return e?.code ?? e?.cause?.code;
}

/** Mapa ryb oferty (bez obrazka). Dla ukrytej oferty tylko z `includeHidden` (panel). */
export async function getFishMap(offerId: string, { includeHidden = false } = {}): Promise<FishMap | undefined> {
  const [r] = await db
    .select({ width: fishMaps.width, height: fishMaps.height, markers: fishMaps.markers, updatedAt: fishMaps.updatedAt, published: offers.published })
    .from(fishMaps)
    .innerJoin(offers, eq(offers.id, fishMaps.offerId))
    .where(eq(fishMaps.offerId, offerId));
  if (!r || (!includeHidden && !r.published)) return undefined;
  const markers = [...r.markers].sort((a, b) => a.n - b.n);
  return { offerId, width: r.width, height: r.height, markers, version: String(r.updatedAt.getTime()) };
}

/** Obrazek mapy; dla klientów tylko z widocznej oferty. */
export async function getFishMapImage(offerId: string, { includeHidden = false } = {}) {
  const [r] = await db
    .select({ mime: fishMaps.mime, data: fishMaps.data, published: offers.published })
    .from(fishMaps)
    .innerJoin(offers, eq(offers.id, fishMaps.offerId))
    .where(eq(fishMaps.offerId, offerId));
  return r && (includeHidden || r.published) ? r : undefined;
}

/**
 * Zapisuje mapę: nową klatkę (opcjonalnie, gdy Marcin zmienia tylko znaczniki, zostaje stara)
 * i znaczniki ryb. Z `setCount` liczba ryb w ofercie staje się liczbą ryb na mapie.
 */
export async function saveFishMap(
  offerId: string,
  input: { image?: { mime: string; data: Buffer; width: number; height: number }; markers: MapMarker[]; setCount?: boolean },
) {
  await db.transaction(async (tx) => {
    const now = new Date();
    if (input.image) {
      const values = { offerId, ...input.image, markers: input.markers, updatedAt: now };
      await tx.insert(fishMaps).values(values).onConflictDoUpdate({ target: fishMaps.offerId, set: { ...input.image, markers: input.markers, updatedAt: now } });
    } else {
      await tx.update(fishMaps).set({ markers: input.markers, updatedAt: now }).where(eq(fishMaps.offerId, offerId));
    }
    if (input.setCount && input.markers.length) await tx.update(offers).set({ count: input.markers.length }).where(eq(offers.id, offerId));
  });
}

export async function deleteFishMap(offerId: string) {
  await db.delete(fishMaps).where(eq(fishMaps.offerId, offerId));
}

/**
 * Stan ryb z mapy: zarezerwowane i sprzedane ze zgłoszeń oraz numery wpisane ręcznie
 * w ofercie jako sprzedane. Ryby, których tu nie ma, są wolne.
 */
export async function listMapStatuses(offer: Pick<Offer, "id" | "sold">): Promise<MapStatuses> {
  const rows = await db
    .select({ n: enquiries.fishNo, fish: enquiries.fish })
    .from(enquiries)
    .where(and(eq(enquiries.offerId, offer.id), isNotNull(enquiries.fishNo), inArray(enquiries.fish, TAKEN)));
  return statusesFrom(rows, offer.sold);
}

/** Stopklatka dla wszystkich, ale tylko gdy ryba jest zarezerwowana albo sprzedana, a oferta widoczna. */
export async function getPublicScreenshot(id: number) {
  const [r] = await db
    .select({ mime: enquiryScreenshots.mime, data: enquiryScreenshots.data })
    .from(enquiryScreenshots)
    .innerJoin(enquiries, eq(enquiries.id, enquiryScreenshots.enquiryId))
    .innerJoin(offers, eq(offers.id, enquiries.offerId))
    .where(and(eq(enquiryScreenshots.id, id), inArray(enquiries.fish, TAKEN), eq(offers.published, true)));
  return r;
}

/** Status dotyczy całego zgłoszenia, więc zmieniamy go wszystkim rybom z tego samego koszyka. */
export async function setEnquiryStatus(id: number, status: EnquiryStatus) {
  const where = await sameBasket(id);
  if (where) await db.update(enquiries).set({ status }).where(where);
}

export type OfferInput = Omit<typeof offers.$inferInsert, "addedAt">;

export async function saveOffer(input: OfferInput, existingId?: string) {
  if (existingId) await db.update(offers).set(input).where(eq(offers.id, existingId));
  else await db.insert(offers).values(input);
}

export async function setOfferFlag(id: string, flag: "featured" | "published", on: boolean) {
  await db.update(offers).set({ [flag]: on }).where(eq(offers.id, id));
}

/** Dawne zamówienia ze sklepu wskazują na ofertę, więc takiej oferty nie da się usunąć z bazy. */
/**
 * Usuwa ofertę razem ze zgłoszeniami. Dawne zamówienia z czasów koszyka ze Stripe (tabele orders
 * i order_items) nie są nigdzie widoczne w panelu, więc nie mogą blokować usunięcia: kasujemy
 * pozycje z tą ofertą, a zamówienia, w których nic już nie zostało, też.
 */
export async function deleteOffer(id: string) {
  await db.transaction(async (tx) => {
    const old = await tx.delete(orderItems).where(eq(orderItems.offerId, id)).returning({ orderId: orderItems.orderId });
    const orderIds = [...new Set(old.map((r) => r.orderId))];
    if (orderIds.length) {
      await tx.delete(orders).where(and(
        inArray(orders.id, orderIds),
        dsql`not exists (select 1 from ${orderItems} where ${orderItems.orderId} = ${orders.id})`,
      ));
    }
    await tx.delete(enquiries).where(eq(enquiries.offerId, id));
    await tx.delete(offers).where(eq(offers.id, id));
  });
}

// --- odmiany ---

/** Odmiany z liczbą ofert, które ich używają (do strony „Odmiany” w panelu). */
export async function listVarietiesWithCounts() {
  const [names, used] = await Promise.all([
    listVarieties(),
    db.select({ variety: offers.variety, n: dsql<number>`count(*)::int` }).from(offers).where(eq(offers.kind, "ryba")).groupBy(offers.variety),
  ]);
  const counts = new Map(used.map((r) => [r.variety, r.n]));
  return names.map((name) => ({ name, offers: counts.get(name) ?? 0 }));
}

/** Dodaje odmianę na końcu listy; false, gdy taka już jest (bez względu na wielkość liter). */
export async function addVariety(name: string) {
  const all = await listVarieties();
  if (all.some((v) => v.toLowerCase() === name.toLowerCase())) return false;
  const [r] = await db.select({ max: dsql<number>`coalesce(max(${varieties.position}), 0)::int` }).from(varieties);
  await db.insert(varieties).values({ name, position: (r?.max ?? 0) + 1 });
  return true;
}

/** Zmienia nazwę odmiany razem ze wszystkimi ofertami tej odmiany. */
export async function renameVariety(from: string, to: string) {
  const all = await listVarieties();
  if (all.some((v) => v !== from && v.toLowerCase() === to.toLowerCase())) return false;
  await db.transaction(async (tx) => {
    await tx.update(varieties).set({ name: to }).where(eq(varieties.name, from));
    await tx.update(offers).set({ variety: to }).where(and(eq(offers.variety, from), eq(offers.kind, "ryba")));
  });
  return true;
}

/** Usuwa odmianę; false, gdy jakaś oferta jej jeszcze używa. */
export async function deleteVariety(name: string) {
  const [r] = await db.select({ n: dsql<number>`count(*)::int` }).from(offers).where(and(eq(offers.variety, name), eq(offers.kind, "ryba")));
  if ((r?.n ?? 0) > 0) return false;
  await db.delete(varieties).where(eq(varieties.name, name));
  return true;
}

/** Przesuwa odmianę o jedno miejsce w górę albo w dół listy. */
export async function moveVariety(name: string, dir: -1 | 1) {
  const all = await listVarieties();
  const i = all.indexOf(name), j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db.transaction(async (tx) => {
    for (const [pos, n] of all.entries()) await tx.update(varieties).set({ position: pos + 1 }).where(eq(varieties.name, n));
  });
}

/** Liczba zgłoszeń, a nie ryb: ryby z jednego koszyka liczą się raz. */
const REQUESTS = dsql<number>`count(distinct coalesce(${enquiries.basket}, ${enquiries.id}::text))::int`;

/** Wszystko do pulpitu panelu: zgłoszenia z ostatnich dni i stan ofert. */
export async function dashboardData(days = 14) {
  const since = new Date(Date.now() - days * 24 * 3600 * 1000);
  const [byStatus, perDay, latest, all] = await Promise.all([
    db.select({ status: enquiries.status, n: REQUESTS }).from(enquiries).groupBy(enquiries.status),
    db
      .select({ day: dsql<string>`to_char(${enquiries.createdAt} at time zone 'Europe/Warsaw', 'YYYY-MM-DD')`, n: REQUESTS })
      .from(enquiries)
      .where(gte(enquiries.createdAt, since))
      .groupBy(dsql`1`),
    listRequests().then((rows) => rows.slice(0, 5)),
    listOffers({ includeHidden: true }),
  ]);
  const status = Object.fromEntries(byStatus.map((r) => [r.status, r.n])) as Partial<Record<EnquiryStatus, number>>;
  const counts = new Map(perDay.map((r) => [r.day, r.n]));
  const fmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }); // YYYY-MM-DD
  const series = Array.from({ length: days }, (_, i) => {
    const day = fmt.format(new Date(Date.now() - (days - 1 - i) * 24 * 3600 * 1000));
    return { day, n: counts.get(day) ?? 0 };
  });
  return { status, series, latest, offers: all };
}

// --- zdjęcia produktów (obrazy z metalu) ---

/** Zapisuje zdjęcie wgrane w panelu; zwraca jego adres w sklepie. */
export async function addOfferPhoto(img: { mime: string; data: Buffer; width?: number; height?: number }, offerId?: string) {
  const [r] = await db
    .insert(offerPhotos)
    .values({ offerId: offerId ?? null, mime: img.mime, data: img.data, width: img.width ?? null, height: img.height ?? null })
    .returning({ id: offerPhotos.id });
  return `/zdjecie/${r.id}`;
}

export async function getOfferPhoto(id: number) {
  const [r] = await db.select({ mime: offerPhotos.mime, data: offerPhotos.data }).from(offerPhotos).where(eq(offerPhotos.id, id));
  return r;
}

/** Numer zdjęcia z adresu /zdjecie/<id>; null dla zdjęć z plików (np. /img/obrazy/…). */
export function photoId(url: string): number | null {
  const m = /^\/zdjecie\/(\d+)$/.exec(url);
  return m ? Number(m[1]) : null;
}

/**
 * Po zapisie obrazu: zdjęcia z listy przypisujemy do oferty, a wgrane do niej wcześniej,
 * których już nie ma na liście (Marcin je usunął), kasujemy z bazy.
 */
export async function syncOfferPhotos(offerId: string, photos: string[]) {
  const keep = photos.map(photoId).filter((n): n is number => n != null);
  await db.transaction(async (tx) => {
    if (keep.length) await tx.update(offerPhotos).set({ offerId }).where(inArray(offerPhotos.id, keep));
    await tx
      .delete(offerPhotos)
      .where(and(eq(offerPhotos.offerId, offerId), keep.length ? dsql`${offerPhotos.id} <> all(${dsql.raw(`array[${keep.join(",")}]::int[]`)})` : undefined));
  });
}
