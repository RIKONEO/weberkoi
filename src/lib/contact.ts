// Dane kontaktowe i dane sprzedawcy, w jednym miejscu dla stron Kontakt, Odbiór osobisty,
// Regulamin, Polityka prywatności i stopki.
export const CONTACT = {
  person: "Marcin",
  /** Pełna nazwa sprzedawcy (jak w rejestrze) i NIP. */
  legalName: "Weberkoi",
  nip: "7671460784",
  /** Nazwa sklepu widoczna dla klientów. */
  brand: "WEBER Nishikigoi",
  /** Administrator danych w polityce prywatności. */
  owner: "Weberkoi, NIP 7671460784",
  phone: "887 398 896",
  phoneHref: "tel:+48887398896",
  email: "marcinweber66@gmail.com",
  street: "ul. Za torami 1",
  city: "77-424 Zakrzewo",
  /** Odbiór i wizyty: bez stałych godzin, termin umawiamy telefonicznie. */
  hours: "po wcześniejszym umówieniu telefonicznym",
};

/** Sprzedawca w jednym zdaniu, np. do regulaminu i stopki. */
export const SELLER = `${CONTACT.legalName}, ${CONTACT.street}, ${CONTACT.city}, NIP ${CONTACT.nip}`;

/** Trasa dojazdu w Mapach Google (link, bez osadzania i bez cookies na naszej stronie). */
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${CONTACT.street}, ${CONTACT.city}`)}`;
export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${CONTACT.street}, ${CONTACT.city}`)}`;
