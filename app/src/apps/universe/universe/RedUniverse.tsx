import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { berechneLifeScore } from "../../home/lifescore/services/LifeScoreService";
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

  /* Umlaufbahnen: so viele Ringe wie nötig. Jeder Ring nimmt nur so viele
   * Planeten auf, wie auf seinem Umfang ohne Überlappung Platz haben
   * (Slot inkl. Beschriftung ≈ SLOT px) — sonst kleben bei 60 Spaces alle
   * Namen übereinander. Ungerade Ringe werden um einen halben Slot versetzt,
   * damit die Beschriftungen nicht radial in einer Linie stehen. */
  const bahnen = useMemo(() => {
    const SLOT = 82;
    const ergebnis: { space: (typeof planeten)[number]; ring: number; radius: number; winkel: number }[] = [];
    let rest = planeten;
    let ring = 1;
    let radius = 168;
    while (rest.length) {
      const kapazitaet = Math.max(3, Math.floor((2 * Math.PI * radius) / SLOT));
      const dran = rest.slice(0, kapazitaet);
      rest = rest.slice(kapazitaet);
      const schritt = 360 / dran.length;
      const versatz = ring % 2 === 0 ? schritt / 2 : 0;
      dran.forEach((s, i) => ergebnis.push({ space: s, ring, radius, winkel: schritt * i - 90 + versatz }));
      ring += 1;
      radius += 118;
    }
    return ergebnis;
  }, [planeten]);

  // Ring-Radien für die gezeichneten Umlaufbahn-Linien.
  const ringRadien = useMemo(() => [...new Set(bahnen.map((b) => b.radius))], [bahnen]);

  // Maus-Parallax: kippt die ganze Galaxie sanft.
  const scene = useRef<HTMLDivElement>(null);
  /* Mit mehreren Ringen wird die äußerste Bahn größer als der Ausschnitt —
   * die Galaxie skaliert deshalb auf die tatsächlich verfügbare Fläche. */
  const aussenRadius = ringRadien.length ? Math.max(...ringRadien) + 46 : 200;
  const [zoom, setZoom] = useState(0.92);
  /* Unter dieser Zoomstufe wären die Planetennamen nicht mehr lesbar —
   * schmale Screens bekommen statt der Umlaufbahn eine bedienbare Kachel-
   * Liste mit vollen Namen (Standard §19: Mobile zeigt Titel, Status und
   * Navigation weiterhin vollständig). */
  const [alsListe, setAlsListe] = useState(false);
  useEffect(() => {
    const messen = () => {
      const box = scene.current?.getBoundingClientRect();
      if (!box) return;
      // oben liegt der Titel-Header über der Szene → vertikal mehr Rand lassen
      const platz = Math.min(box.width / 2 - 16, box.height / 2 - 72);
      const passend = platz / aussenRadius;
      setAlsListe(passend < 0.62);
      setZoom(Math.max(0.34, Math.min(0.92, passend)));
    };
    messen();
    window.addEventListener("resize", messen);
    return () => window.removeEventListener("resize", messen);
  }, [aussenRadius]);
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
    <div className={`uni-scene${alsListe ? " is-liste" : ""}`} ref={scene} onMouseMove={onMove}>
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

      {alsListe ? (
        <div className="uni-liste">
          <button className="uni-liste-kern" onClick={() => onNavigate("dashboard")}
            style={{ ["--core" as string]: life.stufe.farbe }}>
            <strong>{life.score ?? "RED"}</strong>
            <small>{life.score !== null ? life.stufe.label : "Kern"} · zum Dashboard</small>
          </button>
          <div className="uni-liste-grid" role="group" aria-label="Alle Bereiche">
            {planeten.map((space) => (
              <button
                key={space.id}
                className="uni-liste-item"
                style={{ ["--accent" as string]: space.accent }}
                onClick={() => onNavigate(space.tab)}
              >
                <span aria-hidden="true">{space.icon}</span>
                {space.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
      <motion.div
        className="uni-galaxy"
        style={reduce ? { scale: zoom } : { rotateX: rx, rotateY: ry, scale: zoom }}
      >
        {/* Umlaufbahn-Ringe — einer je belegtem Radius */}
        {ringRadien.map((r) => (
          <div key={r} className="uni-orbit" style={{ width: r * 2, height: r * 2 }} />
        ))}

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
      )}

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
