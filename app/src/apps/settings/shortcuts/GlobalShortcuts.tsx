import { useEffect, useRef, useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { useFocusTrap } from "../../../hooks/useFocusTrap";

/* ============================================================
 * ⌨️ RED Shortcuts — globale Tastatur-Navigation.
 * „g" dann ein Buchstabe springt in einen Bereich; „?" zeigt die Hilfe.
 * Ignoriert Eingabefelder. Rein additiv, keine Daten.
 * ============================================================ */

const MAP: { taste: string; tab: TabId; label: string }[] = [
  { taste: "d", tab: "dashboard", label: "Dashboard" },
  { taste: "l", tab: "learning", label: "Learning" },
  { taste: "f", tab: "finance", label: "Finanzen" },
  { taste: "b", tab: "wissen", label: "Brain / Notizen" },
  { taste: "s", tab: "suche", label: "Suche" },
  { taste: "o", tab: "fokus", label: "Fokus (Aufgaben)" },
  { taste: "a", tab: "arena", label: "RED Arena" },
  { taste: "r", tab: "recall", label: "Recall" },
  { taste: "w", tab: "wohl", label: "Wohl" },
  { taste: "x", tab: "wrapped", label: "Wrapped" },
  { taste: "e", tab: "einstellungen", label: "Einstellungen" },
];

export function GlobalShortcuts({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [hilfe, setHilfe] = useState(false);
  const trapRef = useFocusTrap<HTMLDivElement>(hilfe); // neu #50: Focus-Trap im Hilfe-Overlay
  const gAktiv = useRef(false);
  const navRef = useRef(onNavigate);
  navRef.current = onNavigate;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.isContentEditable || el.tagName === "SELECT")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "?") { e.preventDefault(); setHilfe((v) => !v); return; }
      if (e.key === "Escape") { setHilfe(false); gAktiv.current = false; return; }

      if (gAktiv.current) {
        gAktiv.current = false;
        if (timer) clearTimeout(timer);
        const treffer = MAP.find((m) => m.taste === e.key.toLowerCase());
        if (treffer) { e.preventDefault(); navRef.current(treffer.tab); setHilfe(false); }
        return;
      }
      if (e.key.toLowerCase() === "g") {
        gAktiv.current = true;
        timer = setTimeout(() => { gAktiv.current = false; }, 1000);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); if (timer) clearTimeout(timer); };
  }, []);

  if (!hilfe) return null;
  return (
    <div ref={trapRef} onClick={() => setHilfe(false)} role="dialog" aria-modal="true" aria-label="Tastatur-Kürzel" data-e2e="shortcut-hilfe"
      style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(6,6,12,0.7)", backdropFilter: "blur(4px)" }}>
      <div className="wow-card" onClick={(e) => e.stopPropagation()} style={{ padding: 22, maxWidth: 420, width: "90%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ fontSize: 22 }}>⌨️</div>
          <h2 style={{ margin: 0, fontSize: 18 }}>Tastatur-Kürzel</h2>
          <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={() => setHilfe(false)}>schließen</button>
        </div>
        <div style={{ fontSize: 12.5, opacity: 0.7, marginBottom: 10 }}>Drücke <b>g</b>, dann einen Buchstaben:</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {MAP.map((m) => (
            <div key={m.taste} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
              <kbd style={{ background: "var(--panel-2)", borderRadius: 6, padding: "2px 7px", fontFamily: "ui-monospace, monospace" }}>g {m.taste}</kbd>
              <span style={{ opacity: 0.85 }}>{m.label}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12, opacity: 0.55, marginTop: 12 }}>
          <kbd style={{ background: "var(--panel-2)", borderRadius: 6, padding: "2px 7px" }}>?</kbd> öffnet diese Hilfe ·{" "}
          <kbd style={{ background: "var(--panel-2)", borderRadius: 6, padding: "2px 7px" }}>Ctrl K</kbd> öffnet die Befehls-Suche.
        </div>
      </div>
    </div>
  );
}
