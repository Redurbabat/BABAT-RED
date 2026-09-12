import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { LINIEN, metroAktivitaet, umsteigeStationen } from "./services/MetroService";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";

/* ============================================================
 * Ⓜ RED Metro — deine Apps als U-Bahn-Netz.
 * Drei Linien, Stationen = Spaces (Größe = Datenmenge), Daten fließen als
 * Lichtpunkte. Klick auf eine Station öffnet den Bereich. Canvas 2D.
 * ============================================================ */

export function RedMetro({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion(); // 500er #243: Welten respektieren reduced-motion
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aktivitaet = useMemo(() => metroAktivitaet(db), [db]);
  // Stations-Trefferflächen für Klicks (in CSS-Pixeln)
  const hitsRef = useRef<{ x: number; y: number; r: number; tab: TabId }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const dpr = adaptiveCanvasDprForBrowser(2);

    const groesse = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    groesse();

    const start = performance.now();
    const draw = (t: number) => {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const dt = (t - start) / 1000;

      const leftX = W * 0.1;
      const rechtsX = W * 0.94;
      const yFrac = [0.26, 0.5, 0.74];
      const hits: typeof hitsRef.current = [];

      // Interchange-Verbinder (vertikal links)
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(leftX, H * yFrac[0]);
      ctx.lineTo(leftX, H * yFrac[2]);
      ctx.stroke();

      LINIEN.forEach((linie, li) => {
        const y = H * yFrac[li];
        const n = linie.stationen.length;
        const px = (i: number) => (i === 0 ? leftX : leftX + ((rechtsX - leftX) * i) / (n - 1));

        // Linie
        ctx.strokeStyle = linie.farbe;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(px(0), y);
        ctx.lineTo(px(n - 1), y);
        ctx.stroke();

        // Fließende Datenpunkte (bei reduced-motion: keine Bewegung)
        const pakete = reduce ? 0 : 3;
        for (let p = 0; p < pakete; p++) {
          const frac = ((dt * 0.12 + p / pakete + li * 0.13) % 1);
          const x = px(0) + (px(n - 1) - px(0)) * frac;
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = linie.farbe;
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Stationen
        linie.stationen.forEach((st, i) => {
          const x = px(i);
          const akt = aktivitaet[st.tab] ?? 0;
          const r = 6 + Math.min(9, Math.sqrt(akt) * 2);
          hits.push({ x, y, r: r + 6, tab: st.tab });
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = "#0b1220";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = linie.farbe;
          ctx.stroke();

          // Label
          ctx.fillStyle = "rgba(255,255,255,0.82)";
          ctx.font = "600 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          const ly = li === 2 ? y + r + 14 : y - r - 8;
          ctx.fillText(st.label, x, ly);
        });
      });

      hitsRef.current = hits;
      // 500er #243: reduced-motion → EIN statisches Bild statt Dauer-Loop
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onResize = () => { groesse(); if (reduce) draw(performance.now()); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [aktivitaet, reduce]);

  const klick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const treffer = hitsRef.current.find((h) => Math.hypot(h.x - x, h.y - y) <= h.r);
    if (treffer) onNavigate(treffer.tab);
  };

  // neu #21: Hover-Tooltip an Stationen
  const [tooltip, setTooltip] = useState<{ x: number; y: number; label: string; akt: number } | null>(null);
  const bewegung = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const h = hitsRef.current.find((t) => Math.hypot(t.x - x, t.y - y) <= t.r);
    const st = h ? LINIEN.flatMap((l) => l.stationen).find((s) => s.tab === h.tab) : null;
    setTooltip(h && st ? { x, y, label: st.label, akt: aktivitaet[h.tab] ?? 0 } : null);
  };

  return (
    <div style={{ maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
      <div style={{ marginBottom: 10 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Ⓜ RED Metro</h1>
        <div style={{ fontSize: 12.5, opacity: 0.65 }}>
          Deine Apps als U-Bahn-Netz — Stationsgröße = Datenmenge, Punkte = fließende Daten. Tippe eine Station an.
        </div>
      </div>
      {/* neu #29: Legende mit Aktivitäts-Summe je Linie */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "0 0 10px" }}>
        {LINIEN.map((l) => {
          const summe = l.stationen.reduce((a, s) => a + (aktivitaet[s.tab] ?? 0), 0);
          return (
            <span key={l.id} style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 14, height: 4, borderRadius: 2, background: l.farbe, display: "inline-block" }} /> {l.name}
              <span style={{ opacity: 0.55 }}>· {summe} aktiv</span>
            </span>
          );
        })}
      </div>
      {/* 🔀 Umsteige-Knoten (Denkfabrik): Stationen auf mehreren Linien — schneller Sprung. */}
      {(() => {
        const um = umsteigeStationen();
        return um.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", margin: "0 0 10px" }} data-e2e="metro-umsteige">
            <span style={{ fontSize: 11, opacity: 0.55 }}>🔀 Umsteigen:</span>
            {um.map((s) => (
              <button key={s.tab} className="wow-chip" onClick={() => onNavigate(s.tab)}
                style={{ fontSize: 11.5 }} title={`${s.label} liegt auf ${s.linien} Linien`}>
                {s.label} <span style={{ opacity: 0.6 }}>·{s.linien}</span>
              </button>
            ))}
          </div>
        ) : null;
      })()}
      <div className="wow-card" style={{ padding: 6, position: "relative" }}>
        <canvas ref={canvasRef} onClick={klick} onMouseMove={bewegung} onMouseLeave={() => setTooltip(null)}
          role="img" aria-label="RED-Metro-Liniennetz. Stationen sind darunter als Tastatur-Buttons erreichbar."
          style={{ width: "100%", height: "min(64vh, 560px)", display: "block", cursor: "pointer", borderRadius: 12 }}
          data-testid="metro-canvas" />
        {tooltip && (
          <div data-e2e="metro-tooltip" style={{
            position: "absolute", left: Math.min(tooltip.x + 12, 700), top: tooltip.y + 12, pointerEvents: "none",
            background: "rgba(8,12,24,0.92)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8,
            padding: "5px 10px", fontSize: 12, zIndex: 4, whiteSpace: "nowrap",
          }}>
            <b>{tooltip.label}</b> · {tooltip.akt} Einträge
          </div>
        )}
      </div>
      {/* neu #22: Tastatur-/Screenreader-Zugang — Stationen als echte Buttons */}
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Stationen (Tastatur)</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} data-e2e="metro-stationen">
          {LINIEN.flatMap((l) => l.stationen.filter((s, i, arr) => arr.findIndex((x) => x.tab === s.tab) === i).map((s) => ({ s, farbe: l.farbe })))
            .filter((v, i, arr) => arr.findIndex((x) => x.s.tab === v.s.tab) === i)
            .map(({ s, farbe }) => (
              <button key={s.tab} className="wow-chip" onClick={() => onNavigate(s.tab)}
                style={{ borderColor: farbe, fontSize: 12 }} title={`${s.label} öffnen (${aktivitaet[s.tab] ?? 0} Einträge)`}>
                {s.label}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
