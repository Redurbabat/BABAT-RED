/* ============================================================
 * ⏳ ViewLoader — einheitlicher, markengerechter Ladezustand für JEDEN lazy
 * geladenen Bereich (ersetzt das nackte „Lädt…"). Ruhiger Puls im RED-Look,
 * respektiert prefers-reduced-motion über die CSS-Klasse. Rein additiv.
 * ============================================================ */

export function ViewLoader() {
  return (
    <div className="red-view-loader" role="status" aria-live="polite" aria-busy="true">
      <span className="red-view-loader-ring" aria-hidden="true" />
      <span className="red-view-loader-text">Lädt…</span>
    </div>
  );
}
