import { useState } from "react";
import type { LexisGraphNode } from "../../../../database/schema";
import { hash } from "../../../../utils/canvas";

/* 🎓 Graph-Quiz (LX-048): Fragen aus den Micro-Topics des aktuellen
 * Filters — „Welcher Baustein passt zur Beschreibung?" Deterministisch
 * gemischt über hash() (keine KI, kein Zufalls-Flakern im Test). */

type Frage = { richtig: LexisGraphNode; optionen: string[] };

function baueFragen(nodes: LexisGraphNode[], max = 5): Frage[] {
  const pool = nodes.filter((n) => n.description.trim().length > 10);
  if (pool.length < 4) return [];
  const sortiert = [...pool].sort((a, b) => hash(a.id) - hash(b.id));
  return sortiert.slice(0, max).map((richtig) => {
    // Distraktor-Titel EINDEUTIG (verschieden vom richtigen und untereinander),
    // sonst kollidieren gleiche Titel als React-key und beide werden grün markiert.
    const falsch: string[] = [];
    for (const x of sortiert.filter((n) => n.id !== richtig.id)
      .sort((a, b) => hash(a.id + richtig.id) - hash(b.id + richtig.id))) {
      if (x.title !== richtig.title && !falsch.includes(x.title)) falsch.push(x.title);
      if (falsch.length === 3) break;
    }
    const optionen = [richtig.title, ...falsch].sort((a, b) => hash(a + richtig.id) - hash(b + richtig.id));
    return { richtig, optionen };
  });
}

export function GraphQuiz({ nodes, onSchliessen, onOeffne }: {
  nodes: LexisGraphNode[];
  onSchliessen: () => void;
  /** 500er #118: falsche Antwort → richtigen Knoten öffnen können. */
  onOeffne?: (id: string) => void;
}) {
  const [fragen] = useState(() => baueFragen(nodes));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [richtig, setRichtig] = useState(0);

  if (fragen.length === 0) {
    return (
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="graphquiz">
        <span style={{ fontSize: 12.5, opacity: 0.7 }}>Zu wenige beschriebene Knoten im Filter — mindestens 4 mit Beschreibung nötig.</span>
        <button className="wow-chip" onClick={onSchliessen} aria-label="Quiz schließen" style={{ cursor: "pointer", marginLeft: 8 }}>✕</button>
      </div>
    );
  }
  if (idx >= fragen.length) {
    return (
      <div className="wow-card" style={{ padding: 14, marginBottom: 12, textAlign: "center" }} data-e2e="graphquiz-fertig">
        <b>🎓 Quiz fertig: {richtig}/{fragen.length}</b>
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>{richtig === fragen.length ? "Alle Bausteine sitzen!" : "Die offenen Bausteine findest du unten in der Liste."}</div>
        <button className="wow-btn" onClick={onSchliessen} style={{ marginTop: 8 }}>Schließen</button>
      </div>
    );
  }

  const f = fragen[idx];
  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="graphquiz">
      <div style={{ fontSize: 11.5, opacity: 0.6, marginBottom: 6 }}>🎓 Frage {idx + 1}/{fragen.length} · Welcher Baustein passt?</div>
      <div style={{ fontSize: 14, fontStyle: "italic", marginBottom: 10 }}>„{f.richtig.description}“</div>
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        {f.optionen.map((o, oi) => {
          const stil = gewaehlt === null ? {}
            : o === f.richtig.title ? { borderColor: "#34d399", color: "#34d399" }
              : o === gewaehlt ? { borderColor: "#f87171", color: "#f87171" } : { opacity: 0.5 };
          return (
            <button key={`${idx}-${oi}-${o}`} disabled={gewaehlt !== null} data-e2e="graphquiz-option" style={{ padding: "10px 8px", fontWeight: 600, ...stil }}
              onClick={() => { setGewaehlt(o); if (o === f.richtig.title) setRichtig((r) => r + 1); }}>
              {o}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          <button className="wow-btn" data-e2e="graphquiz-weiter"
            onClick={() => { setGewaehlt(null); setIdx((i) => i + 1); }}>Weiter →</button>
          {/* 500er #118: bei falscher Antwort direkt zum richtigen Baustein springen */}
          {gewaehlt !== f.richtig.title && onOeffne && (
            <button className="wow-chip" data-e2e="graphquiz-richtig-oeffnen" style={{ cursor: "pointer" }}
              onClick={() => onOeffne(f.richtig.id)}>
              📌 Baustein „{f.richtig.title}“ ansehen
            </button>
          )}
        </div>
      )}
    </div>
  );
}
