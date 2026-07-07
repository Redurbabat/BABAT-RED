import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import { HEALTH_ROUTEN } from "../data/healthRouten";
import { routenDauerMin, routenDistanzKm } from "../services/AtlasService";

/* RED Atlas Phase 5 — Health-Routen: kuratierte Lauf-/Velostrecken in
 * Basel mit echt berechneter Distanz (Haversine). Persönliche
 * GPS-Strecken folgen mit dem Health OS (Master-Plan R4). */
export function AtlasRouten({ onKarte }: { onKarte: (routeId: string) => void }) {
  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="❤️ Health Routes" title="Lauf- & Velostrecken Basel">
        <p className="red-muted" style={{ fontSize: 13 }}>
          Distanzen echt aus den Wegpunkten berechnet. Deine eigenen GPS-Strecken kommen mit dem RED Health OS dazu.
        </p>
        <div className="atlas-stationen-raster">
          {HEALTH_ROUTEN.map((r) => {
            const km = routenDistanzKm(r.koordinaten);
            const min = routenDauerMin(km, r.typ);
            return (
              <div key={r.id} className="atlas-station-karte" style={{ cursor: "default", borderColor: `color-mix(in srgb, ${r.farbe} 45%, transparent)` }}>
                <strong>{r.typ === "lauf" ? "🏃" : "🚴"} {r.name}</strong>
                <small className="red-muted">Start: {r.start}</small>
                <small>{r.beschreibung}</small>
                <small style={{ fontWeight: 700 }}>{km} km · ~{min} min {r.typ === "lauf" ? "Laufen" : "Velo"}</small>
                <div style={{ marginTop: 6 }}>
                  <RedButton onClick={() => onKarte(r.id)}>🗺️ Auf Karte zeigen</RedButton>
                </div>
              </div>
            );
          })}
        </div>
      </RedPanel>
    </div>
  );
}
