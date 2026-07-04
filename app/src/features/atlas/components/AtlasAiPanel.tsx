import { useDB } from "../../../hooks/useDB";
import { RedPanel } from "../../../components/red-os/RedOsUi";
import { findAgent } from "../../agenten/data/agents";
import { ceoEmpfehlungen, leseAtlas } from "../services/AtlasService";
import { useLiveWetter } from "../hooks/useLiveWetter";

/* RED-CEO-Empfehlungen für Mobilität: regelbasiert aus Netzlage +
 * ECHTEM Kalender + seit Phase 4 ECHTEM Wetter (open-meteo).
 * KI-Formulierung folgt später über OllamaService. */
export function AtlasAiPanel() {
  const [db] = useDB();
  const ceo = findAgent("ceo");
  const { daten: wetterLive, status: wetterStatus } = useLiveWetter(leseAtlas(db).liveDaten);
  const wetterBasel = wetterLive?.find((w) => w.ort === "Basel");
  const empfehlungen = ceoEmpfehlungen(db, new Date(), wetterBasel);

  return (
    <RedPanel eyebrow={`RED CEO ${ceo?.emoji ?? "👑"} · Mobilität`} title="Empfehlung für deinen Weg">
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {empfehlungen.map((e, i) => (
          <div key={i} className="atlas-ceo-zeile" style={e.dringlich ? { borderColor: "rgba(251,113,133,.45)" } : undefined}>
            <span aria-hidden="true">{e.ico}</span>
            <p>{e.text}</p>
          </div>
        ))}
      </div>
      <p className={wetterStatus === "live" ? "atlas-live-badge" : "red-muted"} style={{ marginTop: 10, fontSize: 12 }}>
        {wetterStatus === "live"
          ? "📡 Mit echtem Wetter (open-meteo) + echtem Kalender."
          : "Regelbasiert (Wetter-Mock + echter Kalender) — KI-Formulierung folgt."}
      </p>
    </RedPanel>
  );
}
