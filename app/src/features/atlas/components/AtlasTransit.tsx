import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { RedPanel } from "../../../components/red-os/RedOsUi";
import { ATLAS_LINIEN, ATLAS_STATIONEN } from "../data/atlasData";
import { abfahrten, stationenVon, toggleFavorit, leseAtlas } from "../services/AtlasService";
import type { LinienTyp } from "../types/atlasTypes";

/* RED Atlas — ÖV-Bereich: Linien (Tram/Bus/Zug/S-Bahn), Stationen,
 * Mock-Fahrpläne mit Linienfarben. Daten kommen NUR aus AtlasService. */

const TYP_LABEL: Record<LinienTyp, string> = { tram: "🚊 Tram", bus: "🚌 Bus", zug: "🚆 Zug", sbahn: "🚈 S-Bahn" };

export function AtlasTransit({ onStation }: { onStation: (id: string) => void }) {
  const [db, update] = useDB();
  const favoriten = leseAtlas(db).favoriten;
  const [filter, setFilter] = useState<LinienTyp | "alle">("alle");
  const [offen, setOffen] = useState<string | null>("tram8");

  const linien = ATLAS_LINIEN.filter((l) => filter === "alle" || l.typ === filter);

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Public Transport" title="Linien & Fahrpläne">
        <div className="atlas-layerbar" role="group" aria-label="Linien filtern">
          {(["alle", "tram", "bus", "zug", "sbahn"] as const).map((t) => (
            <button key={t} className={`atlas-layer-chip${filter === t ? " active" : ""}`} onClick={() => setFilter(t)}>
              {t === "alle" ? "Alle" : TYP_LABEL[t]}
            </button>
          ))}
        </div>
        <div className="atlas-stack" style={{ marginTop: 10 }}>
          {linien.map((l) => (
            <div key={l.id} className="atlas-linie-karte">
              <button className="atlas-linie-kopf" onClick={() => setOffen(offen === l.id ? null : l.id)} aria-expanded={offen === l.id}>
                <span className="atlas-linien-badge" style={{ background: l.farbe }}>{l.name}</span>
                <span className="atlas-linie-titel">{l.von} → {l.nach}</span>
                <span className="red-muted">alle {l.taktMin} min</span>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={`${l.name} als Favorit ${favoriten.includes(l.id) ? "entfernen" : "merken"}`}
                  onClick={(e) => { e.stopPropagation(); update(toggleFavorit(l.id)); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); update(toggleFavorit(l.id)); } }}
                >
                  {favoriten.includes(l.id) ? "★" : "☆"}
                </span>
              </button>
              {offen === l.id && (
                <div className="atlas-linie-detail">
                  <div className="atlas-linien-strang" style={{ borderColor: l.farbe }}>
                    {stationenVon(l).map((s) => (
                      <button key={s.id} className="atlas-strang-halt" onClick={() => onStation(s.id)}>
                        <span className="atlas-strang-punkt" style={{ background: l.farbe }} />
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </RedPanel>

      <RedPanel eyebrow="Stationen" title="Bahnhöfe & Haltestellen">
        <div className="atlas-stationen-raster">
          {ATLAS_STATIONEN.map((s) => (
            <button key={s.id} className="atlas-station-karte" onClick={() => onStation(s.id)}>
              <strong>{s.typ === "bahnhof" ? "🚉" : s.typ === "tram" ? "🚊" : "🚌"} {s.name}</strong>
              <small className="red-muted">{s.stadt}{s.gleise ? ` · ${s.gleise} Gleise` : ""} · {s.linien.length} Linien</small>
              <small>{abfahrten(s.id, new Date(), 1).slice(0, 2).map((a) => `${a.linieName} in ${a.inMin}′`).join(" · ") || "—"}</small>
            </button>
          ))}
        </div>
      </RedPanel>
    </div>
  );
}
