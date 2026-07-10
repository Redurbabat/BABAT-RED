import { useEffect, useRef, useState } from "react";
import type { DB } from "../../../../database/schema";
import { MEISTER_SCHWELLE, SCHWACH_SCHWELLE, getEdges, getNodes, masteryVon } from "../services/LexisGraphService";
import { hash } from "../../../../utils/canvas";

/* 🗺 Graph-Mini-Karte (LX-027): Canvas 2D, KEIN three.js — Ebenen =
 * topologische Tiefe (prerequisite_of), Farbe = Mastery. Klick öffnet
 * den Knoten. Respektiert den aktiven Filter (bekommt gefilterte IDs).
 * 500er #103: Zoom (Räder/Buttons) + Pan (Ziehen) ab >60 Knoten.
 * 500er #104: Barycenter-Pass je Ebene minimiert Kanten-Kreuzungen. */

const ZOOM_AB = 60;

export function GraphMiniKarte({ db, sichtbar, onOeffne, nurPrereq }: {
  db: DB;
  sichtbar: Set<string>;
  onOeffne: (id: string) => void;
  /** 500er #112: Fokus-Modus — nur prerequisite_of-Kanten zeichnen. */
  nurPrereq?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const posRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  // Zoom/Pan-Transform (CSS-Pixel): Layout-Koordinate * k + o
  const trRef = useRef({ k: 1, ox: 0, oy: 0 });
  const zeichneRef = useRef<() => void>(() => {});
  const [interaktiv, setInteraktiv] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const nodes = getNodes(db).filter((n) => sichtbar.has(n.id));
    const edges = getEdges(db).filter((e) => sichtbar.has(e.from) && sichtbar.has(e.to)
      && (!nurPrereq || e.relation === "prerequisite_of"));
    setInteraktiv(nodes.length > ZOOM_AB);
    // Topologische Tiefe: längster prerequisite-Pfad von den Wurzeln
    const tiefe = new Map<string, number>();
    const tiefeVon = (id: string, gesehen: Set<string>): number => {
      if (tiefe.has(id)) return tiefe.get(id)!;
      if (gesehen.has(id)) return 0; // Schutz (sollte durch DAG nie greifen)
      gesehen.add(id);
      const eltern = edges.filter((e) => e.relation === "prerequisite_of" && e.to === id);
      const t = eltern.length ? Math.max(...eltern.map((e) => tiefeVon(e.from, gesehen))) + 1 : 0;
      tiefe.set(id, t);
      return t;
    };
    for (const n of nodes) tiefeVon(n.id, new Set());
    const maxTiefe = Math.max(0, ...tiefe.values());

    const breite = canvas.parentElement?.clientWidth ?? 600;
    const hoehe = 70 + maxTiefe * 64;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = breite * dpr; canvas.height = hoehe * dpr;
    canvas.style.width = breite + "px"; canvas.style.height = hoehe + "px";
    const ctx = canvas.getContext("2d")!;

    // Positionen: je Ebene gleichmäßig verteilt, Grundordnung deterministisch (hash)
    const proEbene = new Map<number, typeof nodes>();
    for (const n of nodes) {
      const t = tiefe.get(n.id) ?? 0;
      proEbene.set(t, [...(proEbene.get(t) ?? []), n]);
    }
    const pos = new Map<string, { x: number; y: number }>();
    const setzeX = (t: number, liste: typeof nodes) =>
      liste.forEach((n, i) => pos.set(n.id, { x: ((i + 1) / (liste.length + 1)) * breite, y: 40 + t * 64 }));
    for (const [t, liste] of proEbene) {
      liste.sort((a, b) => hash(a.id) - hash(b.id));
      setzeX(t, liste);
    }
    // 500er #104: Barycenter-Pass (oben→unten) — jede Ebene nach dem
    // Mittelwert der Eltern-x sortieren; weniger Kreuzungen, weiter deterministisch.
    for (let t = 1; t <= maxTiefe; t++) {
      const liste = proEbene.get(t);
      if (!liste || liste.length < 2) continue;
      const schwerpunkt = (id: string) => {
        const eltern = edges.filter((e) => e.relation === "prerequisite_of" && e.to === id)
          .map((e) => pos.get(e.from)?.x).filter((x): x is number => x !== undefined);
        return eltern.length ? eltern.reduce((s, x) => s + x, 0) / eltern.length : pos.get(id)?.x ?? 0;
      };
      liste.sort((a, b) => schwerpunkt(a.id) - schwerpunkt(b.id) || hash(a.id) - hash(b.id));
      setzeX(t, liste);
    }
    posRef.current = pos;
    trRef.current = { k: 1, ox: 0, oy: 0 };

    const zeichne = () => {
      const { k, ox, oy } = trRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, breite, hoehe);
      ctx.translate(ox, oy);
      ctx.scale(k, k);
      // Kanten
      for (const e of edges) {
        const a = pos.get(e.from), b = pos.get(e.to);
        if (!a || !b) continue;
        const prereq = e.relation === "prerequisite_of";
        ctx.strokeStyle = prereq ? "rgba(155,140,255,0.55)" : "rgba(255,255,255,0.14)";
        ctx.lineWidth = (e.strength === "hard" ? 1.6 : 1) / k;
        ctx.setLineDash(prereq ? [] : [3 / k, 4 / k]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      // Knoten + Label
      for (const n of nodes) {
        const p = pos.get(n.id)!;
        const m = masteryVon(db, n);
        ctx.fillStyle = m >= MEISTER_SCHWELLE ? "#34d399" : m >= SCHWACH_SCHWELLE ? "#fbbf24" : m > 0 ? "#f87171" : "rgba(255,255,255,0.35)";
        ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "10px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(n.title.length > 18 ? n.title.slice(0, 17) + "…" : n.title, p.x, p.y + 19);
      }
    };
    zeichneRef.current = zeichne;
    zeichne();
  }, [db, sichtbar, nurPrereq]);

  // 500er #103: Zoom um einen Punkt (Faktor f, Zentrum cx/cy in CSS-Pixeln)
  const zoome = (f: number, cx?: number, cy?: number) => {
    const canvas = ref.current;
    if (!canvas) return;
    const t = trRef.current;
    const neuK = Math.min(4, Math.max(0.5, t.k * f));
    const zx = cx ?? canvas.clientWidth / 2, zy = cy ?? canvas.clientHeight / 2;
    t.ox = zx - ((zx - t.ox) / t.k) * neuK;
    t.oy = zy - ((zy - t.oy) / t.k) * neuK;
    t.k = neuK;
    zeichneRef.current();
  };
  const dragRef = useRef<{ x: number; y: number; bewegt: boolean } | null>(null);

  return (
    <div>
      <canvas ref={ref} data-e2e="minikarte" role="img" aria-label="Lern-Graph-Übersichtskarte"
        style={{ width: "100%", cursor: interaktiv ? "grab" : "pointer", borderRadius: 12, touchAction: interaktiv ? "none" : "auto" }}
        onWheel={interaktiv ? (ev) => {
          const rect = ev.currentTarget.getBoundingClientRect();
          zoome(ev.deltaY < 0 ? 1.15 : 1 / 1.15, ev.clientX - rect.left, ev.clientY - rect.top);
        } : undefined}
        onPointerDown={interaktiv ? (ev) => {
          dragRef.current = { x: ev.clientX, y: ev.clientY, bewegt: false };
          ev.currentTarget.setPointerCapture(ev.pointerId);
        } : undefined}
        onPointerMove={interaktiv ? (ev) => {
          const d = dragRef.current;
          if (!d) return;
          const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 3) d.bewegt = true;
          trRef.current.ox += dx; trRef.current.oy += dy;
          d.x = ev.clientX; d.y = ev.clientY;
          zeichneRef.current();
        } : undefined}
        onPointerUp={interaktiv ? () => { setTimeout(() => { if (dragRef.current) dragRef.current = null; }, 0); } : undefined}
        onClick={(ev) => {
          if (dragRef.current?.bewegt) { dragRef.current = null; return; } // Ziehen ≠ Klick
          dragRef.current = null;
          const rect = ev.currentTarget.getBoundingClientRect();
          const { k, ox, oy } = trRef.current;
          const x = (ev.clientX - rect.left - ox) / k, y = (ev.clientY - rect.top - oy) / k;
          let best: { id: string; d: number } | null = null;
          for (const [id, p] of posRef.current) {
            const d = (p.x - x) ** 2 + (p.y - y) ** 2;
            if (d < 400 && (!best || d < best.d)) best = { id, d };
          }
          if (best) onOeffne(best.id);
        }} />
      {interaktiv && (
        <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
          <button className="wow-chip" aria-label="Hineinzoomen" style={{ cursor: "pointer" }} onClick={() => zoome(1.25)}>＋</button>
          <button className="wow-chip" aria-label="Herauszoomen" style={{ cursor: "pointer" }} onClick={() => zoome(1 / 1.25)}>－</button>
          <button className="wow-chip" aria-label="Ansicht zurücksetzen" style={{ cursor: "pointer" }}
            onClick={() => { trRef.current = { k: 1, ox: 0, oy: 0 }; zeichneRef.current(); }}>⟲</button>
          <span style={{ fontSize: 10.5, opacity: 0.5, alignSelf: "center" }}>Ziehen = verschieben · Rad = zoomen</span>
        </div>
      )}
    </div>
  );
}
