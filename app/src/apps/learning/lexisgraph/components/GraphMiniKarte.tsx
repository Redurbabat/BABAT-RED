import { useEffect, useRef } from "react";
import type { DB } from "../../../../database/schema";
import { MEISTER_SCHWELLE, SCHWACH_SCHWELLE, getEdges, getNodes, masteryVon } from "../services/LexisGraphService";
import { hash } from "../../../../utils/canvas";

/* 🗺 Graph-Mini-Karte (LX-027): Canvas 2D, KEIN three.js — Ebenen =
 * topologische Tiefe (prerequisite_of), Farbe = Mastery. Klick öffnet
 * den Knoten. Respektiert den aktiven Filter (bekommt gefilterte IDs). */

export function GraphMiniKarte({ db, sichtbar, onOeffne, nurPrereq }: {
  db: DB;
  sichtbar: Set<string>;
  onOeffne: (id: string) => void;
  /** 500er #112: Fokus-Modus — nur prerequisite_of-Kanten zeichnen. */
  nurPrereq?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const posRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const nodes = getNodes(db).filter((n) => sichtbar.has(n.id));
    const edges = getEdges(db).filter((e) => sichtbar.has(e.from) && sichtbar.has(e.to)
      && (!nurPrereq || e.relation === "prerequisite_of"));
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
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, breite, hoehe);

    // Positionen: je Ebene gleichmäßig verteilt, Reihenfolge deterministisch (hash)
    const proEbene = new Map<number, typeof nodes>();
    for (const n of nodes) {
      const t = tiefe.get(n.id) ?? 0;
      proEbene.set(t, [...(proEbene.get(t) ?? []), n]);
    }
    const pos = new Map<string, { x: number; y: number }>();
    for (const [t, liste] of proEbene) {
      liste.sort((a, b) => hash(a.id) - hash(b.id));
      liste.forEach((n, i) => pos.set(n.id, { x: ((i + 1) / (liste.length + 1)) * breite, y: 40 + t * 64 }));
    }
    posRef.current = pos;

    // Kanten
    for (const e of edges) {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) continue;
      const prereq = e.relation === "prerequisite_of";
      ctx.strokeStyle = prereq ? "rgba(155,140,255,0.55)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = e.strength === "hard" ? 1.6 : 1;
      ctx.setLineDash(prereq ? [] : [3, 4]);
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
  }, [db, sichtbar, nurPrereq]);

  return (
    <canvas ref={ref} data-e2e="minikarte" role="img" aria-label="Lern-Graph-Übersichtskarte"
      style={{ width: "100%", cursor: "pointer", borderRadius: 12 }}
      onClick={(ev) => {
        const rect = ev.currentTarget.getBoundingClientRect();
        const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
        let best: { id: string; d: number } | null = null;
        for (const [id, p] of posRef.current) {
          const d = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (d < 400 && (!best || d < best.d)) best = { id, d };
        }
        if (best) onOeffne(best.id);
      }} />
  );
}
