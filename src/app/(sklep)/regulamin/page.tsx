import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { CONTACT, SELLER } from "@/lib/contact";
import { PICKUP_DAYS } from "@/lib/pickup";
import { ART } from "@/lib/offers";

export const metadata: Metadata = pageMetadata(
  "Regulamin",
  "Zasady rezerwacji i zakupu karpi koi oraz obrazów Koi Art w sklepie WEBER Nishikigoi: zgłoszenie, odbiór osobisty, płatność, odstąpienie, reklamacje.",
  "/regulamin",
);

/** Data, od której obowiązuje ta wersja regulaminu. Przy zmianie treści zmień też datę. */
const SINCE = "13 grudnia 2026 r.";

export default function TermsPage() {
  const email = <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;
  const phone = <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>;
  return (
    <div className="wrap section flow prose">
      <h1 className="page-title">Regulamin</h1>
      <p className="muted small">Obowiązuje od {SINCE}</p>

      <h2>1. Sprzedawca</h2>
      <p>
        Sklep {CONTACT.brand} na stronie weberkoi.pl prowadzi {SELLER} (dalej: Sprzedawca). Kontakt: telefon {phone}, e-mail {email}. Regulamin
        opisuje zasady korzystania ze strony, rezerwowania ryb koi i obrazów {ART.name} oraz ich zakupu.
      </p>
      <p>
        Strona nie przyjmuje płatności online i nie wysyła towaru. Ryby i obrazy odbierasz osobiście w Zakrzewie, {CONTACT.street}.
      </p>

      <h2>2. Korzystanie ze strony</h2>
      <p>
        Na stronie możesz bezpłatnie przeglądać oferty i filmiki, wybierać ryby na mapie pod filmikiem albo na stopklatce, zbierać je w koszyku
        (zapisanym tylko w Twojej przeglądarce) i wysłać zgłoszenie. Potrzebujesz urządzenia z internetem i aktualnej przeglądarki z włączonym
        JavaScriptem. Nie wolno przesyłać treści bezprawnych ani obraźliwych. Z koszyka i formularza możesz zrezygnować w każdej chwili: wystarczy
        zamknąć stronę.
      </p>
      <p>
        Problem z działaniem strony zgłoś na {email} albo telefonicznie. Odpowiemy w ciągu 14 dni.
      </p>

      <h2>3. Zgłoszenie i rezerwacja</h2>
      <ol>
        <li>Zgłoszenie z koszyka to prośba o rezerwację wybranych ryb lub obrazów. Nie jest zamówieniem ani umową sprzedaży i do niczego Cię nie zobowiązuje.</li>
        <li>W zgłoszeniu podajesz imię, nazwisko i numer telefonu, a jeśli chcesz, także e-mail i wiadomość. Przed wysłaniem akceptujesz ten regulamin.</li>
        <li>Po zgłoszeniu Sprzedawca dzwoni albo pisze, potwierdza dostępność, cenę i termin odbioru. Jeśli ryba została w międzyczasie sprzedana, poinformuje Cię o tym.</li>
        <li>Rezerwacja trwa {PICKUP_DAYS} dni od wysłania zgłoszenia. Jeśli w tym czasie nie odbierzesz ryb ani nie umówisz innego terminu, rezerwacja wygasa i ryby wracają do sprzedaży.</li>
        <li>Przedsprzedaż: jeśli przy ofercie jest data „odbiór od” (np. ryby dostępne na wiosnę), rezerwujesz od razu, a {PICKUP_DAYS} dni na odbiór liczymy od tej daty, a nie od wysłania zgłoszenia.</li>
        <li>Rezerwację możesz bezpłatnie odwołać w każdej chwili, telefonicznie albo e-mailem.</li>
      </ol>

      <h2>4. Ceny i płatność</h2>
      <p>
        Ceny są w złotych i są cenami końcowymi za sztukę. Gdy przy ofercie jest „cena ustalana indywidualnie”, Sprzedawca podaje cenę przed
        zawarciem umowy. Płacisz gotówką przy odbiorze albo przelewem na konto podane przez Sprzedawcę. Sprzedawca wydaje dowód zakupu.
      </p>

      <h2>5. Zawarcie umowy i odbiór</h2>
      <p>
        <b>Zwykle umowę sprzedaży zawieramy przy odbiorze</b> w Zakrzewie: oglądasz rybę na żywo, decydujesz i płacisz.
        Jeśli ryba Ci nie odpowiada, nie musisz jej kupować. Taka umowa nie jest zawierana na odległość.
      </p>
      <p>
        <b>Jeśli płacisz przelewem przed odbiorem</b> (po ustaleniach przez telefon lub e-mail), umowa zostaje zawarta na odległość w chwili, gdy
        Sprzedawca potwierdzi ją telefonicznie albo e-mailem. Wtedy jako konsument masz prawo odstąpienia z punktu 6.
      </p>
      <p>
        Termin odbioru umawiamy telefonicznie. Rybę pakujemy na miejscu w worek z tlenem. Więcej na stronie <Link href="/odbior">Odbiór osobisty</Link>.
      </p>

      <h2>6. Odstąpienie od umowy zawartej na odległość</h2>
      <p>
        Konsument (oraz przedsiębiorca jednoosobowy kupujący na cele niezwiązane z zawodem) może odstąpić od umowy zawartej na odległość bez
        podania przyczyny w ciągu <b>14 dni od odbioru</b> ryby lub obrazu. Wystarczy wysłać oświadczenie na {email} albo listem na adres
        Sprzedawcy, przed upływem tego terminu. Możesz użyć wzoru poniżej, ale nie musisz.
      </p>
      <p>
        Zwrócimy wpłacone pieniądze w ciągu 14 dni od otrzymania oświadczenia, tym samym sposobem, którym zapłaciłeś, chyba że umówimy się
        inaczej. Rybę lub obraz oddajesz osobiście w Zakrzewie w ciągu 14 dni od odstąpienia, na swój koszt. Odpowiadasz za
        zmniejszenie wartości rzeczy wynikające z korzystania z niej w sposób wykraczający poza konieczny do sprawdzenia jej cech.
      </p>
      <p>
        Prawo odstąpienia nie przysługuje przy umowie zawartej na miejscu przy odbiorze (punkt 5) ani przy obrazie {ART.name} wykonanym
        w wymiarze lub wersji ustalonej indywidualnie z klientem (art. 38 ust. 1 pkt 3 ustawy o prawach konsumenta).
      </p>
      <div className="panel small">
        <b>Wzór oświadczenia o odstąpieniu</b>
        <p style={{ margin: 0 }}>
          Do: {SELLER}, e-mail {CONTACT.email}
          <br />
          Ja, niżej podpisany(-a), odstępuję od umowy sprzedaży następujących rzeczy: …
          <br />
          Data zawarcia umowy / data odbioru: …
          <br />
          Imię i nazwisko: … Adres: … Numer konta do zwrotu: …
          <br />
          Data i podpis (jeśli wysyłasz na papierze): …
        </p>
      </div>

      <h2>7. Reklamacje i zdrowie ryb</h2>
      <p>
        Sprzedawca odpowiada wobec konsumenta za zgodność towaru z umową na zasadach ustawy o prawach konsumenta, przez 2 lata od odbioru.
        Jak zgłosić reklamację, co zrobić, gdy ryba zachoruje, i jak przygotować rybę do wpuszczenia do stawu: zobacz{" "}
        <Link href="/zwroty-i-reklamacje">Zwroty i reklamacje</Link>. Na reklamację odpowiadamy w ciągu 14 dni.
      </p>

      <h2>8. Obrazy {ART.name}</h2>
      <p>
        Obrazy wykonujemy wyłącznie według naszych wzorów, w wymiarze do 2 × 2 m. Obraz w wymiarze innym niż podany w ofercie wykonujemy po
        potwierdzeniu wymiaru i ceny. Termin wykonania i ewentualną zaliczkę ustalamy przed przyjęciem zamówienia.
      </p>

      <h2>9. Dane osobowe</h2>
      <p>
        Dane ze zgłoszenia przetwarzamy tylko po to, żeby obsłużyć rezerwację i sprzedaż. Szczegóły w{" "}
        <Link href="/polityka-prywatnosci">polityce prywatności</Link>.
      </p>

      <h2>10. Spory</h2>
      <p>
        W razie sporu konsument może skorzystać z bezpłatnej pomocy powiatowego (miejskiego) rzecznika konsumentów albo z mediacji
        prowadzonej przez Wojewódzki Inspektorat Inspekcji Handlowej. Informacje są na stronie{" "}
        <a href="https://prawakonsumenta.uokik.gov.pl" target="_blank" rel="noreferrer">prawakonsumenta.uokik.gov.pl</a>.
      </p>

      <h2>11. Postanowienia końcowe</h2>
      <p>
        Regulamin nie ogranicza praw konsumenta wynikających z przepisów. W sprawach nieuregulowanych stosuje się prawo polskie. Zmiana
        regulaminu nie dotyczy zgłoszeń wysłanych przed zmianą.
      </p>
    </div>
  );
}
