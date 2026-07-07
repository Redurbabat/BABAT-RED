import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import { findAgent } from "../../../ai/agenten/data/agents";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { merkeEreignis } from "../../../ai/agenten/services/MemoryService";
import { ceoEmpfehlungen, leseAtlas } from "../services/AtlasService";
import { useLiveWetter } from "../hooks/useLiveWetter";

/* RED-CEO-Empfehlungen für Mobilität: regelbasiert aus Netzlage +
 * ECHTEM Kalender + ECHTEM Wetter (Phase 4). Seit Phase 5 formuliert
 * die KI (OllamaService: Ollama/Groq/…) die Empfehlung optional aus —
 * Mechanik bleibt deterministisch, KI verbessert nur den Text. */
export function AtlasAiPanel() {
  const [db] = useDB();
  const ceo = findAgent("ceo");
  const { daten: wetterLive, status: wetterStatus } = useLiveWetter(leseAtlas(db).liveDaten);
  const wetterBasel = wetterLive?.find((w) => w.ort === "Basel");
  const empfehlungen = ceoEmpfehlungen(db, new Date(), wetterBasel);
  const [kiText, setKiText] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const ausformulieren = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        `Du bist RED CEO und berätst zur Mobilität in Basel. Formuliere aus den Fakten EINE zusammenhängende, natürliche Empfehlung in 2-3 deutschen Sätzen. Wichtigstes zuerst, keine Aufzählung, keine Floskeln, nichts dazu erfinden.`,
        empfehlungen.map((e) => `- ${e.text}`).join("\n")
      );
      setKiText(text.trim());
      dbStore.update(merkeEreignis("RED CEO hat die Mobilitäts-Empfehlung ausformuliert.", "atlas"));
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "KI nicht erreichbar.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <RedPanel eyebrow={`RED CEO ${ceo?.emoji ?? "👑"} · Mobilität`} title="Empfehlung für deinen Weg">
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <RedButton onClick={ausformulieren} disabled={laedt}>{laedt ? "…" : "✨ Vom CEO ausformulieren"}</RedButton>
      </div>
      {kiText ? (
        <p style={{ lineHeight: 1.6 }}>{kiText}</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {empfehlungen.map((e, i) => (
            <div key={i} className="atlas-ceo-zeile" style={e.dringlich ? { borderColor: "rgba(251,113,133,.45)" } : undefined}>
              <span aria-hidden="true">{e.ico}</span>
              <p>{e.text}</p>
            </div>
          ))}
        </div>
      )}
      {fehler && <p className="red-muted" style={{ marginTop: 8 }}>⚠️ {fehler}</p>}
      <p className={wetterStatus === "live" ? "atlas-live-badge" : "red-muted"} style={{ marginTop: 10, fontSize: 12 }}>
        {wetterStatus === "live"
          ? "📡 Mit echtem Wetter (open-meteo) + echtem Kalender."
          : "Regelbasiert (Wetter-Mock + echter Kalender) — KI-Formulierung folgt."}
      </p>
    </RedPanel>
  );
}
