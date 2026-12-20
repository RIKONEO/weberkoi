// Termin odbioru zarezerwowanych ryb. Wspólne dla sklepu, maili i panelu.

/** Tyle dni klient ma na odbiór ryb od wysłania zgłoszenia. Potem ryby mogą wrócić do sprzedaży. */
export const PICKUP_DAYS = 14;
export const PICKUP_TEXT = "2 tygodnie";
/** To samo w dopełniaczu: „w ciągu 2 tygodni”, „do 2 tygodni”. */
export const PICKUP_TEXT_GEN = "2 tygodni";

/** Dzień „Gotowe do odbioru od” z oferty (RRRR-MM-DD) jako data, w południe czasu polskiego. */
export function readyDate(readyFrom: string): Date {
  return new Date(`${readyFrom}T12:00:00+01:00`);
}

/** Przedsprzedaż: ryby z oferty będą gotowe do odbioru dopiero od dnia `readyFrom`. */
export function isPresale(readyFrom: string | null | undefined, now: Date = new Date()): readyFrom is string {
  return !!readyFrom && readyDate(readyFrom).getTime() > now.getTime();
}

/**
 * Ostatni dzień odbioru dla zgłoszenia z danej chwili. W przedsprzedaży (`readyFrom` w przyszłości
 * względem zgłoszenia) 2 tygodnie liczymy od dnia, w którym ryby są gotowe, a nie od zgłoszenia.
 */
export function pickupDeadline(from: Date = new Date(), readyFrom?: string | null): Date {
  const start = isPresale(readyFrom, from) ? readyDate(readyFrom) : from;
  return new Date(start.getTime() + PICKUP_DAYS * 24 * 3600 * 1000);
}

/** Data po polsku, np. „28.11.2026” (strefa czasowa sklepu). */
export function formatDay(d: Date): string {
  return d.toLocaleDateString("pl-PL", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Warsaw" });
}

/** Zdanie o terminie odbioru do pokazania klientowi przed wysłaniem zgłoszenia. */
export const PICKUP_RULE = `Rezerwacja trwa ${PICKUP_TEXT}: w tym czasie odbierz ryby osobiście w Zakrzewie. Po tym terminie ryby wracają do sprzedaży.`;

/** Zdanie o odbiorze w przedsprzedaży, np. na stronie oferty i w koszyku. */
export function presaleRule(readyFrom: string): string {
  return `Przedsprzedaż: ryby będą gotowe do odbioru od ${formatDay(readyDate(readyFrom))}. Rezerwujesz już teraz, a na odbiór masz ${PICKUP_TEXT} od tego dnia.`;
}

/**
 * Termin odbioru całego zgłoszenia z koszyka. Ryby gotowe od razu odbiera się w ciągu 2 tygodni od
 * zgłoszenia, ryby z przedsprzedaży w ciągu 2 tygodni od dnia, w którym są gotowe.
 */
export function pickupSummary(created: Date, readyFroms: (string | null | undefined)[]) {
  const presale = [...new Set(readyFroms.filter((r): r is string => isPresale(r, created)))].sort();
  const now = readyFroms.some((r) => !isPresale(r, created));
  return {
    /** Termin dla ryb gotowych od razu; null, gdy wszystkie są z przedsprzedaży. */
    nowBy: now ? pickupDeadline(created) : null,
    /** Pierwszy i ostatni dzień odbioru ryb z przedsprzedaży; null, gdy takich nie ma. */
    presaleFrom: presale.length ? readyDate(presale[0]) : null,
    presaleBy: presale.length ? pickupDeadline(created, presale[presale.length - 1]) : null,
  };
}

/** Termin odbioru zgłoszenia jednym zdaniem, do maili i strony potwierdzenia. */
export function pickupSentence(s: ReturnType<typeof pickupSummary>): string {
  const pre = s.presaleFrom && s.presaleBy ? `od ${formatDay(s.presaleFrom)} do ${formatDay(s.presaleBy)}` : "";
  if (s.nowBy && pre) return `Ryby gotowe od razu: najpóźniej ${formatDay(s.nowBy)}. Ryby z przedsprzedaży: ${pre}.`;
  if (pre) return `Przedsprzedaż: odbiór ${pre}.`;
  return `Najpóźniej ${formatDay(s.nowBy ?? pickupDeadline(new Date()))} (${PICKUP_TEXT} od zgłoszenia).`;
}
