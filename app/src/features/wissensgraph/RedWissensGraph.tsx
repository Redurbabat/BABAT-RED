import { useMemo, useRef, useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useDB } from "../../hooks/useDB";
import { AuroraBackground } from "../../components/wow/AuroraBackground";
import { graphDaten, leseRedOs } from "../wissen/services/WissenService";
import type { WissenOrdner } from "../../database/schema";
import type { TabId } from "../../app/redOsSpaces";

/* 🕸 RED Wissens-Graph 3D — deine Notizen als navigierbare Konstellation.
 * Nutzt graphDaten() (Knoten = Notizen, Kanten = [[Wikilinks]]); eigenes
 * 3D-Layout (Fibonacci-Kugel) + Perspektiv-Projektion in SVG. Maus dreht
 * die Galaxie; Klick fliegt in die Notiz. Kein WebGL, kein neues Paket. */

const ORDNER_FARBE: Record<string, string> = {
  inbox: "#7dd3fc", projects: "#a78bfa", areas: "#34d399",
  resources: "#f0abfc", archive: "#8a8f98", ghost: "#5b6472",
  daily: "#fbbf24", weekly: "#f59f00",
};

export function RedWissensGraph({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const notizen = leseRedOs(db).notizen;
  const { knoten, kanten } = useMemo(() => graphDaten(notizen), [notizen]);

  // Deterministische 3D-Positionen (Fibonacci-Kugel), stabil je Knoten-Set.
  const pos = useMemo(() => {
    const N = Math.max(1, knoten.length);
    const gold = Math.PI * (1 + Math.sqrt(5));
    const m = new Map<string, [number, number, number]>();
    knoten.forEach((k, i) => {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
      const phi = gold * i;
      m.set(k.id, [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)]);
    });
    return m;
  }, [knoten]);

  const [yaw, setYaw] = useState(0);
  const [maus, setMaus] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const yawRef = useRef(0);
  useAnimationFrame((_t, delta) => {
    if (reduce) return;
    yawRef.current += (delta / 1000) * 0.25; // langsame Autorotation
    setYaw(yawRef.current);
  });

  const W = 900, H = 560, R = 210, cx = W / 2, cy = H / 2, f = 2.6;
  const rotY = yaw + maus.x * 1.2;
  const pitch = -0.35 + maus.y * 0.7;

  const proj = (p: [number, number, number]) => {
    let [x, y, z] = p;
    // Yaw um Y-Achse
    const cyY = Math.cos(rotY), syY = Math.sin(rotY);
    [x, z] = [x * cyY - z * syY, x * syY + z * cyY];
    // Pitch um X-Achse
    const cyP = Math.cos(pitch), syP = Math.sin(pitch);
    [y, z] = [y * cyP - z * syP, y * syP + z * cyP];
    const scale = f / (f - z);
    return { sx: cx + x * R * scale, sy: cy + y * R * scale, depth: z, scale };
  };

  const projiziert = useMemo(() => {
    const map = new Map<string, { sx: number; sy: number; depth: number; scale: number }>();
    knoten.forEach((k) => { const p = pos.get(k.id); if (p) map.set(k.id, proj(p)); });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knoten, pos, rotY, pitch]);

  const nachbarn = useMemo(() => {
    if (!hover) return new Set<string>();
    const s = new Set<string>();
    kanten.forEach((e) => { if (e.von === hover) s.add(e.zu); if (e.zu === hover) s.add(e.von); });
    return s;
  }, [hover, kanten]);

  const klick = (titel: string, ghost: boolean) => {
    if (ghost) showToast(`„${titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
    onNavigate("knowledge");
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#a78bfa" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#a78bfa" }}>🕸 WISSENS-GRAPH 3D</p>
          <h1>Deine Gedanken als Galaxie</h1>
          <p>{knoten.length} Notizen · {kanten.length} Verbindungen. Beweg die Maus, um zu drehen — klick einen Knoten, um hineinzufliegen.</p>
        </div>
      </section>

      <div className="uni-scene" style={{ marginTop: 18, minHeight: H + 40, display: "grid", placeItems: "center" }}
        onMouseMove={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setMaus({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
        }}>
        <div className="uni-stars" aria-hidden="true" />
        {knoten.length < 2 ? (
          <p style={{ color: "var(--wow-muted)", zIndex: 2 }}>
            Noch zu wenig vernetzt — schreib Notizen und verbinde sie mit [[Wikilinks]], dann wächst deine Galaxie.
          </p>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, position: "relative", zIndex: 1 }}>
            {/* Kanten */}
            {kanten.map((e, i) => {
              const a = projiziert.get(e.von), b = projiziert.get(e.zu);
              if (!a || !b) return null;
              const aktiv = hover && (e.von === hover || e.zu === hover);
              const tiefe = (a.depth + b.depth) / 2;
              return (
                <line key={i} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy}
                  stroke={aktiv ? "#c4b5fd" : "#ffffff"}
                  strokeOpacity={aktiv ? 0.7 : 0.08 + Math.max(0, tiefe) * 0.12}
                  strokeWidth={aktiv ? 1.6 : 1} />
              );
            })}
            {/* Knoten (hinten zuerst zeichnen) */}
            {[...knoten].sort((k1, k2) => (projiziert.get(k1.id)!.depth) - (projiziert.get(k2.id)!.depth)).map((k) => {
              const p = projiziert.get(k.id)!;
              const ghost = k.ordner === "ghost";
              const farbe = ORDNER_FARBE[k.ordner] || "#7dd3fc";
              const r = (5 + Math.min(10, k.grad * 1.6)) * p.scale * 0.85;
              const near = p.depth > 0.15;
              const dim = hover && hover !== k.id && !nachbarn.has(k.id);
              return (
                <g key={k.id} style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHover(k.id)} onMouseLeave={() => setHover(null)}
                  onClick={() => klick(k.titel, ghost)}
                  opacity={dim ? 0.25 : 1}>
                  <circle cx={p.sx} cy={p.sy} r={r} fill={farbe}
                    fillOpacity={ghost ? 0.35 : 0.55 + Math.max(0, p.depth) * 0.4}
                    stroke={farbe} strokeOpacity={0.9} strokeWidth={hover === k.id ? 2 : 1}
                    style={ghost ? { strokeDasharray: "3 3" } : undefined} />
                  {(near || hover === k.id || k.grad >= 3) && (
                    <text x={p.sx} y={p.sy - r - 4} textAnchor="middle"
                      fontSize={11 * Math.max(0.7, p.scale * 0.8)} fill="#e6eaf5"
                      style={{ pointerEvents: "none", opacity: dim ? 0.3 : 0.9 }}>
                      {k.titel.length > 22 ? k.titel.slice(0, 21) + "…" : k.titel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Legende */}
      <div className="atlas-layerbar" style={{ marginTop: 12, justifyContent: "center" }}>
        {(["inbox", "projects", "areas", "resources", "archive"] as WissenOrdner[]).map((o) => (
          <span key={o} className="wow-chip" style={{ borderColor: ORDNER_FARBE[o] }}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: ORDNER_FARBE[o], marginRight: 6 }} />
            {o}
          </span>
        ))}
        <span className="wow-chip" style={{ borderStyle: "dashed" }}>◌ noch nicht angelegt</span>
      </div>
    </div>
  );
}
