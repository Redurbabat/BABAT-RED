import type { AtlasAbfahrt } from "../types/atlasTypes";
import { tinteAuf } from "../../../../utils/kontrast";

/* RED Atlas — Abfahrtstafel im SBB-Mobile-Stil (eine Wahrheit für
 * Dashboard, Stations- und Linien-Seite): Kopfzeile „Ab | Richtung",
 * absolute Abfahrtszeit (rot bei Verspätung, wie in der SBB-App),
 * Gleis-Chip und Rest-Minuten rechts. */

/** Absolute Abfahrtszeit aus „in X min" — reine Anzeige (HH:MM). */
function abZeit(inMin: number, jetzt = new Date()): string {
  const t = new Date(jetzt.getTime() + inMin * 60000);
  return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}

export function AtlasAbfahrtstafel({ liste, jetzt = new Date() }: {
  liste: AtlasAbfahrt[];
  jetzt?: Date;
}) {
  if (!liste.length) return <p className="red-muted">Keine Abfahrten gefunden.</p>;
  return (
    <div className="atlas-abfahrten">
      <div className="atlas-abfahrt-kopf" aria-hidden="true">
        <span className="atlas-abfahrt-kopf-linie">Linie</span>
        <span className="atlas-abfahrt-kopf-ab">Ab</span>
        <span>Richtung</span>
      </div>
      {liste.map((a, i) => {
        const spaet = a.status === "verspaetet";
        return (
          <div key={`${a.linieId}-${i}`} className="atlas-abfahrt-zeile">
            <span className="atlas-linien-badge" style={{ background: a.farbe, color: tinteAuf(a.farbe) }}>{a.linieName}</span>
            <span className={`atlas-abfahrt-ab${spaet ? " spaet" : ""}`}>
              {abZeit(a.inMin, jetzt)}
              {spaet && <span className="atlas-abfahrt-plus">+{a.verspaetungMin}′</span>}
            </span>
            <span className="atlas-abfahrt-ziel">{a.ziel}</span>
            {a.gleis && <span className="atlas-gleis-chip">Gl. {a.gleis}</span>}
            <span className={`atlas-abfahrt-zeit${spaet ? " spaet" : ""}`}>{a.inMin}′</span>
          </div>
        );
      })}
    </div>
  );
}
