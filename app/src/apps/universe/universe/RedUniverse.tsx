import { useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { berechneLifeScore } from "../../../features/lifescore/services/LifeScoreService";
import { SPACES } from "../../../app/redOsSpaces";
import type { SpaceId, TabId } from "../../../app/redOsSpaces";

/* ============================================================
 * 🌌 RED Universe — die filmische 3D-Galaxie als Startsicht.
 * RED = leuchtender Kern (mit Life Score), jeder Space = ein Planet
 * auf seiner Umlaufbahn. Maus kippt die Galaxie (Parallax), Klick
 * fliegt in den Space. Ziele werden als „Missionen" gezählt.
 * Reine CSS/Transform-3D + motion — kein WebGL, kein neues Paket.
 * ============================================================ */
export function RedUniverse({ onNavigate, onClose }: {
  onNavigate: (tab: TabId) => void;
  onClose: () => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const life = berechneLifeScore(db);
  const offeneZiele = (db.ziele || []).filter((z) => !z.done).length;
  const [hover, setHover] = useState<SpaceId | null>(null);

  // Planeten = alle Spaces außer dem Dashboard (das ist der Kern-Kontext).
  const planeten = useMemo(() => SPACES.filter((s) => s.id !== "dashboard"), []);

  // Zwei Umlaufbahnen: die ersten 4 innen, der Rest außen.
  const bahnen = useMemo(() => {
    const inner = planeten.slice(0, 4);
    const outer = planeten.slice(4);
    const lay = (list: typeof planeten, radius: number, ring: number) =>
      list.map((s, i) => ({
        space: s, ring, radius,
        winkel: (360 / list.length) * i - 90,
      }));
    return [...lay(inner, 168, 1), ...lay(outer, 288, 2)];
  }, [planeten]);

  // Maus-Parallax: kippt die ganze Galaxie sanft.
  const scene = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [22, 8]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-18, 18]), { stiffness: 120, damping: 20 });
  function onMove(e: React.MouseEvent) {
    if (reduce || !scene.current) return;
    const r = scene.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  }

  return (
    <div className="uni-scene" ref={scene} onMouseMove={onMove}>
      <div className="uni-stars" aria-hidden="true" />
      <div className="uni-stars uni-stars-2" aria-hidden="true" />
      <div className="uni-vignette" aria-hidden="true" />

      <header className="uni-head">
        <div>
          <p className="uni-eyebrow">RED UNIVERSE</p>
          <h1>Deine Galaxie</h1>
          <p className="uni-sub">
            {planeten.length} Planeten · {offeneZiele} aktive Mission{offeneZiele === 1 ? "" : "en"}
            {life.score !== null ? ` · Kern-Energie ${life.score}/100` : ""}
          </p>
        </div>
        <button className="wow-btn" onClick={onClose}>✕ Schließen</button>
      </header>

      <motion.div
        className="uni-galaxy"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, scale: 0.92 }}
      >
        {/* Umlaufbahn-Ringe */}
        <div className="uni-orbit" style={{ width: 380, height: 380 }} />
        <div className="uni-orbit" style={{ width: 640, height: 640 }} />

        {/* Kern = RED */}
        <motion.button
          className="uni-core"
          onClick={() => onNavigate("dashboard")}
          style={{ ["--core" as string]: life.stufe.farbe }}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 16 }}
          whileHover={{ scale: 1.06 }}
          title="Zum Dashboard"
        >
          <span className="uni-core-glow" aria-hidden="true" />
          <span className="uni-core-label">
            <strong>{life.score ?? "RED"}</strong>
            <small>{life.score !== null ? life.stufe.label : "Kern"}</small>
          </span>
        </motion.button>

        {/* Planeten — äußerer Slot positioniert auf der Umlaufbahn,
            innerer motion.button macht Einflug + Hover (motion verwaltet
            transform selbst, deshalb Positionierung getrennt halten). */}
        {bahnen.map(({ space, radius, winkel }, i) => (
          <div
            key={space.id}
            className="uni-slot"
            style={{ transform: `rotate(${winkel}deg) translateX(${radius}px) rotate(${-winkel}deg)` }}
          >
            <motion.button
              className={`uni-planet${hover === space.id ? " is-hover" : ""}`}
              style={{ ["--accent" as string]: space.accent }}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: reduce ? 0 : 0.15 + i * 0.06, type: "spring", stiffness: 150, damping: 15 }}
              onMouseEnter={() => setHover(space.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onNavigate(space.tab)}
              title={space.label}
            >
              <span className="uni-planet-body">
                <span className="uni-planet-ico">{space.icon}</span>
              </span>
              <span className="uni-planet-name">{space.shortLabel}</span>
            </motion.button>
          </div>
        ))}
      </motion.div>

      {/* Info-Panel des gehoverten Planeten */}
      <div className={`uni-info${hover ? " show" : ""}`}>
        {hover && (() => {
          const s = SPACES.find((x) => x.id === hover)!;
          return (
            <>
              <span className="uni-info-ico" style={{ ["--accent" as string]: s.accent }}>{s.icon}</span>
              <div>
                <strong>{s.label}</strong>
                <small>{s.summary}</small>
              </div>
              <span className="uni-info-go">Klick zum Einfliegen →</span>
            </>
          );
        })()}
      </div>
    </div>
  );
}
