import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 🌊 Open Sea — Echtzeit-Ozean als Canvas-Simulation (Wellen, Licht,
 * Atmosphäre), integrierte Kimi-Sub-App. Ruhige Begleit-Szene zur
 * Universe-Domäne; läuft isoliert als iframe-App.
 * Quelle: tools/extern-apps/opensea. */
export function RedOpenSea() {
  return (
    <section aria-labelledby="red-opensea-titel">
      <h2 id="red-opensea-titel" style={{ margin: "0 0 6px" }}>🌊 Open Sea</h2>
      <ExternFrame
        slug="opensea"
        titel="Open Sea"
        beschreibung="Realtime-Ozean: eine ruhige, interaktive Wellen-Simulation zum Abschalten."
      />
    </section>
  );
}
