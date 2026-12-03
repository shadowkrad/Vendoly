import AddonModuleGuard from "@/components/dashboard/AddonModuleGuard";
import { TAAAAC_ADDONS } from "@/lib/taaaac-client";
import StudioGrafico, { type PresetCampagna } from "@/components/marketing/StudioGrafico";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

const PRESETS: PresetCampagna[] = [
  { id: "collezione", nome: "Nuovi Arrivi", kicker: "✦ NUOVA COLLEZIONE ✦", titolo: "Nuovi Arrivi in Negozio", sottotitolo: "Capi e pezzi selezionati appena arrivati in vetrina e online.", badge: "Scopri Ora", temaAI: "stylish boutique retail fashion display warm editorial lighting" },
  { id: "saldi", nome: "Weekend Sconti", kicker: "✦ OFFERTA DEL WEEKEND ✦", titolo: "Weekend Promo Speciale", sottotitolo: "Sconto immediato su tutta la selezione stagionale in negozio.", badge: "Sconto -20%", temaAI: "minimalist luxury retail store shopping bags and warm light" },
  { id: "flash", nome: "Pezzi Unici / Outlet", kicker: "✦ ULTIMI PEZZI ✦", titolo: "Occasioni Imperdibili", sottotitolo: "Ultime taglie e pezzi unici a prezzo speciale fino a esaurimento.", badge: "Fino a -40%", temaAI: "curated vintage and modern clothing rack in boutique" },
  { id: "gift", nome: "Buono Regalo Store", kicker: "✦ IDEA REGALO ✦", titolo: "Regala uno Shopping", sottotitolo: "Gift card digitale o stampabile valida su tutto il catalogo.", badge: "Gift Card", temaAI: "elegant wrapped gift box with silk ribbon on marble counter" },
];

export default function VendolyStudioGraficoPage() {
  return (
    <AddonModuleGuard
      addonId={TAAAAC_ADDONS.MARKETING_1CLICK}
      title="Studio Grafico AI per il Negozio"
      description="Crea locandine, post social e storie per saldi e nuovi arrivi con il tuo logo, il QR del catalogo e sfondi fotografici."
      icon="🎨"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-emerald-600" />
              Studio Grafico AI
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Descrivi la promozione o i nuovi arrivi, genera locandina e foto con AI e condividila su WhatsApp, Instagram o in vetrina.
            </p>
          </div>
          <a
            href="/dashboard/marketing"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition"
          >
            ← Torna alla Cabina Marketing
          </a>
        </div>
        <StudioGrafico settore="retail" presets={PRESETS} />
      </div>
    </AddonModuleGuard>
  );
}
