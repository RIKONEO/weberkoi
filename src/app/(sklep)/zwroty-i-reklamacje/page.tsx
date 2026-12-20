import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { CONTACT } from "@/lib/contact";

export const metadata: Metadata = pageMetadata(
  "Zwroty, reklamacje i zdrowie ryb",
  "Jak zgłosić reklamację ryby koi lub obrazu, kiedy możesz zwrócić zakup, jak przewieźć rybę i przeprowadzić kwarantannę przed wpuszczeniem do stawu.",
  "/zwroty-i-reklamacje",
);

export default function ReturnsPage() {
  const email = <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;
  const phone = <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>;
  return (
    <div className="wrap section flow prose">
      <h1 className="page-title">Zwroty, reklamacje i zdrowie ryb</h1>
      <p>
        Żywa ryba to nie zwykły towar, więc najważniejsze dzieje się przy odbiorze: oglądasz rybę na żywo, zanim zapłacisz. Poniżej opisujemy,
        co robić, gdy coś jest nie tak.
      </p>

      <h2 id="zdrowie">Zdrowie ryb: sprawdź przy odbiorze</h2>
      <ul>
        <li>Przy odbiorze obejrzyj rybę w wodzie: czy pływa sprawnie, ma rozłożone płetwy, czystą skórę bez ran, białego nalotu i odstających łusek.</li>
        <li>Jeśli coś budzi Twoje wątpliwości, powiedz o tym od razu. Nie musisz brać ryby, która Ci nie odpowiada, i nic za nią nie płacisz.</li>
        <li>Rybę pakujemy w worek z tlenem. Wieź ją bez postojów, w cieniu, w temperaturze zbliżonej do wody w stawie.</li>
      </ul>

      <h2>Po przywiezieniu: aklimatyzacja i kwarantanna</h2>
      <ul>
        <li>Połóż zamknięty worek na wodzie na 15–20 minut, żeby temperatura się wyrównała. Potem stopniowo dolewaj do worka wodę ze zbiornika.</li>
        <li>
          Zalecamy kwarantannę: 3–4 tygodnie w osobnym, napowietrzanym zbiorniku, zanim ryba trafi do stawu z innymi rybami. To najprostszy
          sposób, żeby nie przenieść choroby między rybami z różnych źródeł, także od nas do Twoich ryb i odwrotnie.
        </li>
        <li>Pierwszego dnia nie karm ryby. Przez kilka dni po transporcie może być spokojniejsza i trzymać się dna, to normalne.</li>
        <li>Masz pytanie albo coś Cię niepokoi? Zadzwoń: {phone}. Doradzimy.</li>
      </ul>

      <h2>Reklamacje</h2>
      <p>
        Odpowiadamy za to, że ryba lub obraz są zgodne z umową, czyli takie, jak w ofercie i jak ustaliliśmy, na zasadach ustawy o prawach
        konsumenta, przez 2 lata od odbioru. Reklamacja dotyczy wad, które towar miał w chwili odbioru, np. choroby ryby, która już wtedy
        się rozwijała, albo uszkodzenia obrazu.
      </p>
      <ol>
        <li>Zgłoś reklamację jak najszybciej: telefonicznie {phone} albo e-mailem {email}.</li>
        <li>Opisz, co się dzieje, i dołącz zdjęcia albo krótki filmik. Przy rybach napisz też, od kiedy trwają objawy i czy ryba przeszła kwarantannę.</li>
        <li>Odpowiemy w ciągu 14 dni. Możesz żądać wymiany na rybę lub obraz bez wad, a gdy to niemożliwe, obniżenia ceny albo odstąpienia od umowy i zwrotu pieniędzy.</li>
      </ol>

      <h2>Zwroty</h2>
      <p>
        Gdy kupujesz na miejscu przy odbiorze, oglądasz rybę przed zapłatą i nie musisz jej brać, jeśli Ci nie odpowiada. Taka umowa nie jest
        zawarta na odległość, więc ustawowy zwrot w 14 dni jej nie dotyczy. Jeśli płacisz przelewem przed odbiorem, masz 14 dni od odbioru na
        odstąpienie od umowy bez podania przyczyny. Szczegóły i wzór oświadczenia są w <Link href="/regulamin">regulaminie</Link> (punkt 6).
      </p>
    </div>
  );
}
