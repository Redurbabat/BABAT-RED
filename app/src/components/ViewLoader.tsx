import { useEffect, useState } from "react";

/* ============================================================
 * ⏳ ViewLoader — einheitlicher Ladezustand für JEDEN lazy geladenen
 * Bereich. Nachtschicht Block 1: nach 8 s Timeout kippt er ehrlich in
 * einen Fehlerzustand mit Retry (Neu-Laden) — vorher konnte ein
 * hängender Chunk-Download (schlechtes Netz) endlos drehen (das war
 * der „Word-Galaxy-Spinner"). Skeleton-Zeilen statt nur Ring.
 * Respektiert prefers-reduced-motion über die CSS-Klassen. Rein additiv.
 * ============================================================ */

const TIMEOUT_MS = 8_000;

export function ViewLoader() {
  const [haengt, setHaengt] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setHaengt(true), TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, []);

  if (haengt) {
    return (
      <div className="red-view-loader" role="alert" data-e2e="loader-timeout">
        <span aria-hidden="true" style={{ fontSize: 28 }}>📡</span>
        <span className="red-view-loader-text" style={{ maxWidth: 340, textAlign: "center" }}>
          Das dauert ungewöhnlich lange — wahrscheinlich hakt die Verbindung.
          Deine Daten sind sicher, sie liegen lokal auf diesem Gerät.
        </span>
        <button className="wow-btn" style={{ marginTop: 10 }} onClick={() => window.location.reload()}>
          🔄 Neu laden
        </button>
      </div>
    );
  }

  // neu #72: seitenförmiges Skeleton statt Spinner — die künftige Struktur
  // (Hero-Kopf + Karten-Raster) deutet sich an, wirkt schneller & ruhiger.
  return (
    <div role="status" aria-live="polite" aria-busy="true" aria-label="Bereich lädt"
      style={{ width: "min(960px, 94vw)", margin: "0 auto", padding: "8px 2px" }} data-e2e="view-skeleton">
      {/* Hero-Kopf */}
      <span className="red-skeleton" style={{ display: "block", width: "42%", height: 30, marginBottom: 10 }} />
      <span className="red-skeleton" style={{ display: "block", width: "66%", height: 14, marginBottom: 24 }} />
      {/* Karten-Raster */}
      <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="red-skeleton" style={{ height: 108, borderRadius: 14 }} />
        ))}
      </div>
      <span className="red-view-loader-text" style={{ display: "block", textAlign: "center", marginTop: 18, opacity: 0.6 }}>Lädt…</span>
    </div>
  );
}
