import { useEffect, useRef } from "react";
import { hash } from "../../../../utils/canvas";
import { useReducedMotion } from "motion/react";
import type { LexisWort } from "../../../../database/schema";
import { adaptiveCanvasDprForBrowser } from "../../../../settings/adaptiveExperience";

/* 🪐 Wortuniversum (Vision 2.0, Säule 11): Beim Öffnen eines Wortes
 * steht es als Sonne im Zentrum; verwandte Wörter (Synonyme, Thema,
 * Wortart) kreisen als Planeten darum. Canvas 2D, deterministisch
 * (hash-seeded, kein Zufall), Klick auf einen Planeten wechselt das Wort.
 * prefers-reduced-motion → ein statisches Standbild. */


export type OrbitWort = { wort: LexisWort; beziehung: "synonym" | "antonym" | "thema" | "wortart" };

const BEZ_FARBE: Record<OrbitWort["beziehung"], string> = {
  synonym: "#34d399", antonym: "#f87171", thema: "#f59e0b", wortart: "#94a3b8",
};

export function WortUniversum({ zentrum, orbit, onWaehle }: {
  zentrum: LexisWort;
  orbit: OrbitWort[];
  onWaehle: (w: LexisWort) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = adaptiveCanvasDprForBrowser(2);
    const w = canvas.clientWidth, h = 240;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w / 2, cy = h / 2;
    const planeten = orbit.slice(0, 10).map((o, i) => ({
      ...o,
      r: 52 + (i % 3) * 34 + hash(o.wort.id) * 14,               // Bahnradius (3 Ringe)
      phase: hash(o.wort.id + "p") * Math.PI * 2,
      tempo: (0.00025 + hash(o.wort.id + "t") * 0.0002) / (1 + (i % 3) * 0.6), // Kepler: außen langsamer
      px: 0, py: 0,
    }));

    const zeichne = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      // Bahnen
      ctx.strokeStyle = "rgba(148,163,184,0.14)";
      ctx.lineWidth = 1;
      for (const ring of [52, 86, 120]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, ring + 10, (ring + 10) * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Planeten (hinten zuerst: nach sin(phase) sortieren)
      const jetzt = planeten.map((p) => {
        const wk = p.phase + (reduce ? 0 : t * p.tempo);
        p.px = cx + Math.cos(wk) * p.r;
        p.py = cy + Math.sin(wk) * p.r * 0.55;
        return { p, hinten: Math.sin(wk) < 0 };
      });
      const malePlanet = ({ p }: { p: typeof planeten[number] }) => {
        const farbe = BEZ_FARBE[p.beziehung];
        ctx.fillStyle = farbe;
        ctx.shadowColor = farbe;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#e6eaf5";
        ctx.font = "10px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(p.wort.wort, p.px, p.py - 9);
      };
      jetzt.filter((x) => x.hinten).forEach(malePlanet);
      // Sonne = das Wort
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 34);
      g.addColorStop(0, "rgba(255,244,214,0.95)");
      g.addColorStop(0.5, "rgba(245,158,11,0.55)");
      g.addColorStop(1, "rgba(245,158,11,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1b1405";
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(zentrum.wort.length > 12 ? zentrum.wort.slice(0, 11) + "…" : zentrum.wort, cx, cy + 4);
      jetzt.filter((x) => !x.hinten).forEach(malePlanet);
      // Debug-/Test-Handle
      (window as unknown as { __wortUni?: unknown }).__wortUni = {
        zentrum: zentrum.wort,
        planeten: planeten.map((p) => ({ wort: p.wort.wort, x: p.px, y: p.py, beziehung: p.beziehung })),
      };
    };

    let raf = 0;
    if (reduce) {
      zeichne(0);
    } else {
      const loop = (t: number) => { zeichne(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let best: typeof planeten[number] | null = null;
      let bestD = 20 * 20;
      for (const p of planeten) {
        const d = (p.px - mx) ** 2 + (p.py - my) ** 2;
        if (d < bestD) { bestD = d; best = p; }
      }
      if (best) onWaehle(best.wort);
    };
    canvas.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("click", onClick);
    };
  }, [zentrum, orbit, reduce, onWaehle]);

  if (!orbit.length) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>
        🪐 Wortuniversum — <span style={{ color: "var(--red-ink-gut)" }}>Synonyme</span> ·{" "}
        <span style={{ color: "var(--red-ink-schlecht)" }}>Gegenteile</span> ·{" "}
        <span style={{ color: "var(--red-ink-warn)" }}>Thema</span> ·{" "}
        <span style={{ color: "#94a3b8" }}>Wortart</span> — Klick fliegt zum Wort
      </div>
      <canvas ref={canvasRef} role="img" aria-label="Wort-Universum: deine Wörter als Sterne" style={{ width: "100%", display: "block", cursor: "pointer", borderRadius: 12, background: "rgba(8,12,24,0.45)" }} />
    </div>
  );
}
