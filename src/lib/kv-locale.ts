import { prisma } from "@/lib/db";

// Piccolo archivio chiave/valore nel database dell'attività (la tabella si crea da sola alla prima volta)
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

export async function leggiChiaviLocali(chiavi: string[]): Promise<Record<string, string>> {
  await assicuraTabella();
  const segnaposto = chiavi.map(() => "?").join(",");
  const righe = await prisma.$queryRawUnsafe<Array<{ key: string; value: string }>>(
    `SELECT "key", "value" FROM "LocalSetting" WHERE "key" IN (${segnaposto})`,
    ...chiavi
  );
  const out: Record<string, string> = {};
  for (const r of righe) out[r.key] = r.value;
  return out;
}

export async function scriviChiaveLocale(key: string, value: string): Promise<void> {
  await assicuraTabella();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "LocalSetting" ("key", "value", "updatedAt") VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT("key") DO UPDATE SET "value" = excluded."value", "updatedAt" = CURRENT_TIMESTAMP`,
    key,
    value
  );
}
