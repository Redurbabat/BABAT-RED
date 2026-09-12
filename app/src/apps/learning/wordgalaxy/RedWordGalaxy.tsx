import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { hash } from "../../../utils/canvas";
import { leseLexis, sucheWoerter } from "../lexis/services/LexisService";
import { getNodes } from "../lexisgraph/services/LexisGraphService";
import { themenVerteilung, festigkeitsVerteilung, filterNachThema } from "./services/wordGalaxyStats";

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

/* Legenden-Punkt — Farbe spiegelt exakt die Sternfarbe in baueSterne(). */
function LegendePunkt({ farbe, text, zahl }: { farbe: string; text: string; zahl: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, opacity: 0.8 }}>
      <span aria-hidden="true" style={{ width: 9, height: 9, borderRadius: "50%", background: farbe, boxShadow: `0 0 6px ${farbe}` }} />
      {zahl} {text}
    </span>
  );
}

export function RedWordGalaxy({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; wort: string; uebers: string } | null>(null);
  const [thema, setThema] = useState<string | null>(null);
  const [suche, setSuche] = useState("");

  const lx = leseLexis(db);
  const woerter = useMemo(() => lx.sprachen[lx.aktiv]?.woerter ?? [], [lx]);
  // LX-045: Wörter, die als Knoten im Lern-Graph hängen (violetter Ring)
  const imNetz = useMemo(() => new Set(getNodes(db).filter((n) => n.ref?.art === "wort").map((n) => n.ref!.refId)), [db]);
  const sterneRef = useRef<Stern[]>([]);

  // Additiv: Themen-Chips + Festigkeits-Legende (reine Ableitung, getestet).
  const themen = useMemo(() => themenVerteilung(woerter), [woerter]);
  const vert = useMemo(() => festigkeitsVerteilung(woerter), [woerter]);
  // Stale-Auswahl abfangen: ist das Thema weg, gilt „alle".
  const aktivesThema = thema && themen.some((t) => t.thema === thema) ? thema : null;
  // Sichtbare Sterne: Freitext (bestehendes sucheWoerter) ∩ Themen-Filter.
  const sichtbar = useMemo(
    () => filterNachThema(sucheWoerter(woerter, suche), aktivesThema),
    [woerter, suche, aktivesThema],
  );

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      cv.width = cv.clientWidth;
      cv.height = Math.max(420, Math.min(640, window.innerHeight - 260));
      sterneRef.current = baueSterne(sichtbar, cv.width, cv.height, imNetz);
    };
    resize();
    window.addEventListener("resize", resize);
    const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, t = 0, laufend = true;
    const zeichne = () => {
      if (!laufend) return;
      t += 0.02;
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
      if (!reduziert) raf = requestAnimationFrame(zeichne);
    };
    zeichne();
    return () => { laufend = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [sichtbar, imNetz]);

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const s = sterneRef.current.find((x) => Math.hypot(x.x - mx, x.y - my) < 8);
    setTip(s ? { x: mx, y: my, wort: s.wort, uebers: s.uebers } : null);
  };

  const gefestigt = vert.gefestigt;
  const gefiltert = aktivesThema !== null || suche.trim() !== "";

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <div style={{ maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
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
          <>
            {/* Additiv: Festigkeits-Legende (Farben = Sternfarben) */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginBottom: 10 }}>
              <LegendePunkt farbe="#fbbf24" text="Favoriten" zahl={vert.favoriten} />
              <LegendePunkt farbe="#34d399" text="gefestigt" zahl={vert.gefestigt} />
              <LegendePunkt farbe="#fde68a" text="in Arbeit" zahl={vert.arbeit} />
              <LegendePunkt farbe="rgba(255,255,255,0.55)" text="neu" zahl={vert.neu} />
            </div>

            {/* Additiv: Suche + Themen-Filter-Chips (reine Ableitung) */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
              <input
                value={suche}
                onChange={(e) => setSuche(e.target.value)}
                placeholder="Sterne suchen …"
                aria-label="Wörter in der Galaxie suchen"
                style={{
                  flex: "1 1 180px", minWidth: 140, padding: "7px 11px", fontSize: 13,
                  borderRadius: 9, border: "1px solid rgba(143,165,174,0.35)",
                  background: "rgba(255,255,255,0.04)", color: "inherit",
                }}
              />
              <span style={{ fontSize: 12, opacity: 0.6 }} role="status" aria-live="polite">
                {gefiltert ? `${sichtbar.length} von ${woerter.length} sichtbar` : `${woerter.length} Sterne`}
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12, overflowX: "auto" }}>
              <Chip aktiv={aktivesThema === null} onClick={() => setThema(null)} label="Alle" aria={`Alle Themen zeigen, ${woerter.length} Wörter`} />
              {themen.map((t) => (
                <Chip
                  key={t.thema}
                  aktiv={aktivesThema === t.thema}
                  onClick={() => setThema(aktivesThema === t.thema ? null : t.thema)}
                  label={`${t.thema} · ${t.anzahl}`}
                  aria={`Thema ${t.thema} filtern, ${t.anzahl} Wörter, ${t.gefestigt} gefestigt`}
                />
              ))}
            </div>

            <div style={{ position: "relative" }}>
              <canvas ref={canvasRef} data-wordgalaxy="1" onMouseMove={onMove} onMouseLeave={() => setTip(null)}
                role="img" aria-label="Wort-Galaxie: deine Wörter als Sterne, Themen als Spiralarme"
                style={{ width: "100%", display: "block", borderRadius: 14, background: "radial-gradient(ellipse at center, #101426 0%, #05070f 100%)", cursor: "crosshair" }} />
              {sichtbar.length === 0 && (
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
                  <div className="wow-card" style={{ padding: "12px 16px", textAlign: "center", fontSize: 13, opacity: 0.85 }}>
                    Keine Sterne für diesen Filter — <span style={{ color: "#e0404d" }}>Filter zurücksetzen</span> unten links.
                  </div>
                </div>
              )}
              {tip && (
                <div style={{ position: "absolute", left: tip.x + 12, top: tip.y - 8, background: "rgba(10,12,24,0.92)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "6px 10px", fontSize: 12, pointerEvents: "none", zIndex: 2 }}>
                  <b>{tip.wort}</b> — {tip.uebers}
                </div>
              )}
            </div>

            {gefiltert && (
              <button className="wow-btn" onClick={() => { setThema(null); setSuche(""); }}
                aria-label="Filter zurücksetzen" style={{ marginTop: 10, fontSize: 12.5 }}>
                ✕ Filter zurücksetzen
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* Kleiner Filter-Chip in Gold-Graphit-Palette (aktiv = Gold-Tönung). */
function Chip({ aktiv, onClick, label, aria }: { aktiv: boolean; onClick: () => void; label: string; aria: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={aktiv}
      aria-label={aria}
      style={{
        padding: "5px 11px", fontSize: 12.5, borderRadius: 999, cursor: "pointer",
        whiteSpace: "nowrap",
        border: `1px solid ${aktiv ? "rgba(224,64,77,0.7)" : "rgba(143,165,174,0.3)"}`,
        background: aktiv ? "rgba(224,64,77,0.16)" : "rgba(255,255,255,0.03)",
        color: aktiv ? "var(--red-ink-marke)" : "inherit",
      }}
    >
      {label}
    </button>
  );
}
