import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { OfferPicker } from "@/components/OfferPicker";
import { getFishMap, getOffer, listMapStatuses, listTakenFish } from "@/lib/data";
import { available, formatPLN, groupSize, offerPath, offerSummary, sizeLabel } from "@/lib/offers";
import { OPEN_GRAPH_BASE } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, offerSchema } from "@/lib/schema-org";
import { varietySlug } from "@/lib/varieties";
import { formatDay, isPresale, presaleRule, readyDate } from "@/lib/pickup";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const offer = await getOffer((await params).id);
  if (!offer) return {};
  const description = offerSummary(offer);
  // „koi” w tytule pomaga przy wyszukiwaniu „koi kohaku”, „karp koi showa” itd.
  const title = /koi/i.test(offer.title) ? `${offer.title} na sprzedaż` : `Koi ${offer.title} na sprzedaż`;
  return {
    title,
    description,
    alternates: { canonical: `/oferta/${offer.id}` },
    openGraph: { ...OPEN_GRAPH_BASE, title, description, url: `/oferta/${offer.id}` },
  };
}

export default async function OfferPage({ params }: Props) {
  const offer = await getOffer((await params).id);
  if (!offer) notFound();
  // Obrazy z metalu mają własną stronę w dziale Koi Art.
  if (offer.kind !== "ryba") permanentRedirect(offerPath(offer));
  const [taken, map, statuses] = await Promise.all([listTakenFish(offer.id), getFishMap(offer.id), listMapStatuses(offer)]);
  return (
    <div className="wrap section">
      <JsonLd data={offerSchema(offer)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Katalog koi", path: "/katalog" },
          { name: `Koi ${offer.variety}`, path: `/odmiany/${varietySlug(offer.variety)}` },
          { name: offer.title, path: `/oferta/${offer.id}` },
        ])}
      />
      <nav aria-label="Okruszki" className="crumbs small">
        <Link href="/katalog">Katalog</Link>
        <span aria-hidden>/</span>
        <Link href={`/odmiany/${varietySlug(offer.variety)}`}>{offer.variety}</Link>
      </nav>
      <OfferPicker
        offer={offer}
        taken={taken}
        map={map}
        statuses={statuses}
        details={
          <>
            <div>
              <div className="eyebrow">{offer.featured && <span className="pill pill--hi">Polecamy</span>} {offer.breeder}</div>
              <h1 className="page-title">{offer.title}</h1>
            </div>
            <div className="offer__price">
              {offer.price ? (
                <span><b className="num">{formatPLN(offer.price)}</b> <span className="muted small">za sztukę</span></span>
              ) : (
                <b className="price--ask">Cena ustalana indywidualnie</b>
              )}
              <span className={`pill num ${available(offer) ? "pill--ok" : "pill--mu"}`}>
                {available(offer) ? `${available(offer)} z ${groupSize(offer)} wolnych` : "wszystkie sprzedane"}
              </span>
            </div>
            {available(offer) > 0 && (
              <a href="#wybor" className="btn btn--primary offer__jump">Wybierz rybę na filmiku <span aria-hidden>↓</span></a>
            )}
            {offer.description && <p className="muted">{offer.description}</p>}
            {isPresale(offer.readyFrom) && <p className="notice notice--warn small">{presaleRule(offer.readyFrom)}</p>}
            <dl className="specs">
              <dt>Odmiana</dt><dd><Link href={`/odmiany/${varietySlug(offer.variety)}`}>{offer.variety}</Link></dd>
              <dt>Rozmiar</dt><dd>{sizeLabel(offer)}</dd>
              {offer.age && <><dt>Wiek</dt><dd>{offer.age}</dd></>}
              {offer.breeder && <><dt>Hodowca</dt><dd>{offer.breeder}</dd></>}
              {isPresale(offer.readyFrom) && <><dt>Odbiór od</dt><dd className="num">{formatDay(readyDate(offer.readyFrom))}</dd></>}
              <dt>W grupie</dt><dd className="num">{groupSize(offer)} ryb, {available(offer)} wolnych</dd>
              <dt>Cena</dt><dd>{offer.price ? <><span className="num">{formatPLN(offer.price)}</span> za sztukę</> : "ustalana indywidualnie"}</dd>
            </dl>
          </>
        }
      />
    </div>
  );
}
