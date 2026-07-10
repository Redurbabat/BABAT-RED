import { useEffect } from "react";
import type { RefObject } from "react";
import { analyser } from "../services/SoundEngine";

/* ============================================================
 * 🎇 EINE Zeichen-Engine für alle Visualizer-Flächen (#56/#57/#64):
 * Modul-Panel, Vollbild (#63) und Screensaver (#75) nutzen denselben Loop —
 * keine Doppel-Implementierung. Canvas 2D, reduced-motion = Standbild.
 * ============================================================ */
export type VisModus = "kugel" | "balken" | "eq";

export function useVisualizerCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, modus: VisModus, akzent: string, uhr = false) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let glatt = 0;
    const daten = new Uint8Array(128);
    const peaks = new Array(10).fill(0); // #64: Peak-Hold je Band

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
      } else if (modus === "eq") {
        // #64: 10 Bänder mit Peak-Hold-Linie
        const n = 10;
        const bw = w / n;
        const jeBand = Math.floor(daten.length / n);
        for (let i = 0; i < n; i++) {
          let s = 0;
          for (let j = 0; j < jeBand; j++) s += daten[i * jeBand + j];
          const v = a ? s / jeBand / 255 : 0.08;
          if (v > peaks[i]) peaks[i] = v; else peaks[i] = Math.max(0, peaks[i] - 0.006);
          const bh = Math.max(2, v * h * 0.82);
          g.fillStyle = akzent;
          g.globalAlpha = 0.3 + v * 0.7;
          g.fillRect(i * bw + 4, h - bh, bw - 8, bh);
          // Peak-Linie
          g.globalAlpha = 0.9;
          const py = h - Math.max(4, peaks[i] * h * 0.82);
          g.fillRect(i * bw + 4, py - 2, bw - 8, 2.5);
        }
        g.globalAlpha = 1;
      } else {
        // 🔮 Kugel (#57)
        const cx = w / 2;
        const cy = h / 2;
        const r = Math.min(w, h) * 0.18 + glatt * Math.min(w, h) * 0.24;
        const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
        grad.addColorStop(0, "rgba(255,255,255,.85)");
        grad.addColorStop(0.35, akzent);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.fill();
        const t = performance.now() / 1000;
        for (let i = 0; i < 14; i++) {
          const winkel = t * (0.3 + (i % 5) * 0.12) + (i / 14) * Math.PI * 2;
          const or = r * 1.25 + (i % 3) * 8;
          const px = cx + Math.cos(winkel) * or;
          const py = cy + Math.sin(winkel) * or * 0.45;
          g.fillStyle = akzent;
          g.globalAlpha = 0.25 + glatt * 0.6;
          g.beginPath();
          g.arc(px, py, 1.6 + glatt * 2.5, 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = 1;
      }

      if (uhr) {
        // #75 Screensaver: große Uhr über dem Visualizer
        const jetzt = new Date();
        const hh = String(jetzt.getHours()).padStart(2, "0");
        const mm = String(jetzt.getMinutes()).padStart(2, "0");
        g.fillStyle = "rgba(255,255,255,.92)";
        g.font = `700 ${Math.round(h * 0.16)}px system-ui, sans-serif`;
        g.textAlign = "center";
        g.fillText(`${hh}:${mm}`, w / 2, h * 0.18);
      }
      if (!reduziert) raf = requestAnimationFrame(male);
    };
    male();
    return () => cancelAnimationFrame(raf);
  }, [canvasRef, modus, akzent, uhr]);
}
