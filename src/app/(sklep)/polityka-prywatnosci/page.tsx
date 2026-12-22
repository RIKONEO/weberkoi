import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = pageMetadata(
  "Polityka prywatności",
  "Jakie dane zbieramy w zgłoszeniu „Chcę tę rybę”, po co, jak długo je trzymamy i jakie masz prawa (RODO).",
  "/polityka-prywatnosci",
);

export default function PrivacyPage() {
  const email = <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;
  return (
    <div className="wrap section flow prose">
      <h1 className="page-title">Polityka prywatności</h1>
      <p>Tu wyjaśniamy prosto, co dzieje się z danymi, które podajesz w zgłoszeniu „Chcę tę rybę”, i jakie masz prawa według RODO.</p>

      <h2>Kto przetwarza Twoje dane</h2>
      <p>
        Administratorem danych jest {CONTACT.legalName}, {CONTACT.street}, {CONTACT.city}, NIP {CONTACT.nip} (sklep {CONTACT.brand}). Kontakt w sprawie danych: {email} albo{" "}
        <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
      </p>

      <h2>Jakie dane zbieramy</h2>
      <p>
        W zgłoszeniu podajesz imię, nazwisko i telefon, opcjonalnie e-mail i wiadomość, oraz stopklatkę lub screenshot z naszego filmiku z zaznaczoną
        rybą. Zapisujemy też datę zgłoszenia. Nie prosimy o adres ani dane do płatności.
      </p>

      <h2>Po co i na jakiej podstawie</h2>
      <p>
        Dane są nam potrzebne, żeby odpowiedzieć na zgłoszenie, potwierdzić rybę, umówić odbiór i sprzedać rybę (art. 6 ust. 1 lit. b RODO,
        działania przed zawarciem umowy i jej wykonanie). Jeśli dojdzie do sprzedaży, przechowujemy dane potrzebne do rozliczeń, bo wymagają
        tego przepisy podatkowe (art. 6 ust. 1 lit. c RODO). Podanie danych jest dobrowolne, ale bez numeru telefonu nie przyjmiemy rezerwacji: dzwonimy na niego, żeby potwierdzić rybę i umówić odbiór.
      </p>

      <h2>Stopklatka pod filmikiem</h2>
      <p>
        Stopklatka z Twojego zgłoszenia może pojawić się pod filmikiem oferty jako ryba „zarezerwowana” albo „sprzedana”, żeby inni klienci
        widzieli, które ryby są już zajęte. Pokazujemy sam obrazek, bez imienia i danych kontaktowych. Jeśli nie chcesz, żeby się pokazywał,
        napisz do nas, a usuniemy go.
      </p>

      <p>
        Po wysłaniu zgłoszenia dostajesz stronę potwierdzenia z numerem, wybranymi rybami i Twoimi danymi kontaktowymi. Jej adres zawiera
        długi, losowy klucz, którego nie da się zgadnąć, a strona nie trafia do wyszukiwarek. Nie udostępniaj tego linku osobom, które nie
        powinny widzieć Twojego zgłoszenia.
      </p>

      <h2>Jak długo</h2>
      <p>
        Zgłoszenia trzymamy do 12 miesięcy od ostatniego kontaktu. Jeśli kupisz rybę, dane potrzebne do rozliczeń przechowujemy przez okres
        wymagany przepisami podatkowymi, zwykle 5 lat od końca roku sprzedaży. Na Twoją prośbę usuwamy zgłoszenie wcześniej, o ile przepisy
        nie każą nam go zachować.
      </p>

      <h2>Kto jeszcze ma dostęp</h2>
      <p>
        Dane widzi tylko sprzedawca. Technicznie przechowują je firmy, które obsługują stronę na nasze zlecenie: hosting strony (Vercel), baza
        danych (Neon), serwer filmików (Bunny.net), i wysyłka e-maili (Resend). Część z nich działa poza Europejskim Obszarem Gospodarczym; wtedy dane są chronione
        standardowymi klauzulami umownymi zatwierdzonymi przez Komisję Europejską. Nie sprzedajemy danych i nie używamy ich do reklam.
      </p>

      <h2>Twoje prawa</h2>
      <p>
        Masz prawo do dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przeniesienia oraz do sprzeciwu.
        Wystarczy napisać na {email}. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).
      </p>

      <h2>Ochrona przed spamem</h2>
      <p>
        Żeby boty nie zasypywały nas fałszywymi zgłoszeniami, liczymy próby wysłania zgłoszenia i logowania z jednego adresu. Zapisujemy przy tym
        tylko skrót (hash) adresu IP, z którego nie da się odczytać samego adresu, i kasujemy go po godzinie (art. 6 ust. 1 lit. f RODO,
        bezpieczeństwo strony).
      </p>

      <h2>Pliki cookies, koszyk i statystyki</h2>
      <p>
        Strona nie używa cookies reklamowych ani śledzących. Zapisujemy w przeglądarce tylko to, co jest potrzebne do jej działania:
      </p>
      <ul>
        <li>koszyk ze stopklatkami wybranych ryb (pamięć przeglądarki IndexedDB, nie wysyłamy go nigdzie, dopóki nie wyślesz zgłoszenia),</li>
        <li>numer i adres strony potwierdzenia Twojego ostatniego zgłoszenia (localStorage), żeby z koszyka dało się do niego wrócić,</li>
        <li>cookie hasła, gdy strona jest jeszcze zamknięta dla odwiedzających, i cookie logowania sprzedawcy do panelu.</li>
      </ul>
      <p>
        Liczymy odwiedziny narzędziem Vercel Web Analytics, które nie używa cookies i nie zapisuje danych na Twoim urządzeniu: widzimy tylko
        zbiorcze liczby, np. ile osób otworzyło stronę, bez danych, po których można rozpoznać konkretną osobę.
      </p>
      <p>
        Przeglądarka pobiera filmiki z serwera Bunny.net, który jak każdy serwer widzi adres IP urządzenia. Mapa Google na stronie Kontakt
        wczytuje się dopiero po kliknięciu „Pokaż mapę”; od tej chwili Google może zapisać swoje cookies według własnej polityki prywatności.
      </p>
    </div>
  );
}
