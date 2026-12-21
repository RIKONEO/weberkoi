import Link from "next/link";
import { CONTACT } from "@/lib/contact";
import { GUIDE } from "@/lib/guide";
import { CookieSettingsLink } from "@/components/CookieConsent";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__row">
        <span>
          {CONTACT.brand} · Koi Fish Seller
          <br />
          <span className="small">
            {CONTACT.legalName}, {CONTACT.street}, {CONTACT.city} · NIP {CONTACT.nip}
          </span>
        </span>
        <nav aria-label="Informacje">
          <Link href={GUIDE.path}>Karpie koi: poradnik</Link>
          <Link href="/odbior">Odbiór osobisty</Link>
          <Link href="/kontakt">Kontakt</Link>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <Link href="/regulamin">Regulamin</Link>
          <Link href="/zwroty-i-reklamacje">Zwroty i reklamacje</Link>
          <Link href="/polityka-prywatnosci">Polityka prywatności</Link>
          <CookieSettingsLink />
          {CONTACT.facebook && (
            <a href={CONTACT.facebook} target="_blank" rel="noreferrer">
              Facebook
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}
