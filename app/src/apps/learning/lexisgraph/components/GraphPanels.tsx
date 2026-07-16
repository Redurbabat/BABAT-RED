import { useState } from "react";
import type { DB } from "../../../../database/schema";
import { SCHWACH_SCHWELLE, addEdge, getWeakNodes, kantenVorschlaege, verknuepfePruefung } from "../services/LexisGraphService";

/* Zusatz-Panels des Lern-Graphen (LX-012 Schwächen · LX-014 Prüfungs-Verknüpfung).
 * Eigene Datei, damit RedLexisGraph.tsx schlank bleibt (REGEL 10). */

/** LX-012: angefangene, aber schwache Knoten (0 < mastery < 50) — gezielt üben. */
export function SchwaechePanel({ db, onOeffne, onUeben }: {
  db: DB;
  onOeffne: (nodeId: string) => void;
  onUeben: () => void; // Sprung ins Lexis-Training (für Wort-Refs)
}) {
  const schwach = getWeakNodes(db).filter((x) => x.mastery > 0).slice(0, 5);
  if (schwach.length === 0) return null;
  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="schwaeche">
      <b style={{ fontSize: 12.5 }}>🧗 Schwache Stellen</b>
      <span style={{ fontSize: 11, opacity: 0.55 }}> (angefangen, unter {SCHWACH_SCHWELLE} %)</span>
      <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
        {schwach.map(({ node, mastery }) => (
          <button key={node.id} className="wow-chip" style={{ cursor: "pointer" }}
            onClick={() => (node.ref?.art === "wort" ? onUeben() : onOeffne(node.id))}
            title={node.ref?.art === "wort" ? "Im Lexis-Training üben" : "Knoten öffnen"}>
            {node.ref?.art === "wort" ? "🎯" : "📌"} {node.title} · {mastery}%
          </button>
        ))}
      </div>
    </div>
  );
}

/** LX-026: deterministische related_to-Vorschläge aus gemeinsamen Tags — 1-Klick-Übernahme. */
export function VorschlaegePanel({ db, update, showToast }: {
  db: DB;
  update: (m: (db: DB) => void) => void;
  showToast: (m: string) => void;
}) {
  const [offen, setOffen] = useState(false);
  const vorschlaege = offen ? kantenVorschlaege(db, 5) : [];
  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="vorschlaege">
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} data-e2e="vorschlaege-toggle"
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", fontWeight: 600, fontSize: 12.5 }}>
        🔗 Kanten-Vorschläge {offen ? "▾" : "▸"}
      </button>
      {offen && vorschlaege.length === 0 && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>Keine neuen Vorschläge — alles Passende ist schon verbunden.</div>}
      {offen && vorschlaege.map((v, i) => (
        <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 12.5 }}>
          <span style={{ flex: 1, minWidth: 180 }}>{v.von.title} ↔ {v.zu.title} <span style={{ opacity: 0.55 }}>({v.grund})</span></span>
          <button className="wow-chip" data-e2e="vorschlag-uebernehmen" style={{ cursor: "pointer" }}
            onClick={() => {
              update(addEdge({ from: v.von.id, to: v.zu.id, relation: "related_to", strength: "soft", explanation: v.grund }));
              showToast("🔗 Verbindung übernommen");
            }}>＋ Verbinden</button>
        </div>
      ))}
    </div>
  );
}

/** LX-014: bestehende Prüfung als Knoten verknüpfen (tests-Kante zum aktiven Knoten). */
export function PruefungPanel({ db, zielId, update, showToast }: {
  db: DB;
  zielId: string;
  update: (m: (db: DB) => void) => void;
  showToast: (m: string) => void;
}) {
  const [wahl, setWahl] = useState("");
  const pruefungen = db.pruefungen ?? [];
  if (pruefungen.length === 0) return null;
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
      <select value={wahl} onChange={(e) => setWahl(e.target.value)} data-e2e="pruefung-wahl" aria-label="Prüfung verknüpfen"
        style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, maxWidth: 240 }}>
        <option value="">🧪 Prüfung verknüpfen …</option>
        {pruefungen.map((p) => <option key={p.id} value={p.id}>{p.titel} ({p.date.slice(0, 10)})</option>)}
      </select>
      <button className="wow-btn" data-e2e="pruefung-verknuepfen" onClick={() => {
        const p = pruefungen.find((x) => x.id === wahl);
        if (!p) return;
        update(verknuepfePruefung({ id: p.id, titel: p.titel, date: p.date }, zielId));
        setWahl("");
        showToast("🧪 Prüfung verknüpft — sie „prüft“ jetzt dieses Thema");
      }}>Verknüpfen</button>
    </div>
  );
}
