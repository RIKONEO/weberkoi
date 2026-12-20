import type { Offer } from "@/lib/offers";
import { available, groupSize, thumbPath } from "@/lib/offers";

/**
 * Filmik oferty. Dopóki oferta nie ma wgranego filmiku, pokazujemy miniaturę (klatkę z mapy
 * ryb albo rysunek koi) z etykietą „Filmik wkrótce”.
 *
 * Oszczędzamy transfer z Bunny Stream (płacimy za każdy pobrany MB):
 * - na kafelkach (strona główna, katalog, odmiany) jest tylko miniatura, bez <video>,
 *   więc samo przeglądanie listy nie pobiera ani kawałka filmiku;
 * - na stronie oferty filmik nie wczytuje się sam (preload="none"), tylko gdy klient
 *   naciśnie „odtwórz” albo „Zrób stopklatkę”.
 */
export function OfferVideo({
  offer,
  controls = false,
  videoRef,
  crossOrigin,
  onError,
}: {
  offer: Offer;
  controls?: boolean;
  /** Na stronie oferty: dostęp do odtwarzacza, żeby zrobić stopklatkę. */
  videoRef?: React.Ref<HTMLVideoElement>;
  crossOrigin?: "anonymous";
  onError?: () => void;
}) {
  const left = available(offer);
  // Kafelek bez przycisków: sama miniatura, filmik zobaczy się dopiero na stronie oferty.
  const still = !controls;
  const thumb = thumbPath(offer);
  return (
    <div className="video" data-variety={offer.variety}>
      {still || !offer.videoUrl ? (
        // Miniatura idzie przez nasz serwer (/miniatura/<id>): poster z Bunny, a bez niego klatka
        // z mapy ryb albo rysunek koi, więc kafelek nigdy nie jest pustym ciemnym prostokątem.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt={`Ryby z oferty: ${offer.title}`} loading={still ? "lazy" : "eager"} decoding="async" />
      ) : (
        <video
          ref={videoRef}
          src={offer.videoUrl}
          crossOrigin={crossOrigin}
          onError={onError}
          poster={thumb}
          controls={controls}
          // Filmiki w sklepie są zawsze bez dźwięku. Przycisk głośności jest ukryty w CSS,
          // a gdyby ktoś mimo to włączył dźwięk (np. skrótem lub menu), od razu go wyciszamy.
          muted
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          // Tylko na stronie oferty (komponent kliencki). Na stronie głównej i w katalogu ten
          // komponent renderuje serwer, a tam nie wolno przekazywać funkcji do <video>.
          onVolumeChange={controls ? keepMuted : undefined}
          playsInline
          preload="none"
        />
      )}
      {/* Przy odtwarzaczu z przyciskami etykieta zasłaniałaby pasek przewijania. */}
      {!(controls && offer.videoUrl) && (
        <span className="video__tag video__tag--play">
          {offer.videoUrl ? <><PlayIcon /> Filmik{offer.videoLength ? ` · ${offer.videoLength}` : ""}</> : "Filmik wkrótce"}
        </span>
      )}
      <span className="video__tag video__tag--count num">
        {left} z {groupSize(offer)} dostępnych
      </span>
    </div>
  );
}

function keepMuted(e: React.SyntheticEvent<HTMLVideoElement>) {
  if (!e.currentTarget.muted) e.currentTarget.muted = true;
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <path d="M2.5 1.5v9l8-4.5z" fill="currentColor" />
    </svg>
  );
}
