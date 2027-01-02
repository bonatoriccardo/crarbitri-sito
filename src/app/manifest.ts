import type { MetadataRoute } from "next";

// Rende il sito installabile sul telefono («Aggiungi alla schermata Home»):
// si apre a tutto schermo, con un'icona propria senza stemma FIR.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Comitato Regionale Arbitri Rugby Veneto",
    short_name: "CRA Veneto",
    description: "Notizie, sezioni, contatti e accesso alle app degli arbitri del Veneto",
    lang: "it",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#002060",
    theme_color: "#002060",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
