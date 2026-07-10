import { useEffect, useRef } from "react";
import { analyser } from "../services/SoundEngine";

/* ============================================================
 * 🌌 #62: Ambient-Hintergrund pulsiert im Takt — ein weicher Radial-Glow
 * hinter dem Musik-Modul, dessen Stärke der Klang-Amplitude folgt.
 * Direktes Style-Mutieren per rAF (keine React-Re-Renders); bei
 * prefers-reduced-motion bleibt er statisch-dezent. Nur im Musik-Modul.
 * ============================================================ */
export function PulsAmbient({ farbe }: { farbe: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "0.12";
      return;
    }
    let raf = 0;
    let glatt = 0;
    const daten = new Uint8Array(64);
    const tick = () => {
      const a = analyser();
      let amp = 0;
      if (a) {
        a.getByteFrequencyData(daten);
        let s = 0;
        for (let i = 0; i < daten.length; i++) s += daten[i];
        amp = s / daten.length / 255;
      }
      glatt += (amp - glatt) * 0.1;
      el.style.opacity = String(0.08 + glatt * 0.3);
      el.style.transform = `scale(${1 + glatt * 0.12})`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-e2e="puls-ambient"
      style={{
        position: "absolute", inset: "-10%", pointerEvents: "none", zIndex: 0,
        background: `radial-gradient(ellipse at 50% 30%, ${farbe}44 0%, transparent 60%)`,
        opacity: 0.08, transition: "background .6s ease", willChange: "opacity, transform",
      }} />
  );
}
