import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fonty i logo do obrazków podglądu linków czytamy z dysku, więc trzeba je dołączyć do funkcji na Vercelu.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/assets/og/**/*"],
    "/oferta/[id]/opengraph-image*": ["./src/assets/og/**/*"],
  },
  // Nagłówki bezpieczeństwa dla całej strony:
  // - nikt nie może osadzić sklepu ani panelu w ramce na obcej stronie (ochrona przed „clickjackingiem”),
  // - przeglądarka nie zgaduje typu plików, nie wczyta wtyczek ani obcego <base>,
  // - strona nie prosi o kamerę, mikrofon ani lokalizację.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  // Dawna strona „Wysyłka i odbiór”; sklep nie wysyła ryb, tylko zaprasza po odbiór.
  async redirects() {
    return [
      { source: "/wysylka-i-odbior", destination: "/odbior", permanent: true },
      // Dział obrazów nazywał się wcześniej „Koi Light Art”.
      { source: "/koi-light-art", destination: "/koi-art", permanent: true },
      { source: "/koi-light-art/:id", destination: "/koi-art/:id", permanent: true },
      { source: "/admin/light-art/:path*", destination: "/admin/koi-art/:path*", permanent: false },
    ];
  },
};

export default nextConfig;
