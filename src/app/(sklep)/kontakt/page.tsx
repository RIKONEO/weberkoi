import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { ContactMap } from "@/components/ContactMap";
import { CONTACT, DIRECTIONS_URL, MAP_URL } from "@/lib/contact";

export const metadata: Metadata = pageMetadata(
  "Kontakt: sklep z koi w Zakrzewie",
  "Zadzwoń, napisz SMS-a albo maila. WEBER Nishikigoi, ul. Za torami 1, 77-424 Zakrzewo, tel. 887 398 896. Mapa i dojazd.",
  "/kontakt",
);

export default function ContactPage() {
  const address = `${CONTACT.street}, ${CONTACT.city}`;
  return (
    <div className="wrap section">
      <h1 className="page-title">Kontakt</h1>
      <p className="muted contact-lead">
        Masz pytanie o konkretną rybę albo chcesz przyjechać obejrzeć stawy? Zadzwoń, napisz SMS-a albo maila. Przed przyjazdem zadzwoń,
        żebyśmy umówili godzinę.
      </p>
      <div className="contact-grid">
        <section className="panel">
          <dl className="specs">
            <dt>Telefon</dt>
            <dd>
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a> ({CONTACT.person})
            </dd>
            <dt>E-mail</dt>
            <dd>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </dd>
            <dt>Adres</dt>
            <dd>{address}</dd>
            <dt>Odbiór i wizyty</dt>
            <dd>{CONTACT.hours}</dd>
            {CONTACT.facebook && (
              <>
                <dt>Facebook</dt>
                <dd>
                  <a href={CONTACT.facebook} target="_blank" rel="noreferrer">{CONTACT.brand}</a>
                </dd>
              </>
            )}
          </dl>
          <div className="row">
            <a href={CONTACT.phoneHref} className="btn btn--primary">Zadzwoń</a>
            <a href={`sms:${CONTACT.phoneHref.slice(4)}`} className="btn">Napisz SMS</a>
          </div>
          <hr className="contact-sep" />
          <dl className="specs small">
            <dt>Sprzedawca</dt>
            <dd>{CONTACT.legalName}</dd>
            <dt>NIP</dt>
            <dd className="num">{CONTACT.nip}</dd>
            <dt>Sklep</dt>
            <dd>{CONTACT.brand}</dd>
          </dl>
          <p className="small muted">
            Zasady zakupu: <Link href="/regulamin">regulamin</Link>, <Link href="/zwroty-i-reklamacje">zwroty i reklamacje</Link>,{" "}
            <Link href="/odbior">odbiór osobisty</Link>.
          </p>
        </section>
        <section className="stack">
          <h2 className="panel__title">Dojazd</h2>
          <ContactMap address={address} mapUrl={MAP_URL} directionsUrl={DIRECTIONS_URL} />
        </section>
      </div>
    </div>
  );
}
