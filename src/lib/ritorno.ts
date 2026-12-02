/**
 * Dove rimandare chi ha appena fatto l'accesso.
 *
 * Il ritorno arriva dall'indirizzo, quindi chiunque può scriverlo: ammesso
 * solo https sul dominio del sito o un suo sottodominio, altrimenti si torna
 * alla pagina «le mie app». Senza questo filtro il nostro accesso servirebbe a mandare le
 * persone su siti altrui con un link che sembra nostro.
 */
export function ritornoSicuro(valore: string | null, sitoUrl: string): string {
  const radice = new URL(sitoUrl);
  const casa = `${radice.origin}/area`;
  if (!valore) return casa;
  try {
    const url = new URL(valore);
    const dominio = radice.hostname;
    const nostro = url.hostname === dominio || url.hostname.endsWith(`.${dominio}`);
    return url.protocol === "https:" && nostro ? url.href : casa;
  } catch {
    return casa;
  }
}
