import { DIMENSIONI, immagineAnteprima } from "@/lib/anteprima";

export const alt = "Comitato Regionale Arbitri Rugby Veneto";
export const size = DIMENSIONI;
export const contentType = "image/png";

export default function Image() {
  return immagineAnteprima();
}
