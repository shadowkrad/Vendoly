import { leggiChiaviLocali, scriviChiaveLocale } from "@/lib/kv-locale";

/**
 * Quali email automatiche partono verso i clienti (come per le notifiche Telegram).
 * Tutto attivo di default; chi non le vuole le spegne in Impostazioni → Notifiche → Email.
 */
export const TIPI_EMAIL = [
  { key: "confermaOrdine", titolo: "Conferma dell'ordine", desc: "Subito dopo che un cliente fa un ordine nel negozio." },
] as const;

export type ChiaveEmail = (typeof TIPI_EMAIL)[number]["key"];
export type PreferenzeEmail = Record<ChiaveEmail, boolean>;

export const PREFERENZE_EMAIL_DEFAULT: PreferenzeEmail = {
  confermaOrdine: true,
};

const CHIAVE = "email_notifiche_prefs";

export async function leggiPreferenzeEmail(): Promise<PreferenzeEmail> {
  try {
    const riga = (await leggiChiaviLocali([CHIAVE]))[CHIAVE];
    if (!riga) return { ...PREFERENZE_EMAIL_DEFAULT };
    const salvate = JSON.parse(riga);
    const out = { ...PREFERENZE_EMAIL_DEFAULT };
    for (const t of TIPI_EMAIL) if (typeof salvate?.[t.key] === "boolean") out[t.key] = salvate[t.key];
    return out;
  } catch {
    return { ...PREFERENZE_EMAIL_DEFAULT };
  }
}

export async function salvaPreferenzeEmail(nuove: Record<string, unknown>): Promise<PreferenzeEmail> {
  const attuali = await leggiPreferenzeEmail();
  for (const t of TIPI_EMAIL) if (typeof nuove[t.key] === "boolean") attuali[t.key] = nuove[t.key] as boolean;
  const value = JSON.stringify(attuali);
  await scriviChiaveLocale(CHIAVE, value);
  return attuali;
}

export async function emailAttiva(tipo: ChiaveEmail): Promise<boolean> {
  return (await leggiPreferenzeEmail())[tipo];
}
