import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import type { TabId } from "../../../app/redOsSpaces";
import { WERKZEUG_KATEGORIEN, alleWerkzeuge, type Werkzeug } from "./data/werkzeuge";

/* ============================================================
 * 🧰 RED Werkzeugkasten (neuer Bereich, tools-Domäne).
 * Kategorisierte Übersicht aller Alltags-Werkzeuge als anklickbare
 * Kacheln — verbessert die Auffindbarkeit bei vielen Werkzeugen.
 * Navigation über den Render-Context (onNavigate). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

export function RedWerkzeugkasten({ onNavigate }: { onNavigate?: (tab: TabId) => void }) {
  const [suche, setSuche] = useState("");
  const q = suche.trim().toLowerCase();

  const treffer = (w: Werkzeug) =>
    !q || w.label.toLowerCase().includes(q) || w.beschreibung.toLowerCase().includes(q);

  const kategorien = q
    ? [{ titel: `Treffer für „${suche}"`, icon: "🔎", werkzeuge: alleWerkzeuge().filter(treffer) }]
    : WERKZEUG_KATEGORIEN;

  const oeffne = (tab: TabId) => { if (onNavigate) onNavigate(tab); else window.location.hash = `workshop/${tab}`; };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧰 RED Werkzeugkasten</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Alle Alltags-Werkzeuge auf einen Blick — tippe auf eine Kachel, um sie zu öffnen. Alles lokal.</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <input value={suche} onChange={(e) => setSuche(e.target.value)} aria-label="Werkzeuge durchsuchen"
            placeholder="🔎 Werkzeug suchen …" style={{ width: "100%", maxWidth: 340, padding: "8px 12px" }} />
        </div>

        {kategorien.map((k) => (
          <div key={k.titel} style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.4, textTransform: "uppercase", opacity: 0.7, marginBottom: 10 }}>{k.icon} {k.titel}</div>
            {k.werkzeuge.length === 0 ? (
              <div style={{ fontSize: 13, opacity: 0.6 }}>Kein Werkzeug gefunden.</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 10 }}>
                {k.werkzeuge.map((w) => (
                  <button key={w.tab} onClick={() => oeffne(w.tab)} aria-label={`${w.label} öffnen`}
                    className="wow-card"
                    style={{ textAlign: "left", padding: 14, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start", border: "1px solid rgba(255,255,255,.08)" }}>
                    <span style={{ fontSize: 26, lineHeight: 1 }} aria-hidden>{w.icon}</span>
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontWeight: 700, marginBottom: 2 }}>{w.label}</span>
                      <span style={{ display: "block", fontSize: 12, opacity: 0.7 }}>{w.beschreibung}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
