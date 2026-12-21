"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { CONSENT_EVENT, GA4_ID, GTM_ID, isInternalPath, readConsent, type ConsentChoice } from "@/lib/google-tags";

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } & Record<string, unknown>;

// Google Analytics 4 i Google Tag Manager. Skrypty Google wczytujemy dopiero, gdy odwiedzający kliknie
// „Akceptuję” w banerze cookies (wymóg prawa w UE/PL dla cookies statystycznych). Bez zgody Google nic nie dostaje.
export function GoogleTags() {
  const pathname = usePathname() ?? "/";
  const internal = isInternalPath(pathname);
  const [consent, setConsent] = useState<ConsentChoice | null>(null);

  useEffect(() => {
    setConsent(readConsent());
    const onChange = (e: Event) => setConsent((e as CustomEvent<ConsentChoice>).detail);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  // Oficjalny wyłącznik GA4: gdy ktoś po wczytaniu sklepu przejdzie do panelu admina albo cofnie zgodę,
  // Analytics przestaje wysyłać dane (także zmiany stron, które GA4 śledzi sam).
  useEffect(() => {
    const w = window as unknown as GtagWindow;
    w[`ga-disable-${GA4_ID}`] = internal || consent !== "tak";
    if (consent === "nie" && w.gtag) w.gtag("consent", "update", { analytics_storage: "denied" });
    if (consent === "tak" && w.gtag) w.gtag("consent", "update", { analytics_storage: "granted" });
  }, [internal, consent]);

  // Pierwsze wejście prosto do panelu nie wczytuje Google wcale. Raz wczytanych skryptów nie da się usunąć,
  // więc zostają, ale wyłącznik powyżej blokuje wysyłanie.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (consent === "tak" && !internal) setLoaded(true);
  }, [consent, internal]);
  if (!loaded) return null;

  return (
    <>
      <Script id="google-tags-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', '${GA4_ID}');
dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });`}
      </Script>
      <Script id="google-gtag" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} />
      <Script id="google-gtm" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}
