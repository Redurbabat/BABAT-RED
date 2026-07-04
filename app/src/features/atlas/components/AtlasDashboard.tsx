import { useDB } from "../../../hooks/useDB";
import { RedPanel } from "../../../components/red-os/RedOsUi";
import { abfahrten, findeLinie, findeStation, leseAtlas, netzStatus, wetterHeute } from "../services/AtlasService";
import { useLiveAbfahrten } from "../hooks/useLiveAbfahrten";
import { AtlasAiPanel } from "./AtlasAiPanel";
import { AtlasMap } from "./AtlasMap";
import type { AtlasBereich } from "./AtlasPage";

/* RED Atlas — Dashboard: Karte, Wetter, ÖV-Status, Favoriten,
 * nächste Abfahrten, RED-CEO-Empfehlung. Alles aus AtlasService. */
export function AtlasDashboard({ onBereich, onStation }: {
  onBereich: (b: AtlasBereich) => void;
  onStation: (id: string) => void;
}) {
  const [db] = useDB();
  const { favoriten, liveDaten } = leseAtlas(db);
  const wetter = wetterHeute();
  const status = netzStatus();
  const gestoert = status.filter((s) => s.status === "verspaetet");
  const { daten: liveSbb, status: liveStatus } = useLiveAbfahrten("Basel SBB", liveDaten, 6);
  const sbbAbfahrten = (liveSbb ?? abfahrten("bs_bahnhofsbb", new Date(), 1)).slice(0, 4);

  return (
    <div className="atlas-stack">
      <AtlasMap kompakt onStation={onStation} />

      <AtlasAiPanel />

      <div className="red-grid red-grid-three">
        <RedPanel eyebrow="⛅ Wetter" title="Schweiz heute">
          <div className="atlas-stack" style={{ gap: 6 }}>
            {wetter.slice(0, 4).map((w) => (
              <div key={w.ort} className="atlas-abfahrt-zeile">
                <span>{w.ico}</span>
                <span className="atlas-abfahrt-ziel">{w.ort}</span>
                <span className="red-muted">💧 {w.regenProzent} %</span>
                <span className="atlas-abfahrt-zeit">{w.tempC} °C</span>
              </div>
            ))}
          </div>
        </RedPanel>

        <RedPanel eyebrow="🚉 ÖV-Status" title={gestoert.length ? `${gestoert.length} Störung${gestoert.length === 1 ? "" : "en"}` : "Alles pünktlich"}>
          <div className="atlas-stack" style={{ gap: 6 }}>
            {(gestoert.length ? gestoert : status.slice(0, 4)).map((s) => (
              <div key={s.linie.id} className="atlas-abfahrt-zeile">
                <span className="atlas-linien-badge" style={{ background: s.linie.farbe }}>{s.linie.name}</span>
                <span className={`atlas-abfahrt-ziel${s.status === "verspaetet" ? " spaet" : ""}`}>{s.text}</span>
              </div>
            ))}
          </div>
          <button className="red-list-row" style={{ marginTop: 8 }} onClick={() => onBereich("transit")}>
            <span>🚊</span><strong>Alle Linien & Fahrpläne</strong>
          </button>
        </RedPanel>

        <RedPanel eyebrow="★ Favoriten" title="Schnellzugriff">
          <div className="atlas-stack" style={{ gap: 6 }}>
            {favoriten.length ? favoriten.map((id) => {
              const station = findeStation(id);
              const linie = findeLinie(id);
              if (station) {
                return (
                  <button key={id} className="red-list-row" onClick={() => onStation(id)}>
                    <span>🚉</span><strong>{station.name}</strong>
                  </button>
                );
              }
              if (linie) {
                return (
                  <button key={id} className="red-list-row" onClick={() => onBereich("transit")}>
                    <span className="atlas-linien-badge" style={{ background: linie.farbe }}>{linie.name}</span>
                    <strong>{linie.von} → {linie.nach}</strong>
                  </button>
                );
              }
              return null;
            }) : <p className="red-muted">Noch keine Favoriten — ★ bei Linien und Stationen setzen.</p>}
          </div>
        </RedPanel>
      </div>

      <RedPanel eyebrow={liveStatus === "live" ? "Nächste Abfahrten · 📡 LIVE" : "Nächste Abfahrten"} title="Basel SBB">
        <div className="atlas-abfahrten">
          {sbbAbfahrten.map((a, i) => (
            <div key={`${a.linieId}-${i}`} className="atlas-abfahrt-zeile">
              <span className="atlas-linien-badge" style={{ background: a.farbe }}>{a.linieName}</span>
              <span className="atlas-abfahrt-ziel">{a.ziel}</span>
              {a.gleis && <span className="red-muted">Gleis {a.gleis}</span>}
              <span className={`atlas-abfahrt-zeit${a.status === "verspaetet" ? " spaet" : ""}`}>
                {a.inMin}′{a.status === "verspaetet" ? ` (+${a.verspaetungMin})` : ""}
              </span>
            </div>
          ))}
        </div>
        <button className="red-list-row" style={{ marginTop: 8 }} onClick={() => onStation("bs_bahnhofsbb")}>
          <span>🚉</span><strong>Basel SBB im Detail</strong>
        </button>
      </RedPanel>
    </div>
  );
}
