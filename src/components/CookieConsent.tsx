"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { OPEN_CONSENT_EVENT, isInternalPath, readConsent, saveConsent } from "@/lib/google-tags";

// Baner zgody na cookies statystyczne Google Analytics. Pojawia się, dopóki odwiedzający nie wybierze,
// a z linku „Ustawienia cookies” w stopce można go otworzyć ponownie i zmienić decyzję.
export function CookieConsent() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (readConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open || isInternalPath(pathname)) return null;

  const choose = (choice: "tak" | "nie") => {
    saveConsent(choice);
    setOpen(false);
  };

  return (
    <div className="cookie-consent" role="dialog" aria-live="polite" aria-label="Zgoda na cookies">
      <p>
        Chcemy liczyć odwiedziny przez Google Analytics, żeby wiedzieć, które ryby i strony Was interesują. Google zapisze wtedy na Twoim
        urządzeniu pliki cookies. Bez zgody strona działa tak samo.{" "}
        <Link href="/polityka-prywatnosci#cookies">Więcej</Link>
      </p>
      <div className="cookie-consent__actions">
        <button type="button" className="btn btn--sm" onClick={() => choose("nie")}>
          Tylko niezbędne
        </button>
        <button type="button" className="btn btn--sm btn--primary" onClick={() => choose("tak")}>
          Akceptuję
        </button>
      </div>
    </div>
  );
}

/** Link w stopce, który otwiera baner ponownie. */
export function CookieSettingsLink() {
  return (
    <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      Ustawienia cookies
    </button>
  );
}
