// Identyfikatory Google wpisane w kodzie, bo w Vercelu skończył się limit zmiennych środowiskowych.
// GTM_ID: kontener Google Tag Manager, GA4_ID: identyfikator pomiaru Google Analytics 4 (konto weberkoi26@gmail.com).
// Uwaga: GA4 jest wpięte bezpośrednio, więc w Tag Managerze NIE dodawaj tagu Google z tym samym G-…,
// bo każde wejście liczyłoby się podwójnie.
export const GTM_ID = "GTM-PZKR9WNZ";
export const GA4_ID = "G-YBBDQ574LZ";

/** Wybór odwiedzającego z banera cookies, zapisany w localStorage. */
export const CONSENT_KEY = "wk_zgoda_cookies";
export const CONSENT_EVENT = "wk-zgoda-cookies";
export const OPEN_CONSENT_EVENT = "wk-pokaz-zgode-cookies";
export type ConsentChoice = "tak" | "nie";

/** Panelu admina i strony z hasłem nie liczymy, tak jak w statystykach Vercela. */
export function isInternalPath(path: string) {
  return path === "/admin" || path.startsWith("/admin/") || path === "/wejscie";
}

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "tak" || v === "nie" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // tryb prywatny bez localStorage: wybór działa do zamknięcia karty
  }
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: choice }));
}
