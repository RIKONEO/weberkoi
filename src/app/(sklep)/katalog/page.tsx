import type { Metadata } from "next";
import Link from "next/link";
import { OfferCard } from "@/components/OfferCard";
import { listOffers, listVarieties } from "@/lib/data";
import { SIZE_FILTERS, plural } from "@/lib/offers";
import { varietySlug } from "@/lib/varieties";

export const metadata: Metadata = {
  title: "Karpie koi na sprzedaż: katalog ryb koi",
  description: "Karpie koi na sprzedaż: Kohaku, Showa, Sanke, Ogon, Chagoi i inne. Każda ryba na filmiku, cena za sztukę, odbiór osobisty w Zakrzewie.",
  // Filtry w adresie (?odmiana=…) to ta sama strona; Google ma liczyć ją raz.
  alternates: { canonical: "/katalog" },
};
export const dynamic = "force-dynamic";

type Search = { odmiana?: string; rozmiar?: string; cena?: string };

function href(cur: Search, patch: Search) {
  const next = { ...cur, ...patch };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

export default async function Catalog({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const size = SIZE_FILTERS.find((s) => s.id === sp.rozmiar);
  const [all, allVarieties] = await Promise.all([listOffers(), listVarieties()]);
  // Tylko odmiany, które mają teraz oferty: filtr bez ryb dawałby pusty wynik.
  const varieties = allVarieties.filter((v) => v === sp.odmiana || all.some((o) => o.variety === v));
  const list = all.filter(
    (o) =>
      (!sp.odmiana || o.variety === sp.odmiana) &&
      (!size || size.test(o)) &&
      (sp.cena !== "stala" || o.price !== null) &&
      (sp.cena !== "zapytaj" || o.price === null),
  );

  return (
    <div className="wrap section">
      <div className="eyebrow">Katalog</div>
      <h1 className="page-title">Karpie koi na sprzedaż</h1>

      <div className="filters" aria-label="Filtry">
        <div className="filters__row">
          <span className="eyebrow">Odmiana</span>
          <div className="filters__chips">
          <Link className="chip" aria-pressed={!sp.odmiana} href={href(sp, { odmiana: undefined })}>Wszystkie</Link>
          {varieties.map((v) => (
            <Link key={v} className="chip" aria-pressed={sp.odmiana === v} href={href(sp, { odmiana: v })}>{v}</Link>
          ))}
          </div>
        </div>
        <div className="filters__row">
          <span className="eyebrow">Rozmiar</span>
          <div className="filters__chips">
          <Link className="chip" aria-pressed={!size} href={href(sp, { rozmiar: undefined })}>Każdy</Link>
          {SIZE_FILTERS.map((s) => (
            <Link key={s.id} className="chip" aria-pressed={sp.rozmiar === s.id} href={href(sp, { rozmiar: s.id })}>{s.label}</Link>
          ))}
          </div>
        </div>
        <div className="filters__row">
          <span className="eyebrow">Cena</span>
          <div className="filters__chips">
          <Link className="chip" aria-pressed={!sp.cena} href={href(sp, { cena: undefined })}>Każda</Link>
          <Link className="chip" aria-pressed={sp.cena === "stala"} href={href(sp, { cena: "stala" })}>Cena stała</Link>
          <Link className="chip" aria-pressed={sp.cena === "zapytaj"} href={href(sp, { cena: "zapytaj" })}>Zapytaj o cenę</Link>
          </div>
        </div>
      </div>

      {sp.odmiana && varieties.includes(sp.odmiana) && (
        <p className="muted" style={{ margin: "0 0 20px" }}>
          <Link href={`/odmiany/${varietySlug(sp.odmiana)}`}>Czym wyróżnia się {sp.odmiana}? →</Link>
        </p>
      )}

      <p className="results small muted" aria-live="polite">
        <b className="num">{list.length}</b> {plural(list.length, "grupa", "grupy", "grup")} ryb
        {(sp.odmiana || sp.rozmiar || sp.cena) && <> · <Link href="/katalog">wyczyść filtry</Link></>}
      </p>

      {list.length ? (
        <div className="grid">
          {list.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      ) : (
        <p className="empty">
          Brak ofert dla tych filtrów. <Link href="/katalog">Pokaż wszystkie</Link>
        </p>
      )}
    </div>
  );
}
