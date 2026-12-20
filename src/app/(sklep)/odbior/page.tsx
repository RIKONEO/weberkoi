import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { CONTACT, DIRECTIONS_URL } from "@/lib/contact";
import { PICKUP_TEXT } from "@/lib/pickup";

export const metadata: Metadata = pageMetadata(
  "Odbiór osobisty koi w Zakrzewie",
  "Koi odbierasz osobiście w Zakrzewie (77-424, ul. Za torami 1). Umawiamy termin, pakujemy rybę w worek z tlenem na drogę.",
  "/odbior",
);

export default function PickupPage() {
  return (
    <div className="wrap section flow prose">
      <h1 className="page-title">Odbiór osobisty</h1>
      <p>
        Ryby odbierasz u nas na miejscu, nie wysyłamy ich kurierem. Dzięki temu nie spędzają doby w kartonie i możesz je
        zobaczyć na żywo, zanim zabierzesz je do domu.
      </p>
      <dl className="specs">
        <dt>Adres</dt>
        <dd>
          {CONTACT.street}, {CONTACT.city}
        </dd>
        <dt>Telefon</dt>
        <dd>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a> ({CONTACT.person})
        </dd>
        <dt>Godziny</dt>
        <dd>{CONTACT.hours}</dd>
        <dt>Dojazd</dt>
        <dd>
          <a href={DIRECTIONS_URL} target="_blank" rel="noreferrer">Wyznacz trasę w Mapach Google ↗</a>
        </dd>
      </dl>
      <p className="notice notice--warn">
        <b>Na odbiór masz {PICKUP_TEXT} od wysłania zgłoszenia.</b> Tyle trzymamy dla Ciebie zarezerwowane ryby. Jeśli w tym czasie ich
        nie odbierzesz, wracają do sprzedaży. Przy rybach z przedsprzedaży (z datą „odbiór od” w ofercie) liczymy {PICKUP_TEXT} od tej
        daty. Potrzebujesz więcej czasu? Zadzwoń, na pewno się dogadamy.
      </p>
      <p>
        Termin odbioru ustalimy z Tobą po zgłoszeniu albo telefonicznie. Rybę pakujemy na miejscu w worek z tlenem, więc spokojnie
        dowieziesz ją do swojego stawu.
      </p>
      <p>Płacisz gotówką przy odbiorze albo wcześniej przelewem na konto, które podamy po potwierdzeniu zgłoszenia.</p>
    </div>
  );
}
