import { useEffect, useRef, useState } from "react";
import { analyser } from "../services/SoundEngine";

/* ============================================================
 * 🎇 Sound-Visualizer (100er-Liste #56 + #57) — liest den AnalyserNode der
 * Sound Engine. Zwei Modi: „balken" (Frequenz-Balken) und „kugel" (pulsierende
 * Kugel zum Klang — Canvas 2D mit 3D-Look, bewusst KEIN three.js, Projekt-Muster).
 * Respektiert prefers-reduced-motion (statisches Bild statt Animation).
 * ============================================================ */
export function SoundVisualizer({ akzent }: { akzent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modus, setModus] = useState<"kugel" | "balken">("kugel");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let glatt = 0; // geglättete Amplitude
    const daten = new Uint8Array(128);

    const male = () => {
      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);
      const a = analyser();
      let amp = 0.15;
      if (a) {
        a.getByteFrequencyData(daten);
        let sum = 0;
        for (let i = 0; i < daten.length; i++) sum += daten[i];
        amp = sum / daten.length / 255;
      }
      glatt += (amp - glatt) * 0.12;

      if (modus === "balken") {
        const n = 48;
        const bw = w / n;
        for (let i = 0; i < n; i++) {
          const v = a ? daten[Math.floor((i / n) * daten.length)] / 255 : 0.1;
          const bh = Math.max(2, v * h * 0.85);
          g.fillStyle = akzent;
          g.globalAlpha = 0.35 + v * 0.65;
          g.fillRect(i * bw + 1, h - bh, bw - 2, bh);
        }
        g.globalAlpha = 1;
      } else {
        // 🔮 Kugel: Radial-Gradient + Ring-Partikel, Radius pulsiert mit dem Klang
        const cx = w / 2;
        const cy = h / 2;
        const r = h * 0.22 + glatt * h * 0.3;
        const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
        grad.addColorStop(0, "rgba(255,255,255,.85)");
        grad.addColorStop(0.35, akzent);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.fill();
        // Orbit-Partikel
        const t = performance.now() / 1000;
        for (let i = 0; i < 14; i++) {
          const winkel = t * (0.3 + (i % 5) * 0.12) + (i / 14) * Math.PI * 2;
          const or = r * 1.25 + (i % 3) * 8;
          const px = cx + Math.cos(winkel) * or;
          const py = cy + Math.sin(winkel) * or * 0.45; // flache Ellipse = Tiefen-Look
          g.fillStyle = akzent;
          g.globalAlpha = 0.25 + glatt * 0.6;
          g.beginPath();
          g.arc(px, py, 1.6 + glatt * 2.5, 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      if (!reduziert) raf = requestAnimationFrame(male);
    };
    male();
    return () => cancelAnimationFrame(raf);
  }, [modus, akzent]);

  return (
    <div className="wow-card" style={{ padding: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
        <b style={{ fontSize: 12 }}>🎇 Visualizer</b>
        <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 10.5, background: modus === "kugel" ? "rgba(30,215,96,.18)" : undefined }} onClick={() => setModus("kugel")}>🔮 Kugel</button>
        <button className="wow-chip" style={{ fontSize: 10.5, background: modus === "balken" ? "rgba(30,215,96,.18)" : undefined }} onClick={() => setModus("balken")}>📊 Balken</button>
      </div>
      <canvas ref={canvasRef} width={640} height={180} data-visualizer="1" style={{ width: "100%", height: 150, display: "block", borderRadius: 8 }} />
    </div>
  );
}
