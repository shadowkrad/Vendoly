// Dove ogni gestionale tiene la configurazione "showcase" (qui anche le scelte grafiche `cartaGraficaV2`).
// QUESTO È L'UNICO FILE DEL MOTORE CHE CAMBIA DA UN MODULO ALL'ALTRO: non viene copiato da sync-carta.mjs.
import { prisma, ensureDatabase } from "@/lib/db";

/** Configurazione grezza + colore di riferimento dell'attività (serve se l'esercente non ne ha scelto uno). */
export async function leggiShowcase(): Promise<{ raw: Record<string, any>; coloreAccento: string }> {
  await ensureDatabase();
  const cache = await prisma.tenantLocalCache.findUnique({ where: { id: "singleton" } });
  let raw: Record<string, any> = {};
  try {
    if (cache?.showcaseConfig) raw = typeof cache.showcaseConfig === "string" ? JSON.parse(cache.showcaseConfig) : cache.showcaseConfig;
  } catch {
    raw = {};
  }
  return { raw, coloreAccento: cache?.accentColor || "#059669" };
}

export async function scriviShowcase(raw: Record<string, any>): Promise<void> {
  await prisma.tenantLocalCache.upsert({
    where: { id: "singleton" },
    update: { showcaseConfig: JSON.stringify(raw) },
    create: { id: "singleton", domain: process.env.TAAAAC_TENANT_DOMAIN || "localhost", showcaseConfig: JSON.stringify(raw) },
  });
}
