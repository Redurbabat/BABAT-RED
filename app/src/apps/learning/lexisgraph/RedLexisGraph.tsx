import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { LexisGraphNode, LexisGraphNodeTyp, LexisGraphRelation } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf, PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import {
  MEISTER_SCHWELLE, addEdge, addNode, getEdges, getLearningPath, getNextRecommendedNodes,
  deleteNode, getNodes, getPrerequisites, getUnlockedBy, importiereGraphJson, masteryVon, removeEdge, seedPaket, updateNode,
} from "./services/LexisGraphService";
import { SEED_EDGES, SEED_NODES } from "./data/seedKurmanci";
import { SEED_DE_EDGES, SEED_DE_NODES } from "./data/seedDeutsch";
import { SEED_A2_EDGES, SEED_A2_NODES } from "./data/seedKurmanciA2";
import { leseLexis } from "../lexis/services/LexisService";
import { PruefungPanel, SchwaechePanel, VorschlaegePanel } from "./components/GraphPanels";

const AKZENT = "#9b8cff";
const TYP_ICON: Record<LexisGraphNodeTyp, string> = {
  konzept: "💡", vokabel: "🔤", grammatik: "📐", lektion: "📖",
  pruefung: "🧪", thema: "📚", faehigkeit: "🛠", lernziel: "🎯",
};
const RELATION_LABEL: Record<LexisGraphRelation, string> = {
  prerequisite_of: "ist Voraussetzung für", related_to: "verwandt mit", part_of: "ist Teil von",
  example_of: "ist Beispiel für", tests: "prüft", improves: "verbessert", blocks: "blockiert", unlocks: "schaltet frei",
};

function MasteryBalken({ wert }: { wert: number }) {
  const farbe = wert >= MEISTER_SCHWELLE ? "#34d399" : wert >= 50 ? "#fbbf24" : "#f87171";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 90 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${wert}%`, background: farbe }} />
      </div>
      <span style={{ fontSize: 10.5, opacity: 0.6, width: 30, textAlign: "right" }}>{wert}%</span>
    </div>
  );
}

export function RedLexisGraph({ onNavigate, showToast }: { onNavigate: (t: TabId) => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [aktivId, setAktivId] = useState<string | null>(null);
  // LX-060: Sprachfilter folgt der aktiven Lexis-Sprache (wenn dort Knoten existieren)
  const [fSprache, setFSprache] = useState(() => {
    const a = leseLexis(db).aktiv;
    return getNodes(db).some((n) => n.language === a) ? a : "";
  });
  const [fLevel, setFLevel] = useState(""); const [fTyp, setFTyp] = useState("");
  const [suche, setSuche] = useState(""); // LX-057
  const [pfadVon, setPfadVon] = useState<string | null>(null);
  const [neuOffen, setNeuOffen] = useState(false);
  const [nTitel, setNTitel] = useState(""); const [nTyp, setNTyp] = useState<LexisGraphNodeTyp>("konzept");
  const [prereqWahl, setPrereqWahl] = useState("");

  const nodes = getNodes(db);
  const sprachen = useMemo(() => [...new Set(nodes.map((n) => n.language))].sort(), [nodes]);
  const levels = useMemo(() => [...new Set(nodes.map((n) => n.level))].sort(), [nodes]);
  const s = suche.trim().toLowerCase();
  const gefiltert = nodes.filter((n) =>
    (!fSprache || n.language === fSprache) && (!fLevel || n.level === fLevel) && (!fTyp || n.type === fTyp) &&
    (!s || n.title.toLowerCase().includes(s) || n.tags.some((t) => t.toLowerCase().includes(s))));
  const aktiv = nodes.find((n) => n.id === aktivId) ?? null;
  const empfohlen = useMemo(() => getNextRecommendedNodes(db, 4), [db]);
  const pfad = pfadVon ? getLearningPath(db, pfadVon) : null;

  const alsGelernt = (n: LexisGraphNode) => {
    if (n.ref?.art === "wort") { showToast("Wort-Knoten lernen sich über das Lexis-Training (SRS)"); return; }
    update(updateNode(n.id, { mastery: 100 }));
    showToast(`✅ ${n.title} als gelernt markiert`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="🕸 Lern-Graph" untertitel="Wissensnetz mit Voraussetzungen & Lernpfaden — lokal, ohne KI."
          hilfe="Jeder Knoten ist ein Micro-Topic (Konzept, Grammatik, Lernziel …). Kanten sagen, was wofür Voraussetzung ist (hart = Pflicht, weich = hilfreich). Der Lernpfad ordnet alle Voraussetzungen in lernbarer Reihenfolge. Mastery ≥ 80 % gilt als gemeistert; Wort-Knoten leiten ihren Stand aus dem Lexis-Training ab.">
          {!nodes.some((n) => n.id.startsWith("lgn_seed_") && !n.id.startsWith("lgn_seed_de_")) && (
            <button className="wow-btn" data-e2e="seed" onClick={() => { update(seedPaket(SEED_NODES, SEED_EDGES)); showToast("🌱 Kurmancî-A1-Startnetz eingespielt"); }}>🌱 Kurmancî A1</button>
          )}
          {!nodes.some((n) => n.id.startsWith("lgn_seed_de_")) && (
            <button className="wow-btn" data-e2e="seed-de" onClick={() => { update(seedPaket(SEED_DE_NODES, SEED_DE_EDGES)); showToast("🌱 Deutsch-A1-Startnetz eingespielt"); }}>🌱 Deutsch A1</button>
          )}
          {nodes.some((n) => n.id === "lgn_seed_gespraech") && !nodes.some((n) => n.id.startsWith("lgn_seed_a2_")) && (
            <button className="wow-btn" data-e2e="seed-a2" onClick={() => { update(seedPaket(SEED_A2_NODES, SEED_A2_EDGES)); showToast("🌱 Kurmancî-A2-Netz angebaut (hängt an den A1-Meilensteinen)"); }}>🌱 Kurmancî A2</button>
          )}
          <button className="wow-btn" onClick={() => setNeuOffen(!neuOffen)}>＋ Knoten</button>
          <PortabelLeiste showToast={showToast}
            onExport={() => { ladeJsonHerunter("red-lern-graph.json", { nodes: getNodes(db), edges: getEdges(db) }); showToast(`${nodes.length} Knoten exportiert`); }}
            onImport={(text) => { const { mutator, anzahl } = importiereGraphJson(text); update(mutator); return `${anzahl} Knoten importiert (Duplikate/Zyklen übersprungen)`; }} />
          <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 RED Lexis</button>
        </ModulKopf>

        {neuOffen && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <input value={nTitel} onChange={(e) => setNTitel(e.target.value)} placeholder="Titel des Micro-Topics"
              style={{ flex: 1, minWidth: 160, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(0,0,0,0.25)", color: "inherit" }} />
            <select value={nTyp} onChange={(e) => setNTyp(e.target.value as LexisGraphNodeTyp)}
              style={{ padding: "8px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)" }}>
              {Object.keys(TYP_ICON).map((t) => <option key={t} value={t}>{TYP_ICON[t as LexisGraphNodeTyp]} {t}</option>)}
            </select>
            <button className="wow-btn" data-e2e="knoten-anlegen" onClick={() => {
              if (!nTitel.trim()) return;
              update(addNode({ type: nTyp, title: nTitel.trim(), description: "", language: fSprache || "kurmanci", level: fLevel || "A1", tags: [], mastery: 0 }));
              setNTitel(""); setNeuOffen(false); showToast("Knoten angelegt");
            }}>Anlegen</button>
          </div>
        )}

        {empfohlen.length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }}>
            <b style={{ fontSize: 12.5 }}>🧭 Als Nächstes empfohlen</b> <span style={{ fontSize: 11, opacity: 0.55 }}>(alle harten Voraussetzungen gemeistert)</span>
            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {empfohlen.map((e) => (
                <button key={e.node.id} className="wow-chip" data-e2e="empfehlung" onClick={() => setAktivId(e.node.id)} style={{ cursor: "pointer" }}>
                  {TYP_ICON[e.node.type]} {e.node.title} · {e.mastery}%
                </button>
              ))}
            </div>
          </div>
        )}

        <SchwaechePanel db={db} onOeffne={setAktivId} onUeben={() => onNavigate("lexis")} />
        {nodes.length > 1 && <VorschlaegePanel db={db} update={update} showToast={showToast} />}

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          <input value={suche} onChange={(e) => setSuche(e.target.value)} data-e2e="graph-suche"
            placeholder="🔍 Knoten suchen (Titel, Tag) …" aria-label="Knoten suchen"
            style={{ flex: 1, minWidth: 180, padding: "6px 12px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12.5 }} />
          {[["Sprache", fSprache, setFSprache, sprachen], ["Level", fLevel, setFLevel, levels], ["Typ", fTyp, setFTyp, Object.keys(TYP_ICON)]].map(([label, wert, setz, opts]) => (
            <select key={label as string} value={wert as string} onChange={(e) => (setz as (v: string) => void)(e.target.value)}
              style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12 }}>
              <option value="">{label as string}: alle</option>
              {(opts as string[]).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
          <span style={{ fontSize: 11.5, opacity: 0.55, alignSelf: "center" }}>{gefiltert.length} Knoten</span>
        </div>

        {pfad && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="lernpfad">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <b style={{ fontSize: 12.5 }}>🧭 Lernpfad → {nodes.find((n) => n.id === pfadVon)?.title}</b>
              <button className="wow-chip" onClick={() => setPfadVon(null)} style={{ cursor: "pointer" }}>✕ schließen</button>
            </div>
            <ol style={{ margin: "8px 0 0", paddingLeft: 20, fontSize: 12.5, lineHeight: 1.9 }}>
              {pfad.map((n) => {
                const fertig = masteryVon(db, n) >= MEISTER_SCHWELLE;
                return (
                  <li key={n.id}>
                    {/* LX-017: direkt im Pfad abhaken (Wort-Refs lernen sich übers Training) */}
                    <button data-e2e="pfad-toggle" aria-label={fertig ? "Als offen markieren" : "Als gelernt markieren"}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0, font: "inherit" }}
                      onClick={() => {
                        if (n.ref?.art === "wort") { showToast("Wort-Knoten lernen sich über das Lexis-Training (SRS)"); return; }
                        update(updateNode(n.id, { mastery: fertig ? 0 : 100 }));
                      }}>
                      {fertig ? "✅" : "⬜"}
                    </button>{" "}
                    <button onClick={() => setAktivId(n.id)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit" }}>
                      {TYP_ICON[n.type]} {n.title}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {aktiv && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="detail">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <b style={{ fontSize: 15 }}>{TYP_ICON[aktiv.type]} {aktiv.title}</b>
              <button className="wow-chip" onClick={() => setAktivId(null)} style={{ cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.8, margin: "6px 0" }}>{aktiv.description || "—"}</div>
            <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 8 }}>
              {aktiv.language} · {aktiv.level} · {aktiv.type}{aktiv.tags.length ? " · " + aktiv.tags.map((t) => "#" + t).join(" ") : ""}
            </div>
            <MasteryBalken wert={masteryVon(db, aktiv)} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
              <button className="wow-btn" data-e2e="gelernt" onClick={() => alsGelernt(aktiv)}>✅ Als gelernt markieren</button>
              <button className="wow-btn" data-e2e="pfad-zeigen" onClick={() => setPfadVon(aktiv.id)}>🧭 Lernpfad anzeigen</button>
              {/* LX-055: löschen = Papierkorb (30 Tage wiederherstellbar) */}
              <button className="wow-btn" data-e2e="knoten-loeschen" style={{ opacity: 0.75 }} onClick={() => {
                if (!window.confirm(`„${aktiv.title}“ löschen? (30 Tage im Papierkorb wiederherstellbar)`)) return;
                update(deleteNode(aktiv.id));
                setAktivId(null);
                showToast("🗑 In den Papierkorb verschoben");
              }}>🗑 Löschen</button>
            </div>
            <PruefungPanel db={db} zielId={aktiv.id} update={update} showToast={showToast} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
              <select value={prereqWahl} onChange={(e) => setPrereqWahl(e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, maxWidth: 240 }}>
                <option value="">＋ Voraussetzung wählen …</option>
                {nodes.filter((n) => n.id !== aktiv.id).map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </select>
              <button className="wow-btn" data-e2e="prereq-hinzu" onClick={() => {
                if (!prereqWahl) return;
                update(addEdge({ from: prereqWahl, to: aktiv.id, relation: "prerequisite_of", strength: "hard", explanation: "Manuell verknüpft" }));
                setPrereqWahl(""); showToast("Voraussetzung verknüpft (Zyklen werden abgewiesen)");
              }}>Hinzufügen</button>
            </div>
            {getPrerequisites(db, aktiv.id).length > 0 && (
              <div style={{ fontSize: 12.5, marginBottom: 8 }}>
                <b>Voraussetzungen:</b>
                {getPrerequisites(db, aktiv.id).map(({ node, edge }) => (
                  <div key={edge.id} style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4, flexWrap: "wrap" }}>
                    <span>{masteryVon(db, node) >= MEISTER_SCHWELLE ? "🟢" : "🔴"}</span>
                    <button onClick={() => setAktivId(node.id)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", textDecoration: "underline" }}>{node.title}</button>
                    <span className="wow-chip" style={{ fontSize: 10 }}>{edge.strength === "hard" ? "Pflicht" : "hilfreich"}</span>
                    <span style={{ fontSize: 11, opacity: 0.55, flex: 1, minWidth: 120 }}>{edge.explanation}</span>
                    <button aria-label="Kante lösen" onClick={() => update(removeEdge(edge.id))} style={{ background: "none", border: "none", color: "inherit", opacity: 0.5, cursor: "pointer" }}>🗑</button>
                  </div>
                ))}
              </div>
            )}
            {getUnlockedBy(db, aktiv.id).length > 0 && (
              <div style={{ fontSize: 12.5 }}>
                <b>Schaltet frei ({RELATION_LABEL.prerequisite_of}):</b>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                  {getUnlockedBy(db, aktiv.id).map(({ node, edge }) => (
                    <button key={edge.id} className="wow-chip" onClick={() => setAktivId(node.id)} style={{ cursor: "pointer" }}>🔓 {node.title}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
          {gefiltert.map((n) => {
            const m = masteryVon(db, n);
            return (
              <button key={n.id} className="wow-card" data-e2e="knoten" onClick={() => setAktivId(n.id)}
                style={{ padding: 12, textAlign: "left", cursor: "pointer", color: "inherit", border: aktivId === n.id ? `1px solid ${AKZENT}` : undefined }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{TYP_ICON[n.type]} {n.title}</div>
                <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 6 }}>{n.level} · {n.type}</div>
                <MasteryBalken wert={m} />
              </button>
            );
          })}
        </div>

        {nodes.length === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72, marginTop: 4 }}>
            Noch kein Wissensnetz — lade oben das 🌱 Kurmancî-A1-Startnetz (15 Micro-Topics mit Voraussetzungs-Kanten) oder lege eigene Knoten an.
          </div>
        )}
      </div>
    </div>
  );
}
