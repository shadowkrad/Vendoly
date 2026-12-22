import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { EVENTI_TELEGRAM, leggiPreferenzeTelegram, salvaPreferenzeTelegram } from "@/lib/telegram-staff";

export const dynamic = "force-dynamic";

/** Scelta degli avvisi Telegram da ricevere (1.3.3): le preferenze stanno nel database dell'attività. Solo il titolare. */
export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  return NextResponse.json({ prefs: await leggiPreferenzeTelegram(), eventi: EVENTI_TELEGRAM });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  try {
    const body = await req.json();
    const prefs = await salvaPreferenzeTelegram(body?.prefs ?? {});
    return NextResponse.json({ success: true, prefs });
  } catch {
    return NextResponse.json({ error: "Impossibile salvare" }, { status: 500 });
  }
}
