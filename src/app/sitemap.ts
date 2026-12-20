import type { MetadataRoute } from "next";
import { listArtworks, listOffers, listVarieties } from "@/lib/data";
import { ART, offerPath } from "@/lib/offers";
import { varietySlug } from "@/lib/varieties";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, SITE_URL).toString();
  const [offers, varieties, art] = await Promise.all([listOffers(), listVarieties(), listArtworks()]);
  const withOffers = new Set(offers.map((o) => o.variety));
  const newest = offers.reduce((m, o) => (o.addedAt > m ? o.addedAt : m), "");
  return [
    { url: url("/"), lastModified: newest || undefined, changeFrequency: "daily", priority: 1 },
    { url: url("/katalog"), lastModified: newest || undefined, changeFrequency: "daily", priority: 0.9 },
    // Wszystkie odmiany z panelu: każda ma swoją stronę z opisem (poradnik linkuje do każdej),
    // a te z rybami na sprzedaż są ważniejsze.
    ...varieties.map((v) => ({
      url: url(`/odmiany/${varietySlug(v)}`),
      changeFrequency: "weekly" as const,
      priority: withOffers.has(v) ? 0.7 : 0.5,
    })),
    ...offers.map((o) => ({ url: url(`/oferta/${o.id}`), lastModified: o.addedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: url(ART.path), changeFrequency: "weekly", priority: 0.8 },
    ...art.map((o) => ({ url: url(offerPath(o)), lastModified: o.addedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: url("/karpie-koi"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/odbior"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/kontakt"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/polityka-prywatnosci"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/regulamin"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/zwroty-i-reklamacje"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
