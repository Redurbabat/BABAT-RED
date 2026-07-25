import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 📻 RED Radio — Weltradio (Radio-Browser-API + Leaflet-Karte), integrierte
 * Kimi-Sub-App. Läuft isoliert als iframe-App; Quelle: tools/extern-apps/radio. */
export function RedRadio() {
  return (
    <section aria-labelledby="red-radio-titel">
      <h2 id="red-radio-titel" style={{ margin: "0 0 6px" }}>📻 RED Radio</h2>
      <ExternFrame
        slug="radio"
        titel="RED Radio"
        beschreibung="Weltweite Radiosender mit Karte, Suche, Filtern und Favoriten."
        hinweis="Streams & Senderliste kommen live aus dem Internet (radio-browser.info) — offline nicht verfügbar"
        brauchtNetz
      />
    </section>
  );
}
