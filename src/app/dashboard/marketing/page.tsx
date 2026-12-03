import AddonModuleGuard from "@/components/dashboard/AddonModuleGuard";
import MarketingHub from "@/components/marketing/MarketingHub";
import { TAAAAC_ADDONS } from "@/lib/taaaac-client";

export const dynamic = "force-dynamic";

export default function VendolyMarketingPage() {
  return (
    <AddonModuleGuard
      addonId={TAAAAC_ADDONS.MARKETING_1CLICK}
      title="Marketing, Compleanni, Visite & Studio Grafico AI"
      description="Monitora le visite del catalogo, invia auguri di compleanno con buono regalo, premia i clienti fedeli e crea locandine AI."
      icon="📣"
    >
      <MarketingHub settore="retail" />
    </AddonModuleGuard>
  );
}
