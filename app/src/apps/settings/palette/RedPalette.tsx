import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  PALETTEN, BILDWELT_PALETTEN, lesePalette, setzePalette, loeschePalette,
  wendePaletteAn, istMix, setzeMix, wendeDomaenenMix, setzeDomainFarbe,
  domaenenPalette, type Palette,
} from "./PaletteService";
import { DOMAINS } from "../../../registry/navigationRegistry";
import { setLook } from "../../../settings/redLook";
import { LookPortabel } from "./LookPortabel";

/* ============================================================
 * 🎨 RED Palette — Akzentfarben wählen (Presets + 30 Bildwelt-Farben + eigener
 * Picker + Gemischt-Modus). Eine Auswahl färbt die GANZE App: sie setzt sowohl
 * den RedLook-Akzent (--accent-c) als auch die --wow-accent-Variablen.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedPalette({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const aktuell = lesePalette(db);
  const [eigen, setEigen] = useState<string>(aktuell?.accent ?? "#e0404d");
  const [mix, setMix] = useState<boolean>(istMix());
  const [mixTick, setMixTick] = useState(0); // Re-Render nach Bereichsfarben-Änderung (localStorage)

  // Eine Bereichsfarbe im Gemischt-Modus setzen (live, wenn man den Bereich gerade sieht — hier: settings).
  const setzeBereich = (domainId: string, hex: string | null) => {
    setzeDomainFarbe(domainId, hex);
    setMixTick((t) => t + 1);
    if (domainId === "settings") wendeDomaenenMix("settings");
  };

  // Eine Farbe für die GANZE App: RedLook-Akzent (--accent-c) + --wow-accent* + speichern.
  const waehle = (p: Palette) => {
    if (istMix()) { setzeMix(false); setMix(false); }
    setLook({ akzent: p.accent });      // → --accent-c (app-weit)
    update(setzePalette(p)); wendePaletteAn(p); // → --wow-accent*
    showToast("Farbe für die ganze App gesetzt");
  };
  const eigenSetzen = () => waehle({ accent: eigen, accent2: eigen, accent3: eigen });

  const zuruecksetzen = () => {
    setzeMix(false); setMix(false);
    setLook({ akzent: undefined });
    update(loeschePalette()); wendePaletteAn(null);
    showToast("Auf Graphit/Gold zurückgesetzt");
  };

  // 🌈 Gemischt: jeder Bereich seine eigene Farbe (beim Wechsel gesetzt).
  const mixUmschalten = () => {
    const an = !mix;
    setzeMix(an); setMix(an);
    if (an) {
      wendeDomaenenMix("settings"); // sofortiges Feedback im aktuellen Bereich
      showToast("Gemischt an — jeder Bereich bekommt seine eigene Farbe");
    } else {
      // zurück zur Einzelfarbe: gespeicherte Palette bzw. Standard wiederherstellen
      setLook({ akzent: aktuell?.accent });
      wendePaletteAn(aktuell ?? null);
      showToast("Gemischt aus — eine Farbe für alles");
    }
  };

  // 🎲 Zufallsfarbe: eine der Bildwelt-/Klassik-Paletten zufällig wählen.
  const zufall = () => {
    const alle = [...BILDWELT_PALETTEN, ...PALETTEN];
    const p = alle[Math.floor(Math.random() * alle.length)];
    waehle(p.p); showToast(`🎲 ${p.name}`);
  };

  const Swatch = ({ pal }: { pal: { id: string; name: string; p: Palette } }) => {
    const aktiv = !mix && !!aktuell && aktuell.accent === pal.p.accent && aktuell.accent2 === pal.p.accent2;
    return (
      <button key={pal.id} onClick={() => waehle(pal.p)}
        aria-label={`Farbe ${pal.name} für die ganze App`} aria-pressed={aktiv}
        onMouseEnter={() => !mix && wendePaletteAn(pal.p)}
        onMouseLeave={() => !mix && wendePaletteAn(aktuell ?? null)}
        onFocus={() => !mix && wendePaletteAn(pal.p)}
        onBlur={() => !mix && wendePaletteAn(aktuell ?? null)}
        style={{ padding: 10, borderRadius: 12, cursor: "pointer", textAlign: "left",
          border: aktiv ? `2px solid ${pal.p.accent}` : "1px solid var(--panel-2)", background: "transparent" }}>
        <div style={{ display: "flex", gap: 4, marginBottom: 7 }}>
          {[pal.p.accent, pal.p.accent2, pal.p.accent3].map((c, i) => (
            <span key={i} style={{ flex: 1, height: 20, borderRadius: 5, background: c }} />
          ))}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{pal.name}{aktiv ? " ✓" : ""}</div>
      </button>
    );
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎨 RED Palette</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wähle eine Farbe — sie gilt sofort für die ganze App. Oder „Gemischt" für eine eigene Farbe je Bereich.</div>
        </div>

        {/* 🌈 Gemischt-Modus */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", borderLeft: `3px solid ${mix ? "#d35587" : "var(--panel-2)"}` }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontWeight: 700 }}>🌈 Gemischt — jeder Bereich eine eigene Farbe</div>
            <div style={{ fontSize: 12, opacity: 0.65 }}>Learning grün, Finance jade, Health rosé, AI rot … Die Farbe wechselt automatisch mit dem Bereich.</div>
          </div>
          <button className={mix ? "wow-btn" : "wow-chip"} aria-pressed={mix} onClick={mixUmschalten} style={{ fontWeight: 700 }}>
            {mix ? "✓ Gemischt an" : "Gemischt einschalten"}
          </button>
        </div>

        {/* Bereichsfarben frei wählen (nur im Gemischt-Modus) */}
        {mix && (
          <div className="wow-card" style={{ padding: 16, marginBottom: 14 }} data-mix-tick={mixTick}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Farbe je Bereich</div>
            <div style={{ fontSize: 11.5, opacity: 0.55, marginBottom: 10 }}>Tippe eine Farbe an — sie gilt für diesen Bereich, sobald du ihn öffnest.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
              {DOMAINS.map((d) => {
                const p = domaenenPalette(d.id);
                return (
                  <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 10, border: "1px solid var(--panel-2)" }}>
                    <input type="color" value={p.accent} aria-label={`Farbe für ${d.label}`}
                      onChange={(e) => setzeBereich(d.id, e.target.value)}
                      style={{ width: 40, height: 40, border: "none", background: "none", cursor: "pointer", flex: "0 0 40px" }} />
                    <span style={{ fontSize: 12.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.label}</span>
                    <button className="wow-chip" onClick={(e) => { e.preventDefault(); setzeBereich(d.id, null); }}
                      title="Auf Vorgabe zurück" aria-label={`${d.label} auf Vorgabe zurücksetzen`}
                      style={{ marginLeft: "auto", fontSize: 11, padding: "1px 6px" }}>↺</button>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* 30 Farbwelten aus der Bildwelt */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14, opacity: mix ? 0.55 : 1 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Farbwelten aus der Bildwelt · {BILDWELT_PALETTEN.length}</div>
          <div style={{ fontSize: 11.5, opacity: 0.55, marginBottom: 10 }}>👆 Drüberfahren zeigt live — Klick färbt die ganze App. {mix ? "(schaltet Gemischt aus)" : ""}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {BILDWELT_PALETTEN.map((pal) => <Swatch key={pal.id} pal={pal} />)}
          </div>
        </div>

        {/* Klassische Paletten */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14, opacity: mix ? 0.55 : 1 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Klassische Paletten</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {PALETTEN.map((pal) => <Swatch key={pal.id} pal={pal} />)}
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14, opacity: mix ? 0.55 : 1 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Eigene Akzentfarbe</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <input type="color" value={eigen} onChange={(e) => setEigen(e.target.value)} aria-label="Akzentfarbe wählen"
              style={{ width: 54, height: 40, border: "none", background: "none", cursor: "pointer" }} />
            <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 13 }}>{eigen}</span>
            <button className="wow-btn" style={{ fontWeight: 600 }} onClick={eigenSetzen}>Anwenden</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="wow-chip" onClick={zufall}>🎲 Zufallsfarbe</button>
          <button className="wow-chip" onClick={zuruecksetzen}>↺ Standard (Graphit/Gold)</button>
          <button className="wow-chip" onClick={() => onNavigate("dashboard")}>Zum Dashboard</button>
        </div>
        <LookPortabel db={db} update={update} showToast={showToast} />
        <div style={{ fontSize: 11, opacity: 0.45, marginTop: 12 }}>
          Eine Auswahl setzt --accent-c (RedLook) und die --wow-accent-Variablen live und bleibt gespeichert.
        </div>
      </div>
    </div>
  );
}
