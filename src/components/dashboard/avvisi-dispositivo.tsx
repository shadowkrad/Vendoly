"use client";

// Avvisi di sistema sul dispositivo (1.3.3): con il permesso dell'utente, i nuovi avvisi della campanella
// compaiono anche come notifica del telefono/computer mentre l'app è aperta.
import { useCallback, useEffect, useRef, useState } from "react";

export interface AvvisoDispositivo {
  id: string;
  titolo: string;
  descrizione: string;
  link?: string;
  isUnread: boolean;
}

type Permesso = "default" | "granted" | "denied" | "unsupported";

export function useAvvisiDispositivo(prefisso: string) {
  const CHIAVE_GIA_AVVISATI = `${prefisso}_notifiche_device_notified_ids`;
  const CHIAVE_NON_ORA = `${prefisso}_notifiche_device_dismissed`;
  const [perm, setPerm] = useState<Permesso>("unsupported");
  const [rifiutato, setRifiutato] = useState(false);
  const regRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPerm("unsupported");
      return;
    }
    setPerm(Notification.permission);
    try {
      setRifiutato(localStorage.getItem(CHIAVE_NON_ORA) === "1");
    } catch {
      // ignora
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          regRef.current = reg;
        })
        .catch(() => null);
    }
  }, [CHIAVE_NON_ORA]);

  const attiva = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const res = await Notification.requestPermission();
      setPerm(res);
      if (res === "granted" && "serviceWorker" in navigator) {
        const reg = regRef.current || (await navigator.serviceWorker.register("/sw.js").catch(() => null));
        regRef.current = reg;
        reg
          ?.showNotification?.("Notifiche attivate", {
            body: "Riceverai gli avvisi su questo dispositivo mentre l'app è aperta.",
            icon: "/icon-192.png",
            tag: "avvisi-attivati",
          })
          .catch(() => null);
      }
    } catch {
      // ignora
    }
  }, []);

  const nonOra = useCallback(() => {
    setRifiutato(true);
    try {
      localStorage.setItem(CHIAVE_NON_ORA, "1");
    } catch {
      // ignora
    }
  }, [CHIAVE_NON_ORA]);

  const avvisa = useCallback(
    async (voci: AvvisoDispositivo[]) => {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (Notification.permission !== "granted") return;
      let gia: string[] | null = null;
      try {
        const raw = localStorage.getItem(CHIAVE_GIA_AVVISATI);
        gia = raw ? JSON.parse(raw) : null;
      } catch {
        gia = null;
      }
      const salva = (ids: string[]) => {
        try {
          localStorage.setItem(CHIAVE_GIA_AVVISATI, JSON.stringify(ids.slice(-200)));
        } catch {
          // ignora
        }
      };
      // Primo avvio su questo dispositivo: si memorizzano gli avvisi già presenti, senza riempire lo schermo di notifiche
      if (gia === null) {
        salva(voci.map((v) => v.id));
        return;
      }
      const visti = new Set(gia);
      const nuovi = voci.filter((v) => v.isUnread && !visti.has(v.id));
      if (nuovi.length === 0) return;
      salva([...gia, ...nuovi.map((v) => v.id)]);
      const reg =
        regRef.current || ("serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration("/").catch(() => null) : null);
      for (const v of nuovi.slice(0, 3)) {
        const opzioni: NotificationOptions = {
          body: v.descrizione,
          icon: "/icon-192.png",
          tag: v.id,
          data: { url: v.link || "/dashboard" },
        };
        if (reg?.showNotification) {
          await reg.showNotification(v.titolo, opzioni).catch(() => null);
        } else {
          try {
            const n = new Notification(v.titolo, opzioni);
            n.onclick = () => {
              window.focus();
              if (v.link) window.location.href = v.link;
              n.close();
            };
          } catch {
            // ignora
          }
        }
      }
    },
    [CHIAVE_GIA_AVVISATI]
  );

  return { perm, rifiutato, attiva, nonOra, avvisa };
}

/** Riquadro «Attivare le notifiche sul dispositivo?» da mettere in cima all'elenco della campanella. */
export function BannerAvvisiDispositivo({
  perm,
  rifiutato,
  attiva,
  nonOra,
}: {
  perm: Permesso;
  rifiutato: boolean;
  attiva: () => void;
  nonOra: () => void;
}) {
  if (perm !== "default" || rifiutato) return null;
  return (
    <div className="px-3.5 py-2.5 bg-emerald-50/90 border-b border-emerald-200/80 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-emerald-950 leading-tight">Attivare le notifiche sul dispositivo?</p>
        <p className="text-[10px] text-emerald-800 leading-snug">Mostra avvisi di sistema mentre l&apos;app è aperta.</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={nonOra}
          className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-950 px-1.5 py-1 rounded cursor-pointer"
        >
          Non ora
        </button>
        <button
          type="button"
          onClick={attiva}
          className="text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg shadow-2xs transition cursor-pointer"
        >
          Attiva
        </button>
      </div>
    </div>
  );
}
