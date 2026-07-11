import { useEffect, useState } from "react";
import { fpsOverlayAn, FPS_OVERLAY_EVENT } from "./services/fpsOverlay";

/* ============================================================
 * 📟 FPS-Overlay (Team Control #91/#92) — togglebares Entwickler-
 * Overlay, das die Bildrate app-weit in einer Ecke einblendet.
 * Selbst-enthalten: liest den Schalter aus localStorage, hört auf
 * das FPS_OVERLAY_EVENT (Sofort-Wirkung ohne Reload) und misst nur
 * dann per requestAnimationFrame, wenn es sichtbar ist. Wird EINMAL
 * in der RedOsShell gemountet (Muster MiniPlayer).
 * ============================================================ */

export function FpsOverlay() {
  const [an, setAn] = useState(() => fpsOverlayAn());
  const [fps, setFps] = useState(0);

  useEffect(() => {
    const onToggle = (e: Event) => setAn(!!(e as CustomEvent).detail);
    window.addEventListener(FPS_OVERLAY_EVENT, onToggle);
    return () => window.removeEventListener(FPS_OVERLAY_EVENT, onToggle);
  }, []);

  useEffect(() => {
    if (!an) return;
    let raf = 0, frames = 0, last = performance.now(), stop = false;
    const loop = (t: number) => {
      frames++;
      if (t - last >= 500) { // 2×/s aktualisieren
        setFps(Math.round((frames * 1000) / (t - last)));
        frames = 0; last = t;
      }
      if (!stop) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { stop = true; cancelAnimationFrame(raf); };
  }, [an]);

  if (!an) return null;
  const farbe = fps >= 50 ? "#34d399" : fps >= 30 ? "#fbbf24" : "#f87171";
  return (
    <div data-e2e="fps-overlay" style={{
      position: "fixed", top: "calc(env(safe-area-inset-top, 0px) + 8px)", right: 10, zIndex: 9999,
      pointerEvents: "none", padding: "3px 8px", borderRadius: 8,
      background: "rgba(10,12,18,0.72)", border: `1px solid ${farbe}`, color: farbe,
      font: "700 12px/1.1 ui-monospace, monospace", letterSpacing: 0.3, backdropFilter: "blur(4px)",
    }}>
      {fps || "–"} FPS
    </div>
  );
}
