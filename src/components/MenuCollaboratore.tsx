"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { PAGINE_COLLABORATORE } from "@/lib/pagine-collaboratore";

export default function MenuCollaboratore() {
  const percorso = usePathname();
  const esci = async () => {
    await fetch("/api/collaboratori/accedi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ esci: true }) });
    window.location.href = "/login";
  };
  return (
    <aside className="sticky top-0 z-40 bg-slate-900 text-white md:fixed md:inset-y-0 md:left-0 md:w-64 flex md:flex-col items-center md:items-stretch gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] overflow-x-auto">
      <p className="hidden md:block px-3 py-2 text-xs font-bold text-slate-400">Area collaboratore</p>
      <nav className="flex md:flex-col gap-1 flex-1">
        {PAGINE_COLLABORATORE.map((v) => (
          <Link
            key={v.href}
            href={v.href}
            className={`whitespace-nowrap px-3 py-2.5 rounded-xl text-sm font-semibold ${percorso === v.href ? "bg-white text-slate-900" : "text-slate-200 hover:bg-slate-800"}`}
          >
            {v.label}
          </Link>
        ))}
      </nav>
      <button type="button" onClick={esci} className="whitespace-nowrap flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer">
        <LogOut className="w-4 h-4" /> Esci
      </button>
    </aside>
  );
}
