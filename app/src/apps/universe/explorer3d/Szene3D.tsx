import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { glaettung } from "../../../utils/canvas";
import type { SzeneModell, SzeneTeil } from "./typen";
import { TeilPanel } from "./TeilPanel";
import { lokaleForm } from "./formGeometrie";
import type { Netz, V3 } from "./formGeometrie";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";

/* #rrggbb → {r,g,b} (Fallback Grau) für die Flächen-Schattierung. */
function hexRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return { r: 150, g: 150, b: 160 };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/* ============================================================
 * 🧩 Szene3D — wiederverwendbare Pseudo-3D-Explorer-Engine (Canvas 2D).
 * Drehen (Drag-Orbit), Zoomen (Wheel), Schichten ein/aus, Hotspot-Klick →
 * Panel (Text/Fakten/Quiz/Sprung). Debug: window.__redSzene.
 * Geklont aus dem RedWissensGraph-Engine-Skelett (Projektion + Painter's-Sort).
 * ============================================================ */

interface ProjPunkt { teil: SzeneTeil; sx: number; sy: number; scale: number; depth: number; r: number }

export function Szene3D({ modell, onNavigate, onModus }: {
  modell: SzeneModell;
  showToast?: (m: string) => void;
  onNavigate?: (tab: TabId) => void;
  onModus?: () => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const akzent = modell.akzent ?? "#7dd3fc";

  const [aus, setAus] = useState<Set<string>>(new Set()); // ausgeblendete Schichten
  const [pickId, setPickId] = useState<string | null>(null);

  // Refs für die rAF-Schleife (überleben Re-Renders)
  const yaw = useRef(0.5), pitch = useRef(-0.25), yawV = useRef(0), pitchV = useRef(0);
  const zoom = useRef(1), zoomZiel = useRef(1);
  const dragRef = useRef<{ x: number; y: number; bewegt: number } | null>(null);
  const ausRef = useRef(aus); ausRef.current = aus;
  const reduceRef = useRef(reduce); reduceRef.current = reduce;
  const projRef = useRef<ProjPunkt[]>([]);
  const pickRef = useRef<string | null>(null); pickRef.current = pickId;
  // Welt-Netz-Cache je Teil (lokale Form → an die Teil-Position verschoben).
  // Kamera-unabhängig, darum nur einmal berechnen.
  const netzCache = useRef<Map<string, Netz>>(new Map());
  const weltNetz = (teil: SzeneTeil): Netz => {
    const c = netzCache.current.get(teil.id);
    if (c) return c;
    const lok = lokaleForm(teil.form!);
    const netz: Netz = {
      verts: lok.verts.map((v) => ({ x: v.x + teil.pos.x, y: v.y + teil.pos.y, z: v.z + teil.pos.z })),
      faces: lok.faces,
    };
    netzCache.current.set(teil.id, netz);
    return netz;
  };

  const sichtbar = useMemo(() => modell.teile.filter((t) => !aus.has(t.schichtId)), [modell, aus]);
  const sichtbarRef = useRef(sichtbar); sichtbarRef.current = sichtbar;

  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, letztesT = 0;
    const resize = () => {
      const dpr = adaptiveCanvasDprForBrowser(2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Debug-Handle mit LIVE-Gettern (unabhängig von der rAF-Kadenz — headless
    // drosselt rAF, Snapshot-Werte wären dann veraltet und machten Tests flaky).
    (window as unknown as { __redSzene?: unknown }).__redSzene = {
      get yaw() { return yaw.current; },
      get pitch() { return pitch.current; },
      get zoom() { return zoom.current; },
      get teile() { return sichtbarRef.current.length; },
      get pick() { return pickRef.current; },
      pick3d: (id: string) => setPickId(id),
      dreh: (dy: number) => { yaw.current += dy; },
      zoomen: (z: number) => { zoomZiel.current = Math.max(0.5, Math.min(2.6, z)); zoom.current = zoomZiel.current; },
    };

    const projiziere = (p: { x: number; y: number; z: number }) => {
      const cY = Math.cos(yaw.current), sY = Math.sin(yaw.current);
      const cP = Math.cos(pitch.current), sP = Math.sin(pitch.current);
      let x = p.x, y = p.y, z = p.z;
      [x, z] = [x * cY - z * sY, x * sY + z * cY];
      [y, z] = [y * cP - z * sP, y * sP + z * cP];
      const f = 3.2;
      const scale = f / (f - z);
      return { x, y, z, scale };
    };

    let hatGezeichnet = false;
    const loop = (t: number) => {
      const dt = letztesT ? Math.min(80, t - letztesT) : 16;
      letztesT = t;
      // #459: unter reduced-motion ohne Drag/Momentum nichts animieren —
      // Frame überspringen statt 60×/s identisch zu rendern (Akku).
      // Der ALLERERSTE Frame wird immer gezeichnet (sonst bliebe der Canvas leer).
      if (hatGezeichnet && reduceRef.current && !dragRef.current
        && Math.abs(yawV.current) < 0.0001 && Math.abs(pitchV.current) < 0.0001
        && Math.abs(zoomZiel.current - zoom.current) < 0.001) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const w = cv.clientWidth, h = cv.clientHeight;
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;

      // Auto-Rotation (außer Reduced-Motion / während Drag)
      if (!reduceRef.current && !dragRef.current) yaw.current += 0.00013 * dt;
      // Momentum
      yaw.current += yawV.current; pitch.current += pitchV.current;
      yawV.current *= 0.9; pitchV.current *= 0.9;
      pitch.current = Math.max(-1.2, Math.min(1.2, pitch.current));
      zoom.current += (zoomZiel.current - zoom.current) * glaettung(dt);

      ctx.clearRect(0, 0, w, h);
      // Hintergrund-Vignette
      ctx.fillStyle = "rgba(8,8,16,0.5)";
      ctx.fillRect(0, 0, w, h);

      const zsel = zoom.current;
      const proj: ProjPunkt[] = [];              // Pick-Zentren (alle Teile)
      const zeichnungen: { depth: number; draw: () => void }[] = [];
      const lichtL: V3 = { x: -0.35, y: -0.55, z: 0.76 }; // Kamera-Raum-Lichtrichtung

      const projPkt = (p: V3) => {
        const pr = projiziere(p);
        return { sx: cx + pr.x * R * pr.scale * zsel, sy: cy + pr.y * R * pr.scale * zsel, z: pr.z, scale: pr.scale };
      };

      for (const teil of sichtbarRef.current) {
        const c = projiziere(teil.pos);
        const sx = cx + c.x * R * c.scale * zsel, sy = cy + c.y * R * c.scale * zsel;
        proj.push({ teil, sx, sy, scale: c.scale, depth: c.z, r: Math.max(8, 16 * (teil.groesse ?? 1) * c.scale * zsel) });
        const gepickt = pickRef.current === teil.id;

        if (teil.form && teil.form.art !== "punkt") {
          // 🧊 Echter 3D-Körper: Flächen projizieren, backface-cullen, schattieren.
          const netz = weltNetz(teil);
          const rgb = hexRgb(teil.farbe);
          const pv = netz.verts.map(projPkt);
          for (const f of netz.faces) {
            const nCam = projiziere(f.n);          // rotierte Normale (Länge bleibt 1)
            if (nCam.z <= 0.03) continue;          // Rückseite → weglassen
            let ds = 0; for (const i of f.idx) ds += pv[i].z;
            const depth = ds / f.idx.length;
            const nl = Math.max(0, nCam.x * lichtL.x + nCam.y * lichtL.y + nCam.z * lichtL.z);
            const shade = 0.4 + 0.6 * nl;
            const pts = f.idx.map((i) => pv[i]);
            const fill = `rgb(${Math.round(rgb.r * shade)},${Math.round(rgb.g * shade)},${Math.round(rgb.b * shade)})`;
            zeichnungen.push({
              depth,
              draw: () => {
                ctx.globalAlpha = 1;
                ctx.beginPath();
                ctx.moveTo(pts[0].sx, pts[0].sy);
                for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].sx, pts[k].sy);
                ctx.closePath();
                ctx.fillStyle = fill; ctx.fill();
                ctx.strokeStyle = gepickt ? "#ffffff" : "rgba(0,0,0,0.30)";
                ctx.lineWidth = gepickt ? 2 : 0.7;
                ctx.stroke();
              },
            });
          }
        } else {
          // Fallback: schwebender Punkt (Welten ohne Form).
          const r = Math.max(4, 10 * (teil.groesse ?? 1) * c.scale * zsel);
          const nah = (c.z + 1) / 2;
          const alpha = 0.35 + 0.6 * nah;
          zeichnungen.push({
            depth: c.z,
            draw: () => {
              ctx.globalAlpha = alpha;
              ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7);
              ctx.fillStyle = teil.farbe; ctx.fill();
              if (gepickt) { ctx.globalAlpha = 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke(); }
            },
          });
        }
      }
      projRef.current = proj;
      zeichnungen.sort((a, b) => a.depth - b.depth);
      for (const zg of zeichnungen) zg.draw();

      // Labels zuoberst — nur nahe/gepickte Teile, nicht überladen.
      ctx.globalAlpha = 1;
      for (const p of proj) {
        const nah = (p.depth + 1) / 2;
        const gepickt = pickRef.current === p.teil.id;
        if (nah > 0.5 || gepickt) {
          ctx.globalAlpha = Math.min(1, 0.5 + 0.5 * nah);
          ctx.fillStyle = "rgba(255,255,255,0.94)";
          ctx.font = `${Math.round(11 * Math.min(1.5, p.scale * zsel))}px system-ui, sans-serif`;
          ctx.fillText(p.teil.label, p.sx + 6, p.sy - 8);
        }
      }
      ctx.globalAlpha = 1;
      hatGezeichnet = true;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const down = (e: PointerEvent) => { dragRef.current = { x: e.clientX, y: e.clientY, bewegt: 0 }; };
    const move = (e: PointerEvent) => {
      const d = dragRef.current; if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      d.bewegt += Math.abs(dx) + Math.abs(dy);
      yaw.current += dx * 0.006; pitch.current += dy * 0.006;
      yawV.current = dx * 0.0006; pitchV.current = dy * 0.0006;
      d.x = e.clientX; d.y = e.clientY;
    };
    const up = (e: PointerEvent) => {
      const d = dragRef.current; dragRef.current = null;
      if (!d || d.bewegt > 8) return; // war ein Drag, kein Klick
      const rect = cv.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let best: ProjPunkt | null = null, bestD = 1e9;
      for (const p of projRef.current) {
        const dd = Math.hypot(p.sx - mx, p.sy - my);
        if (dd < p.r + 8 && dd < bestD) { bestD = dd; best = p; }
      }
      setPickId(best ? best.teil.id : null);
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomZiel.current = Math.max(0.5, Math.min(2.6, zoomZiel.current * (e.deltaY > 0 ? 0.9 : 1.1))); };
    cv.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    cv.addEventListener("wheel", wheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      cv.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      cv.removeEventListener("wheel", wheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = pickId ? modell.teile.find((t) => t.id === pickId) ?? null : null;

  // Welle A (a11y): Pfeiltasten blättern zyklisch durch die sichtbaren Teile —
  // dieselbe Wirkung wie ein Klick auf den Punkt (Muster BildSzene).
  const blaettern = (delta: number) => {
    if (!sichtbar.length) return;
    const idx = pickId ? sichtbar.findIndex((t) => t.id === pickId) : -1;
    const next = sichtbar[(idx + delta + sichtbar.length) % sichtbar.length];
    setPickId(next.id);
  };

  return (
    <div>
      {/* Schichten- + Modus-Umschalter */}
      {(modell.schichten.length > 1 || onModus) && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
          {modell.schichten.length > 1 && <span style={{ fontSize: 11, opacity: 0.55, alignSelf: "center" }}>Schichten:</span>}
          {modell.schichten.map((s) => {
            const an = !aus.has(s.id);
            return (
              <button key={s.id} className={an ? "wow-btn" : "wow-chip"} style={{ fontSize: 11.5, borderColor: s.farbe }}
                onClick={() => setAus((prev) => { const n = new Set(prev); if (an) n.add(s.id); else n.delete(s.id); return n; })}>
                {an ? "◉" : "○"} {s.label}
              </button>
            );
          })}
          {onModus && (
            <button className="wow-chip" style={{ fontSize: 11.5, marginLeft: "auto" }} onClick={onModus} data-e2e="szene-modus">
              🖼 Bild-Ansicht
            </button>
          )}
        </div>
      )}

      <div style={{ position: "relative" }}>
        {/* Welle A (a11y): fokussierbar, Pfeiltasten wählen Teile, Escape schliesst. */}
        <canvas ref={canvasRef} role="img" tabIndex={0}
          aria-label={`${modell.titel} — 3D-Szene mit ${sichtbar.length} Teilen. Pfeiltasten wählen ein Teil, Escape schliesst das Detail.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); blaettern(1); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); blaettern(-1); }
            else if (e.key === "Escape") setPickId(null);
          }}
          style={{ width: "100%", height: "min(60vh, 540px)", borderRadius: 16, display: "block", touchAction: "none", background: "#0a0a12", border: `1px solid ${akzent}44`, cursor: "grab" }} />
        <div style={{ position: "absolute", top: 8, left: 10, fontSize: 11, opacity: 0.5 }}>ziehen zum Drehen · Rad zum Zoomen · Punkt antippen · Pfeiltasten blättern</div>
      </div>

      {/* Welle A (a11y): echte Teile-Liste — Screenreader-/Tastatur-Bedienung
       * ganz ohne Grafik (Muster AtlasGlobus „3D + bedienbare Liste"). */}
      {sichtbar.length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary className="wow-chip" style={{ cursor: "pointer", display: "inline-block", fontSize: 11.5 }}>
            🧩 Teile als Liste ({sichtbar.length})
          </summary>
          <div role="group" aria-label={`Teile von ${modell.titel}`} style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            {sichtbar.map((t) => (
              <button key={t.id} className="wow-chip" aria-pressed={pickId === t.id}
                style={{ cursor: "pointer", fontSize: 11.5, ...(pickId === t.id ? { outline: `2px solid ${akzent}` } : {}) }}
                onClick={() => setPickId(pickId === t.id ? null : t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </details>
      )}

      {pick && <TeilPanel teil={pick} akzent={akzent} db={db} onClose={() => setPickId(null)} onNavigate={onNavigate} />}
      {modell.hinweis && <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 10 }}>{modell.hinweis}</div>}
    </div>
  );
}
