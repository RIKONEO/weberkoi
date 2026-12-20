"use client";

import { useState } from "react";

/**
 * Mapa dojazdu. Mapa Google wczytuje się dopiero po kliknięciu, bo Google zapisuje swoje cookies:
 * bez kliknięcia strona nie łączy się z Google i nie potrzebuje banera cookies.
 */
export function ContactMap({ address, mapUrl, directionsUrl }: { address: string; mapUrl: string; directionsUrl: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="contact-map">
      {show ? (
        <iframe
          title={`Mapa: ${address}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=14&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="contact-map__ph">
          <b>{address}</b>
          <button type="button" className="btn" onClick={() => setShow(true)}>Pokaż mapę</button>
          <span className="small muted">Mapa Google wczyta się po kliknięciu (Google może zapisać swoje cookies).</span>
        </div>
      )}
      <div className="row">
        <a className="btn btn--primary" href={directionsUrl} target="_blank" rel="noreferrer">Wyznacz trasę ↗</a>
        <a className="btn" href={mapUrl} target="_blank" rel="noreferrer">Otwórz w Mapach Google ↗</a>
      </div>
    </div>
  );
}
