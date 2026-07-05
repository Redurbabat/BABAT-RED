import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { parallaxAn, useRedLook } from "../../settings/redLook";

/* ============================================================
 * 🧊 Echte 3D-Tiefe — Pointer-Parallax zwischen den Ebenen.
 * Setzt rAF-gedrosselt die CSS-Variablen --tiefe-x/--tiefe-y (-1…1)
 * am <html>; wow.css verschiebt damit Gargantua/Aurora/Gitter mit
 * unterschiedlichen Faktoren gegenläufig zur Maus → räumliche Tiefe
 * zwischen Hintergrund, Mittelgrund und Inhalt. Headless (rendert
 * nichts), nur transform-basiert (Kompositor, 60fps). Aus bei
 * prefers-reduced-motion oder wenn der Look es nicht erlaubt;
 * ohne Variablen (Fallback 0) bewegt sich nichts.
 * ============================================================ */
export function ParallaxTiefe() {
  const look = useRedLook();
  const reduce = useReducedMotion();
  const an = !reduce && parallaxAn(look);

  useEffect(() => {
    const el = document.documentElement;
    if (!an) {
      el.style.removeProperty("--tiefe-x");
      el.style.removeProperty("--tiefe-y");
      return;
    }
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.setProperty("--tiefe-x", tx.toFixed(3));
          el.style.setProperty("--tiefe-y", ty.toFixed(3));
        });
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
      el.style.removeProperty("--tiefe-x");
      el.style.removeProperty("--tiefe-y");
    };
  }, [an]);

  return null;
}
