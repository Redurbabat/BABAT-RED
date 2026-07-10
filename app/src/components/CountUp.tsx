import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/* ============================================================
 * 🔢 CountUp (500er #492) — Zahl zählt beim Erscheinen dezent hoch.
 * reduced-motion-safe: dann sofort der Endwert, keine Animation.
 * Keine Dependency (eigenes rAF, ease-out), Nachkommastellen erhalten.
 * ============================================================ */
export function CountUp({ value, dauer = 650, dezimal, suffix = "", praefix = "" }: {
  value: number;
  dauer?: number;
  dezimal?: number;
  suffix?: string;
  praefix?: string;
}) {
  const reduce = useReducedMotion();
  const nachkomma = dezimal ?? (Number.isInteger(value) ? 0 : 1);
  const [anzeige, setAnzeige] = useState(reduce ? value : 0);
  const vonRef = useRef(0);

  useEffect(() => {
    if (reduce) { setAnzeige(value); return; }
    const start = vonRef.current;
    const delta = value - start;
    if (delta === 0) { setAnzeige(value); return; }
    let raf = 0;
    let t0 = 0;
    const schritt = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / dauer);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out-cubic
      setAnzeige(start + delta * eased);
      if (p < 1) raf = requestAnimationFrame(schritt);
      else vonRef.current = value;
    };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [value, dauer, reduce]);

  const txt = anzeige.toLocaleString("de-CH", { minimumFractionDigits: nachkomma, maximumFractionDigits: nachkomma });
  return <span data-e2e="countup">{praefix}{txt}{suffix}</span>;
}
