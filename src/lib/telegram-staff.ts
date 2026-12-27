import { prisma } from "@/lib/db";
import { prossimoCompleanno } from "@/lib/compleanni";
import { risolviStatoGiornoVendoly, getProssimeFestivitaVendoly } from "@/lib/festivita-italiane";

/**
 * Avvisi Telegram allo staff (1.3.3).
 * L'invio passa SEMPRE da Taaaac Core (hub centralizzato): il gestionale non conosce token né chat ID,
 * la configurazione si gestisce dal portale Taaaac. Le scelte su quali avvisi ricevere stanno qui, nel database dell'attività.
 */

export const EVENTI_TELEGRAM = [
  {
    "key": "ordini",
    "titolo": "Nuovi ordini",
    "desc": "Avvisa subito il gruppo staff quando arriva un nuovo ordine dalla vetrina o dai canali."
  },
  {
    "key": "compleanni",
    "titolo": "Compleanni in arrivo",
    "desc": "Un solo avviso per cliente, quando mancano 7 giorni al compleanno."
  },
  {
    "key": "festivita",
    "titolo": "Festività da configurare",
    "desc": "Avvisa quando sta arrivando una festività per cui non hai ancora scelto se restare aperti o chiusi."
  },
  {
    "key": "buoniPremi",
    "titolo": "Buoni e premi usati",
    "desc": "Avvisa quando in cassa viene riscattato un premio fedeltà o usato un buono regalo."
  }
] as const;

export type ChiaveAvvisoTelegram = (typeof EVENTI_TELEGRAM)[number]["key"];
export type TelegramNotifichePrefs = Record<ChiaveAvvisoTelegram, boolean>;

export const DEFAULT_TELEGRAM_PREFS = Object.fromEntries(EVENTI_TELEGRAM.map((e) => [e.key, true])) as TelegramNotifichePrefs;

const PREFS_KEY = "telegram_notifiche_prefs";
const COMPLEANNI_LAST_DAY_KEY = "telegram_compleanni_ultimo_giorno";
const MESI_BREVI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/** Protegge i simboli speciali (&, <, >) dei testi inseriti dai clienti: Telegram in modalità HTML altrimenti rifiuta l'avviso. */
function esc(v: string | number | null | undefined): string {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// --- Piccolo archivio chiave/valore nel database dell'attività (la tabella si crea da sola alla prima volta) ---
let tabellaPronta: Promise<void> | null = null;
function assicuraTabella(): Promise<void> {
  if (!tabellaPronta) {
    tabellaPronta = prisma
      .$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "LocalSetting" ("key" TEXT NOT NULL PRIMARY KEY, "value" TEXT NOT NULL, "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`
      )
      .then(() => undefined)
      .catch((e) => {
        tabellaPronta = null;
        throw e;
      });
  }
  return tabellaPronta;
}

async function leggiChiave(key: string): Promise<string | null> {
  await assicuraTabella();
  const righe = await prisma.$queryRawUnsafe<Array<{ value: string }>>(`SELECT "value" FROM "LocalSetting" WHERE "key" = ?`, key);
  return righe[0]?.value ?? null;
}

async function scriviChiave(key: string, value: string): Promise<void> {
  await assicuraTabella();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "LocalSetting" ("key", "value", "updatedAt") VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT("key") DO UPDATE SET "value" = excluded."value", "updatedAt" = CURRENT_TIMESTAMP`,
    key,
    value
  );
}

/** Prenota la giornata: vero solo per chi riesce a scrivere il giorno di oggi per primo (due chiamate insieme non mandano due messaggi). */
async function prenotaGiorno(key: string, oggi: string): Promise<boolean> {
  await assicuraTabella();
  const aggiornate = await prisma.$executeRawUnsafe(
    `UPDATE "LocalSetting" SET "value" = ?, "updatedAt" = CURRENT_TIMESTAMP WHERE "key" = ? AND "value" <> ?`,
    oggi,
    key,
    oggi
  );
  if (aggiornate === 1) return true;
  const inserite = await prisma.$executeRawUnsafe(
    `INSERT INTO "LocalSetting" ("key", "value") VALUES (?, ?) ON CONFLICT("key") DO NOTHING`,
    key,
    oggi
  );
  return inserite === 1;
}

export async function leggiPreferenzeTelegram(): Promise<TelegramNotifichePrefs> {
  try {
    const raw = await leggiChiave(PREFS_KEY);
    if (!raw) return { ...DEFAULT_TELEGRAM_PREFS };
    const parsed = JSON.parse(raw);
    const out = { ...DEFAULT_TELEGRAM_PREFS };
    for (const e of EVENTI_TELEGRAM) out[e.key] = parsed?.[e.key] !== false;
    return out;
  } catch {
    return { ...DEFAULT_TELEGRAM_PREFS };
  }
}

export async function salvaPreferenzeTelegram(nuove: Partial<Record<string, unknown>>): Promise<TelegramNotifichePrefs> {
  const attuali = await leggiPreferenzeTelegram();
  for (const e of EVENTI_TELEGRAM) {
    if (typeof nuove[e.key] === "boolean") attuali[e.key] = nuove[e.key] as boolean;
  }
  await scriviChiave(PREFS_KEY, JSON.stringify(attuali));
  return attuali;
}

/** Chiede al Core di inviare un messaggio (HTML) al gruppo Telegram dello staff del locale. */
export async function sendStaffTelegramMessage(htmlText: string): Promise<{ ok: boolean; error?: string }> {
  // La demo online (Vercel) non ha un canale Telegram vero: niente richieste al Core
  if (process.env.VERCEL) return { ok: true };

  const coreUrls = [process.env.TAAAAC_INTERNAL_URL || "http://taaaac-core:3000", process.env.TAAAAC_CORE_URL || "https://taaaac.eu"];

  const targetDomain =
    process.env.TAAAAC_TENANT_DOMAIN ||
    (typeof process.env.NEXT_PUBLIC_APP_URL === "string" && process.env.NEXT_PUBLIC_APP_URL.includes("taaaac.eu")
      ? new URL(process.env.NEXT_PUBLIC_APP_URL).hostname
      : "vendoly.taaaac.eu");

  let lastError = "Impossibile contattare Taaaac Communication Hub";

  for (const baseUrl of coreUrls) {
    try {
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/internal/telegram/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-taaaac-key": process.env.TAAAAC_INTERNAL_KEY || "" },
        body: JSON.stringify({ tenantDomain: targetDomain, kind: "STAFF", text: htmlText }),
        signal: AbortSignal.timeout(6000),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) return { ok: true };
      lastError = data.error || `HTTP ${res.status}`;
      // Errore applicativo del Core (es. canale non attivo): inutile riprovare sull'altro indirizzo
      if (res.status !== 502 && res.status !== 503 && res.status !== 504) break;
    } catch (err: any) {
      lastError = err.message || "Errore connessione Core";
    }
  }

  console.warn("[Telegram Staff] Invio tramite Core non riuscito:", lastError);
  return { ok: false, error: lastError };
}

/**
 * Avviso generico allo staff: titolo in grassetto e un elenco di righe «etichetta: valore».
 * Se l'interruttore di quel tipo è spento nelle impostazioni non parte nulla. Non blocca mai chi lo chiama.
 */
export async function notifyStaffEvento(params: {
  tipo: ChiaveAvvisoTelegram;
  icona: string;
  titolo: string;
  righe: Array<{ icona: string; etichetta: string; valore?: string | number | null }>;
}): Promise<void> {
  try {
    const prefs = await leggiPreferenzeTelegram();
    if (!prefs[params.tipo]) return;
    const corpo = params.righe
      .filter((r) => r.valore !== undefined && r.valore !== null && String(r.valore).trim() !== "")
      .map((r) => `${r.icona} <b>${esc(r.etichetta)}:</b> ${esc(r.valore)}`)
      .join("\n");
    await sendStaffTelegramMessage(`${params.icona} <b>${esc(params.titolo)}</b>${corpo ? "\n" + corpo : ""}`);
  } catch (err) {
    console.error("[Telegram Staff] Errore avviso:", err);
  }
}

/** Avviso per un premio fedeltà riscattato o un buono usato in cassa. */
export async function notifyStaffVoucherOrReward(params: {
  tipo: "PREMIO" | "BUONO";
  titolo: string;
  dettaglio: string;
  clienteNome?: string | null;
}): Promise<void> {
  try {
    const prefs = await leggiPreferenzeTelegram();
    if (!prefs.buoniPremi) return;
    const icona = params.tipo === "PREMIO" ? "🏆" : "🎁";
    const clienteLine = params.clienteNome ? `\n👤 <b>Cliente:</b> ${esc(params.clienteNome)}` : "";
    await sendStaffTelegramMessage(`${icona} <b>${esc(params.titolo)}</b>${clienteLine}\n📋 ${esc(params.dettaglio)}`);
  } catch (err) {
    console.error("[Telegram Staff] Errore notifica buono/premio:", err);
  }
}

/** Data e ora di adesso in Italia (il server può avere un altro fuso): giorno "YYYY-MM-DD" e minuti dall'inizio della giornata. */
function adessoInItalia(): { giorno: string; minuti: number } {
  const parti = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Rome",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const v = (t: string) => parti.find((x) => x.type === t)?.value || "00";
  return { giorno: `${v("year")}-${v("month")}-${v("day")}`, minuti: (Number(v("hour")) % 24) * 60 + Number(v("minute")) };
}

function inMinuti(hhmm?: string | null): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

let ultimoTentativoCompleanni = 0;

/**
 * Avviso su Telegram dei compleanni in arrivo: UNA sola notifica per cliente, quando mancano 7 giorni, mandata
 * all'orario di apertura del locale (orari, ferie ed aperture speciali comprese).
 * Chi lo chiama (pianificatore del server) può farlo quando vuole: prima dell'apertura, a locale chiuso
 * o a riepilogo già mandato non succede nulla. Il giorno viene "prenotato" prima dell'invio;
 * se l'invio fallisce si riprova dopo qualche minuto.
 */
export async function notifyStaffUpcomingBirthdays(): Promise<void> {
  try {
    const prefs = await leggiPreferenzeTelegram();
    if (!prefs.compleanni) return;

    const { giorno: oggiStr, minuti } = adessoInItalia();
    const ultimo = await leggiChiave(COMPLEANNI_LAST_DAY_KEY);
    if (ultimo === oggiStr) return;

    // Orario di apertura di oggi: a locale chiuso non si manda nulla
    const stato = await risolviStatoGiornoVendoly(oggiStr);
    if (!stato.isLavorativo) return;
    const apertura = inMinuti(stato.oraInizio);
    if (apertura === null || minuti < apertura) return;
    const chiusura = inMinuti(stato.oraFine);
    if (chiusura !== null && chiusura > apertura && minuti >= chiusura) return;

    // Dopo un invio non riuscito si aspetta qualche minuto prima di riprovare
    if (Date.now() - ultimoTentativoCompleanni < 10 * 60 * 1000) return;

    if (!(await prenotaGiorno(COMPLEANNI_LAST_DAY_KEY, oggiStr))) return;
    const sblocca = async () => {
      await scriviChiave(COMPLEANNI_LAST_DAY_KEY, ultimo ?? "").catch(() => null);
    };

    const clienti = await prisma.customer.findMany({
      where: { birthDate: { not: null }, NOT: { phone: { startsWith: "CANCELLATO" } } },
      select: { firstName: true, lastName: true, phone: true, birthDate: true },
    });
    const elenco = clienti.map((c) => ({ nome: `${c.firstName} ${c.lastName || ""}`.trim(), tel: c.phone, nascita: c.birthDate }));

    // "Oggi" secondo l'orario italiano (le componenti locali coincidono con quelle di Roma)
    const [ay, am, ad] = oggiStr.split("-").map(Number);
    const oggi = new Date(ay, am - 1, ad);
    const msGiorno = 86400000;

    const prossimi = elenco
      .map((c) => {
        if (!c.nascita) return null;
        const pross = prossimoCompleanno(c.nascita, oggi);
        const giorni = Math.round((pross.getTime() - oggi.getTime()) / msGiorno);
        if (giorni < 0 || giorni > 7) return null;
        const giornoMese = `${pross.getDate()} ${MESI_BREVI[pross.getMonth()]}`;
        const quando = giorni === 0 ? "OGGI" : giorni === 1 ? "domani" : `tra ${giorni} giorni`;
        return { giorni, chiave: `telegram_compleanno_${c.tel || c.nome}_${pross.getFullYear()}`, line: `  • <b>${esc(c.nome)}</b> — ${quando} (${giornoMese})${c.tel ? ` · ${esc(c.tel)}` : ""}` };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.giorni - b.giorni);

    // Un solo avviso per compleanno: quando mancano 7 giorni (o meno, se il gestionale non era acceso prima).
    // I clienti già avvisati quest'anno non vengono riproposti nei giorni seguenti.
    const daAvvisare: typeof prossimi = [];
    for (const p of prossimi.slice(0, 12)) {
      if (!(await leggiChiave(p.chiave))) daAvvisare.push(p);
    }

    // Niente di nuovo da segnalare: la giornata resta chiusa, nessun messaggio
    if (daAvvisare.length === 0) return;

    const msg = `🎂 <b>COMPLEANNO IN ARRIVO</b>\n\n${daAvvisare.map((p) => p.line).join("\n")}\n\n👉 Apri il gestionale per inviare gli auguri o il Buono Compleanno.`;
    const sent = await sendStaffTelegramMessage(msg);
    if (!sent.ok) {
      ultimoTentativoCompleanni = Date.now();
      await sblocca();
      return;
    }
    // Avviso partito: questi compleanni non vengono più ripetuti
    for (const p of daAvvisare) {
      await scriviChiave(p.chiave, "inviato").catch(() => null);
    }
  } catch (err) {
    console.error("[Telegram Staff] Errore notifica compleanni:", err);
  }
}

let ultimoTentativoFestivita = 0;

/**
 * Avviso su Telegram quando sta arrivando una festività (prossimi 7 giorni) per cui non è ancora stato scelto
 * se restare aperti o chiusi. Ogni festività viene segnalata UNA volta sola, dalle 8 del mattino in poi.
 */
export async function notifyStaffFestivitaDaConfigurare(): Promise<void> {
  try {
    const prefs = await leggiPreferenzeTelegram();
    if (!prefs.festivita) return;
    if (adessoInItalia().minuti < 8 * 60) return;
    if (Date.now() - ultimoTentativoFestivita < 10 * 60 * 1000) return;

    const prossime = (await getProssimeFestivitaVendoly(7)).filter((f) => !f.haEccezione && f.giorniMancanti >= 0);
    if (prossime.length === 0) return;

    // Ogni festività si "prenota" prima dell'invio: chi non riesce a prenotarla l'ha già mandata qualcun altro
    const nuove: typeof prossime = [];
    for (const f of prossime) {
      if (await prenotaGiorno(`telegram_festivita_${f.data}`, "inviato")) nuove.push(f);
    }
    if (nuove.length === 0) return;

    const righe = nuove.map((f) => {
      const quando = f.giorniMancanti === 0 ? "OGGI" : f.giorniMancanti === 1 ? "domani" : `tra ${f.giorniMancanti} giorni`;
      return `  • <b>${esc(f.nome)}</b> — ${esc(f.dataFormattata)} (${quando})`;
    });
    const msg = `🗓️ <b>FESTIVITÀ IN ARRIVO DA CONFIGURARE</b>\n\n${righe.join("\n")}\n\n👉 Apri Orari › Festività per scegliere se restare aperti o chiusi e con quale orario.`;

    const sent = await sendStaffTelegramMessage(msg);
    if (!sent.ok) {
      ultimoTentativoFestivita = Date.now();
      for (const f of nuove) {
        await prisma.$executeRawUnsafe(`DELETE FROM "LocalSetting" WHERE "key" = ?`, `telegram_festivita_${f.data}`).catch(() => null);
      }
    }
  } catch (err) {
    console.error("[Telegram Staff] Errore avviso festività:", err);
  }
}
