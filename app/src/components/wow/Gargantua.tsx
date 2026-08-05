import { useEffect, useRef } from "react";
import { adaptiveCanvasDprForBrowser } from "../../settings/adaptiveExperience";

/* ============================================================
 * 🕳️ Gargantua — Interstellar-Schwarzes-Loch als globaler Hintergrund.
 * Reines Canvas 2D (kein WebGL, kein neues Paket): Ereignishorizont,
 * glühende Akkretionsscheibe (Doppler-hell auf einer Seite), Photonen-
 * ring und der ikonische Lensing-Bogen über/unter dem Kern. Zeitbasiert
 * animiert, DPR-begrenzt, resize-fest. Bei `bewegt=false` (Anim aus oder
 * prefers-reduced-motion) wird EIN statisches Bild gezeichnet — kein rAF.
 * Läuft hinter dem Inhalt; Panels haben eigenen Hintergrund → lesbar.
 * ============================================================ */
export function Gargantua({ bewegt = true, akzent = "#f6b64b" }: { bewegt?: boolean; akzent?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let sterne: { x: number; y: number; r: number; a: number }[] = [];

    const resize = () => {
      dpr = adaptiveCanvasDprForBrowser(2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Sternenfeld einmal streuen (deterministisch genug fürs Auge)
      const n = Math.min(220, Math.round((w * h) / 9000));
      sterne = Array.from({ length: n }, (_, i) => ({
        x: ((i * 73 + 13) % 997) / 997 * w,
        y: ((i * 149 + 41) % 991) / 991 * h,
        r: ((i * 37) % 10) / 10 < 0.85 ? 0.6 : 1.3,
        a: 0.25 + (((i * 53) % 100) / 100) * 0.5,
      }));
    };

    const zeichne = (t: number) => {
      const cx = w * 0.5, cy = h * 0.46;
      const R = Math.max(46, Math.min(w, h) * 0.16); // Radius Ereignishorizont

      // Hintergrund: tiefes Weltraum-Schwarz mit Vignette
      const bg = ctx.createRadialGradient(cx, cy, R, cx, cy, Math.max(w, h) * 0.9);
      bg.addColorStop(0, "#05060a");
      bg.addColorStop(1, "#010103");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sterne
      ctx.save();
      for (const s of sterne) {
        const tw = bewegt ? 0.6 + 0.4 * Math.sin(t * 0.0011 + s.x) : 1;
        ctx.globalAlpha = s.a * tw;
        ctx.fillStyle = "#dfe8ff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const dreh = bewegt ? t * 0.00016 : 0.6;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = "lighter";

      // Weiche Amber-Aura hinter allem
      const aura = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 3.4);
      aura.addColorStop(0, "rgba(246,182,75,0.30)");
      aura.addColorStop(0.5, "rgba(214,120,40,0.10)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, R * 3.4, 0, Math.PI * 2);
      ctx.fill();

      // Lensing-Halo: heller Ring, der über/unter den Kern greift (ikonisch)
      ctx.lineWidth = R * 0.14;
      const halo = ctx.createLinearGradient(0, -R * 1.3, 0, R * 1.3);
      halo.addColorStop(0, "rgba(255,236,190,0.85)");
      halo.addColorStop(0.5, "rgba(246,182,75,0.15)");
      halo.addColorStop(1, "rgba(255,236,190,0.85)");
      ctx.strokeStyle = halo;
      ctx.shadowColor = akzent;
      ctx.shadowBlur = R * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Akkretionsscheibe: flache Ellipse mit rotierender Doppler-Helligkeit
      ctx.save();
      ctx.scale(1, 0.34); // in die Perspektive kippen
      ctx.rotate(dreh);
      let disk: CanvasGradient;
      try {
        // Konischer Verlauf = eine Seite gleisst hell (Doppler-Beaming)
        disk = (ctx as unknown as { createConicGradient: (a: number, x: number, y: number) => CanvasGradient })
          .createConicGradient(0, 0, 0);
        disk.addColorStop(0.0, "rgba(255,255,255,0.95)");
        disk.addColorStop(0.15, "rgba(255,214,140,0.55)");
        disk.addColorStop(0.5, "rgba(214,120,40,0.30)");
        disk.addColorStop(0.85, "rgba(255,214,140,0.55)");
        disk.addColorStop(1.0, "rgba(255,255,255,0.95)");
      } catch {
        disk = ctx.createLinearGradient(-R * 2.6, 0, R * 2.6, 0);
        disk.addColorStop(0, "rgba(255,244,214,0.9)");
        disk.addColorStop(0.5, "rgba(214,120,40,0.25)");
        disk.addColorStop(1, "rgba(255,244,214,0.9)");
      }
      ctx.strokeStyle = disk;
      ctx.lineWidth = R * 0.7;
      ctx.beginPath();
      ctx.arc(0, 0, R * 2.15, 0, Math.PI * 2);
      ctx.stroke();
      // zweiter, engerer heller Ring
      ctx.lineWidth = R * 0.28;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Photonenring: hauchdünn, extrem hell direkt am Horizont
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(1.4, R * 0.03);
      ctx.strokeStyle = "rgba(255,248,225,0.95)";
      ctx.shadowColor = "#fff3d6";
      ctx.shadowBlur = R * 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Ereignishorizont: absolutes Schwarz (überdeckt die Mitte)
      ctx.globalCompositeOperation = "source-over";
      const kern = ctx.createRadialGradient(0, 0, R * 0.7, 0, 0, R);
      kern.addColorStop(0, "#000000");
      kern.addColorStop(0.85, "#000000");
      kern.addColorStop(1, "rgba(0,0,0,0.4)");
      ctx.fillStyle = kern;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    if (bewegt) {
      const loop = (t: number) => { zeichne(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    } else {
      zeichne(0);
    }

    return () => {
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [bewegt, akzent]);

  return <canvas ref={ref} className="wow-gargantua" aria-hidden="true" />;
}
