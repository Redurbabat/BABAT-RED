import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { LexisGraphNode, LexisGraphNodeTyp, LexisGraphRelation } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Button } from "../../../touch";
import { fehlendeSchulPruefungen, knotenAusSchulPruefungen } from "./services/LexisGraphService";
import { ModulKopf, PortabelLeiste } from "../../../components/standard/ModulStandard";
import { ladeJsonHerunter } from "../../../utils/portabel";
import {
  MEISTER_SCHWELLE, addEdge, addNode, getEdges, getLearningPath, getNextRecommendedNodes, wuerdeZyklusErzeugen,
  deleteNode, getNodes, getPrerequisites, getUnlockedBy, importiereGraphJson, masteryVon, pfadMinuten, removeEdge, seedPaket, updateEdge, updateNode,
} from "./services/LexisGraphService";
import { GraphMiniKarte } from "./components/GraphMiniKarte";
import { GraphQuiz } from "./components/GraphQuiz";
import { hatVerfallKandidaten, letzterGraphSnapshot, sichereGraphSnapshot, stelleGraphSnapshotWieder, wendeVerfallAn } from "./services/LexisGraphService";
import { SEED_EDGES, SEED_NODES } from "./data/seedKurmanci";
import { SEED_DE_EDGES, SEED_DE_NODES } from "./data/seedDeutsch";
import { SEED_A2_EDGES, SEED_A2_NODES } from "./data/seedKurmanciA2";
import { SEED_TR_EDGES, SEED_TR_NODES } from "./data/seedTuerkisch";
import { baueGrammatikSeed } from "./data/seedGrammatik";
import { leseLexis } from "../lexis/services/LexisService";
import { KennzahlenPanel, PruefungPanel, SchwaechePanel, VorschlaegePanel } from "./components/GraphPanels";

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
      <div role="progressbar" aria-valuenow={wert} aria-valuemin={0} aria-valuemax={100} aria-label="Lernfortschritt"
        style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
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

  // #472: EIN Anlege-Pfad für Klick und Enter (inkl. LX-058-Duplikat-Warnung)
  const knotenAnlegen = () => {
    if (!nTitel.trim()) return;
    const t = nTitel.trim().toLowerCase();
    if (!nWarnung && nodes.some((n) => n.title.toLowerCase() === t)) {
      setNWarnung(true);
      showToast("⚠️ Ein Knoten mit diesem Titel existiert schon — nochmal klicken legt ihn trotzdem an");
      return;
    }
    update(addNode({ type: nTyp, title: nTitel.trim(), description: "", language: fSprache || "kurmanci", level: fLevel || "A1", tags: [], mastery: 0 }));
    setNTitel(""); setNWarnung(false); setNeuOffen(false); showToast("Knoten angelegt");
  };
  const [prereqWahl, setPrereqWahl] = useState("");
  const [archiv, setArchiv] = useState(false);     // LX-085
  const [karteOffen, setKarteOffen] = useState(false); // LX-027
  const [editKante, setEditKante] = useState<string | null>(null); // LX-056
  const [quizOffen, setQuizOffen] = useState(false);   // LX-048
  const [importRueckgaengig, setImportRueckgaengig] = useState(false); // LX-077

  // LX-059: sanfter Mastery-Verfall — höchstens 1×/30 Tage je Knoten, nur wenn nötig
  useEffect(() => {
    if (hatVerfallKandidaten(db)) update(wendeVerfallAn());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 500er #229: Kam der Sprung aus dem Universum-Graph (lernknoten-Klick), direkt
  // auf den übergebenen Knoten fokussieren — Handoff-Schlüssel danach leeren.
  useEffect(() => {
    let ziel: string | null = null;
    try { ziel = sessionStorage.getItem("redOs.lexisgraph.fokus"); sessionStorage.removeItem("redOs.lexisgraph.fokus"); } catch { /* egal */ }
    if (ziel && getNodes(db).some((n) => n.id === ziel)) setAktivId(ziel);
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
  // 500er #120: „hängende" Knoten (ohne jede Kante) zum Aufräumen filtern
  const [nurHaengend, setNurHaengend] = useState(false);
  const verkabelt = useMemo(() => {
    const drin = new Set<string>();
    for (const e of getEdges(db)) { drin.add(e.from); drin.add(e.to); }
    return drin;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);
  const gefiltert = nodes.filter((n) =>
    (!fSprache || n.language === fSprache) && (!fLevel || n.level === fLevel) && (!fTyp || n.type === fTyp) &&
    (!archiv || masteryVon(db, n) < MEISTER_SCHWELLE) &&
    (!nurHaengend || !verkabelt.has(n.id)) &&
    // 500er #117: Suche auch über die Beschreibung
    (!s || n.title.toLowerCase().includes(s) || (n.description ?? "").toLowerCase().includes(s) || n.tags.some((t) => t.toLowerCase().includes(s))));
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
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="🕸 Lern-Graph" untertitel="Wissensnetz mit Voraussetzungen & Lernpfaden — lokal, ohne KI."
          hilfe="Jeder Knoten ist ein Micro-Topic (Konzept, Grammatik, Lernziel …). Kanten sagen, was wofür Voraussetzung ist (hart = Pflicht, weich = hilfreich). Der Lernpfad ordnet alle Voraussetzungen in lernbarer Reihenfolge. Mastery ≥ 80 % gilt als gemeistert; Wort-Knoten leiten ihren Stand aus dem Lexis-Training ab.">
          {!nodes.some((n) => n.id.startsWith("lgn_seed_") && !n.id.startsWith("lgn_seed_de_")) && (
            <button className="wow-btn" data-e2e="seed" onClick={() => { update(seedPaket(SEED_NODES, SEED_EDGES)); showToast("🌱 Kurmancî-A1-Startnetz eingespielt"); }}>🌱 Kurmancî A1</button>
          )}
          {!nodes.some((n) => n.id.startsWith("lgn_seed_de_")) && (
            <button className="wow-btn" data-e2e="seed-de" onClick={() => { update(seedPaket(SEED_DE_NODES, SEED_DE_EDGES)); showToast("🌱 Deutsch-A1-Startnetz eingespielt"); }}>🌱 Deutsch A1</button>
          )}
          {!nodes.some((n) => n.id.startsWith("lgn_seed_tr_")) && (
            <button className="wow-btn" data-e2e="seed-tr" onClick={() => { update(seedPaket(SEED_TR_NODES, SEED_TR_EDGES)); showToast("🌱 Türkisch-A1-Startnetz eingespielt"); }}>🌱 Türkisch A1</button>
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
          <button className="wow-btn" onClick={() => setNeuOffen(!neuOffen)}>＋ Knoten</button>
          <PortabelLeiste showToast={showToast}
            onExport={() => { ladeJsonHerunter("red-lern-graph.json", { nodes: getNodes(db), edges: getEdges(db) }); showToast(`${nodes.length} Knoten exportiert`); }}
            onImport={(text) => {
              const { mutator, anzahl } = importiereGraphJson(text);
              sichereGraphSnapshot(db, "vor Import"); // LX-077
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
            <input value={nTitel} onChange={(e) => setNTitel(e.target.value)} placeholder="Titel des Micro-Topics" aria-label="Titel des Micro-Topics"
              onKeyDown={(e) => e.key === "Enter" && knotenAnlegen()} /* #472 */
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
              {empfohlen.map((e) => (
                <button key={e.node.id} className="wow-chip" data-e2e="empfehlung" onClick={() => setAktivId(e.node.id)} style={{ cursor: "pointer" }}>
                  {TYP_ICON[e.node.type]} {e.node.title} · {e.mastery}%
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 500er #102: Kanten-Legende — was bedeuten die 8 Relationen? */}
        <details style={{ fontSize: 12, marginBottom: 10 }} data-e2e="kanten-legende">
          <summary style={{ cursor: "pointer", opacity: 0.7 }}>🧾 Kanten-Legende (8 Relationen)</summary>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 4, marginTop: 6, opacity: 0.85 }}>
            {Object.entries(RELATION_LABEL).map(([k, v]) => (
              <div key={k}><code style={{ fontSize: 11 }}>{k}</code> — {v}</div>
            ))}
          </div>
        </details>

        {/* 500er #109: Graph-Statistik je Sprache */}
        {nodes.length > 0 && (
          <div className="wow-card" style={{ padding: "8px 14px", marginBottom: 10, display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12 }} data-e2e="graph-statistik">
            <span style={{ opacity: 0.6 }}>📊</span>
            {sprachen.map((sp) => {
              const inSprache = nodes.filter((n) => n.language === sp);
              const gemeistert = inSprache.filter((n) => masteryVon(db, n) >= MEISTER_SCHWELLE).length;
              return (
                <span key={sp || "neutral"}>
                  <b>{sp || "neutral"}</b>: {inSprache.length} Knoten · {inSprache.length ? Math.round((gemeistert / inSprache.length) * 100) : 0} % gemeistert
                </span>
              );
            })}
            <span style={{ opacity: 0.6 }}>· {getEdges(db).length} Kanten</span>
          </div>
        )}

        {fehlendeSchulPruefungen(db) > 0 && <div className="red-touch-scope ui-touch-root">
          <Button variant="tinted" data-e2e="graph-schulpruefungen" onClick={() => {
            const anzahl = fehlendeSchulPruefungen(db); update(knotenAusSchulPruefungen()); showToast(`${anzahl} Schulprüfungen verknüpft`);
          }}>{fehlendeSchulPruefungen(db)} Schulprüfungen ins Lernnetz übernehmen</Button>
        </div>}
        <KennzahlenPanel db={db} onOeffne={setAktivId} />
        <SchwaechePanel db={db} onOeffne={setAktivId} onUeben={() => onNavigate("lexis")} />
        {nodes.length > 1 && <VorschlaegePanel db={db} update={update} showToast={showToast} />}

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          <input value={suche} onChange={(e) => setSuche(e.target.value)} data-e2e="graph-suche"
            placeholder="🔍 Knoten suchen (Titel, Tag) …" aria-label="Knoten suchen"
            style={{ flex: 1, minWidth: 180, padding: "6px 12px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12.5 }} />
          {[["Sprache", fSprache, setFSprache, sprachen], ["Level", fLevel, setFLevel, levels], ["Typ", fTyp, setFTyp, Object.keys(TYP_ICON)]].map(([label, wert, setz, opts]) => (
            <select key={label as string} value={wert as string} onChange={(e) => (setz as (v: string) => void)(e.target.value)} aria-label={label as string}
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
          {/* 500er #120: nur Knoten ohne jede Kante (Aufräum-Helfer) */}
          <button className="wow-chip" data-e2e="haengend-toggle" aria-pressed={nurHaengend}
            onClick={() => setNurHaengend((v) => !v)} title="Nur Knoten ohne Verbindungen zeigen"
            style={{ cursor: "pointer", ...(nurHaengend ? { outline: `1px solid ${AKZENT}` } : {}) }}>
            🏝 hängend
          </button>
          {/* LX-027: Mini-Karte umschalten */}
          <button className="wow-chip" data-e2e="karte-toggle" aria-pressed={karteOffen} onClick={() => setKarteOffen(!karteOffen)}
            style={{ cursor: "pointer", ...(karteOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>🗺 Karte</button>
          {/* LX-048: Quiz über die gefilterten Bausteine */}
          <button className="wow-chip" data-e2e="quiz-toggle" aria-pressed={quizOffen} onClick={() => setQuizOffen(!quizOffen)}
            style={{ cursor: "pointer", ...(quizOffen ? { outline: `1px solid ${AKZENT}` } : {}) }}>🎓 Quiz</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, alignSelf: "center" }}>{gefiltert.length} Knoten</span>
        </div>

        {quizOffen && <GraphQuiz key={fSprache + fLevel + fTyp} nodes={gefiltert} onSchliessen={() => setQuizOffen(false)} />}

        {karteOffen && (
          <div className="wow-card" style={{ padding: 10, marginBottom: 12 }}>
            <GraphMiniKarte db={db} sichtbar={new Set(gefiltert.map((n) => n.id))} onOeffne={setAktivId} />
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
              <button className="wow-chip" onClick={() => setAktivId(null)} aria-label="Schließen" title="Schließen" style={{ cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.8, margin: "6px 0" }}>{aktiv.description || "—"}</div>
            <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 8 }}>
              {aktiv.language} · {aktiv.level} · {aktiv.type}{aktiv.tags.length ? " · " + aktiv.tags.map((t) => "#" + t).join(" ") : ""}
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
              <select value={prereqWahl} onChange={(e) => setPrereqWahl(e.target.value)} aria-label="Voraussetzung wählen"
                style={{ padding: "6px 10px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.15)", fontSize: 12, maxWidth: 240 }}>
                <option value="">＋ Voraussetzung wählen …</option>
                {nodes.filter((n) => n.id !== aktiv.id).map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </select>
              <button className="wow-btn" data-e2e="prereq-hinzu" onClick={() => {
                if (!prereqWahl) return;
                // 500er #124: Zyklus VOR dem Mutator prüfen — sichtbar abweisen statt still ignorieren
                if (wuerdeZyklusErzeugen(db, prereqWahl, aktiv.id)) {
                  showToast("🔁 Abgewiesen: das würde einen Kreis erzeugen (A braucht B braucht A).");
                  return;
                }
                update(addEdge({ from: prereqWahl, to: aktiv.id, relation: "prerequisite_of", strength: "hard", explanation: "Manuell verknüpft" }));
                setPrereqWahl(""); showToast("Voraussetzung verknüpft");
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
                    <button aria-label="Kante lösen" title="Kante lösen" onClick={() => update(removeEdge(edge.id))} style={{ background: "none", border: "none", color: "inherit", opacity: 0.5, cursor: "pointer" }}>🗑</button>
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

        {/* 500er #461: Pfeiltasten bewegen den Fokus zwischen den Knoten-Karten */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}
          data-e2e="knoten-raster"
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
            const karten = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[data-e2e="knoten"]'));
            const akt = document.activeElement as HTMLElement;
            const idx = karten.indexOf(akt as HTMLButtonElement);
            if (idx < 0) return;
            e.preventDefault();
            // Spaltenzahl aus der tatsächlichen Breite ableiten (responsive Raster)
            const spalten = Math.max(1, Math.round(e.currentTarget.clientWidth / (akt.clientWidth + 8)));
            const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? spalten : -spalten;
            const ziel = karten[Math.max(0, Math.min(karten.length - 1, idx + delta))];
            ziel?.focus();
          }}>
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

        {/* Regel 36: Kein-Treffer-Zustand — Filter/Suche schlucken alle Knoten (eine Aktion statt stiller Leere) */}
        {nodes.length > 0 && gefiltert.length === 0 && (
          <div className="wow-card" data-e2e="keine-treffer" style={{ padding: 18, textAlign: "center", opacity: 0.75, marginTop: 4 }}>
            Keine Knoten passen zu Suche und Filter.
            <button className="wow-chip" onClick={() => { setSuche(""); setFSprache(""); setFLevel(""); setFTyp(""); setArchiv(false); setNurHaengend(false); }}
              style={{ marginLeft: 8, cursor: "pointer" }}>Filter zurücksetzen</button>
          </div>
        )}

        {nodes.length === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72, marginTop: 4 }}>
            Noch kein Wissensnetz — lade oben das 🌱 Kurmancî-A1-Startnetz (15 Micro-Topics mit Voraussetzungs-Kanten) oder lege eigene Knoten an.
          </div>
        )}
      </div>
    </div>
  );
}
