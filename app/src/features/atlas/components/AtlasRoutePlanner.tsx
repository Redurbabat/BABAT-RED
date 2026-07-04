import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../components/red-os/RedOsUi";
import { alleRouten, leseAtlas } from "../services/AtlasService";
import type { RoutenVorschlag } from "../types/atlasTypes";

/* RED Atlas — Routen-Planer (Phase 1: plausible Mock-Ergebnisse aus
 * AtlasService.planeRoute; Phase 3 ersetzt den Service-Kern durch
 * echte ÖV-Routen von opentransportdata.swiss). */
export function AtlasRoutePlanner() {
  const [db] = useDB();
  const orte = leseAtlas(db).orte;
  const [von, setVon] = useState("Zuhause");
  const [nach, setNach] = useState("Basel SBB");
  const [routen, setRouten] = useState<RoutenVorschlag[] | null>(null);

  const suchen = () => {
    if (!von.trim() || !nach.trim()) return;
    setRouten(alleRouten(von.trim(), nach.trim()));
  };

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Route Planner" title="Von A nach B">
        <div className="atlas-route-form">
          <input value={von} onChange={(e) => setVon(e.target.value)} placeholder="Von…" aria-label="Start" list="atlas-orte" />
          <button
            className="atlas-layer-chip"
            aria-label="Start und Ziel tauschen"
            onClick={() => { setVon(nach); setNach(von); setRouten(null); }}
          >
            ⇅
          </button>
          <input
            value={nach}
            onChange={(e) => setNach(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && suchen()}
            placeholder="Nach…"
            aria-label="Ziel"
            list="atlas-orte"
          />
          <RedButton tone="primary" onClick={suchen}>Verbindungen</RedButton>
        </div>
        <datalist id="atlas-orte">
          {orte.map((o) => <option key={o.id} value={o.name} />)}
          <option value="Basel SBB" />
          <option value="Badischer Bahnhof" />
          <option value="Zürich HB" />
        </datalist>
      </RedPanel>

      {routen && (
        <div className="atlas-stack">
          {routen.map((r) => (
            <RedPanel key={r.mittel} eyebrow={`${r.ico} ${r.label}`} title={`${r.dauerMin} min`}>
              <div className="atlas-stack" style={{ gap: 6 }}>
                {r.schritte.map((s, i) => (
                  <div key={i} className="atlas-ceo-zeile">
                    <span aria-hidden="true">{s.ico}</span>
                    <p>{s.text}</p>
                    <span className="red-muted">{s.dauerMin}′</span>
                  </div>
                ))}
              </div>
              {r.hinweis && <p className="red-muted" style={{ marginTop: 8, fontSize: 12 }}>💡 {r.hinweis}</p>}
            </RedPanel>
          ))}
          <p className="red-muted" style={{ fontSize: 12 }}>
            Mock-Ergebnisse (deterministisch). Echte Fahrpläne folgen in Phase 3.
          </p>
        </div>
      )}
    </div>
  );
}
