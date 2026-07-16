import { useEffect, useMemo, useRef, useState } from "react";
import { alleLaender, findeLand, flaggeEmoji } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Umriss-Rätsel (AT-030): „Welches Land ist das?".
 * Zeichnet den Länder-Umriss aus der vorhandenen Geometrie
 * (welt-laender.json, lazy) auf ein Canvas, 4 Namens-Optionen.
 * Deterministisch (seed-PRNG), offline.
 * ============================================================ */

/* Minimale GeoJSON-Formen (ohne @types/geojson-Abhängigkeit). */
type Geom =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] }
  | { type: string; coordinates?: unknown };
interface GeoFeature { properties?: { id?: string } | null; geometry?: Geom }
interface GeoFC { features: GeoFeature[] }
type GeoMap = Record<string, Geom>;

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mischen<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function AtlasUmriss() {
  const [geo, setGeo] = useState<GeoMap | null>(null);
  const [runde, setRunde] = useState(1);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [treffer, setTreffer] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let tot = false;
    import("../data/geo/welt-laender.json").then((m) => {
      if (tot) return;
      const map: GeoMap = {};
      for (const f of (m.default as unknown as GeoFC).features) {
        const id = (f.properties ?? null)?.id;
        if (id && f.geometry) map[id] = f.geometry;
      }
      setGeo(map);
    }).catch(() => setGeo({}));
    return () => { tot = true; };
  }, []);

  // Länder mit brauchbarer Geometrie (nicht winzig) für die Runde
  const kandidaten = useMemo(() => (geo ? alleLaender().filter((l) => geo[l.iso3]) : []), [geo]);

  const { ziel, optionen } = useMemo(() => {
    if (!kandidaten.length) return { ziel: null, optionen: [] as string[] };
    const rnd = mulberry32(runde * 131 + 7);
    const z = mischen(kandidaten, rnd)[0];
    const falsche = mischen(kandidaten.filter((l) => l.iso3 !== z.iso3), rnd).slice(0, 3).map((l) => l.iso3);
    return { ziel: z, optionen: mischen([z.iso3, ...falsche], rnd) };
  }, [kandidaten, runde]);

  useEffect(() => {
    if (!ziel || !geo || !canvas.current) return;
    zeichneUmriss(canvas.current, geo[ziel.iso3]);
  }, [ziel, geo]);

  if (!geo) return <p className="red-muted">🗺️ Umriss-Rätsel lädt …</p>;
  if (!ziel) return <p className="red-muted">Umriss-Rätsel nicht verfügbar.</p>;

  const antworten = (iso3: string) => {
    if (gewaehlt) return;
    setGewaehlt(iso3);
    if (iso3 === ziel.iso3) setTreffer((t) => t + 1);
  };

  return (
    <div className="atlas-umriss">
      <div className="atlas-umriss-kopf">
        <h3>🗺️ Umriss-Rätsel — welches Land?</h3>
        <span className="red-muted">Runde {runde} · {treffer} richtig</span>
      </div>
      <canvas ref={canvas} width={320} height={220} className="atlas-umriss-canvas" data-e2e="atlas-umriss-canvas" role="img" aria-label="Länderumriss zum Erraten" />
      <div className="atlas-quiz-optionen">
        {optionen.map((iso3) => {
          const l = findeLand(iso3);
          const zustand = !gewaehlt ? "" : iso3 === ziel.iso3 ? " richtig" : iso3 === gewaehlt ? " falsch" : "";
          return (
            <button key={iso3} className={`atlas-quiz-opt${zustand}`} onClick={() => antworten(iso3)} disabled={!!gewaehlt} data-e2e="atlas-umriss-opt">
              {gewaehlt && iso3 === ziel.iso3 ? flaggeEmoji(l?.iso2) + " " : ""}{l?.name}
            </button>
          );
        })}
      </div>
      {gewaehlt && <button className="red-btn" data-e2e="atlas-umriss-next" onClick={() => { setRunde((r) => r + 1); setGewaehlt(null); }}>Nächstes →</button>}
    </div>
  );
}

/** Länder-Umriss aus GeoJSON auf das Canvas zeichnen (bbox-normalisiert). */
function zeichneUmriss(cv: HTMLCanvasElement, geom: Geom | undefined) {
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (!geom) return;
  const ringe: number[][][] = [];
  if (geom.type === "Polygon") ringe.push(...(geom.coordinates as number[][][]));
  else if (geom.type === "MultiPolygon") for (const poly of geom.coordinates as number[][][][]) ringe.push(...poly);
  if (!ringe.length) return;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const r of ringe) for (const [x, y] of r) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const pad = 18;
  const w = cv.width - pad * 2, h = cv.height - pad * 2;
  const sp = Math.min(w / (maxX - minX || 1), h / (maxY - minY || 1));
  const ox = pad + (w - (maxX - minX) * sp) / 2;
  const oy = pad + (h - (maxY - minY) * sp) / 2;
  const px = (x: number) => ox + (x - minX) * sp;
  const py = (y: number) => oy + (maxY - y) * sp; // y invertiert (Nord oben)

  ctx.beginPath();
  for (const r of ringe) {
    r.forEach(([x, y], i) => { const X = px(x), Y = py(y); if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); });
    ctx.closePath();
  }
  ctx.fillStyle = "rgba(56,189,248,0.55)";
  ctx.fill("evenodd");
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(148,197,232,0.9)";
  ctx.stroke();
}
