import { sql } from "drizzle-orm";
import { boolean, customType, date, index, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

/** Odmiany koi do wyboru w ofertach i filtrach katalogu. Właściciel dodaje je w panelu. */
export const varieties = pgTable("varieties", {
  name: text("name").primaryKey(),
  position: integer("position").notNull().default(0),
});

/** Rodzaj oferty: grupa żywych ryb z filmikiem albo obraz ze stali (ze zdjęciami). */
export const OFFER_KINDS = ["ryba", "obraz"] as const;
export type OfferKind = (typeof OFFER_KINDS)[number];

export const offers = pgTable("offers", {
  id: text("id").primaryKey(), // slug w adresie /oferta/<id> (obrazy: /obrazy/<id>)
  kind: text("kind").$type<OfferKind>().notNull().default("ryba"),
  variety: text("variety").notNull(),
  title: text("title").notNull(),
  breeder: text("breeder").notNull().default(""),
  age: text("age").notNull().default(""),
  /**
   * Przedsprzedaż: od tego dnia ryby są gotowe do odbioru (np. wiosną po zimowaniu). Rezerwacja
   * z wcześniejszego dnia trwa wtedy 2 tygodnie od tej daty, a nie od zgłoszenia. Puste = od razu.
   */
  readyFrom: date("ready_from", { mode: "string" }),
  sizeMin: integer("size_min").notNull(),
  sizeMax: integer("size_max").notNull(),
  count: integer("count").notNull(),
  /** Numery ryb sprzedanych albo zarezerwowanych w zamówieniach. */
  sold: integer("sold").array().notNull().default([]),
  /** Ryby sprzedane „z grupy”, bez wskazanego numeru. */
  groupSold: integer("group_sold").notNull().default(0),
  /** Cena za sztukę w zł; null = „zapytaj o cenę”. */
  price: integer("price"),
  videoUrl: text("video_url"),
  posterUrl: text("poster_url"),
  videoLength: text("video_length"),
  description: text("description").notNull().default(""),
  published: boolean("published").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  /** Obrazy: wymiary jako tekst, np. „60 × 120 cm”. Rybom niepotrzebne. */
  dimensions: text("dimensions").notNull().default(""),
  /** Obrazy: adresy zdjęć w kolejności (pierwsze = główne), np. /img/obrazy/asagi.jpg albo /zdjecie/12. */
  photos: text("photos").array().notNull().default([]),
  addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Zdjęcia produktów wgrane w panelu (np. obrazów z metalu); pokazujemy je pod /zdjecie/<id>. */
export const offerPhotos = pgTable("offer_photos", {
  id: serial("id").primaryKey(),
  offerId: text("offer_id").references(() => offers.id, { onDelete: "cascade" }),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Tabele orders i order_items zostały po dawnym koszyku i płatnościach Stripe. Sklep ich już
// nie używa, ale zostawiamy je w bazie razem z historią zamówień.
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  no: text("no").notNull().unique(),
  status: text("status").notNull().default("nowe"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  street: text("street").notNull().default(""),
  city: text("city").notNull().default(""),
  delivery: text("delivery").notNull(),
  day: date("day").notNull(),
  payment: text("payment").notNull(),
  itemsTotal: integer("items_total").notNull(),
  deliveryPrice: integer("delivery_price").notNull(),
  total: integer("total").notNull(),
  trackingNo: text("tracking_no"),
  note: text("note"),
  /** Losowy klucz w linku do strony zamówienia, żeby obcy nie podejrzał cudzego zamówienia. */
  accessKey: text("access_key").notNull().default(""),
  stripeSessionId: text("stripe_session_id"),
  /** Adres strony płatności Stripe, póki sesja jest otwarta. */
  paymentUrl: text("payment_url"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  offerId: text("offer_id").notNull().references(() => offers.id),
  title: text("title").notNull(),
  qty: integer("qty").notNull(),
  picks: integer("picks").array(),
  unitPrice: integer("unit_price").notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  offerId: text("offer_id").notNull().references(() => offers.id),
  qty: integer("qty").notNull(),
  picks: integer("picks").array(),
  second: text("second").notNull().default(""),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("nowe"),
  /**
   * Co z rybą ze stopklatki: „zarezerwowana” i „sprzedana” pokazujemy pod filmikiem, żeby następny
   * klient nie wybrał tej samej; „wolna” nie pokazujemy nigdzie.
   */
  fish: text("fish").notNull().default("zarezerwowana"),
  /**
   * Wspólny klucz ryb wysłanych razem z koszyka: jedno zgłoszenie klienta = kilka wierszy
   * (po jednym na rybę), każdy ze swoją stopklatką i stanem ryby. Puste w starych zgłoszeniach.
   */
  basket: text("basket"),
  /** Numer ryby z mapy ryb pod filmikiem; puste, gdy klient zrobił własną stopklatkę albo screenshot. */
  fishNo: integer("fish_no"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("enquiries_basket_idx").on(t.basket),
  // Jedna ryba z mapy może być zarezerwowana albo sprzedana tylko w jednym zgłoszeniu naraz.
  // Baza pilnuje tego sama, więc dwóch klientów w tej samej sekundzie nie weźmie tej samej ryby.
  uniqueIndex("enquiries_fish_no_taken_idx")
    .on(t.offerId, t.fishNo)
    .where(sql`${t.fishNo} is not null and ${t.fish} in ('zarezerwowana', 'sprzedana')`),
]);

/** Znacznik ryby na mapie: numer i położenie jako ułamek szerokości i wysokości klatki (0–1). */
export type MapMarker = { n: number; x: number; y: number };

/**
 * Mapa ryb oferty: jedna klatka z filmiku z ponumerowanymi rybami, wspólna dla wszystkich klientów.
 * Marcin zaznacza ryby raz w panelu, a klient stuka w wolną rybę i dodaje ją do koszyka.
 */
export const fishMaps = pgTable("fish_maps", {
  offerId: text("offer_id").primaryKey().references(() => offers.id, { onDelete: "cascade" }),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  markers: jsonb("markers").$type<MapMarker[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Screenshoty z filmiku dołączone do zgłoszenia. Osobno, żeby lista zgłoszeń nie ładowała obrazków. */
export const enquiryScreenshots = pgTable("enquiry_screenshots", {
  id: serial("id").primaryKey(),
  enquiryId: integer("enquiry_id").notNull().references(() => enquiries.id, { onDelete: "cascade" }),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

/** Ślady prób (logowanie, zgłoszenia) do limitu liczby prób. IP tylko jako skrót, stare wpisy są kasowane. */
export const rateHits = pgTable(
  "rate_hits",
  {
    id: serial("id").primaryKey(),
    bucket: text("bucket").notNull(),
    key: text("key").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("rate_hits_bucket_key_at").on(t.bucket, t.key, t.at)],
);
