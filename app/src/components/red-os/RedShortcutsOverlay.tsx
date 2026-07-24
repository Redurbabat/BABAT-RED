import { useEffect } from "react";
import { X } from "lucide-react";

/* ============================================================
 * ⌨ RED Shortcuts-Overlay (50-Funktionen Welle 7) — zeigt alle
 * Tastatur-Kürzel auf einen Blick. Öffnet mit „?", schließt mit Esc
 * oder Klick. Rein informativ (read-only), keine Datenänderung.
 * ============================================================ */

const GRUPPEN: { titel: string; kuerzel: [string, string][] }[] = [
  {
    titel: "Navigation",
    kuerzel: [
      ["g d", "Zum Dashboard"],
      ["g l", "Zu Lexis (Sprachen)"],
      ["g f", "Zu Finanzen"],
      ["g h", "Zu Health"],
      ["g k", "Zum Kalender"],
      ["g b", "Zu Brain (Wissen)"],
      ["g s", "Zu Einstellungen"],
      ["n", "Zu Brain / Notizen"],
      ["w", "Zu Health / Gesundheit"],
    ],
  },
  {
    titel: "Aktionen & Fenster",
    kuerzel: [
      ["Strg / ⌘ K", "Befehlspalette & Suche"],
      ["g a", "App wechseln (jeder Bereich als App)"],
      ["?", "Diese Kürzel-Übersicht"],
      ["Alt ←", "Zurück (Verlauf)"],
      ["Alt →", "Vorwärts (Verlauf)"],
      ["Esc", "Overlay / Menü schließen"],
    ],
  },
];

export function RedShortcutsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="red-command-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Tastatur-Kürzel">
      <div className="red-command-palette" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="red-command-head" style={{ justifyContent: "space-between" }}>
          <strong style={{ fontSize: 15 }}>⌨ Tastatur-Kürzel</strong>
          <button className="red-appgrid-zu" aria-label="Schließen" onClick={onClose} style={{ position: "static" }}><X size={16} /></button>
        </div>
        <div style={{ padding: "6px 16px 18px", display: "grid", gap: 16 }}>
          {GRUPPEN.map((gr) => (
            <div key={gr.titel}>
              <h3 className="wow-section-title" style={{ margin: "4px 0 8px", fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-c)" }}>{gr.titel}</h3>
              <div style={{ display: "grid", gap: 6 }}>
                {gr.kuerzel.map(([k, txt]) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <span style={{ fontSize: 13.5 }}>{txt}</span>
                    <kbd style={{ fontFamily: "monospace", fontSize: 12, padding: "2px 8px", borderRadius: 6, border: "1px solid var(--panel-2, rgba(255,255,255,0.12))", background: "rgba(255,255,255,0.04)", whiteSpace: "nowrap" }}>{k}</kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p style={{ margin: 0, fontSize: 11.5, color: "var(--muted-c)" }}>Kürzel wirken nur außerhalb von Eingabefeldern.</p>
        </div>
      </div>
    </div>
  );
}
