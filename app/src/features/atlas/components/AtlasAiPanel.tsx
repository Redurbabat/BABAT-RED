import { useDB } from "../../../hooks/useDB";
import { RedPanel } from "../../../components/red-os/RedOsUi";
import { findAgent } from "../../agenten/data/agents";
import { ceoEmpfehlungen } from "../services/AtlasService";

/* RED-CEO-Empfehlungen für Mobilität (Phase 1: regelbasiert aus
 * Wetter-/Netz-Mock + ECHTEM Kalender; KI-Formulierung folgt später
 * über OllamaService — gleiche Architektur wie das Tages-Briefing). */
export function AtlasAiPanel() {
  const [db] = useDB();
  const ceo = findAgent("ceo");
  const empfehlungen = ceoEmpfehlungen(db);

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
      <p className="red-muted" style={{ marginTop: 10, fontSize: 12 }}>
        Phase 1: regelbasiert (Mock-Netz + echter Kalender). Echte Live-Daten &amp; KI-Formulierung folgen — siehe docs/RED_ATLAS.md.
      </p>
    </RedPanel>
  );
}
