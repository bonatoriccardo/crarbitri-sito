export type DesignazioneNazionale = {
  id: string;
  data: string;
  campionato: string;
  partita: string;
  ruolo: string;
  arbitro: string;
  sezione: string;
};

export function nazionaliDellaSettimana(righe: DesignazioneNazionale[], s: { lunedi: string; domenica: string }): DesignazioneNazionale[] {
  return righe.filter((r) => r.data >= s.lunedi && r.data <= s.domenica).sort((a, b) => a.data.localeCompare(b.data));
}

// null = database non raggiungibile. Import al momento dell'uso: i test non caricano next/headers.
export async function nazionali(s: { lunedi: string; domenica: string }): Promise<DesignazioneNazionale[] | null> {
  try {
    const cliente = (await import("@/lib/supabase/server")).clientServer;
    const { data, error } = await (await cliente())
      .from("designazione_nazionale")
      .select("id, data, campionato, partita, ruolo, arbitro, sezione")
      .gte("data", s.lunedi)
      .lte("data", s.domenica);
    return error || !data ? null : nazionaliDellaSettimana(data as DesignazioneNazionale[], s);
  } catch {
    return null;
  }
}
