import { useEffect, useState } from "react";

/* ============================================================
 * 📡 Offline-Banner (500er #464) — zeigt einen dezenten Hinweis, wenn
 * das Gerät offline ist. RED ist local-first und läuft weiter; nur
 * Cloud-KI/Wetter/Sync brauchen Netz. Kein Warteschlangen-Zwang —
 * bewusst nur ein Hinweis. Räumt seinen Listener beim Unmount auf.
 * ============================================================ */
export function OfflineBanner() {
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && navigator.onLine === false);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" data-e2e="offline-banner" style={{
      position: "fixed", top: "calc(8px + env(safe-area-inset-top, 0px))", left: "50%", transform: "translateX(-50%)",
      zIndex: 1100, background: "#78350f", color: "#fef3c7", fontSize: 12.5, fontWeight: 600,
      padding: "6px 14px", borderRadius: 999, border: "1px solid rgba(251,191,36,0.4)",
      boxShadow: "0 6px 20px rgba(0,0,0,0.4)", pointerEvents: "none",
    }}>
      📡 Offline — RED läuft weiter, nur Cloud-Funktionen (KI, Wetter, Sync) pausieren.
    </div>
  );
}
