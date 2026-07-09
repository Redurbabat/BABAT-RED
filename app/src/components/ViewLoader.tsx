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

  return (
    <div className="red-view-loader" role="status" aria-live="polite" aria-busy="true">
      <span className="red-view-loader-ring" aria-hidden="true" />
      {/* Skeleton-Zeilen: die Seite „deutet sich an", statt nur zu drehen */}
      <div aria-hidden="true" style={{ display: "grid", gap: 8, width: "min(420px, 80vw)", marginTop: 14 }}>
        {[80, 100, 60].map((b, i) => (
          <span key={i} className="red-skeleton" style={{ width: `${b}%`, height: i === 0 ? 22 : 12 }} />
        ))}
      </div>
      <span className="red-view-loader-text">Lädt…</span>
    </div>
  );
}
