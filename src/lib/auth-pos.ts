import { NextRequest, NextResponse } from "next/server";

/**
 * Validazione dell'autorizzazione per i terminali di cassa POS e le API operative (Issue #1).
 * Verifica la presenza del token di terminale via header 'x-pos-terminal-token' o 'Authorization: Bearer ...'.
 */
export function validatePosAuthorization(req: NextRequest): {
  authorized: boolean;
  operatorId?: string;
  errorResponse?: NextResponse;
} {
  // Sviluppo locale e siti dimostrativi: accesso amichevole e token di prova ammessi.
  // Sul server di un cliente (produzione vera) NON esiste nessun token scritto nel codice: vale solo il segreto
  // impostato nell'ambiente (POS_TERMINAL_SECRET oppure TAAAAC_TENANT_TOKEN).
  const isDevelopment = process.env.NODE_ENV === "development";
  const isDemo =
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
    process.env.IS_DEMO === "true" ||
    process.env.NEXT_PUBLIC_IS_DEMO === "true" ||
    Boolean(process.env.VERCEL);
  // I valori segnaposto (es. "demo-token-vendoly" nel file .env.production del progetto) non sono mai un segreto valido.
  const eSegnaposto = (v: string) => /^demo-token/i.test(v) || /^pos-cashier-/i.test(v);
  const candidati = [process.env.POS_TERMINAL_SECRET, process.env.TAAAAC_TENANT_TOKEN].map((v) => (v || "").trim());
  const configuredSecret = candidati.find((v) => v.length >= 16 && !eSegnaposto(v)) || "";

  const authHeader = req.headers.get("authorization");
  const terminalToken =
    req.headers.get("x-pos-terminal-token") ||
    (authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null);

  if (terminalToken) {
    if (configuredSecret.length >= 16 && terminalToken === configuredSecret) {
      return { authorized: true, operatorId: "cassa-01" };
    }
    if ((isDevelopment || isDemo) && (terminalToken === "demo-token-vendoly" || terminalToken.startsWith("pos-cashier-"))) {
      return { authorized: true, operatorId: "cassa-01" };
    }
  }

  if (isDevelopment || isDemo) {
    return { authorized: true, operatorId: "cassa-demo" };
  }

  // Token mancante o non valido
  return {
    authorized: false,
    errorResponse: NextResponse.json(
      {
        error:
          "Accesso non autorizzato: token terminale POS non valido o mancante (x-pos-terminal-token)",
      },
      { status: 401 }
    ),
  };
}
