import { useMemo, useRef, useState } from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import {
  RELATION_COLORS, alleConnections, alleSpaces, categoryColor, kantenVon, spaceById,
  topicsVonSpace,
} from "../EcosystemService";

const DIFF_COLOR: Record<string, string> = {
  einfach: "#4ade80", mittel: "#fbbf24", schwer: "#fb7185",
  beginner: "#4ade80", intermediate: "#fbbf24", advanced: "#fb7185",
};

/* 🌌 RED Ökosystem-Graph — die 75 Spaces als navigierbare Konstellation.
 * Gleiche Technik wie der Wissens-Graph (Fibonacci-Kugel + SVG-Perspektive),
 * aber gespeist aus den Space→Space-Connections. Maus dreht, Hover hebt
 * Nachbarn hervor, Klick öffnet die Space-Detailseite. Kein WebGL, kein Paket.
 * „Was hängt womit zusammen?" — die Kanten eines Knotens + redCeoInsight. */
export function RedEcosystemGraph({ onOpen }: { onOpen: (id: string) => void }) {
  const reduce = useReducedMotion();
  const spaces = useMemo(() => alleSpaces(), []);
  const kanten = useMemo(() => alleConnections(), []);

  // Grad (Anzahl berührender Kanten) je Space → Knotengröße.
  const grad = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of kanten) {
      m.set(e.sourceId, (m.get(e.sourceId) ?? 0) + 1);
      m.set(e.targetId, (m.get(e.targetId) ?? 0) + 1);
    }
    return m;
  }, [kanten]);

  // Deterministische 3D-Positionen (Fibonacci-Kugel).
  const pos = useMemo(() => {
    const N = Math.max(1, spaces.length);
    const gold = Math.PI * (1 + Math.sqrt(5));
    const m = new Map<string, [number, number, number]>();
    spaces.forEach((s, i) => {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
      const phi = gold * i;
      m.set(s.id, [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)]);
    });
    return m;
  }, [spaces]);

  const [yaw, setYaw] = useState(0);
  const [maus, setMaus] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState<string | null>(null);
  const [pin, setPin] = useState<string | null>(null); // angeklickt-fixiert für Info-Panel
  const yawRef = useRef(0);
  useAnimationFrame((_t, delta) => {
    if (reduce || hover || pin) return; // ruht, wenn der Nutzer etwas betrachtet
    yawRef.current += (delta / 1000) * 0.22;
    setYaw(yawRef.current);
  });

  const W = 900, H = 560, R = 220, cx = W / 2, cy = H / 2, f = 2.6;
  const rotY = yaw + maus.x * 1.2;
  const pitch = -0.35 + maus.y * 0.7;

  const proj = (p: [number, number, number]) => {
    let [x, y, z] = p;
    const cyY = Math.cos(rotY), syY = Math.sin(rotY);
    [x, z] = [x * cyY - z * syY, x * syY + z * cyY];
    const cyP = Math.cos(pitch), syP = Math.sin(pitch);
    [y, z] = [y * cyP - z * syP, y * syP + z * cyP];
    const scale = f / (f - z);
    return { sx: cx + x * R * scale, sy: cy + y * R * scale, depth: z, scale };
  };

  const projiziert = useMemo(() => {
    const map = new Map<string, { sx: number; sy: number; depth: number; scale: number }>();
    spaces.forEach((s) => { const p = pos.get(s.id); if (p) map.set(s.id, proj(p)); });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spaces, pos, rotY, pitch]);

  const fokus = hover ?? pin;
  const nachbarn = useMemo(() => {
    if (!fokus) return new Set<string>();
    const s = new Set<string>();
    kanten.forEach((e) => { if (e.sourceId === fokus) s.add(e.targetId); if (e.targetId === fokus) s.add(e.sourceId); });
    return s;
  }, [fokus, kanten]);

  const pinSpace = pin ? spaceById(pin) : undefined;
  const pinKanten = pin ? kantenVon(pin) : [];
  const pinTopics = useMemo(() => (pin ? topicsVonSpace(pin).slice(0, 20) : []), [pin]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <p style={{ opacity: 0.6, fontSize: 13, margin: 0 }}>
        {spaces.length} Spaces · {kanten.length} Verbindungen · Maus bewegen zum Drehen, Knoten anklicken (zeigt Themen als Sterne), Doppelklick öffnet den Space
      </p>

      <div
        className="uni-scene"
        style={{ minHeight: H + 20, display: "grid", placeItems: "center", borderRadius: 20, overflow: "hidden" }}
        onMouseMove={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setMaus({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
        }}
      >
        <div className="uni-stars" aria-hidden="true" />
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, position: "relative", zIndex: 1 }}>
          {/* Kanten (nach Relationstyp gefärbt) */}
          {kanten.map((e, i) => {
            const a = projiziert.get(e.sourceId), b = projiziert.get(e.targetId);
            if (!a || !b) return null;
            const aktiv = !!fokus && (e.sourceId === fokus || e.targetId === fokus);
            const gedimmt = !!fokus && !aktiv;
            const tiefe = (a.depth + b.depth) / 2;
            return (
              <line
                key={i} x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy}
                stroke={aktiv ? RELATION_COLORS[e.relationType] ?? "#c4b5fd" : "#ffffff"}
                strokeOpacity={aktiv ? 0.75 : gedimmt ? 0.03 : 0.06 + Math.max(0, tiefe) * 0.1}
                strokeWidth={aktiv ? 1.8 : 1}
              />
            );
          })}
          {/* Knoten (hinten zuerst) */}
          {[...spaces].sort((s1, s2) => projiziert.get(s1.id)!.depth - projiziert.get(s2.id)!.depth).map((s) => {
            const p = projiziert.get(s.id)!;
            const farbe = categoryColor(s.category);
            const g = grad.get(s.id) ?? 0;
            const r = (5 + Math.min(9, g * 0.7)) * p.scale * 0.85;
            const near = p.depth > 0.2;
            const dim = !!fokus && fokus !== s.id && !nachbarn.has(s.id);
            const istFokus = fokus === s.id;
            return (
              <g
                key={s.id} style={{ cursor: "pointer" }}
                onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
                onClick={() => setPin(pin === s.id ? null : s.id)}
                onDoubleClick={() => onOpen(s.id)}
                opacity={dim ? 0.2 : 1}
              >
                <circle
                  cx={p.sx} cy={p.sy} r={r} fill={farbe}
                  fillOpacity={0.55 + Math.max(0, p.depth) * 0.4}
                  stroke={farbe} strokeOpacity={0.9} strokeWidth={istFokus ? 2.5 : 1}
                />
                {(near || istFokus || g >= 8) && (
                  <text
                    x={p.sx} y={p.sy - r - 4} textAnchor="middle"
                    fontSize={11 * Math.max(0.7, p.scale * 0.8)} fill="#e6eaf5"
                    style={{ pointerEvents: "none", opacity: dim ? 0.3 : 0.9 }}
                  >
                    {s.icon} {s.displayName.length > 18 ? s.displayName.slice(0, 17) + "…" : s.displayName}
                  </text>
                )}
              </g>
            );
          })}
          {/* Topic-Ebene (Level-of-Detail): Themen des angeklickten Space als Sterne */}
          {pin && projiziert.get(pin) && (() => {
            const c = projiziert.get(pin)!;
            const ring = Math.max(60, 78 * c.scale);
            return pinTopics.map((t, i) => {
              const ang = (i / Math.max(1, pinTopics.length)) * Math.PI * 2 - Math.PI / 2;
              const tx = c.sx + Math.cos(ang) * ring;
              const ty = c.sy + Math.sin(ang) * ring;
              const farbe = DIFF_COLOR[t.difficulty] ?? "#cbd5e1";
              return (
                <g key={t.id} style={{ cursor: "default" }}>
                  <title>{t.title} · {t.difficulty} · Priorität {t.priority}</title>
                  <line x1={c.sx} y1={c.sy} x2={tx} y2={ty} stroke={farbe} strokeOpacity={0.25} strokeWidth={0.8} />
                  <circle cx={tx} cy={ty} r={2.6} fill={farbe} fillOpacity={0.9} />
                </g>
              );
            });
          })()}
        </svg>
      </div>

      {/* Info-Panel des angeklickten Knotens: „Was hängt womit zusammen?" */}
      {pinSpace && (
        <section className="wow-section">
          <h3 className="wow-section-title">
            {pinSpace.icon} {pinSpace.displayName} — was hängt zusammen? ({pinKanten.length})
          </h3>
          <div className="wow-section-body" style={{ display: "grid", gap: 8 }}>
            <button className="wow-btn" onClick={() => onOpen(pinSpace.id)} style={{ justifySelf: "start" }}>
              → Space öffnen
            </button>
            {pinKanten.slice(0, 12).map((e, i) => {
              const anderer = e.sourceId === pin ? e.targetId : e.sourceId;
              const richtung = e.sourceId === pin ? "→" : "←";
              const other = spaceById(anderer);
              return (
                <div key={i} style={{ display: "grid", gap: 2, paddingBottom: 6, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <span style={{ fontSize: 13 }}>
                    <span style={{ color: RELATION_COLORS[e.relationType] ?? "#c4b5fd", fontWeight: 600 }}>
                      {e.relationType}
                    </span>{" "}
                    {richtung}{" "}
                    <button
                      onClick={() => setPin(anderer)}
                      style={{ background: "none", border: "none", color: "#7dd3fc", cursor: "pointer", padding: 0, fontSize: 13 }}
                    >
                      {other?.icon} {other?.displayName ?? anderer}
                    </button>
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>{e.redCeoInsight}</span>
                </div>
              );
            })}
            {pinKanten.length > 12 && (
              <span style={{ fontSize: 12, opacity: 0.5 }}>… und {pinKanten.length - 12} weitere</span>
            )}
          </div>
        </section>
      )}

      {/* Legende: Relationstypen */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        {Object.entries(RELATION_COLORS).map(([typ, farbe]) => (
          <span key={typ} className="wow-chip" style={{ fontSize: 11 }}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: farbe, marginRight: 6 }} />
            {typ}
          </span>
        ))}
      </div>
    </div>
  );
}
