"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "wk-ostatnie-zgloszenie";
type Saved = { no: number; url: string };

/** Zapamiętuje w przeglądarce ostatnie zgłoszenie, żeby z koszyka dało się wrócić do potwierdzenia. */
export function RememberEnquiry({ no, url }: Saved) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ no, url }));
    } catch {}
  }, [no, url]);
  return null;
}

/** Link „Twoje ostatnie zgłoszenie nr …” w pustym koszyku, jeśli klient coś już wysłał z tej przeglądarki. */
export function LastEnquiryLink() {
  const [saved, setSaved] = useState<Saved | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
      if (v && typeof v.no === "number" && typeof v.url === "string" && v.url.startsWith("/zgloszenie/")) setSaved(v);
    } catch {}
  }, []);
  if (!saved) return null;
  return (
    <p className="small">
      Wysłane zgłoszenie: <Link href={saved.url}>potwierdzenie zgłoszenia nr {saved.no}</Link>
    </p>
  );
}
