import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBasket } from "@/lib/data";
import { BASKET_KEY } from "@/lib/enquiry";
import { formatPLN, offerPath, plural } from "@/lib/offers";
import { CONTACT, DIRECTIONS_URL } from "@/lib/contact";
import { isPresale, pickupSentence, pickupSummary } from "@/lib/pickup";
import { RememberEnquiry } from "@/components/cart/RememberEnquiry";

type Props = { params: Promise<{ key: string }> };

export const dynamic = "force-dynamic";
// Strona z danymi klienta: nie do wyszukiwarek i bez zapisywania w pamięci podręcznej.
export const metadata: Metadata = { title: "Potwierdzenie zgłoszenia", robots: { index: false, follow: false } };

const FISH_LABEL: Record<string, string> = { zarezerwowana: "zarezerwowana dla Ciebie", sprzedana: "sprzedana Tobie", wolna: "rezerwacja anulowana" };

/**
 * Potwierdzenie zgłoszenia z koszyka pod stałym adresem: numer, ryby, suma, dane kontaktowe i termin
 * odbioru. Klient trafia tu zaraz po wysłaniu, a potem z linku w mailu albo z koszyka.
 */
export default async function ConfirmationPage({ params }: Props) {
  const { key } = await params;
  const rows = BASKET_KEY.test(key) ? await getBasket(key) : undefined;
  if (!rows) notFound();
  const first = rows[0].e;
  const art = (r: (typeof rows)[number]) => r.offer?.kind === "obraz";
  const count = rows.reduce((s, r) => s + r.e.qty, 0);
  const noun = rows.some(art) ? (n: number) => plural(n, "pozycja", "pozycje", "pozycji") : (n: number) => plural(n, "ryba", "ryby", "ryb");
  const total = rows.reduce((s, r) => s + (r.offer?.price ?? 0) * r.e.qty, 0);
  const unpriced = rows.some((r) => !r.offer?.price);
  const pickup = pickupSummary(first.createdAt, rows.map((r) => r.offer?.readyFrom));
  const presale = rows.some((r) => isPresale(r.offer?.readyFrom, first.createdAt));
  const sent = first.createdAt.toLocaleString("pl-PL", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Warsaw" });

  return (
    <div className="wrap section stack confirm">
      <RememberEnquiry no={first.id} url={`/zgloszenie/${key}`} />
      <div>
        <div className="eyebrow">Potwierdzenie zgłoszenia</div>
        <h1 className="page-title">Dziękujemy! Zgłoszenie nr <span className="num">{first.id}</span></h1>
        <p className="muted">Wysłane {sent}. Zapisz ten adres albo dodaj stronę do zakładek, żeby wrócić do potwierdzenia.</p>
      </div>

      <p className="notice" role="status">
        Zgłoszenie dotarło{rows.some((r) => !art(r)) ? ", a wybrane ryby są zarezerwowane dla Ciebie" : ""}. {CONTACT.person} zadzwoni, żeby potwierdzić
        szczegóły i ostateczną cenę, i umówi z Tobą odbiór osobisty. Nie płacisz teraz.
      </p>

      <div className="cart">
        <section className="stack">
          <h2 className="panel__title">{rows.some(art) ? "Wybrane pozycje" : "Wybrane ryby"} ({count})</h2>
          <ul className="cart-list">
            {rows.map((r) => (
              <li key={r.e.id} className="cart-item">
                {r.screenshots[0] && (
                  <a href={`/zgloszenie/${key}/zdjecie/${r.screenshots[0]}`} target="_blank" rel="noreferrer" className="cart-item__img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/zgloszenie/${key}/zdjecie/${r.screenshots[0]}`} alt={`Stopklatka: ${r.offer?.title ?? "ryba"}`} />
                  </a>
                )}
                <div className="cart-item__body">
                  {r.offer ? (
                    <Link href={offerPath({ id: r.offer.id, kind: art(r) ? "obraz" : "ryba" })}><b>{r.offer.title}</b></Link>
                  ) : (
                    <b>Oferta usunięta</b>
                  )}
                  <span className="small muted">
                    {art(r) && "Obraz ze stali · "}
                    {r.e.fishNo ? `Ryba nr ${r.e.fishNo} z mapy` : `${r.e.qty} szt.`}
                    {" · "}
                    {r.offer?.price ? `${formatPLN(r.offer.price)} za sztukę` : "cena do ustalenia"}
                    {r.e.second && ` · ${r.e.second} na filmiku`}
                  </span>
                  <span className="small">{FISH_LABEL[r.e.fish] ?? r.e.fish}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart-sum">
            <span>
              Razem: <b className="num">{count}</b> {noun(count)}
            </span>
            <span>
              {total > 0 ? (
                <>
                  suma orientacyjna <b className="num">{formatPLN(total)}</b>
                  {unpriced && <span className="muted small"> + pozycje z ceną do ustalenia</span>}
                </>
              ) : (
                "cena do ustalenia"
              )}
            </span>
          </div>
          <p className="muted small">Suma jest orientacyjna: ostateczną cenę potwierdzamy telefonicznie.</p>
        </section>

        <section className="panel">
          <h2 className="panel__title">Twoje dane</h2>
          <dl className="specs">
            <dt>Imię i nazwisko</dt><dd>{first.name}</dd>
            <dt>Telefon</dt><dd>{first.phone}</dd>
            <dt>E-mail</dt><dd>{first.email || "nie podano (potwierdzimy telefonicznie)"}</dd>
            {first.message && <><dt>Wiadomość</dt><dd>{first.message}</dd></>}
          </dl>
          <h2 className="panel__title">Odbiór osobisty</h2>
          <p className={presale ? "notice notice--warn small" : "small"}>
            <b>{pickupSentence(pickup)}</b> Po tym terminie rezerwacja wygasa, a ryby wracają do sprzedaży. Potrzebujesz więcej czasu? Zadzwoń.
          </p>
          <p className="small">
            {CONTACT.brand}, {CONTACT.street}, {CONTACT.city}. Termin {CONTACT.hours}.{" "}
            <a href={DIRECTIONS_URL} target="_blank" rel="noreferrer">Trasa dojazdu</a> · <Link href="/odbior">Jak przebiega odbiór</Link>
          </p>
          <p className="small muted">Płacisz gotówką przy odbiorze albo przelewem, gdy potwierdzimy zgłoszenie.</p>
          <p className="small">
            Chcesz coś zmienić albo odwołać rezerwację? Zadzwoń: <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            {" "}albo napisz: <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Zgłoszenie nr ${first.id}`)}`}>{CONTACT.email}</a>.
          </p>
        </section>
      </div>

      <div className="row">
        <Link href="/katalog" className="btn">Wróć do katalogu</Link>
      </div>
    </div>
  );
}
