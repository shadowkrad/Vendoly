"use client";

import SidebarGruppi, { ElementoMenu } from "@/components/dashboard/SidebarGruppi";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NotificationBell from "@/components/dashboard/NotificationBell";
import { TaaaacLogo } from "@/components/common/TaaaacLogo";
import { useTenantConfig } from "@/components/providers/TenantConfigProvider";
import { TAAAAC_ADDONS } from "@/lib/taaaac-client";
import SidebarPwaInstall from "@/components/dashboard/SidebarPwaInstall";
import {
  LayoutDashboard,
  Package,
  Truck,
  Globe,
  Zap,
  Store,
  Users,
  Settings,
  Clock,
  Gift,
  Award,
  Share2,
  Star,
  ExternalLink,
  ChevronRight,
  Palette,
  Images,
} from "lucide-react";

const baseNavLinks = [
  { href: "/dashboard", label: "Panoramica", icon: LayoutDashboard },
  { href: "/dashboard/prodotti", label: "Prodotti", icon: Package },
  { href: "/dashboard/ordini", label: "Ordini", icon: Truck },
  { href: "/dashboard/canali", label: "Dove vendi online", icon: Globe },
  { href: "/dashboard/cassa", label: "Cassa veloce", icon: Zap },
  { href: "/dashboard/clienti", label: "Clienti", icon: Users },
];

const vocePer = (href: string) => baseNavLinks.find((l) => l.href === href)!;

// Le voci proprie del modulo sono raccolte in gruppi apribili: il menu mostra meno cose insieme
const baseNavVoci: ElementoMenu[] = [
  vocePer("/dashboard"),
  vocePer("/dashboard/prodotti"),
  { gruppo: "Vendite", icona: vocePer("/dashboard/ordini").icon, voci: [vocePer("/dashboard/ordini"), vocePer("/dashboard/cassa"), vocePer("/dashboard/canali")] },
  vocePer("/dashboard/clienti"),
];

const addonNavLinks = [
  {
    addonId: TAAAAC_ADDONS.LOYALTY_CARD,
    href: "/dashboard/fedelta",
    label: "Fedeltà e punti",
    icon: Award,
    badge: "Fidelity",
  },
  {
    addonId: TAAAAC_ADDONS.MARKETING_1CLICK,
    href: "/dashboard/marketing",
    label: "Promozioni",
    icon: Share2,
    badge: "Promo",
  },
  {
    addonId: TAAAAC_ADDONS.GIFT_CARDS,
    href: "/dashboard/gift-cards",
    label: "Buoni",
    icon: Gift,
    badge: "Voucher",
  },
  {
    addonId: TAAAAC_ADDONS.GRAFICA_CARTE,
    href: "/dashboard/grafica-carte",
    label: "Grafica carte e buoni",
    icon: Palette,
    badge: "Stile",
  },
  {
    addonId: TAAAAC_ADDONS.GRAFICA_CARTE,
    href: "/dashboard/galleria-ai",
    label: "Foto AI",
    icon: Images,
    badge: "AI",
  },
  {
    addonId: TAAAAC_ADDONS.GOOGLE_REVIEWS,
    href: "/dashboard/recensioni",
    label: "Recensioni",
    icon: Star,
    badge: "Rating",
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAddonActive, config } = useTenantConfig();

  const activeAddons = addonNavLinks.filter((item) => isAddonActive(item.addonId));

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const vociBarraBassa = [
    { href: "/dashboard", label: "Panoramica", icon: "🏠" },
    { href: "/dashboard/prodotti", label: "Prodotti", icon: "🏷️" },
    { href: "/dashboard/ordini", label: "Ordini", icon: "📦" },
    { href: "/dashboard/clienti", label: "Clienti", icon: "👥" },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <Link href="/dashboard" className="flex items-center gap-1.5 min-w-0">
          <TaaaacLogo iconSize={20} textSize="text-base" showBadge={true} badgeText="Vendoly" />
        </Link>
        <div className="flex items-center gap-1.5">
          <NotificationBell placement="topbar" />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="hidden md:flex min-w-[44px] min-h-[44px] items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Menu"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-950/60 z-[46] backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Desktop & Mobile */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col h-[100dvh] max-h-[100dvh] transition-transform duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="px-4 py-4 border-b border-slate-800 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-1.5 min-w-0 flex-1">
            <TaaaacLogo iconSize={22} textSize="text-base" showBadge={true} badgeText="Vendoly" />
          </Link>
          <div className="flex items-center gap-1 shrink-0">
            <span className="hidden lg:block"><NotificationBell placement="sidebar" /></span>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
            >
              ✕
            </button>
          </div>
        </div>

        {/* User Card */}
        <div className="px-3 py-2.5 mx-3 my-3 bg-slate-800/80 rounded-2xl border border-slate-700/60 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black flex items-center justify-center shrink-0 shadow-xs">
            🏪
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {config?.nomeAttivita || "Vendoly Retail Store"}
            </p>
            <p className="text-[10px] text-emerald-400 font-mono">Retail & Multi-Canale</p>
          </div>
        </div>

        {/* Links Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1">
            Gestione Negozio
          </p>
          <SidebarGruppi
            elementi={baseNavVoci}
            isActive={isActive}
            onNavigate={() => setMobileOpen(false)}
            attivo="bg-emerald-600 text-white font-semibold"
            inattivo="text-slate-300 hover:bg-slate-800 hover:text-white"
            chevron="text-slate-400"
            linea="border-slate-700"
          />

          {/* Add-ons Section */}
          {activeAddons.length > 0 && (
            <div className="pt-4 pb-1 px-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between mb-1">
                <span>Moduli Attivi</span>
                <span className="text-emerald-400 font-extrabold text-[9px] bg-slate-800 border border-slate-700 px-1.5 py-0.2 rounded-full">
                  ⚡ Taaaac
                </span>
              </div>
              <div className="space-y-1 mt-1 -mx-3">
                {activeAddons.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        active
                          ? "bg-emerald-600 text-white font-bold"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-slate-800 text-emerald-300">
                        {item.badge}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Core Footer Section */}
          <div className="pt-4 pb-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pb-1">
              Configurazione
            </p>
                        <Link
              href="/dashboard/orari"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive("/dashboard/orari")
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Orari e festività</span>
            </Link>
            <Link
              href="/dashboard/impostazioni"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive("/dashboard/impostazioni")
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Impostazioni & Canali</span>
            </Link>
          </div>
        </nav>

        {/* Bottom Bar: Link Vetrina & Info */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/90 space-y-2">
          <SidebarPwaInstall onAction={() => setMobileOpen(false)} />
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white text-xs transition"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
              Vedi Vetrina Pubblica
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <div className="flex items-center justify-between px-1 text-[10px] text-slate-400/70 font-mono">
            <span>Vendoly · Taaaac</span>
            <span className="bg-slate-800/80 text-slate-400 border border-slate-700/60 px-1.5 py-0.5 rounded text-[9px] font-mono">
              v{process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0"}{process.env.NEXT_PUBLIC_GIT_COMMIT ? ` · ${process.env.NEXT_PUBLIC_GIT_COMMIT}` : ""}
            </span>
          </div>
        </div>
      </aside>
      {/* Barra in basso (solo telefono): le cose di ogni giorno + il menu completo */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 grid pb-[env(safe-area-inset-bottom)]"
        style={{ gridTemplateColumns: `repeat(${vociBarraBassa.length + 1}, minmax(0, 1fr))` }}
        aria-label="Navigazione principale"
      >
        {vociBarraBassa.map((v) => {
          const attiva = isActive(v.href);
          return (
            <Link
              key={v.href}
              href={v.href}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[11px] font-semibold ${attiva ? "text-indigo-600" : "text-slate-500"}`}
            >
              <span className="text-xl leading-none">{v.icon}</span>
              <span>{v.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[11px] font-semibold text-slate-500 cursor-pointer"
        >
          <span className="text-xl leading-none">☰</span>
          <span>Altro</span>
        </button>
      </nav>
    </>
  );
}
