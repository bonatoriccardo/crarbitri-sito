import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/800-italic.css";
import "./globals.css";
import { Testata } from "@/componenti/testata";
import { PiePagina } from "@/componenti/pie-pagina";
import { Statistiche } from "@/componenti/statistiche";

export const metadata: Metadata = {
  metadataBase: process.env.SITO_URL ? new URL(process.env.SITO_URL) : undefined,
  title: { default: "Comitato Regionale Arbitri Rugby Veneto", template: "%s · Arbitri Rugby Veneto" },
  description: "Il Comitato Regionale Arbitri Rugby Veneto: notizie, attività, sezioni e contatti.",
  // Anteprima quando si condivide un link (WhatsApp, Facebook...); l'immagine è opengraph-image.tsx.
  openGraph: { siteName: "Comitato Regionale Arbitri Rugby Veneto", locale: "it_IT", type: "website" },
  // iPhone: nome sotto l'icona quando si aggiunge alla schermata Home.
  appleWebApp: { capable: true, title: "CRA Veneto" },
};

export const viewport: Viewport = { themeColor: "#002060" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  // Pagine sempre dinamiche: il contrassegno della politica dei contenuti
  // (proxy.ts) cambia a ogni richiesta e Next lo applica solo così.
  await connection();
  return (
    <html lang="it">
      <body className="flex min-h-screen flex-col">
        <Testata />
        {children}
        <PiePagina />
        <Statistiche />
      </body>
    </html>
  );
}
