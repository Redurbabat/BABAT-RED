import { useEffect, useState } from "react";
// Startup boundary: the kit barrel also pulls unrelated widget CSS into boot.
import { Skeleton, SkeletonGroup, SkeletonText } from "../touch/components/Skeleton";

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
      <div className="red-view-loader red-touch-scope ui-touch-root" role="alert" data-e2e="loader-timeout">
        <span aria-hidden="true" style={{ fontSize: 28 }}>📡</span>
        <span className="red-view-loader-text" style={{ maxWidth: 340, textAlign: "center" }}>
          Dieser Bereich lädt seit mehr als acht Sekunden.
          Bitte prüfe die Verbindung oder lade die App erneut.
        </span>
        <button className="wow-btn red-view-loader-retry" style={{ marginTop: 10 }} onClick={() => window.location.reload()}>
          🔄 Neu laden
        </button>
      </div>
    );
  }

  return (
    <div className="red-view-loader red-touch-scope ui-touch-root" role="status" aria-live="polite" data-e2e="view-skeleton">
      <SkeletonGroup busy busyLabel="Bereich lädt" style={{ width: "min(960px, 100%)" }}>
        <div aria-hidden="true" style={{ display: "grid", gap: 12 }}>
          <Skeleton width="42%" height={28} />
          <SkeletonText lines={2} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {[0, 1, 2, 3, 4, 5].map(index => <Skeleton key={index} height={88} radius="var(--red-radius-panel)" />)}
          </div>
        </div>
      </SkeletonGroup>
      <span className="red-view-loader-text" aria-hidden="true">Lädt…</span>
    </div>
  );
}
