import { useEffect, useRef } from "react";
import type { SignaturArt } from "../../app/redOsSpaces";

/* ============================================================
 * ✨ Space-Signatur — jeder Space bekommt seine eigene visuelle
 * Handschrift als hauchzarte Effekt-Ebene ÜBER dem Hintergrund
 * (Aurora/Gargantua), UNTER dem Inhalt. Reines Canvas 2D, ein
 * einziges <canvas>, keine neuen Pakete. Vier Effektarten:
 *   partikel — aufsteigende Glut-/Energie-Teilchen (Finance, Learning, Alltag)
 *   netz     — driftende Konstellation mit Verbindungslinien (Brain, Atlas, Council)
 *   puls     — wandernde EKG-Herzschlag-Linie (Health)
 *   orbit    — langsam kreisende Lichtpunkte (Dashboard, Projects)
 * Alles in der Akzentfarbe des Space, bewusst leise (niedrige Alpha,
 * moderate Teilchenzahl, DPR≤2). Wird nur gemountet, wenn der Look es
 * erlaubt und keine reduced-motion aktiv ist (prüft die Shell) —
 * deshalb hier immer animiert via rAF; Cleanup beim Unmount.
 * ============================================================ */

type Teilchen = { x: number; y: number; vx: number; vy: number; r: number; a: number; p: number };

function hexZuRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [125, 211, 252];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function SpaceSignatur({ art, akzent }: { art: SignaturArt; akzent: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [cr, cg, cb] = hexZuRgb(akzent);
    const farbe = (a: number) => `rgba(${cr},${cg},${cb},${a})`;
    let w = 0, h = 0;
    let teilchen: Teilchen[] = [];

    // deterministische Pseudo-Zufallsfolge (kein Math.random nötig,
    // gleiche Optik bei jedem Mount, gut testbar)
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    const streue = () => {
      const n = art === "netz" ? Math.min(44, Math.round((w * h) / 32000))
        : art === "orbit" ? 26
        : Math.min(60, Math.round((w * h) / 24000));
      teilchen = Array.from({ length: n }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        vx: (rnd() - 0.5) * 0.16,
        vy: art === "partikel" ? -(0.12 + rnd() * 0.35) : (rnd() - 0.5) * 0.16,
        r: 0.8 + rnd() * 1.8,
        a: 0.15 + rnd() * 0.4,
        p: rnd() * Math.PI * 2, // Phase (Funkeln/Orbit-Winkel)
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      streue();
    };

    const zeichnePartikel = (t: number) => {
      for (const s of teilchen) {
        s.x += s.vx + Math.sin(t * 0.0006 + s.p) * 0.12; // leichtes Schweben
        s.y += s.vy;
        if (s.y < -8) { s.y = h + 6; s.x = rnd() * w; }
        if (s.x < -8) s.x = w + 6; else if (s.x > w + 8) s.x = -6;
        const tw = 0.6 + 0.4 * Math.sin(t * 0.002 + s.p);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = farbe(0.9);
        ctx.shadowColor = akzent;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const zeichneNetz = (t: number) => {
      const max = Math.min(150, Math.max(100, w * 0.09));
      for (const s of teilchen) {
        s.x += s.vx; s.y += s.vy;
        if (s.x < 0 || s.x > w) s.vx *= -1;
        if (s.y < 0 || s.y > h) s.vy *= -1;
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < teilchen.length; i++) {
        for (let j = i + 1; j < teilchen.length; j++) {
          const a = teilchen[i], b = teilchen[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < max) {
            ctx.globalAlpha = (1 - d / max) * 0.16;
            ctx.strokeStyle = farbe(1);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const s of teilchen) {
        const tw = 0.7 + 0.3 * Math.sin(t * 0.0016 + s.p);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = farbe(0.95);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const zeichnePuls = (t: number) => {
      // EKG-Linie im unteren Drittel, ein heller Sweep wandert durch
      const y0 = h * 0.78;
      const amp = Math.min(26, h * 0.04);
      const sweep = ((t * 0.00014) % 1.2) * (w + 240) - 120;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const ph = (x / w) * Math.PI * 10;
        // Grundwelle + Herzschlag-Spike alle ~180px
        const beat = Math.max(0, 1 - Math.abs(((x + 90) % 180) - 90) / 14);
        const y = y0 + Math.sin(ph + t * 0.0008) * amp * 0.18 - beat * beat * amp;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = farbe(0.22);
      ctx.stroke();
      // heller Glow-Punkt am Sweep
      const beatS = Math.max(0, 1 - Math.abs(((sweep + 90) % 180) - 90) / 14);
      const ys = y0 + Math.sin((sweep / w) * Math.PI * 10 + t * 0.0008) * amp * 0.18 - beatS * beatS * amp;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = farbe(1);
      ctx.shadowColor = akzent;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(Math.max(0, Math.min(w, sweep)), ys, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const zeichneOrbit = (t: number) => {
      const cx = w * 0.82, cy = h * 0.2; // dezent oben rechts
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 3; ring++) {
        const R = 70 + ring * 54;
        ctx.globalAlpha = 0.07;
        ctx.strokeStyle = farbe(1);
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < teilchen.length; i++) {
        const s = teilchen[i];
        const R = 70 + (i % 3) * 54;
        const winkel = s.p + t * 0.00012 * (1 + (i % 3) * 0.4);
        const x = cx + Math.cos(winkel) * R;
        const y = cy + Math.sin(winkel) * R * 0.72; // leicht gekippt
        const tw = 0.6 + 0.4 * Math.sin(t * 0.0014 + s.p);
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = farbe(0.95);
        ctx.shadowColor = akzent;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const zeichne = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      if (art === "partikel") zeichnePartikel(t);
      else if (art === "netz") zeichneNetz(t);
      else if (art === "puls") zeichnePuls(t);
      else zeichneOrbit(t);
    };

    resize();
    window.addEventListener("resize", resize);
    let raf = 0;
    const loop = (t: number) => { zeichne(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [art, akzent]);

  return <canvas ref={ref} className="wow-signatur" aria-hidden="true" data-art={art} />;
}
