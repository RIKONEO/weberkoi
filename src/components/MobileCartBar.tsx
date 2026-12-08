"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart/CartProvider";
import { plural } from "@/lib/offers";

/**
 * Pasek na dole ekranu telefonu, gdy w koszyku coś jest: klient zawsze widzi, ile wybrał,
 * i jednym kciukiem przechodzi do wysłania zgłoszenia. Na komputerze ukryty (CSS).
 */
export function MobileCartBar() {
  const path = usePathname();
  const { count, ready, items } = useCart();
  const art = items.some((it) => it.kind === "obraz");
  if (!ready || !count || path.startsWith("/koszyk")) return null;
  return (
    <div className="cartbar" role="region" aria-label="Koszyk">
      <span className="cartbar__n">
        <b className="num">{count}</b> {art ? plural(count, "pozycja", "pozycje", "pozycji") : plural(count, "ryba", "ryby", "ryb")} w koszyku
      </span>
      <Link href="/koszyk" className="btn btn--primary">
        Wyślij zgłoszenie <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
