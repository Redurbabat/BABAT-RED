import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 🗺 Literatur-Karte — interaktive Forschungs-Landkarte (Netzwerk aus
 * Papern, Clustern, Journalen und Debatten; Daten lokal gebündelt).
 * Integrierte Kimi-Sub-App, isoliert als iframe;
 * Quelle: tools/extern-apps/litmap. */
export function RedLitMap() {
  return (
    <section aria-labelledby="red-litmap-titel">
      <h2 id="red-litmap-titel" style={{ margin: "0 0 6px" }}>🗺 Literatur-Karte</h2>
      <ExternFrame
        slug="litmap"
        titel="Literatur-Karte"
        beschreibung="Interaktive Landkarte eines Forschungsfelds: Paper-Netzwerk, Cluster, Journale und Debatten — Daten lokal gebündelt."
      />
    </section>
  );
}
