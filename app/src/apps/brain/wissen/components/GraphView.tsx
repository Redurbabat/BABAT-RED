import { useMemo, useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { graphDaten, layoutGraph } from "../services/WissenService";
import { EmptyState } from "../../../../shared/ui";

const ORDNER_FARBEN: Record<string, string> = {
  inbox: "#e8b339",
  projects: "#5e6ad2",
  areas: "#3fb950",
  resources: "#38bdf8",
  archive: "#6b7280",
  ghost: "#4b5563",
};

/* Wissens-Graph: eigenes Force-Layout (WissenService), reines SVG.
 * Ghost-Knoten = [[Links]] auf Notizen, die es noch nicht gibt. */
export function GraphView({ notizen, onOpen }: { notizen: WissenNotiz[]; onOpen: (id: string, titel: string) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const { knoten, kanten, pos } = useMemo(() => {
    const g = graphDaten(notizen);
    return { ...g, pos: layoutGraph(g.knoten, g.kanten) };
  }, [notizen]);

  if (!knoten.length) {
    // neu #73: einheitlicher EmptyState statt Ad-hoc-Text.
    return <EmptyState icon="🕸" titel="Der Graph wächst mit deinem Wissen"
      text="Noch keine Notizen. Schreib welche und verknüpfe sie mit [[Wikilinks]] — hier entsteht dann dein Netz." />;
  }

  const W = 900, H = 560;
  const nachbarn = new Set<string>();
  if (hover) {
    kanten.forEach((k) => {
      if (k.von === hover) nachbarn.add(k.zu);
      if (k.zu === hover) nachbarn.add(k.von);
    });
  }

  return (
    <div style={{ overflow: "auto" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 520, height: "auto", display: "block" }}>
        {kanten.map((k, i) => {
          const a = pos.get(k.von), b = pos.get(k.zu);
          if (!a || !b) return null;
          const aktiv = hover === k.von || hover === k.zu;
          // neu #12: Beziehung beim Hovern (Wikilink zwischen zwei Notizen)
          const vonT = knoten.find((n) => n.id === k.von)?.titel ?? "?";
          const zuT = knoten.find((n) => n.id === k.zu)?.titel ?? "?";
          return (
            <line
              key={i}
              x1={a.x * W} y1={a.y * H} x2={b.x * W} y2={b.y * H}
              stroke={aktiv ? "var(--accent-c)" : "rgba(255,255,255,.13)"}
              strokeWidth={aktiv ? 1.6 : 1}
              style={{ cursor: "help" }}
            >
              <title>🔗 „{vonT}" verlinkt „{zuT}"</title>
            </line>
          );
        })}
        {knoten.map((k) => {
          const p = pos.get(k.id);
          if (!p) return null;
          const r = 5 + Math.min(9, k.grad * 1.6);
          const gedimmt = hover && hover !== k.id && !nachbarn.has(k.id);
          return (
            <g
              key={k.id}
              transform={`translate(${p.x * W},${p.y * H})`}
              style={{ cursor: "pointer", opacity: gedimmt ? 0.25 : 1, transition: "opacity .2s" }}
              onMouseEnter={() => setHover(k.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onOpen(k.id, k.titel)}
            >
              <circle
                r={r}
                fill={ORDNER_FARBEN[k.ordner] || "#888"}
                fillOpacity={k.ordner === "ghost" ? 0.35 : 0.9}
                stroke={hover === k.id ? "#fff" : "rgba(255,255,255,.25)"}
                strokeWidth={hover === k.id ? 2 : 1}
                strokeDasharray={k.ordner === "ghost" ? "3 3" : undefined}
              />
              <text
                y={r + 12}
                textAnchor="middle"
                style={{ fontSize: 10.5, fill: hover === k.id ? "var(--text-c)" : "var(--muted-c)", pointerEvents: "none" }}
              >
                {k.titel.length > 22 ? k.titel.slice(0, 21) + "…" : k.titel}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11, color: "var(--muted-c)", padding: "8px 4px", alignItems: "center" }}>
        {Object.entries({ inbox: "Inbox", projects: "Projekte", areas: "Bereiche", resources: "Ressourcen", archive: "Archiv", ghost: "noch nicht angelegt" }).map(([k, name]) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: ORDNER_FARBEN[k], opacity: k === "ghost" ? 0.4 : 0.9 }} />
            {name}
          </span>
        ))}
        {/* neu #19: isolierte Knoten (ohne Verbindung) zählen */}
        {(() => {
          const isoliert = knoten.filter((k) => k.ordner !== "ghost" && k.grad === 0).length;
          return isoliert > 0
            ? <span data-e2e="graph-isoliert" style={{ marginLeft: "auto", color: "#fbbf24" }}>🏝️ {isoliert} isoliert</span>
            : null;
        })()}
      </div>
    </div>
  );
}
