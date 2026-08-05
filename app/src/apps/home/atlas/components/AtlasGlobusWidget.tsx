import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { TiltCard } from "../../../../components/wow/TiltCard";
import type { TabId } from "../../../../app/redOsSpaces";
import { adaptiveCanvasDprForBrowser } from "../../../../settings/adaptiveExperience";

/* ============================================================
 * RED Atlas — Mini-Globus-Widget fürs Dashboard (AT-049).
 * Canvas-2D-Orthografie (KEIN MapLibre im Dashboard!): alle
 * Länder-Mittelpunkte als Sterne auf einer langsam drehenden
 * Kugel — gelernt = grün, besucht = blau, Rest gedimmt.
 * ⚠️ WeltService wird DYNAMISCH importiert, damit die Länder-
 * daten im (lazy) Atlas-Chunk bleiben und den Dashboard-Chunk
 * nicht aufblähen. reduced-motion → statisches Bild.
 * Debug-Handle: window.__miniGlobus (Punktzahl, für E2E).
 * ============================================================ */

type WS = typeof import("../services/WeltService");

interface Punkt { lat: number; lon: number; status: 0 | 1 | 2 } // 0 = offen, 1 = besucht, 2 = gelernt

export function AtlasGlobusWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const [ws, setWs] = useState<WS | null>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const [stand, setStand] = useState<{ gelernt: number; gesamt: number; streak: number } | null>(null);

  /* WeltService lazy nachladen (einmalig) */
  useEffect(() => {
    let weg = false;
    import("../services/WeltService").then((m) => { if (!weg) setWs(m); }).catch(() => { /* Widget bleibt leer */ });
    return () => { weg = true; };
  }, []);

  /* Zeichnen + langsame Rotation, sobald Daten da sind */
  useEffect(() => {
    if (!ws || !cvRef.current) return;
    const welt = ws.leseWelt(db);
    const gel = new Set(welt.gelernt);
    const bes = new Set(welt.besucht);
    const laender = ws.alleLaender();
    const punkte: Punkt[] = laender.map((l) => ({
      lat: l.lat, lon: l.lon,
      status: gel.has(l.iso3) ? 2 : bes.has(l.iso3) ? 1 : 0,
    }));
    setStand({ gelernt: welt.gelernt.length, gesamt: laender.filter((l) => l.hauptstadt).length, streak: ws.lernStreak(db) });
    (window as unknown as { __miniGlobus?: { punkte: number } }).__miniGlobus = { punkte: punkte.length };

    const cv = cvRef.current;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = adaptiveCanvasDprForBrowser(2);
    const W = 150, H = 150, R = 62;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.scale(dpr, dpr);
    const TILT = (18 * Math.PI) / 180; // leichte Neigung wie ein Standglobus

    const zeichne = (rot: number) => {
      ctx.clearRect(0, 0, W, H);
      // Kugel
      const g = ctx.createRadialGradient(W / 2 - 18, H / 2 - 20, 8, W / 2, H / 2, R);
      g.addColorStop(0, "rgba(56,90,150,0.55)");
      g.addColorStop(1, "rgba(10,18,38,0.95)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(148,197,232,0.35)"; ctx.lineWidth = 1; ctx.stroke();
      // Länder-Punkte (orthografische Projektion, nur Vorderseite)
      for (const p of punkte) {
        const phi = (p.lat * Math.PI) / 180;
        const lam = (p.lon * Math.PI) / 180 - rot;
        const cosC = Math.sin(TILT) * Math.sin(phi) + Math.cos(TILT) * Math.cos(phi) * Math.cos(lam);
        if (cosC <= 0.05) continue; // Rückseite
        const x = W / 2 + R * Math.cos(phi) * Math.sin(lam);
        const y = H / 2 - R * (Math.cos(TILT) * Math.sin(phi) - Math.sin(TILT) * Math.cos(phi) * Math.cos(lam));
        ctx.beginPath();
        ctx.arc(x, y, p.status === 2 ? 2.4 : p.status === 1 ? 2 : 1.3, 0, Math.PI * 2);
        ctx.fillStyle = p.status === 2 ? "#3fb950" : p.status === 1 ? "#5e6ad2" : "rgba(180,200,230,0.35)";
        ctx.globalAlpha = 0.4 + 0.6 * cosC; // Randpunkte dezenter
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    const reduziert = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduziert) { zeichne(0.6); return; }
    let raf = 0;
    let rot = 0.6;
    let aktiv = true;
    let letzte = performance.now();
    const loop = (t: number) => {
      if (!aktiv) return;
      rot += ((t - letzte) / 1000) * 0.12; // ~1 Umdrehung / 52 s
      letzte = t;
      zeichne(rot);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { aktiv = false; cancelAnimationFrame(raf); };
  }, [ws, db]);

  return (
    <TiltCard intensity={6} glow={false} onClick={() => onNavigate("atlas")}>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>🌍 Mini-Globus</h3>
      <div className="atlas-widget-globus" data-e2e="atlas-globus-widget">
        <canvas ref={cvRef} style={{ width: 150, height: 150 }} aria-label="Mini-Weltkugel mit Lernstand" />
        <div className="atlas-widget-globus-info">
          {stand ? (
            <>
              <span className="atlas-widget-zahl">🎓 {stand.gelernt}/{stand.gesamt}</span>
              <span className="red-muted" style={{ fontSize: 12 }}>Länder gelernt</span>
              <span className="atlas-widget-zahl" style={{ marginTop: 6 }}>🔥 {stand.streak}</span>
              <span className="red-muted" style={{ fontSize: 12 }}>Tage-Streak</span>
            </>
          ) : (
            <span className="red-muted" style={{ fontSize: 12 }}>🌍 lädt …</span>
          )}
        </div>
      </div>
    </TiltCard>
  );
}
