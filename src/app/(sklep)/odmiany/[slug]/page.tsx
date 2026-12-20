import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OfferCard } from "@/components/OfferCard";
import { listOffers, listVarieties } from "@/lib/data";
import { varietyInfo, varietySlug } from "@/lib/varieties";
import { available } from "@/lib/offers";
import { OPEN_GRAPH_BASE } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/schema-org";
import { GUIDE } from "@/lib/guide";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function findVariety(slug: string) {
  return (await listVarieties()).find((v) => varietySlug(v) === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await findVariety((await params).slug);
  if (!name) return {};
  const title = `Koi ${name} na sprzedaż: karpie koi ${name}`;
  const description = `${varietyInfo(name)} Każda ryba na filmiku, odbiór osobisty w Zakrzewie.`;
  const url = `/odmiany/${varietySlug(name)}`;
  return { title, description, alternates: { canonical: url }, openGraph: { ...OPEN_GRAPH_BASE, title, description, url } };
}

export default async function VarietyPage({ params }: Props) {
  const name = await findVariety((await params).slug);
  if (!name) notFound();
  const all = await listOffers();
  const offers = all.filter((o) => o.variety === name);
  // Gdy tej odmiany teraz nie ma, zamiast pustej sekcji pokazujemy, co jest na sprzedaż.
  const others = offers.length ? [] : all.filter((o) => available(o) > 0).slice(0, 6);
  return (
    <div className="wrap section">
      <JsonLd data={breadcrumbSchema([{ name: "Katalog koi", path: "/katalog" }, { name: `Koi ${name}`, path: `/odmiany/${varietySlug(name)}` }])} />
      <Link href="/katalog" className="back">← Cały katalog</Link>
      <div className="eyebrow">Odmiana</div>
      <h1 className="page-title">Koi {name}</h1>
      <p className="muted" style={{ maxWidth: "62ch", margin: "8px 0 28px" }}>{varietyInfo(name)}</p>
      {offers.length ? (
        <div className="grid">
          {offers.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      ) : (
        <>
          <p className="notice">
            Teraz nie mamy koi {name} na sprzedaż. <Link href="/kontakt">Zadzwoń albo napisz</Link>, damy znać, gdy się pojawią.
          </p>
          {others.length > 0 && (
            <>
              <h2 className="panel__title" style={{ margin: "28px 0 14px" }}>Koi, które mamy teraz</h2>
              <div className="grid">
                {others.map((o) => (
                  <OfferCard key={o.id} offer={o} />
                ))}
              </div>
            </>
          )}
          <p style={{ marginTop: 18 }}>
            <Link href="/katalog" className="btn">Cały katalog</Link>
          </p>
        </>
      )}
      <p className="muted small" style={{ marginTop: 28 }}>
        Nie wiesz, którą odmianę wybrać? Przeczytaj <Link href={GUIDE.path}>poradnik o karpiach koi</Link>.
      </p>
    </div>
  );
}
