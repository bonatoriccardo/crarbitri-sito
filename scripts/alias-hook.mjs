import { pathToFileURL } from "node:url";
import path from "node:path";

/**
 * Traduce i percorsi abbreviati "@/..." usati nel progetto.
 *
 * Next li risolve da sé grazie al tsconfig; Node no. Serve solo agli script
 * eseguiti fuori dall'applicazione, non al codice in produzione.
 */
const RADICE = path.resolve(import.meta.dirname, "..", "src");

export async function resolve(specificatore, contesto, successivo) {
  if (specificatore.startsWith("@/")) {
    const senzaPrefisso = specificatore.slice(2);
    for (const suffisso of ["", ".ts", ".tsx", "/index.ts"]) {
      const candidato = path.join(RADICE, senzaPrefisso + suffisso);
      try {
        return await successivo(pathToFileURL(candidato).href, contesto);
      } catch {
        // si prova l'estensione successiva
      }
    }
  }
  return successivo(specificatore, contesto);
}
