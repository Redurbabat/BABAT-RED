import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 🛰 RED Satelliten — Echtzeit-Satellitenbahnen auf dem 3D-Globus
 * (satellite.js SGP4-Propagation, TLE-Snapshots lokal gebündelt; live
 * frischt CelesTrak im Hintergrund auf). Integrierte Kimi-Sub-App,
 * isoliert als iframe; Quelle: tools/extern-apps/satelliten. */
export function RedSatelliten() {
  return (
    <section aria-labelledby="red-satelliten-titel">
      <h2 id="red-satelliten-titel" style={{ margin: "0 0 6px" }}>🛰 Satelliten</h2>
      <ExternFrame
        slug="satelliten"
        titel="Satelliten"
        beschreibung="Echtzeit-Satellitenbahnen auf dem 3D-Globus (SGP4, TLE-Daten lokal gebündelt)."
        hinweis="Live-Aktualisierung der Bahndaten via CelesTrak, offline läuft der Snapshot"
      />
    </section>
  );
}
