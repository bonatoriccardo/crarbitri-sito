import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Immagine 1200×630 per l'anteprima dei link: WhatsApp la mostra grande solo se è larga.
export const DIMENSIONI = { width: 1200, height: 630 };

export async function immagineAnteprima(app?: string) {
  const [stemma, titoli] = await Promise.all([
    readFile(join(process.cwd(), "public/stemma-fir.svg")),
    readFile(join(process.cwd(), "node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff")),
  ]);
  return new ImageResponse(
    (
      // Tutto al centro: se WhatsApp ritaglia l'immagine a quadrato, stemma e nome restano.
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#002060", fontFamily: "Barlow Condensed", color: "white", textTransform: "uppercase", lineHeight: 1, borderBottom: "16px solid #9f8946" }}>
        <img src={`data:image/svg+xml;base64,${stemma.toString("base64")}`} width={app ? 244 : 262} height={app ? 280 : 300} alt="" />
        {app ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 120, color: "#c9b679", marginTop: 20 }}>{app}</div>
            <div style={{ fontSize: 44, opacity: 0.85, marginTop: 8 }}>Comitato Regionale Arbitri Rugby Veneto</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 52, opacity: 0.85, marginTop: 28 }}>Comitato Regionale Arbitri</div>
            <div style={{ fontSize: 96, marginTop: 6 }}>Rugby Veneto</div>
          </div>
        )}
      </div>
    ),
    { ...DIMENSIONI, fonts: [{ name: "Barlow Condensed", data: titoli, weight: 800, style: "normal" }] },
  );
}
