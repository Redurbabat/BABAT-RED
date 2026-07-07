import { useMemo, useState } from "react";
import { RedPanel } from "../../../../components/red-os/RedOsUi";
import type { LadenKette } from "../types/atlasTypes";
import { ladenKetten, laedenMitStatus } from "../services/AtlasService";

/* ============================================================
 * RED Atlas — Läden (Phase „Switzerland", Stufe 1).
 * Migros/Coop/Denner/Aldi/Lidl in Basel mit „jetzt offen"-Status,
 * Ketten-Filter, Suche und Sprung zur nächsten ÖV-Station.
 * Nur Mockdaten über AtlasService — UI bleibt bei echten Quellen
 * unverändert (docs/RED_ATLAS_SWITZERLAND.md).
 * ============================================================ */
export function AtlasShops({ onStation }: { onStation: (stationId: string) => void }) {
  const [kette, setKette] = useState<LadenKette | "alle">("alle");
  const [suche, setSuche] = useState("");
  const ketten = ladenKetten();

  const laeden = useMemo(() => {
    const q = suche.trim().toLowerCase();
    return laedenMitStatus(kette).filter(
      (l) => !q || l.laden.name.toLowerCase().includes(q) || l.laden.adresse.toLowerCase().includes(q)
    );
  }, [kette, suche]);

  const offen = laeden.filter((l) => l.offen).length;

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Shops" title="Läden in Basel">
        <p className="red-muted" style={{ marginTop: -4, marginBottom: 10, fontSize: 13 }}>
          {offen} von {laeden.length} jetzt offen
        </p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          <button
            className={`atlas-layer-chip${kette === "alle" ? " active" : ""}`}
            onClick={() => setKette("alle")}
          >
            Alle
          </button>
          {(Object.keys(ketten) as LadenKette[]).map((k) => (
            <button
              key={k}
              className={`atlas-layer-chip${kette === k ? " active" : ""}`}
              style={kette === k ? { borderColor: ketten[k].farbe } : undefined}
              onClick={() => setKette(k)}
            >
              <span aria-hidden="true" style={{ color: ketten[k].farbe }}>●</span> {ketten[k].label}
            </button>
          ))}
        </div>
        <input
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="🔍 Filiale oder Strasse suchen…"
          style={{ width: "100%", marginBottom: 12 }}
          aria-label="Läden durchsuchen"
        />
        <div className="atlas-stationen-raster">
          {laeden.map(({ laden, kette: k, offen, statusText, schliesstBald, station }) => (
            <div key={laden.id} className="atlas-station-karte" style={{ cursor: "default", borderLeft: `3px solid ${k.farbe}` }}>
              <strong>{laden.name}</strong>
              <small className="red-muted">{laden.adresse}</small>
              <small>
                <span style={{ color: offen ? (schliesstBald ? "#f59f00" : "#37b24d") : "#868e96", fontWeight: 700 }}>
                  {offen ? (schliesstBald ? "● schliesst bald" : "● offen") : "○"} {statusText}
                </span>
              </small>
              {laden.hinweis && <small className="red-muted">ℹ️ {laden.hinweis}</small>}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                {station && (
                  <button className="atlas-layer-chip" onClick={() => onStation(station.id)} title={`Nächste Haltestelle: ${station.name}`}>
                    🚊 {station.name}
                  </button>
                )}
                <a
                  className="atlas-layer-chip"
                  href={`https://www.openstreetmap.org/?mlat=${laden.koordinaten[1]}&mlon=${laden.koordinaten[0]}#map=18/${laden.koordinaten[1]}/${laden.koordinaten[0]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  🗺️ Karte
                </a>
              </div>
            </div>
          ))}
          {!laeden.length && <p className="red-muted">Keine Filiale gefunden — Filter oder Suche anpassen.</p>}
        </div>
        <p className="red-muted" style={{ fontSize: 12, marginTop: 10 }}>
          Stufe 1: realistische Mock-Öffnungszeiten. Echte Quelle (OSM/Ketten-Daten) folgt — siehe docs/RED_ATLAS_SWITZERLAND.md.
        </p>
      </RedPanel>
    </div>
  );
}
