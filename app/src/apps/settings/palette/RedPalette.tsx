import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { PALETTEN, lesePalette, setzePalette, loeschePalette, wendePaletteAn, type Palette } from "./PaletteService";
import { LookPortabel } from "./LookPortabel";

/* ============================================================
 * 🎨 RED Palette — Akzentfarben wählen (Presets + eigener Picker).
 * ============================================================ */

const AKZENT = "#c9a76a";

export function RedPalette({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const aktuell = lesePalette(db);
  const [eigen, setEigen] = useState<string>(aktuell?.accent ?? "#d62976");

  const waehle = (p: Palette) => { update(setzePalette(p)); wendePaletteAn(p); showToast("Palette gesetzt"); };
  const eigenSetzen = () => {
    const p: Palette = { accent: eigen, accent2: eigen, accent3: eigen };
    update(setzePalette(p)); wendePaletteAn(p); showToast("Akzentfarbe gesetzt");
  };
  const zuruecksetzen = () => { update(loeschePalette()); wendePaletteAn(null); showToast("Zurückgesetzt"); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎨 RED Palette</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wähle deine Akzentfarben — sofort in der ganzen App sichtbar.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Fertige Paletten</div>
          <div style={{ fontSize: 11.5, opacity: 0.55, marginBottom: 8 }}>👆 Drüberfahren zeigt die Farben live — erst Klick speichert.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
            {PALETTEN.map((pal) => {
              const aktiv = aktuell && aktuell.accent === pal.p.accent && aktuell.accent2 === pal.p.accent2;
              return (
                <button key={pal.id} onClick={() => waehle(pal.p)}
                  // 500er #476: Live-Vorschau beim Hover/Fokus — beim Verlassen zurück zum gespeicherten Stand
                  onMouseEnter={() => wendePaletteAn(pal.p)}
                  onMouseLeave={() => wendePaletteAn(aktuell ?? null)}
                  onFocus={() => wendePaletteAn(pal.p)}
                  onBlur={() => wendePaletteAn(aktuell ?? null)}
                  style={{ padding: 12, borderRadius: 12, cursor: "pointer", textAlign: "left",
                    border: aktiv ? `2px solid ${pal.p.accent}` : "1px solid var(--panel-2)", background: "transparent" }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                    {[pal.p.accent, pal.p.accent2, pal.p.accent3].map((c, i) => (
                      <span key={i} style={{ flex: 1, height: 22, borderRadius: 5, background: c }} />
                    ))}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{pal.name}{aktiv ? " ✓" : ""}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Eigene Akzentfarbe</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <input type="color" value={eigen} onChange={(e) => setEigen(e.target.value)} aria-label="Akzentfarbe wählen"
              style={{ width: 54, height: 40, border: "none", background: "none", cursor: "pointer" }} />
            <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 13 }}>{eigen}</span>
            <button className="wow-btn" style={{ fontWeight: 600 }} onClick={eigenSetzen}>Anwenden</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="wow-chip" onClick={zuruecksetzen}>↺ Standard</button>
          <button className="wow-chip" onClick={() => onNavigate("dashboard")}>Zum Dashboard</button>
        </div>
        <LookPortabel db={db} update={update} showToast={showToast} />
        <div style={{ fontSize: 11, opacity: 0.45, marginTop: 12 }}>
          Die Palette setzt die --wow-accent-Variablen live und bleibt gespeichert (redOs.palette).
        </div>
      </div>
    </div>
  );
}
