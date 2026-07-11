import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { LexisGraphNode, LexisGraphNodeTyp, LexisGraphRelation } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf, PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeHerunter, ladeJsonHerunter } from "../../../utils/portabel";
import { iso } from "../../../utils/date";
import {
  MEISTER_SCHWELLE, addEdge, addNode, fehlendeSchulPruefungen, getEdges, getLearningPath, getNextRecommendedNodes,
  deleteNode, getNodes, getPrerequisites, getUnlockedBy, graphStatistik, importiereGraphJson, knotenAusSchulPruefungen, masteryVon, pfadMinuten, removeEdge, seedPaket, updateEdge, updateNode, wuerdeZyklusErzeugen,
} from "./services/LexisGraphService";
import { starteChallenge } from "../challenges/services/ChallengeService";
import { hash } from "../../../utils/canvas";
import { GraphMiniKarte } from "./components/GraphMiniKarte";
import { GraphQuiz } from "./components/GraphQuiz";
import { hatVerfallKandidaten, letzterGraphSnapshot, sichereGraphSnapshot, stelleGraphSnapshotWieder, wendeVerfallAn } from "./services/LexisGraphService";
import { SEED_EDGES, SEED_NODES } from "./data/seedKurmanci";
import { SEED_DE_EDGES, SEED_DE_NODES } from "./data/seedDeutsch";
import { SEED_A2_EDGES, SEED_A2_NODES } from "./data/seedKurmanciA2";
import { SEED_TR_EDGES, SEED_TR_NODES } from "./data/seedTuerkisch";
import { baueGrammatikSeed } from "./data/seedGrammatik";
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
/** 500er #102: Kanten-Legende — kurze Erklärung je Relation. */
const RELATION_ERKL: Record<LexisGraphRelation, string> = {
  prerequisite_of: "Erst A meistern, dann B lernen (Pflicht = hart, hilfreich = weich).",
  related_to: "Inhaltlich verwandt — beim Lernen zusammen anschauen lohnt sich.",
  part_of: "Baustein eines größeren Themas.",
  example_of: "Konkretes Beispiel für ein Konzept.",
  tests: "Eine Prüfung fragt dieses Thema ab.",
  improves: "Übt/festigt das Ziel mit (z. B. Lesen festigt Wortschatz).",
  blocks: "Solange offen, hält es das Ziel auf.",
  unlocks: "Meistern schaltet das Ziel frei.",
};
/** 500er #106: deterministische Sprach-Farbe (gleiche Sprache = gleiche Farbe). */
const SPRACH_PALETTE = ["#7dd3fc", "#f472b6", "#34d399", "#fbbf24", "#a78bfa", "#fb923c", "#f87171", "#22d3ee"];
const sprachFarbe = (sprache: string) => SPRACH_PALETTE[hash(sprache) % SPRACH_PALETTE.length];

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
  const [nWarnung, setNWarnung] = useState(false); // LX-058
  const [prereqWahl, setPrereqWahl] = useState("");
  const [archiv, setArchiv] = useState(false);     // LX-085
  const [karteOffen, setKarteOffen] = useState(false); // LX-027
  const [editKante, setEditKante] = useState<string | null>(null); // LX-056
  const [quizOffen, setQuizOffen] = useState(false);   // LX-048
  const [importRueckgaengig, setImportRueckgaengig] = useState(false); // LX-077
  const [legendeOffen, setLegendeOffen] = useState(false); // 500er #102
  const [statsOffen, setStatsOffen] = useState(false);     // 500er #109
  const [farbeSprache, setFarbeSprache] = useState(false); // 500er #106
  const [nurPrereq, setNurPrereq] = useState(false);       // 500er #112
  const [ohneKanten, setOhneKanten] = useState(false);     // 500er #120
  const [verbindeVon, setVerbindeVon] = useState<string | null>(null); // 500er #105
  const [verbindeArt, setVerbindeArt] = useState<LexisGraphRelation>("related_to");
  // 500er #116: Import-Konflikte (gleiche Id, anderer Inhalt) — Nutzer wählt
  const [konflikte, setKonflikte] = useState<{ id: string; eigen: LexisGraphNode; import: LexisGraphNode }[]>([]);

  // LX-059: sanfter Mastery-Verfall — höchstens 1×/30 Tage je Knoten, nur wenn nötig
  useEffect(() => {
    if (hatVerfallKandidaten(db)) update(wendeVerfallAn());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nodes = getNodes(db);
  // Deps [db]: getNodes liefert eine geteilte Ref, addNode/seedPaket pushen
  // in place — [nodes] wäre stale (Chips würden neue Sprachen/Level verpassen).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sprachen = useMemo(() => [...new Set(nodes.map((n) => n.language))].sort(), [db]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const levels = useMemo(() => [...new Set(nodes.map((n) => n.level))].sort(), [db]);
  const s = suche.trim().toLowerCase();
  // 500er #120: Knoten ohne jede Kante (zum Aufräumen)
  const verkantet = useMemo(() => {
    const ids = new Set<string>();
    for (const e of getEdges(db)) { ids.add(e.from); ids.add(e.to); }
    return ids;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);
  const gefiltert = nodes.filter((n) =>
    (!fSprache || n.language === fSprache) && (!fLevel || n.level === fLevel) && (!fTyp || n.type === fTyp) &&
    (!archiv || masteryVon(db, n) < MEISTER_SCHWELLE) &&
    (!ohneKanten || !verkantet.has(n.id)) &&
    // 500er #117: Suche findet auch die Beschreibung
    (!s || n.title.toLowerCase().includes(s) || n.description.toLowerCase().includes(s) || n.tags.some((t) => t.toLowerCase().includes(s))));
  const aktiv = nodes.find((n) => n.id === aktivId) ?? null;
  const empfohlen = useMemo(() => getNextRecommendedNodes(db, 4), [db]);
  const pfad = pfadVon ? getLearningPath(db, pfadVon) : null;

  const alsGelernt = (n: LexisGraphNode) => {
    if (n.ref?.art === "wort") { showToast("Wort-Knoten lernen sich über das Lexis-Training (SRS)"); return; }
    update(updateNode(n.id, { mastery: 100 }));
    showToast(`✅ ${n.title} als gelernt markiert`);
  };

  // 500er #105: Verbinde-Modus — 1. Knoten „Kante ziehen“, 2. Knoten anklicken
  const klickKnoten = (n: LexisGraphNode) => {
    if (verbindeVon && verbindeVon !== n.id) {
      if (verbindeArt === "prerequisite_of" && wuerdeZyklusErzeugen(db, verbindeVon, n.id)) {
        showToast("⚠️ Abgewiesen: Diese Kante würde einen Kreis erzeugen");
        return;
      }
      update(addEdge({ from: verbindeVon, to: n.id, relation: verbindeArt,
        strength: verbindeArt === "prerequisite_of" ? "hard" : "soft", explanation: "Per Klick verbunden" }));
      showToast(`🔗 Kante gezogen: „${RELATION_LABEL[verbindeArt]}“ → ${n.title}`);
      setVerbindeVon(null);
      return;
    }
    setAktivId(n.id);
  };

  // Knoten anlegen — aus dem Button-onClick extrahiert, damit auch Enter im
  // Titelfeld auslöst (LX-058: Duplikat-Warnung, zweiter Auslöser legt an).
  const knotenAnlegen = () => {
    if (!nTitel.trim()) return;
    const t = nTitel.trim().toLowerCase();
    if (!nWarnung && nodes.some((n) => n.title.toLowerCase() === t)) {
      setNWarnung(true);
      showToast("⚠️ Ein Knoten mit diesem Titel existiert schon — nochmal Enter/Klick legt ihn trotzdem an");
      return;
    }
    update(addNode({ type: nTyp, title: nTitel.trim(), description: "", language: fSprache || "kurmanci", level: fLevel || "A1", tags: [], mastery: 0 }));
    setNTitel(""); setNWarnung(false); setNeuOffen(false); showToast("Knoten angelegt");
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
          {/* LX-070: komplette GRAMM-Progression (A1→B1) als generiertes Paket */}
          {!nodes.some((n) => n.id.startsWith("lgn_seed_gr_")) && (
            <button className="wow-btn" data-e2e="seed-grammatik" onClick={() => {
              const { nodes: gn, edges: ge } = baueGrammatikSeed();
              update(seedPaket(gn, ge));
              showToast(`🌱 Grammatik-Netz eingespielt (${gn.length} Themen A1→B1)`);
            }}>🌱 Grammatik de</button>
          )}
          {nodes.some((n) => n.id === "lgn_seed_gespraech") && !nodes.some((n) => n.id.startsWith("lgn_seed_a2_")) && (
            <button className="wow-btn" data-e2e="seed-a2" onClick={() => { update(seedPaket(SEED_A2_NODES, SEED_A2_EDGES)); showToast("🌱 Kurmancî-A2-Netz angebaut (hängt an den A1-Meilensteinen)"); }}>🌱 Kurmancî A2</button>
          )}
          {/* 500er #110: Türkisch-A1-Startnetz (Muster seedDeutsch) */}
          {!nodes.some((n) => n.id.startsWith("lgn_seed_tr_")) && (
            <button className="wow-btn" data-e2e="seed-tr" onClick={() => { update(seedPaket(SEED_TR_NODES, SEED_TR_EDGES)); showToast("🌱 Türkisch-A1-Startnetz eingespielt (Vokalharmonie zuerst!)"); }}>🌱 Türkçe A1</button>
          )}
          <button className="wow-btn" onClick={() => setNeuOffen(!neuOffen)}>＋ Knoten</button>
          <PortabelLeiste showToast={showToast}
            onExport={() => {
              // 500er #123 (Vorstufe): Export mit Namensfeld + Datum — teilbares Seed-Paket
              ladeJsonHerunter("red-lern-graph.json", {
                name: "RED Lern-Graph", exportiertAm: iso(new Date()),
                nodes: getNodes(db), edges: getEdges(db),
              });
              showToast(`${nodes.length} Knoten exportiert`);
            }}
            onImport={(text) => {
              const { mutator, anzahl, konflikte: findeKonflikte } = importiereGraphJson(text);
              sichereGraphSnapshot(db, "vor Import"); // LX-077
              setKonflikte(findeKonflikte(db));       // 500er #116: VOR dem Merge ermitteln
              update(mutator);
              setImportRueckgaengig(true);
              return `${anzahl} Knoten importiert (Duplikate/Zyklen übersprungen)`;
            }} />
          {importRueckgaengig && letzterGraphSnapshot() && (
            <button className="wow-btn" data-e2e="import-rueckgaengig" onClick={() => {
              const snap = letzterGraphSnapshot();
              if (snap) { update(stelleGraphSnapshotWieder(snap)); setImportRueckgaengig(false); showToast("↩️ Stand vor dem Import wiederhergestellt"); }
            }}>↩️ Rückgängig</button>
          )}
          <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 RED Lexis</button>
        </ModulKopf>

        {neuOffen && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <input value={nTitel} onChange={(e) => setNTitel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") knotenAnlegen(); }} placeholder="Titel des Micro-Topics" aria-label="Titel des Micro-Topics"
              style={{ flex: 1, minWidth: 160, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(0,0,0,0.25)", color: "inherit" }} />
            <select value={nTyp} onChange={(e) => setNTyp(e.target.value as LexisGraphNodeTyp)} aria-label="Knoten-Typ"
              style={{ padding: "8px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)" }}>
              {Object.keys(TYP_ICON).map((t) => <option key={t} value={t}>{TYP_ICON[t as LexisGraphNodeTyp]} {t}</option>)}
            </select>
            <button className="wow-btn" data-e2e="knoten-anlegen" onClick={knotenAnlegen}>{nWarnung ? "Trotzdem anlegen" : "Anlegen"}</button>
          </div>
        )}

        {empfohlen.length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }}>
            <b style={{ fontSize: 12.5 }}>🧭 Als Nächstes empfohlen</b> <span style={{ fontSize: 11, opacity: 0.55 }}>(alle harten Voraussetzungen gemeistert)</span>
            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {empfohlen.map((e) => {
                // 500er #108: „Warum empfohlen?" — erfüllte Voraussetzungen im Tooltip
                const prereqs = getPrerequisites(db, e.node.id);
                const warum = prereqs.length
                  ? "Voraussetzungen erfüllt: " + prereqs.map((p) => `${p.node.title} (${masteryVon(db, p.node)} %)`).join(" · ")
                  : "Keine Voraussetzungen — sofort lernbar";
                return (
                  <button key={e.node.id} className="wow-chip" data-e2e="empfehlung" title={warum}
                    onClick={() => setAktivId(e.node.id)} style={{ cursor: "pointer" }}>
                    {TYP_ICON[e.node.type]} {e.node.title} · {e.mastery}%
                  </button>
                );
              })}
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
            <select key={label as string} value={wert as string} onChange={(e) => (setz as (v: string) => void)(e.target.value)} aria-label={`Filter: ${label as string}`}
              style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12 }}>
              <option value="">{label as string}: alle</option>
              {(opts as string[]).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
          {/* LX-085: gemeisterte Knoten ausblendbar */}
          <button className="wow-chip" data-e2e="archiv-toggle" aria-pressed={archiv} onClick={() => setArchiv(!archiv)}
            style={{ cursor: "pointer", ...(archiv ? { outline: `1px solid ${AKZENT}` } : {}) }}>
            {archiv ? "✅ ausgeblendet" : "✅ ausblenden"}
          </button>
          {/* LX-027: Mini-Karte umschalten */}
          <button className="wow-chip" data-e2e="karte-toggle" aria-pressed={karteOffen} onClick={() => setKarteOffen(!karteOffen)}
            style={{ cursor: "pointer", ...(karteOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>🗺 Karte</button>
          {/* LX-048: Quiz über die gefilterten Bausteine */}
          <button className="wow-chip" data-e2e="quiz-toggle" aria-pressed={quizOffen} onClick={() => setQuizOffen(!quizOffen)}
            style={{ cursor: "pointer", ...(quizOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>🎓 Quiz</button>
          {/* 500er #102: Kanten-Legende */}
          <button className="wow-chip" data-e2e="legende-toggle" aria-pressed={legendeOffen} onClick={() => setLegendeOffen(!legendeOffen)}
            style={{ cursor: "pointer", ...(legendeOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>ℹ️ Legende</button>
          {/* 500er #109: Graph-Statistik je Sprache */}
          <button className="wow-chip" data-e2e="stats-toggle" aria-pressed={statsOffen} onClick={() => setStatsOffen(!statsOffen)}
            style={{ cursor: "pointer", ...(statsOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>📈 Statistik</button>
          {/* 500er #106: Knoten nach Sprache färben */}
          <button className="wow-chip" data-e2e="farbe-toggle" aria-pressed={farbeSprache} onClick={() => setFarbeSprache(!farbeSprache)}
            style={{ cursor: "pointer", ...(farbeSprache ? { outline: `1px solid ${AKZENT}` } : {}) }}>🎨 Sprache</button>
          {/* 500er #112: Fokus — nur Voraussetzungs-Kanten (wirkt auf die Karte) */}
          <button className="wow-chip" data-e2e="fokus-toggle" aria-pressed={nurPrereq} onClick={() => setNurPrereq(!nurPrereq)}
            title="Karte zeigt nur prerequisite-Kanten"
            style={{ cursor: "pointer", ...(nurPrereq ? { outline: `1px solid ${AKZENT}` } : {}) }}>🎯 Fokus</button>
          {/* 500er #120: hängende Knoten (ohne jede Kante) */}
          <button className="wow-chip" data-e2e="ohnekanten-toggle" aria-pressed={ohneKanten} onClick={() => setOhneKanten(!ohneKanten)}
            title="Nur Knoten ohne jede Kante — zum Aufräumen"
            style={{ cursor: "pointer", ...(ohneKanten ? { outline: `1px solid ${AKZENT}` } : {}) }}>🧩 lose</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, alignSelf: "center" }}>{gefiltert.length} Knoten</span>
        </div>

        {legendeOffen && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="legende">
            <b style={{ fontSize: 12.5 }}>ℹ️ Die 8 Kanten-Arten</b>
            <div style={{ marginTop: 6, display: "grid", gap: 4, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", fontSize: 12 }}>
              {(Object.keys(RELATION_LABEL) as LexisGraphRelation[]).map((r) => (
                <div key={r}><b>{RELATION_LABEL[r]}</b> <span style={{ opacity: 0.65 }}>— {RELATION_ERKL[r]}</span></div>
              ))}
            </div>
          </div>
        )}

        {statsOffen && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="graph-stats">
            <b style={{ fontSize: 12.5 }}>📈 Netz-Statistik</b>
            <div style={{ marginTop: 6, display: "flex", gap: 10, flexWrap: "wrap", fontSize: 12.5 }}>
              {graphStatistik(db).map((st) => (
                <span key={st.sprache} className="wow-chip">
                  <span style={{ color: sprachFarbe(st.sprache), fontWeight: 600 }}>{st.sprache}</span>
                  {" "}· {st.knoten} Knoten · {st.kanten} Kanten · ✅ {st.gemeistert} %
                </span>
              ))}
              {graphStatistik(db).length === 0 && <span style={{ opacity: 0.6 }}>Noch keine Knoten.</span>}
            </div>
            {/* 500er #114: Seed-Pakete — was ist geladen, was verfügbar */}
            <div style={{ marginTop: 10, fontSize: 12 }} data-e2e="seed-uebersicht">
              <b style={{ fontSize: 12 }}>🌱 Seed-Pakete</b>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                {([
                  ["Kurmancî A1", (n: LexisGraphNode) => n.id.startsWith("lgn_seed_") && !n.id.startsWith("lgn_seed_de_") && !n.id.startsWith("lgn_seed_a2_") && !n.id.startsWith("lgn_seed_gr_") && !n.id.startsWith("lgn_seed_tr_")],
                  ["Kurmancî A2", (n: LexisGraphNode) => n.id.startsWith("lgn_seed_a2_")],
                  ["Deutsch A1", (n: LexisGraphNode) => n.id.startsWith("lgn_seed_de_")],
                  ["Grammatik de", (n: LexisGraphNode) => n.id.startsWith("lgn_seed_gr_")],
                  ["Türkçe A1", (n: LexisGraphNode) => n.id.startsWith("lgn_seed_tr_")],
                ] as [string, (n: LexisGraphNode) => boolean][]).map(([name, passt]) => {
                  const anz = nodes.filter(passt).length;
                  return <span key={name} className="wow-chip" style={{ opacity: anz ? 1 : 0.5 }}>{anz ? "✅" : "⬜"} {name}{anz ? ` (${anz})` : " — verfügbar (Knopf oben)"}</span>;
                })}
              </div>
            </div>
            {/* 500er #125: kommende Schul-Prüfungen als Knoten einlesen */}
            {fehlendeSchulPruefungen(db) > 0 && (
              <button className="wow-btn" data-e2e="schule-einlesen" style={{ marginTop: 10 }} onClick={() => {
                const anz = fehlendeSchulPruefungen(db);
                update(knotenAusSchulPruefungen());
                showToast(`🧪 ${anz} Schul-Prüfung${anz === 1 ? "" : "en"} als Knoten eingelesen (je Fach ein Thema)`);
              }}>🧪 {fehlendeSchulPruefungen(db)} Schul-Prüfungen einlesen</button>
            )}
          </div>
        )}

        {/* 500er #116: Import-Konflikte — Nutzer entscheidet je Knoten */}
        {konflikte.length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, border: "1px solid rgba(251,191,36,0.5)" }} data-e2e="konflikte">
            <b style={{ fontSize: 12.5 }}>⚖️ {konflikte.length} Import-Konflikt{konflikte.length === 1 ? "" : "e"}</b>
            <span style={{ fontSize: 11, opacity: 0.6 }}> — gleiche Id, anderer Inhalt. Dein Stand bleibt, bis du übernimmst.</span>
            {konflikte.map((k) => (
              <div key={k.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 12.5 }}>
                <span style={{ flex: 1, minWidth: 200 }}>
                  <b>{k.eigen.title}</b> <span style={{ opacity: 0.55 }}>(deins)</span> ↔ „{k.import.title}“ <span style={{ opacity: 0.55 }}>(Import)</span>
                </span>
                <button className="wow-chip" style={{ cursor: "pointer" }} data-e2e="konflikt-uebernehmen" onClick={() => {
                  update(updateNode(k.id, { title: k.import.title, description: k.import.description, tags: Array.isArray(k.import.tags) ? [...k.import.tags] : [] }));
                  setKonflikte((alt) => alt.filter((x) => x.id !== k.id));
                  showToast("⬇️ Import-Fassung übernommen");
                }}>⬇️ Import übernehmen</button>
                <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setKonflikte((alt) => alt.filter((x) => x.id !== k.id))}>✓ meins behalten</button>
              </div>
            ))}
          </div>
        )}

        {quizOffen && <GraphQuiz key={fSprache + fLevel + fTyp} nodes={gefiltert} onSchliessen={() => setQuizOffen(false)}
          onOeffne={(id) => { setQuizOffen(false); setAktivId(id); }} />}

        {/* 500er #105: aktiver Verbinde-Modus */}
        {verbindeVon && (
          <div className="wow-card" style={{ padding: 10, marginBottom: 12, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", border: `1px solid ${AKZENT}` }} data-e2e="verbinde-banner">
            <span style={{ fontSize: 12.5 }}>
              🔗 <b>{nodes.find((n) => n.id === verbindeVon)?.title}</b> — Ziel-Knoten anklicken
            </span>
            <select value={verbindeArt} onChange={(e) => setVerbindeArt(e.target.value as LexisGraphRelation)} aria-label="Kanten-Art"
              style={{ padding: "4px 8px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12 }}>
              {(Object.keys(RELATION_LABEL) as LexisGraphRelation[]).map((r) => <option key={r} value={r}>{RELATION_LABEL[r]}</option>)}
            </select>
            <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setVerbindeVon(null)}>✕ abbrechen</button>
          </div>
        )}

        {karteOffen && (
          <div className="wow-card" style={{ padding: 10, marginBottom: 12 }}>
            <GraphMiniKarte db={db} sichtbar={new Set(gefiltert.map((n) => n.id))} onOeffne={setAktivId} nurPrereq={nurPrereq} />
            <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 4 }}>Ebenen = Voraussetzungs-Tiefe · 🟢 gemeistert · 🟡 in Arbeit · 🔴 schwach · Klick öffnet</div>
          </div>
        )}

        {pfad && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="lernpfad">
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
              <b style={{ fontSize: 12.5 }}>🧭 Lernpfad → {nodes.find((n) => n.id === pfadVon)?.title}</b>
              {/* LX-062 + LX-084: Restaufwand + Tempo-Hinweis bei Ziel-Datum */}
              <span style={{ fontSize: 11.5, opacity: 0.65 }} data-e2e="pfad-zeit">
                ⏱ ~{pfadMinuten(db, pfad)} min übrig
                {(() => {
                  const ziel = nodes.find((n) => n.id === pfadVon);
                  if (!ziel?.zielDatum) return null;
                  const tage = Math.max(1, Math.ceil((new Date(ziel.zielDatum).getTime() - Date.now()) / 86_400_000));
                  const offen = pfad.filter((n) => masteryVon(db, n) < MEISTER_SCHWELLE).length;
                  return ` · 🎯 ${offen} Bausteine in ${tage} Tag${tage === 1 ? "" : "en"} (~${Math.ceil((offen / tage) * 7)}/Woche)`;
                })()}
              </span>
              {/* 500er #107: Lernplan als Markdown-Checkliste zum Ausdrucken/Teilen */}
              <button className="wow-chip" data-e2e="pfad-export" style={{ cursor: "pointer" }} onClick={() => {
                const ziel = nodes.find((n) => n.id === pfadVon);
                const md = [
                  `# 🧭 Lernpfad: ${ziel?.title ?? "Ziel"}`,
                  ``,
                  `> Erstellt am ${new Date().toLocaleDateString("de-CH")} · ~${pfadMinuten(db, pfad)} min Restaufwand`,
                  ``,
                  ...pfad.map((n) => `- [${masteryVon(db, n) >= MEISTER_SCHWELLE ? "x" : " "}] ${TYP_ICON[n.type]} ${n.title}${n.description ? ` — ${n.description}` : ""}`),
                ].join("\n");
                ladeHerunter(`lernpfad-${(ziel?.title ?? "ziel").toLowerCase().replace(/[^a-z0-9äöüê î û ş ç]+/gi, "-")}.md`, md);
                showToast("📄 Lernpfad als Markdown-Checkliste exportiert");
              }}>📄 Export</button>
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
              <button className="wow-chip" aria-label="Details schließen" onClick={() => setAktivId(null)} style={{ cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.8, margin: "6px 0" }}>{aktiv.description || "—"}</div>
            <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 8 }}>
              {aktiv.language} · {aktiv.level} · {aktiv.type}{aktiv.tags.length ? " · " + aktiv.tags.map((t) => "#" + t).join(" ") : ""}
              {/* 500er #122: wann zuletzt gelernt/geändert (updatedAt ehrlich anzeigen) */}
              {" · "}<span data-e2e="zuletzt" title="Zuletzt geändert (auch „als gelernt“ stempelt dieses Datum)">🕰 {new Date(aktiv.updatedAt).toLocaleDateString("de-CH")}</span>
            </div>
            {/* LX-084: Ziel-Datum an Lernziel-Knoten */}
            {aktiv.type === "lernziel" && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, fontSize: 12 }}>
                <span style={{ opacity: 0.7 }}>🎯 Ziel-Datum:</span>
                <input type="date" value={aktiv.zielDatum ?? ""} data-e2e="ziel-datum" aria-label="Ziel-Datum"
                  onChange={(e) => update(updateNode(aktiv.id, { zielDatum: e.target.value || undefined }))}
                  style={{ padding: "3px 8px", borderRadius: 8, fontSize: 12 }} />
              </div>
            )}
            <MasteryBalken wert={masteryVon(db, aktiv)} />
            {/* 500er #119: Mastery-Verlauf (letzte 5 Änderungen) */}
            {(aktiv.verlauf?.length ?? 0) > 1 && (
              <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 6 }} data-e2e="mastery-verlauf">
                📈 Verlauf: {aktiv.verlauf!.map((v, i) => (
                  <span key={i} title={new Date(v.t).toLocaleDateString("de-CH")}>
                    {i > 0 ? " → " : ""}{v.m}%
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
              <button className="wow-btn" data-e2e="gelernt" onClick={() => alsGelernt(aktiv)}>✅ Als gelernt markieren</button>
              <button className="wow-btn" data-e2e="pfad-zeigen" onClick={() => setPfadVon(aktiv.id)}>🧭 Lernpfad anzeigen</button>
              {/* 500er #105: Kante per 2-Klick ziehen */}
              <button className="wow-btn" data-e2e="kante-ziehen" onClick={() => { setVerbindeVon(aktiv.id); setAktivId(null); }}>🔗 Kante ziehen</button>
              {/* 500er #113: Wochen-Sprint als echte Challenge (7 Tage) */}
              <button className="wow-btn" data-e2e="sprint-starten" onClick={() => {
                update(starteChallenge(`Sprint: ${aktiv.title}`, "🏁", 7));
                showToast(`🏁 7-Tage-Sprint gestartet — täglich in den 🏁 Challenges abhaken`);
              }}>🏁 Wochen-Sprint</button>
              {/* 500er #101: bei Wort-/Grammatik-Referenz direkt zur Quelle springen */}
              {aktiv.ref && aktiv.ref.art !== "pruefung" && (
                <button className="wow-btn" data-e2e="ref-sprung" onClick={() => {
                  try { localStorage.setItem("redOs.lexisSprung", JSON.stringify(aktiv.ref)); } catch { /* voll — Sprung geht trotzdem zu Lexis */ }
                  onNavigate("lexis");
                }}>{aktiv.ref.art === "wort" ? "🗣 Zur Wortseite" : "📐 Zum Grammatik-Studio"}</button>
              )}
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
              <select value={prereqWahl} onChange={(e) => setPrereqWahl(e.target.value)} aria-label="Voraussetzung wählen"
                style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, maxWidth: 240 }}>
                <option value="">＋ Voraussetzung wählen …</option>
                {nodes.filter((n) => n.id !== aktiv.id).map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </select>
              <button className="wow-btn" data-e2e="prereq-hinzu" onClick={() => {
                if (!prereqWahl) return;
                // 500er #124: Zyklus VOR dem Anlegen prüfen — sichtbare Abweisung statt stillem Ignorieren
                if (wuerdeZyklusErzeugen(db, prereqWahl, aktiv.id)) {
                  showToast("⚠️ Abgewiesen: Diese Kante würde einen Kreis erzeugen (A braucht B braucht A)");
                  return;
                }
                update(addEdge({ from: prereqWahl, to: aktiv.id, relation: "prerequisite_of", strength: "hard", explanation: "Manuell verknüpft" }));
                setPrereqWahl(""); showToast("✅ Voraussetzung verknüpft");
              }}>Hinzufügen</button>
            </div>
            {getPrerequisites(db, aktiv.id).length > 0 && (
              <div style={{ fontSize: 12.5, marginBottom: 8 }}>
                <b>Voraussetzungen:</b>
                {getPrerequisites(db, aktiv.id).map(({ node, edge }) => (
                  <div key={edge.id} style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4, flexWrap: "wrap" }}>
                    <span>{masteryVon(db, node) >= MEISTER_SCHWELLE ? "🟢" : "🔴"}</span>
                    <button onClick={() => setAktivId(node.id)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit", textDecoration: "underline" }}>{node.title}</button>
                    {/* LX-056: Klick toggelt Pflicht ↔ hilfreich */}
                    <button className="wow-chip" data-e2e="kante-staerke" title="Klick wechselt Pflicht/hilfreich"
                      style={{ fontSize: 10, cursor: "pointer" }}
                      onClick={() => update(updateEdge(edge.id, { strength: edge.strength === "hard" ? "soft" : "hard" }))}>
                      {edge.strength === "hard" ? "Pflicht" : "hilfreich"}
                    </button>
                    {editKante === edge.id ? (
                      <input autoFocus defaultValue={edge.explanation} data-e2e="kante-begruendung" aria-label="Begründung bearbeiten"
                        style={{ flex: 1, minWidth: 140, fontSize: 11, padding: "2px 8px", borderRadius: 6 }}
                        onBlur={(e) => { update(updateEdge(edge.id, { explanation: e.target.value.trim() || edge.explanation })); setEditKante(null); }}
                        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
                    ) : (
                      <button data-e2e="kante-edit" title="Begründung bearbeiten" onClick={() => setEditKante(edge.id)}
                        style={{ background: "none", border: "none", color: "inherit", fontSize: 11, opacity: 0.55, flex: 1, minWidth: 120, textAlign: "left", cursor: "text", padding: 0 }}>
                        {edge.explanation} ✏️
                      </button>
                    )}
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
                    <span key={edge.id} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                      <button className="wow-chip" onClick={() => setAktivId(node.id)} style={{ cursor: "pointer" }}>🔓 {node.title}</button>
                      {/* 500er #115: Kante auch hier lösbar (nicht nur bei den Voraussetzungen) */}
                      <button aria-label={`Kante zu ${node.title} lösen`} data-e2e="unlock-loesen" title="Kante lösen"
                        onClick={() => update(removeEdge(edge.id))}
                        style={{ background: "none", border: "none", color: "inherit", opacity: 0.5, cursor: "pointer", padding: 2 }}>🗑</button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
          {gefiltert.map((n) => {
            const m = masteryVon(db, n);
            // 500er #111: Countdown an Prüfungs-Knoten (Datum aus der echten Prüfung)
            const pruefung = n.ref?.art === "pruefung" ? (db.pruefungen ?? []).find((p) => p.id === n.ref!.refId) : undefined;
            const tage = pruefung ? Math.ceil((new Date(pruefung.date).getTime() - Date.now()) / 86_400_000) : null;
            return (
              <button key={n.id} className="wow-card" data-e2e="knoten" onClick={() => klickKnoten(n)}
                style={{ padding: 12, textAlign: "left", cursor: "pointer", color: "inherit",
                  border: aktivId === n.id ? `1px solid ${AKZENT}` : undefined,
                  // 500er #106: Sprach-Farbe als linker Rand (Toggle 🎨)
                  borderLeft: farbeSprache ? `3px solid ${sprachFarbe(n.language)}` : undefined }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                  {TYP_ICON[n.type]} {n.title}
                  {tage !== null && tage >= 0 && (
                    <span data-e2e="countdown" style={{ fontSize: 10.5, marginLeft: 6, color: tage <= 3 ? "#f87171" : "#fbbf24", fontWeight: 600 }}>
                      ⏳ {tage === 0 ? "heute" : `in ${tage} T`}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 6 }}>{n.level} · {n.type}{farbeSprache ? ` · ${n.language}` : ""}</div>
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
        {/* 500er/REGEL 36.3: gefiltert leer, aber Knoten vorhanden → klare Rücksetz-Aktion statt blank */}
        {nodes.length > 0 && gefiltert.length === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.82, marginTop: 4 }}>
            Keine Treffer für die aktuelle Suche/Filter.
            <div>
              <button className="wow-btn" style={{ marginTop: 10 }}
                onClick={() => { setSuche(""); setFSprache(""); setFLevel(""); setFTyp(""); }}>
                Filter zurücksetzen
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
