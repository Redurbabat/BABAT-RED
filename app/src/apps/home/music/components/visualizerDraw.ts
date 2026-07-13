import { useEffect } from "react";
import type { RefObject } from "react";
import { analyser } from "../services/SoundEngine";
import { playerAnalyser } from "../services/PlayerEngine";
import { neuerVis3dState, maleLinien3d, maleLandschaft, maleTunnel, maleSterne } from "./visualizerDraw3d";

/* ============================================================
 * 🎇 EINE Zeichen-Engine für alle Visualizer-Flächen (#56/#57/#64):
 * Modul-Panel, Vollbild (#63) und Screensaver (#75) nutzen denselben Loop —
 * keine Doppel-Implementierung. Canvas 2D, reduced-motion = Standbild.
 * MEGA-500 Block F: 4 pseudo-3D-Modi (visualizerDraw3d.ts), Quelle =
 * Klangwelt ODER Titel-Player, Demo-Modus ohne Musik (#150).
 * ============================================================ */
export type VisModus = "kugel" | "balken" | "eq" | "kassette" | "vinyl" | "welle" | "partikel"
  | "linien3d" | "landschaft" | "tunnel" | "sterne";

export function useVisualizerCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, modus: VisModus, akzent: string, uhr = false) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let glatt = 0;
    let spulWinkel = 0; // #72/#59: kumulierter Drehwinkel (Spulen/Vinyl)
    const daten = new Uint8Array(128);
    const zeitDaten = new Uint8Array(256); // #60: Wellenform (Time-Domain)
    const peaks = new Array(10).fill(0); // #64: Peak-Hold je Band
    // #61: Partikel-Feld (Position, Geschwindigkeit, Leben)
    const partikel: { x: number; y: number; vx: number; vy: number; leben: number }[] = [];
    const st3d = neuerVis3dState(); // Block F: Zustand der 3D-Modi

    const male = () => {
      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);
      // Quelle: Klangwelt-Analyser, sonst Titel-Player; ganz ohne Musik → Demo (#150)
      const a = analyser() ?? playerAnalyser();
      let amp = 0.15;
      if (a) {
        a.getByteFrequencyData(daten);
        let sum = 0;
        for (let i = 0; i < daten.length; i++) sum += daten[i];
        amp = sum / daten.length / 255;
      } else {
        const t = performance.now() / 1000;
        for (let i = 0; i < daten.length; i++) {
          daten[i] = Math.round((Math.sin(t * 2 + i * 0.22) * 0.5 + 0.5) * (1 - i / daten.length) * 150);
        }
        amp = 0.25 + Math.sin(t * 1.7) * 0.12;
      }
      glatt += (amp - glatt) * 0.12;

      if (modus === "linien3d") {
        maleLinien3d(g, w, h, akzent, daten, st3d);
      } else if (modus === "landschaft") {
        maleLandschaft(g, w, h, akzent, daten, st3d);
      } else if (modus === "tunnel") {
        maleTunnel(g, w, h, akzent, daten, st3d);
      } else if (modus === "sterne") {
        maleSterne(g, w, h, akzent, daten, st3d);
      } else if (modus === "balken") {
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
      } else if (modus === "kassette") {
        // 📼 #72 Retro-Kassette: Spulen drehen sich, solange Klang anliegt
        spulWinkel += 0.02 + glatt * 0.25;
        const kw = Math.min(w * 0.72, h * 2.1);
        const kh = kw * 0.62;
        const kx = (w - kw) / 2;
        const ky = (h - kh) / 2;
        // Gehäuse
        g.fillStyle = "rgba(30,32,40,.95)";
        g.strokeStyle = akzent;
        g.lineWidth = 2;
        g.beginPath();
        const gr = g as CanvasRenderingContext2D & { roundRect?: (x: number, y: number, w: number, h: number, r: number) => void };
        if (typeof gr.roundRect === "function") gr.roundRect(kx, ky, kw, kh, 10);
        else g.rect(kx, ky, kw, kh); // Fallback für ältere Browser
        g.fill();
        g.stroke();
        // Etikett
        g.fillStyle = "rgba(255,255,255,.08)";
        g.fillRect(kx + kw * 0.08, ky + kh * 0.1, kw * 0.84, kh * 0.34);
        g.fillStyle = akzent;
        g.font = `600 ${Math.round(kh * 0.11)}px system-ui, sans-serif`;
        g.textAlign = "center";
        g.fillText("RED MIX · A", kx + kw / 2, ky + kh * 0.3);
        // Sichtfenster + Spulen
        const sy = ky + kh * 0.62;
        g.fillStyle = "rgba(0,0,0,.5)";
        g.fillRect(kx + kw * 0.2, sy - kh * 0.14, kw * 0.6, kh * 0.28);
        for (const sx of [kx + kw * 0.32, kx + kw * 0.68]) {
          const sr = kh * 0.12;
          g.fillStyle = "#0a0c12";
          g.beginPath(); g.arc(sx, sy, sr * 1.35, 0, Math.PI * 2); g.fill();
          g.strokeStyle = akzent;
          g.lineWidth = 2;
          g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.stroke();
          // Speichen (drehen sich mit spulWinkel)
          for (let z = 0; z < 6; z++) {
            const a2 = spulWinkel + (z / 6) * Math.PI * 2;
            g.beginPath();
            g.moveTo(sx + Math.cos(a2) * sr * 0.25, sy + Math.sin(a2) * sr * 0.25);
            g.lineTo(sx + Math.cos(a2) * sr * 0.95, sy + Math.sin(a2) * sr * 0.95);
            g.stroke();
          }
        }
      } else if (modus === "vinyl") {
        // 💿 #59: Vinyl-Platte dreht sich, solange Klang anliegt
        spulWinkel += 0.015 + glatt * 0.2;
        const cx = w / 2;
        const cy = h / 2;
        const r = Math.min(w, h) * 0.42;
        g.fillStyle = "#0c0e14";
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        // Rillen
        g.strokeStyle = "rgba(255,255,255,.07)";
        g.lineWidth = 1;
        for (let i = 1; i <= 7; i++) {
          g.beginPath(); g.arc(cx, cy, r * (0.45 + i * 0.075), 0, Math.PI * 2); g.stroke();
        }
        // Licht-Reflex (rotiert)
        g.strokeStyle = `${akzent}55`;
        g.lineWidth = r * 0.3;
        g.beginPath(); g.arc(cx, cy, r * 0.68, spulWinkel, spulWinkel + 0.5); g.stroke();
        g.beginPath(); g.arc(cx, cy, r * 0.68, spulWinkel + Math.PI, spulWinkel + Math.PI + 0.5); g.stroke();
        // Label
        g.fillStyle = akzent;
        g.beginPath(); g.arc(cx, cy, r * 0.32, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(0,0,0,.75)";
        g.font = `700 ${Math.round(r * 0.11)}px system-ui, sans-serif`;
        g.textAlign = "center";
        g.fillText("RED", cx, cy - r * 0.02);
        g.font = `500 ${Math.round(r * 0.08)}px system-ui, sans-serif`;
        g.fillText("33⅓", cx, cy + r * 0.12);
        // Mittelloch + Marker (zeigt die Drehung)
        g.fillStyle = "#04060b";
        g.beginPath(); g.arc(cx, cy, r * 0.035, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(0,0,0,.5)";
        g.beginPath();
        g.arc(cx + Math.cos(spulWinkel) * r * 0.24, cy + Math.sin(spulWinkel) * r * 0.24, r * 0.02, 0, Math.PI * 2);
        g.fill();
      } else if (modus === "welle") {
        // 〰 #60: Wellenform (Time-Domain)
        if (a) a.getByteTimeDomainData(zeitDaten);
        g.strokeStyle = akzent;
        g.lineWidth = 2;
        g.beginPath();
        for (let i = 0; i < zeitDaten.length; i++) {
          const x = (i / (zeitDaten.length - 1)) * w;
          const v = a ? zeitDaten[i] / 255 : 0.5;
          const y = h / 2 + (v - 0.5) * h * 0.9;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
        // Spiegelung (leicht)
        g.globalAlpha = 0.25;
        g.beginPath();
        for (let i = 0; i < zeitDaten.length; i++) {
          const x = (i / (zeitDaten.length - 1)) * w;
          const v = a ? zeitDaten[i] / 255 : 0.5;
          const y = h / 2 - (v - 0.5) * h * 0.9;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
        g.globalAlpha = 1;
      } else if (modus === "partikel") {
        // ✨ #61: Partikel-Feld reagiert auf den BASS (untere Frequenz-Bins)
        let bass = 0.05;
        if (a) {
          let s = 0;
          for (let i = 0; i < 12; i++) s += daten[i];
          bass = s / 12 / 255;
        }
        const anzahl = Math.round(bass * 6);
        for (let i = 0; i < anzahl && partikel.length < 220; i++) {
          const winkel = Math.random() * Math.PI * 2;
          const speed = 0.5 + bass * 4;
          partikel.push({ x: w / 2, y: h / 2, vx: Math.cos(winkel) * speed, vy: Math.sin(winkel) * speed * 0.6, leben: 1 });
        }
        for (let i = partikel.length - 1; i >= 0; i--) {
          const p = partikel[i];
          p.x += p.vx; p.y += p.vy; p.leben -= 0.012;
          if (p.leben <= 0 || p.x < 0 || p.x > w || p.y < 0 || p.y > h) { partikel.splice(i, 1); continue; }
          g.fillStyle = akzent;
          g.globalAlpha = p.leben * (0.4 + bass * 0.6);
          g.beginPath();
          g.arc(p.x, p.y, 1 + p.leben * 2.4 + bass * 2, 0, Math.PI * 2);
          g.fill();
        }
        g.globalAlpha = 1;
        // Bass-Kern in der Mitte
        g.fillStyle = akzent;
        g.globalAlpha = 0.25 + bass * 0.5;
        g.beginPath(); g.arc(w / 2, h / 2, 6 + bass * 26, 0, Math.PI * 2); g.fill();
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
