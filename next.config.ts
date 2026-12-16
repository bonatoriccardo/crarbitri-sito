import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Il vecchio indirizzo crarbitri-sito.vercel.app rimanda al nuovo (le pagine; /api resta per i lavori pianificati).
  // Temporaneo (307) e non permanente: si può togliere senza che i browser lo ricordino.
  async redirects() {
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "crarbitri-sito.vercel.app" }],
        destination: "https://crarbitrirugbyveneto.eu/:path",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // Il sito non usa fotocamera, microfono né posizione: nessuna pagina può chiederli.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
