import { useState } from "react";
import type { DB } from "../../../database/schema";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import { getLook, setLook, type RedLook } from "../../../settings/redLook";
import { adaptiveUiAn, setzeAdaptiveUi } from "../../../settings/adaptiveUi";
import { IMMERSION_STUFEN, immersionStufe, setzeImmersionStufe } from "../../../settings/immersion";
import { lesePalette, setzePalette, wendePaletteAn, istMix, setzeMix, leseDomainFarben, setzeDomainFarbe, type Palette } from "./PaletteService";

/* ============================================================
 * 🎛 Look-Portabilität (Blueprint UI-012) + Adaptive UI (UI-007).
 * Export/Import: RedLook + Palette als JSON (nur Look-Felder,
 * NIE Keys/Daten). Adaptive UI: Opt-in-Toggle (Tageszeit-Tönung).
 * ============================================================ */

export function LookPortabel({ db, update, showToast }: {
  db: DB;
  update: (m: (db: DB) => void) => void;
  showToast: (m: string) => void;
}) {
  const [adaptiv, setAdaptiv] = useState(adaptiveUiAn());
  const [immersion, setImmersion] = useState(immersionStufe());

  const exportieren = () => {
    ladeJsonHerunter("red-look.json", {
      redLook: getLook(), palette: lesePalette(db),
      gemischt: istMix(), bereichsfarben: leseDomainFarben(),
    });
    showToast("Look als JSON exportiert 🎛");
  };
  const importieren = (text: string): string => {
    const roh = JSON.parse(text);
    if (!roh || typeof roh !== "object") throw new Error("Kein gültiges Look-JSON");
    if (roh.redLook && typeof roh.redLook === "object") setLook(roh.redLook as Partial<RedLook>);
    if (roh.palette && typeof roh.palette.accent === "string") {
      update(setzePalette(roh.palette as Palette));
      wendePaletteAn(roh.palette as Palette);
    }
    // 🌈 Gemischt-Modus + eigene Bereichsfarben mit übernehmen (nur Look, keine Daten).
    if (roh.bereichsfarben && typeof roh.bereichsfarben === "object") {
      for (const [id, hex] of Object.entries(roh.bereichsfarben)) {
        if (typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex)) setzeDomainFarbe(id, hex);
      }
    }
    if (typeof roh.gemischt === "boolean") setzeMix(roh.gemischt);
    if (!roh.redLook && !roh.palette && !roh.bereichsfarben) throw new Error("Weder redLook noch palette enthalten");
    return "Look übernommen ✓ (Seite neu laden für den Gemischt-Modus)";
  };

  return (
    <div className="wow-card" style={{ padding: 12, marginTop: 14 }}>
      <b style={{ fontSize: 12.5 }}>🎛 Look teilen &amp; Adaptive UI</b>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
        <PortabelLeiste showToast={showToast} onExport={exportieren} onImport={importieren} kompakt />
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer" }}>
          <input type="checkbox" checked={adaptiv}
            onChange={() => { const neu = !adaptiv; setAdaptiv(neu); setzeAdaptiveUi(neu); showToast(neu ? "🌗 Oberfläche folgt jetzt der Tageszeit" : "Adaptive UI aus"); }} />
          🌗 Tageszeit-Stimmung (dezent)
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
          🗣 Immersion (Kurmancî):
          <select value={immersion} aria-label="Immersions-Stufe"
            onChange={(e) => { const st = Number(e.target.value); setImmersion(st); setzeImmersionStufe(st); showToast(st ? `Immersion Stufe ${st} — Fêrbûn! 🗣` : "Immersion aus"); }}>
            {IMMERSION_STUFEN.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}
          </select>
        </label>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.45, marginTop: 6 }}>
        Export enthält nur Look-Einstellungen — nie Daten oder Schlüssel.
      </div>
    </div>
  );
}
