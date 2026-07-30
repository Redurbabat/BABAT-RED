import { useState } from "react";
import type { DB, LexisGraphNodeTyp } from "../../../../database/schema";
import { SCHWACH_SCHWELLE, addEdge, getEdges, getNodes, getWeakNodes, kantenVorschlaege, verknuepfePruefung } from "../services/LexisGraphService";
import { graphKennzahlen, schluesselKnoten } from "../services/GraphMetrikService";

/* Zusatz-Panels des Lern-Graphen (LX-012 Schwächen · LX-014 Prüfungs-Verknüpfung).
 * Eigene Datei, damit RedLexisGraph.tsx schlank bleibt (REGEL 10). */

/* Gold-Graphit-Palette (RED Visual Standard) — bewusst kein Neon. */
const GOLD = "#e0404d";
const STAHL = "#8fa5ae";
const ZIEGEL = "#b5675f";
const GRUEN = "#3fb950";

const TYP_KURZ: Record<LexisGraphNodeTyp, string> = {
  konzept: "Konzepte", vokabel: "Vokabeln", grammatik: "Grammatik", lektion: "Lektionen",
  pruefung: "Prüfungen", thema: "Themen", faehigkeit: "Fähigkeiten", lernziel: "Lernziele",
};

/** Kleine Kennzahl-Kachel (Zahl groß, Etikett klein). */
function Kachel({ zahl, etikett, farbe }: { zahl: number | string; etikett: string; farbe?: string }) {
  return (
    <div style={{ minWidth: 78, padding: "6px 12px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: farbe ?? "inherit", lineHeight: 1.1 }}>{zahl}</div>
      <div style={{ fontSize: 10.5, opacity: 0.6, marginTop: 2 }}>{etikett}</div>
    </div>
  );
}

/** 📊 Netz-Kennzahlen (rein ableitend): Struktur des Lern-Graphen auf einen
 * Blick — Größe, Grundlagen/Ziele, Voraussetzungs-Tiefe, gemeistert-Anteil,
 * Typ-Verteilung, isolierte Knoten und die Schlüssel-Themen mit dem größten
 * Frei-schalt-Hebel. Klick auf ein Schlüssel-Thema öffnet den Knoten. */
export function KennzahlenPanel({ db, onOeffne }: {
  db: DB;
  onOeffne: (nodeId: string) => void;
}) {
  const [offen, setOffen] = useState(false);
  if (getNodes(db).length === 0) return null;
  const k = offen ? graphKennzahlen(db) : null;
  const schluessel = offen ? schluesselKnoten(getNodes(db), getEdges(db), 4) : [];
  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="kennzahlen">
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} data-e2e="kennzahlen-toggle"
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", fontWeight: 600, fontSize: 12.5 }}>
        📊 Netz-Kennzahlen {offen ? "▾" : "▸"}
      </button>
      {offen && k && (
        <div style={{ marginTop: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Kachel zahl={k.knoten} etikett="Knoten" farbe={GOLD} />
            <Kachel zahl={k.kanten} etikett="Kanten" farbe={STAHL} />
            <Kachel zahl={k.wurzeln} etikett="Grundlagen" />
            <Kachel zahl={k.blaetter} etikett="Ziele" />
            <Kachel zahl={k.maxTiefe} etikett="max. Tiefe" />
            <Kachel zahl={`${k.gemeistertProzent} %`} etikett="gemeistert" farbe={GRUEN} />
          </div>

          <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(Object.entries(k.nachTyp) as [LexisGraphNodeTyp, number][])
              .filter(([, n]) => n > 0)
              .sort((a, b) => b[1] - a[1])
              .map(([typ, n]) => (
                <span key={typ} className="wow-chip" style={{ fontSize: 11 }}>{TYP_KURZ[typ]} · {n}</span>
              ))}
          </div>

          {schluessel.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 11.5, opacity: 0.7, marginBottom: 4 }}>
                🔑 Schlüssel-Themen <span style={{ opacity: 0.7 }}>(schalten am meisten frei)</span>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {schluessel.map(({ node, schaltetFrei }) => (
                  <button key={node.id} className="wow-chip" data-e2e="schluessel-knoten" style={{ cursor: "pointer", borderColor: GOLD }}
                    onClick={() => onOeffne(node.id)} title={`Öffnet ${schaltetFrei} weitere Bausteine`}>
                    {node.title} · +{schaltetFrei}
                  </button>
                ))}
              </div>
            </div>
          )}

          {k.isolierte > 0 && (
            <div style={{ marginTop: 10, fontSize: 11.5, color: ZIEGEL }} data-e2e="kennzahlen-isoliert">
              🏝 {k.isolierte} Knoten ohne Verbindung — über den Filter „🏝 hängend" findest du sie zum Verknüpfen.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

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
