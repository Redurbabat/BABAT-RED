import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { hash } from "../../../utils/canvas";
import { leseLexis } from "../lexis/services/LexisService";
import { getNodes } from "../lexisgraph/services/LexisGraphService";

/* ============================================================
 * 🌌 RED Word-Galaxy (Blueprint LEX-010) — jedes gelernte Wort ist
 * ein Stern. Farbe = Festigkeit (grau neu · gelb in Arbeit · grün
 * gefestigt · gold Favorit), Themen = Spiralarme. Canvas 2D,
 * deterministisch über hash() (EINE Quelle: utils/canvas), ohne KI.
 * ============================================================ */

interface Stern { x: number; y: number; r: number; farbe: string; wort: string; uebers: string; puls: number; ring: boolean }

function baueSterne(woerter: { id: string; wort: string; uebers: string; thema: string; favorit: boolean; srsWdh?: number }[], w: number, h: number, imNetz: Set<string>): Stern[] {
  const themen = [...new Set(woerter.map((x) => x.thema || "Sonstiges"))];
  const cx = w / 2, cy = h / 2;
  return woerter.map((wo) => {
    const arm = themen.indexOf(wo.thema || "Sonstiges");
    const armWinkel = (arm / Math.max(1, themen.length)) * Math.PI * 2;
    const t = (hash(wo.wort) % 1000) / 1000;                 // Position im Arm 0..1
    const spirale = armWinkel + t * 2.2;                     // Spiral-Drehung
    const dist = 30 + t * Math.min(cx, cy) * 0.85;
    const jx = ((hash(wo.wort + "x") % 100) - 50) / 50 * 14; // Jitter
    const jy = ((hash(wo.wort + "y") % 100) - 50) / 50 * 14;
    const wdh = wo.srsWdh ?? 0;
    return {
      x: cx + Math.cos(spirale) * dist + jx,
      y: cy + Math.sin(spirale) * dist * 0.72 + jy,
      r: 1.5 + Math.min(3.5, wdh * 0.8),
      farbe: wo.favorit ? "#fbbf24" : wdh >= 3 ? "#34d399" : wdh >= 1 ? "#fde68a" : "rgba(255,255,255,0.55)",
      wort: wo.wort, uebers: wo.uebers,
      puls: (hash(wo.wort + "p") % 100) / 100,
      ring: imNetz.has(wo.id), // LX-045: Stern ist Knoten im Lern-Graph
    };
  });
}

export function RedWordGalaxy({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; wort: string; uebers: string } | null>(null);

  const lx = leseLexis(db);
  // Dep [db] statt [lx]: leseLexis liefert das in-place mutierte redOs.lexis-
  // Objekt, dessen Identität beim Hinzufügen von Wörtern gleich bleibt → sonst stale.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const woerter = useMemo(() => lx.sprachen[lx.aktiv]?.woerter ?? [], [db]);
  // LX-045: Wörter, die als Knoten im Lern-Graph hängen (violetter Ring)
  const imNetz = useMemo(() => new Set(getNodes(db).filter((n) => n.ref?.art === "wort").map((n) => n.ref!.refId)), [db]);
  const sterneRef = useRef<Stern[]>([]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, t = 0, laufend = true;
    // Ein Frame zeichnen (ohne Zeit-Fortschritt) — auch aus dem Resize aufrufbar.
    const paint = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const s of sterneRef.current) {
        const glanz = reduziert ? 1 : 0.75 + 0.25 * Math.sin(t + s.puls * Math.PI * 2);
        ctx.globalAlpha = glanz;
        ctx.fillStyle = s.farbe;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.ring) { // LX-045: Lern-Netz-Ring
          ctx.strokeStyle = "rgba(155,140,255,0.9)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r + 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      cv.width = cv.clientWidth;
      cv.height = Math.max(420, Math.min(640, window.innerHeight - 260));
      sterneRef.current = baueSterne(woerter, cv.width, cv.height, imNetz);
      // Bei reduzierter Bewegung läuft keine raf-Schleife → nach dem (leerenden)
      // Resize sofort selbst neu zeichnen, sonst bleibt die Galaxie leer.
      if (reduziert) paint();
    };
    resize();
    window.addEventListener("resize", resize);
    const zeichne = () => {
      if (!laufend) return;
      t += 0.02;
      paint();
      if (!reduziert) raf = requestAnimationFrame(zeichne);
    };
    zeichne();
    return () => { laufend = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [woerter, imNetz]);

  const zeigeTipBei = (clientX: number, clientY: number, rect: DOMRect) => {
    const mx = clientX - rect.left, my = clientY - rect.top;
    // Auf Touch-Geräten größerer Trefferradius (Finger statt Mauszeiger)
    const s = sterneRef.current.find((x) => Math.hypot(x.x - mx, x.y - my) < 14);
    setTip(s ? { x: mx, y: my, wort: s.wort, uebers: s.uebers } : null);
  };
  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) =>
    zeigeTipBei(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
  // 500er-Audit MOBILE: Tap zeigt den Tooltip (kein Hover auf Touch-Geräten)
  const onTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    if (t) zeigeTipBei(t.clientX, t.clientY, e.currentTarget.getBoundingClientRect());
  };

  const gefestigt = woerter.filter((w) => (w.srsWdh ?? 0) >= 3).length;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🌌 Word-Galaxy</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              {woerter.length} Wörter als Sterne ({lx.aktiv}) — 🟢 {gefestigt} gefestigt · ⭐ Favoriten golden · 🟣 {[...imNetz].filter((id) => woerter.some((w) => w.id === id)).length} im Lern-Netz (Ring) · Themen = Spiralarme.
            </div>
          </div>
          <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 Zu RED Lexis</button>
        </div>

        {woerter.length === 0 ? (
          /* Leerzustand MIT Aktion (Nachtschicht Block 1/4) */
          <div className="wow-card" style={{ padding: 24, textAlign: "center", display: "grid", gap: 10, justifyItems: "center" }}>
            <span style={{ fontSize: 34 }} aria-hidden="true">🌌</span>
            <strong>Deine Galaxie ist noch leer</strong>
            <span style={{ fontSize: 13, opacity: 0.7 }}>Jedes gelernte Wort wird hier ein Stern — Themen bilden Spiralarme.</span>
            <button className="wow-btn primary" onClick={() => onNavigate("lexis")}>🗣 Erste Wörter in RED Lexis lernen</button>
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <canvas ref={canvasRef} data-wordgalaxy="1" onMouseMove={onMove} onMouseLeave={() => setTip(null)}
              onTouchStart={onTouch} onTouchMove={onTouch}
              role="img" aria-label={`Word-Galaxy: ${woerter.length} Wörter als Sterne, ${gefestigt} gefestigt (die Wortliste findest du im Wörterbuch)`}
              style={{ width: "100%", display: "block", borderRadius: 14, background: "radial-gradient(ellipse at center, #101426 0%, #05070f 100%)", cursor: "crosshair" }} />
            {tip && (
              <div style={{ position: "absolute", left: tip.x + 12, top: tip.y - 8, background: "rgba(10,12,24,0.92)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "6px 10px", fontSize: 12, pointerEvents: "none", zIndex: 2 }}>
                <b>{tip.wort}</b> — {tip.uebers}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
