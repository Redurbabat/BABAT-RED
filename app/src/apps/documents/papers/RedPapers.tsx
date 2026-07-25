import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 📑 RED Papers — Zotero-artige Literaturverwaltung mit 502 echten
 * KI-Papern (arXiv-Metadaten, lokal gebündelt), integrierte Kimi-Sub-App.
 * Läuft isoliert als iframe-App; Quelle: tools/extern-apps/papers. */
export function RedPapers() {
  return (
    <section aria-labelledby="red-papers-titel">
      <h2 id="red-papers-titel" style={{ margin: "0 0 6px" }}>📑 RED Papers</h2>
      <ExternFrame
        slug="papers"
        titel="RED Papers"
        beschreibung="Literaturverwaltung im Zotero-Stil: 502 echte KI-Paper mit Sammlungen, Suche, Notizen und Zitaten (Daten lokal gebündelt)."
        hinweis="PDF-Links öffnen arXiv im Internet"
      />
    </section>
  );
}
