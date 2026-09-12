import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseRedOs, neueNotiz, ORDNER } from "../wissen/services/WissenService";
import { ladeHerunter } from "../../../utils/portabel";
import { hybridSuche, verwandteNotizen, besterBeleg, parseSuchAnfrage, filtereNachAnfrage, zusammenfassung, verwandteTags, verwaisteNotizen, notizStatistik, notizZeitachse, themenGewichte, leseZeit, wissensSnapshot, findeAehnliche, duenneThemen, notizIndexMd, ordnerVerteilung, notizVorschau, wortHaeufigkeit } from "./services/HybridSucheService";
import { frageAntwort, verlaesslichkeit, type ZgAntwort, type Detailgrad } from "./services/ZweitgehirnService";
import { frageVerlauf, merkeFrage, vorschlaege, loescheVerlauf, gepinnteFragen, togglePin, antwortLog, merkeAntwort, loescheAntwortLog, gespeicherteSuchen, toggleSuche, frageDesTages, type AntwortLogEintrag } from "./services/ZweitgehirnVerlaufService";
import { sprich, ttsVerfuegbar } from "../../learning/lexis/services/AudioService";
import { sprache } from "../../../settings/i18n";
import { regexEscape } from "../../../utils/text";

/* ============================================================
 * 🧠 RED Zweitgehirn — frag deine eigenen Notizen (belegt) + Hybrid-Suche.
 * Ideen aus secondbrain-ai (MIT), browser-only neu gebaut.
 * ============================================================ */

const AKZENT = "#e0404d";

const VORLAGEN = [
  "Fasse zusammen, was ich über … notiert habe.",
  "Welche offenen Fragen habe ich zu …?",
  "Was sind die wichtigsten Punkte zu …?",
  "Vergleiche meine Notizen zu … und …",
];

const MODUS_META: Record<ZgAntwort["modus"], { label: string; farbe: string }> = {
  ki: { label: "KI · quellenbelegt", farbe: "#22c55e" },
  extraktiv: { label: "Extraktiv · nur Auszüge", farbe: "#eab308" },
  "keine-evidenz": { label: "Keine Belege", farbe: "#f97316" },
};

export function RedZweitgehirn({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const notizen = leseRedOs(db).notizen;

  const [frage, setFrage] = useState("");
  const [lauft, setLauft] = useState(false);
  const [stream, setStream] = useState("");
  const [erg, setErg] = useState<ZgAntwort | null>(null);
  const [verlauf, setVerlauf] = useState<string[]>([]);
  const [nachfrage, setNachfrage] = useState("");
  const [detail, setDetail] = useState<Detailgrad>("normal");
  const [pins, setPins] = useState<string[]>([]);
  const [log, setLog] = useState<AntwortLogEintrag[]>([]);
  const vorschl = useMemo(() => vorschlaege(notizen, 5), [notizen]);
  const stat = useMemo(() => notizStatistik(notizen), [notizen]);
  const verwaist = useMemo(() => verwaisteNotizen(notizen).slice(0, 6), [notizen]);
  const zeitachse = useMemo(() => notizZeitachse(notizen, 8), [notizen]);
  const duenn = useMemo(() => duenneThemen(notizen, 10), [notizen]);
  const ordnerVert = useMemo(() => ordnerVerteilung(notizen), [notizen]);
  const haeufig = useMemo(() => wortHaeufigkeit(notizen, 24), [notizen]);
  const tagesfrage = useMemo(() => frageDesTages(notizen, Math.floor(Date.now() / 86_400_000)), [notizen]);
  useEffect(() => { setVerlauf(frageVerlauf()); setPins(gepinnteFragen()); setLog(antwortLog()); setSuchen(gespeicherteSuchen()); }, []);
  // Tastatur „/" fokussiert das Notizsuchfeld.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) { e.preventDefault(); sucheRef.current?.focus(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [sucheQ, setSucheQ] = useState("");
  const [sucheOrdner, setSucheOrdner] = useState("");
  const [sortDatum, setSortDatum] = useState(false);
  const [zusammen, setZusammen] = useState<Record<string, string>>({});
  const [aehnlich, setAehnlich] = useState<string | null>(null);
  const [suchen, setSuchen] = useState<string[]>([]);
  const sucheRef = useRef<HTMLInputElement>(null);
  const anfrage = useMemo(() => parseSuchAnfrage(sucheQ), [sucheQ]);
  const themen = useMemo(() => themenGewichte(notizen, 18), [notizen]);
  const suchNotizen = useMemo(() => {
    const base = sucheOrdner ? notizen.filter((n) => n.ordner === sucheOrdner) : notizen;
    return filtereNachAnfrage(base, anfrage);
  }, [notizen, sucheOrdner, anfrage]);
  const treffer = useMemo(() => {
    let liste: { notiz: typeof notizen[number]; score: number; beleg: string }[];
    if (anfrage.text.trim()) liste = hybridSuche(suchNotizen, anfrage.text, 12);
    else if (anfrage.tags.length || anfrage.ordner || anfrage.phrasen.length) {
      // Nur Operatoren (tag:/ordner:/"…") ohne Freitext → gefilterte Notizen direkt zeigen.
      liste = suchNotizen.slice(0, 12).map((n) => ({ notiz: n, score: 0, beleg: besterBeleg(n, anfrage.phrasen[0] || n.titel) }));
    } else return [];
    if (sortDatum) liste = [...liste].sort((a, b) => (b.notiz.geaendert || "").localeCompare(a.notiz.geaendert || ""));
    return liste;
  }, [suchNotizen, anfrage, sortDatum]);
  // Zuletzt bearbeitete Notizen, wenn keine Suche aktiv ist.
  const zuletzt = useMemo(() => [...notizen].sort((a, b) => (b.geaendert || "").localeCompare(a.geaendert || "")).slice(0, 6), [notizen]);
  const verwandt = useMemo(() => verwandteNotizen(notizen, treffer, 6), [notizen, treffer]);
  const suchBegriffe = useMemo(() => [...anfrage.text.split(/\s+/), ...anfrage.phrasen].map((s) => s.trim()).filter((s) => s.length > 1), [anfrage]);
  // Verwandte Tags, wenn genau nach EINEM #tag gesucht wird (ohne Freitext).
  const coTags = useMemo(() => (anfrage.tags.length === 1 && !anfrage.text) ? verwandteTags(notizen, anfrage.tags[0], 8) : [], [notizen, anfrage]);

  function exportTreffer() {
    if (!treffer.length) return;
    const md = `# Suche: ${sucheQ}\n\n${treffer.map((t) => `- **${t.notiz.titel}** — ${t.beleg}`).join("\n")}\n`;
    ladeHerunter(`zweitgehirn-suche.md`, md, "text/markdown");
    showToast(`${treffer.length} Treffer exportiert`);
  }

  function exportSnapshot() {
    const s = wissensSnapshot(notizen);
    const md = `# Wissens-Snapshot\n\n- Notizen: ${s.notizen}\n- Tags: ${s.tags}\n- Unverlinkt: ${s.verwaist}\n- Wörter gesamt: ${s.woerter}\n- Zeitraum: ${s.aelteste} … ${s.neueste}\n- Top-Themen: ${s.topThemen.map((t) => "#" + t).join(", ") || "—"}\n`;
    ladeHerunter(`zweitgehirn-snapshot.md`, md, "text/markdown");
    showToast("Snapshot exportiert");
  }

  function exportIndex() {
    ladeHerunter(`zweitgehirn-index.md`, notizIndexMd(notizen), "text/markdown");
    showToast("Index exportiert");
  }

  async function fragen(override?: string) {
    const q = (override ?? frage).trim();
    if (!q || lauft) return;
    if (override) setFrage(override);
    setLauft(true); setErg(null); setStream("");
    try {
      const antwort = await frageAntwort(db, q, (bisher) => setStream(bisher), undefined, detail);
      setErg(antwort);
      setVerlauf(merkeFrage(q));
      if (antwort.modus !== "keine-evidenz") setLog(merkeAntwort(q, antwort.antwort, antwort.modus));
    } catch {
      showToast("Frage fehlgeschlagen");
    } finally {
      setLauft(false); setStream("");
    }
  }

  function alsNotiz() {
    if (!erg) return;
    const belegteQuellen = erg.quellen.filter((q) => q.verwendet);
    const quellenMd = belegteQuellen.map((q) => `- [${q.nr}] [[${q.titel}]]`).join("\n");
    const inhalt = `# ${erg.frage}\n\n${erg.antwort}\n\n---\n**Quellen:**\n${quellenMd || "—"}\n\n#zweitgehirn`;
    update(neueNotiz(`Frage: ${erg.frage}`.slice(0, 80), "inbox", inhalt).mutator);
    showToast("Als Notiz gespeichert");
  }

  async function nachfragen() {
    const q = nachfrage.trim();
    if (!q || lauft || !erg) return;
    const vk = { frage: erg.frage, antwort: erg.antwort };
    setNachfrage(""); setLauft(true); setStream("");
    try {
      const antwort = await frageAntwort(db, q, (b) => setStream(b), vk, detail);
      setErg(antwort); setVerlauf(merkeFrage(q));
      if (antwort.modus !== "keine-evidenz") setLog(merkeAntwort(q, antwort.antwort, antwort.modus));
    } catch { showToast("Nachfrage fehlgeschlagen"); }
    finally { setLauft(false); setStream(""); }
  }

  function exportMd() {
    if (!erg) return;
    const quellenMd = erg.quellen.filter((qq) => qq.verwendet).map((qq) => `- [${qq.nr}] ${qq.titel}`).join("\n");
    const slug = erg.frage.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "frage";
    ladeHerunter(`zweitgehirn-${slug}.md`, `# ${erg.frage}\n\n${erg.antwort}\n\n## Quellen\n${quellenMd || "—"}\n`, "text/markdown");
    showToast("Als Markdown exportiert");
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧠 RED Zweitgehirn</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Frag deine {notizen.length} Notizen — Antworten NUR aus deinen Quellen, mit Beleg. Tresor/Tagebuch bleiben tabu.
          </div>
          <div style={{ fontSize: 11, opacity: 0.45, marginTop: 2, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span>{stat.gesamt} Notizen · {stat.tags} Tags · {new Set(notizen.map((n) => n.ordner)).size} Ordner · Ø {stat.woerterSchnitt} Wörter{stat.verwaist > 0 ? ` · ${stat.verwaist} unverlinkt` : ""}</span>
            {stat.gesamt > 0 && <button onClick={exportSnapshot} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.7, fontSize: 11 }} title="Wissens-Snapshot als Markdown">📸 Snapshot</button>}
            {stat.gesamt > 0 && <button onClick={exportIndex} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.7, fontSize: 11 }} title="Notiz-Index als Markdown">📚 Index</button>}
          </div>
        </div>

        {/* — Frage-Antwort — */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              value={frage}
              onChange={(e) => setFrage(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") fragen(); }}
              placeholder="Was möchtest du aus deinen Notizen wissen?"
              aria-label="Frage an dein Zweitgehirn"
              style={inputStil}
            />
            <button onClick={() => fragen()} disabled={!frage.trim() || lauft} className="wow-btn" style={btnStil}>
              {lauft ? "…" : "Fragen"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, opacity: 0.5 }}>Antwortlänge:</span>
            {([["kurz", "Kurz"], ["normal", "Normal"], ["ausfuehrlich", "Ausführlich"], ["stichpunkte", "Stichpunkte"]] as const).map(([d, label]) => (
              <button key={d} onClick={() => setDetail(d)} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 11, background: detail === d ? `${AKZENT}22` : undefined, fontWeight: detail === d ? 700 : 400 }}>{label}</button>
            ))}
          </div>

          {!erg && !lauft && (vorschl.length > 0 || verlauf.length > 0 || pins.length > 0) && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
              {pins.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {pins.map((v) => (
                    <span key={v} className="wow-chip" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12 }}>
                      <button onClick={() => fragen(v)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit" }}>📌 {v}</button>
                      <button onClick={() => setPins(togglePin(v))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, opacity: 0.5 }} aria-label="Pin lösen" title="Pin lösen">✕</button>
                    </span>
                  ))}
                </div>
              )}
              {tagesfrage && (
                <button onClick={() => fragen(tagesfrage)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12, background: `${AKZENT}18`, alignSelf: "flex-start" }} title="Frage des Tages">🌅 {tagesfrage}</button>
              )}
              {vorschl.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {vorschl.map((v) => (
                    <button key={v} onClick={() => fragen(v)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>💡 {v}</button>
                  ))}
                  <button onClick={() => fragen(vorschl[Math.floor(Math.random() * vorschl.length)])} className="wow-chip"
                    style={{ cursor: "pointer", fontSize: 12 }} title="Zufällige Frage aus deinen Notizen">🎲 Zufall</button>
                </div>
              )}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {VORLAGEN.map((v) => (
                  <button key={v} onClick={() => { setFrage(v); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, opacity: 0.7 }} title="Vorlage einsetzen und vervollständigen">📝 {v}</button>
                ))}
              </div>
              {verlauf.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {verlauf.map((v) => (
                    <button key={v} onClick={() => fragen(v)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12, opacity: 0.75 }}>🕘 {v}</button>
                  ))}
                  <button onClick={() => { loescheVerlauf(); setVerlauf([]); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, opacity: 0.5 }} aria-label="Verlauf löschen" title="Verlauf löschen">🗑</button>
                </div>
              )}
            </div>
          )}

          {lauft && stream && (
            <div style={{ marginTop: 12, whiteSpace: "pre-wrap", fontSize: 14, opacity: 0.85 }}>{stream}▍</div>
          )}

          {erg && !lauft && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12.5, opacity: 0.55, marginBottom: 8, fontStyle: "italic" }}>❯ {erg.frage}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: `${MODUS_META[erg.modus].farbe}22`, color: MODUS_META[erg.modus].farbe }}>
                  {MODUS_META[erg.modus].label}
                </span>
                {erg.modus !== "keine-evidenz" && <span style={{ fontSize: 10, opacity: 0.4 }}>{erg.antwort.trim().split(/\s+/).filter(Boolean).length} Wörter · {erg.quellen.filter((x) => x.verwendet).length} Quellen</span>}
                {(() => { const v = verlaesslichkeit(erg.modus, erg.quellen.filter((x) => x.verwendet).length); const farbe = v.stufe === "hoch" ? "#22c55e" : v.stufe === "mittel" ? "#eab308" : "#f97316"; return <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: `${farbe}22`, color: farbe }} title="Verlässlichkeit der Antwort">◆ {v.label}</span>; })()}
                {erg.modus !== "keine-evidenz" && (
                  <>
                    <button onClick={() => { navigator.clipboard?.writeText(erg.antwort); showToast("Antwort kopiert"); }} className="wow-chip" style={{ cursor: "pointer" }}>📋 Kopieren</button>
                    {ttsVerfuegbar() && <button onClick={() => sprich(erg.antwort.replace(/\[\d{1,3}\]/g, ""), sprache() === "ku" ? "kurmanci" : "de")} className="wow-chip" style={{ cursor: "pointer" }} title="Antwort vorlesen">🔊 Vorlesen</button>}
                    <button onClick={() => fragen(erg.frage)} className="wow-chip" style={{ cursor: "pointer" }} title="Antwort neu erzeugen">🔄 Neu</button>
                    <button onClick={alsNotiz} className="wow-chip" style={{ cursor: "pointer" }}>📝 Als Notiz</button>
                    <button onClick={exportMd} className="wow-chip" style={{ cursor: "pointer" }}>⤓ .md</button>
                    <button onClick={() => { navigator.clipboard?.writeText(erg.quellen.filter((x) => x.verwendet).map((x) => `[[${x.titel}]]`).join(" ")); showToast("Quellen kopiert"); }} className="wow-chip" style={{ cursor: "pointer" }}>📎 Quellen</button>
                  </>
                )}
                <button onClick={() => setPins(togglePin(erg.frage))} className="wow-chip" style={{ cursor: "pointer", color: pins.includes(erg.frage) ? "#eab308" : undefined }} title="Frage anpinnen">{pins.includes(erg.frage) ? "📌 Gepinnt" : "📍 Anpinnen"}</button>
                <button onClick={() => { setErg(null); setFrage(""); }} className="wow-chip" style={{ cursor: "pointer" }}>✏️ Neue Frage</button>
              </div>
              {erg.hinweis && <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{erg.hinweis}</div>}
              <div style={{ whiteSpace: "pre-wrap", fontSize: 14.5, lineHeight: 1.5 }}>
                {erg.antwort.split(/(\[\d{1,3}\])/g).map((teil, i) =>
                  /^\[\d{1,3}\]$/.test(teil)
                    ? <span key={i} style={{ color: AKZENT, fontWeight: 700 }}>{teil}</span>
                    : teil,
                )}
              </div>

              {erg.quellen.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>QUELLEN</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {erg.quellen.map((q) => (
                      <button key={q.nr} onClick={() => fragen(`Was steht in „${q.titel}"?`)} className="wow-card"
                        style={{ padding: "8px 10px", opacity: q.verwendet ? 1 : 0.55, cursor: "pointer", textAlign: "left", border: "1px solid rgba(255,255,255,0.08)", width: "100%" }}
                        title="Dazu fragen">
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          <span style={{ color: AKZENT }}>[{q.nr}]</span> {q.titel} {q.verwendet && <span style={{ fontSize: 10, color: "var(--red-ink-gut)" }}>✓ zitiert</span>}
                        </div>
                        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{q.beleg}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {erg.modus !== "keine-evidenz" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                  <input value={nachfrage} onChange={(e) => setNachfrage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") nachfragen(); }}
                    placeholder="Nachfragen (nutzt die vorige Antwort als Kontext) …"
                    aria-label="Nachfrage" style={inputStil} />
                  <button onClick={nachfragen} disabled={!nachfrage.trim()} className="wow-btn" style={btnStil}>↪ Nachfragen</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* — Hybrid-Suche — */}
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>🔎 Hybrid-Suche (RRF)</div>
          <input
            ref={sucheRef}
            value={sucheQ}
            onChange={(e) => setSucheQ(e.target.value)}
            placeholder={'Suchen („/") … tag:idee · -tag:alt · ordner:projekte · "Phrase"'}
            aria-label="Notizen durchsuchen"
            style={inputStil}
          />
          {sucheQ.trim() && (
            <button onClick={() => setSuchen(toggleSuche(sucheQ))} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, marginTop: 6, color: suchen.includes(sucheQ.trim()) ? "#eab308" : undefined }} title="Suche speichern">{suchen.includes(sucheQ.trim()) ? "★ gespeichert" : "☆ Suche speichern"}</button>
          )}
          {!sucheQ.trim() && suchen.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
              <span style={{ fontSize: 11, opacity: 0.5 }}>💾 Gespeichert:</span>
              {suchen.map((s) => (
                <span key={s} className="wow-chip" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 11 }}>
                  <button onClick={() => setSucheQ(s)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit" }}>{s}</button>
                  <button onClick={() => setSuchen(toggleSuche(s))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, opacity: 0.5 }} aria-label="Entfernen" title="Entfernen">✕</button>
                </span>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            <button onClick={() => setSucheOrdner("")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5, background: !sucheOrdner ? `${AKZENT}22` : undefined }}>Alle</button>
            {ORDNER.map((o) => (
              <button key={o.id} onClick={() => setSucheOrdner(sucheOrdner === o.id ? "" : o.id)} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 11.5, background: sucheOrdner === o.id ? `${AKZENT}22` : undefined }}>{o.ico} {o.name}</button>
            ))}
            <button onClick={() => setSortDatum((v) => !v)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5, marginLeft: "auto" }} title="Sortierung umschalten">
              ⇅ {sortDatum ? "Neueste" : "Relevanz"}
            </button>
          </div>
          {coTags.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
              <span style={{ fontSize: 11, opacity: 0.5 }}>oft zusammen mit:</span>
              {coTags.map((t) => (
                <button key={t.tag} onClick={() => setSucheQ(`tag:${anfrage.tags[0]} tag:${t.tag}`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>#{t.tag} <span style={{ opacity: 0.5 }}>{t.anzahl}</span></button>
              ))}
            </div>
          )}
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            {!sucheQ.trim() && <div style={{ opacity: 0.6, fontSize: 13 }}>Tippe oben — RED fusioniert Volltext- und Titel-Relevanz per Reciprocal-Rank-Fusion.</div>}
            {!sucheQ.trim() && themen.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4, alignItems: "baseline" }} title="Themen-Wolke — Größe = Häufigkeit">
                {themen.map((t) => (
                  <button key={t.tag} onClick={() => setSucheQ(`tag:${t.tag}`)}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "inherit", fontSize: 10 + t.gewicht * 2.5, opacity: 0.4 + t.gewicht * 0.12, fontWeight: t.gewicht >= 4 ? 700 : 400 }}
                    title={`${t.anzahl} Notizen`}>#{t.tag}</button>
                ))}
              </div>
            )}
            {!sucheQ.trim() && zuletzt.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }}>🕘 ZULETZT BEARBEITET</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {zuletzt.map((n) => (
                    <button key={n.id} onClick={() => fragen(`Was steht in „${n.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} title={`${n.geaendert?.slice(0, 10) ?? ""} · dazu fragen`}>{n.titel}</button>
                  ))}
                </div>
              </div>
            )}
            {!sucheQ.trim() && verwaist.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }} title="Notizen ohne [[Verbindungen]] — verlinke sie, damit sie im Netz auffindbar bleiben">🔗 UNVERLINKT ({stat.verwaist})</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {verwaist.map((n) => (
                    <button key={n.id} onClick={() => fragen(`Was steht in „${n.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12, opacity: 0.75 }} title="Noch ohne Verbindung · dazu fragen">{n.titel}</button>
                  ))}
                </div>
              </div>
            )}
            {!sucheQ.trim() && duenn.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }} title="Themen mit nur einer Notiz — hier lohnt sich Ausbau">🌱 DÜNNE THEMEN</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {duenn.map((t) => (
                    <button key={t} onClick={() => setSucheQ(`tag:${t}`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, opacity: 0.7 }}>#{t}</button>
                  ))}
                </div>
              </div>
            )}
            {!sucheQ.trim() && haeufig.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }}>🔤 HÄUFIGE BEGRIFFE</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {haeufig.map((w) => (
                    <button key={w.wort} onClick={() => setSucheQ(w.wort)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title={`${w.anzahl}×`}>{w.wort}</button>
                  ))}
                </div>
              </div>
            )}
            {!sucheQ.trim() && ordnerVert.length > 1 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }}>📂 ORDNER</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {ordnerVert.map((o) => (
                    <button key={o.ordner} onClick={() => setSucheOrdner(sucheOrdner === o.ordner ? "" : o.ordner)} className="wow-chip"
                      style={{ cursor: "pointer", fontSize: 11, background: sucheOrdner === o.ordner ? `${AKZENT}22` : undefined }}>{ORDNER.find((x) => x.id === o.ordner)?.ico ?? "📁"} {ORDNER.find((x) => x.id === o.ordner)?.name ?? o.ordner} <span style={{ opacity: 0.5 }}>{o.anzahl}</span></button>
                  ))}
                </div>
              </div>
            )}
            {!sucheQ.trim() && zeitachse.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.5, marginBottom: 4 }}>📅 ZEITACHSE</div>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 40 }}>
                  {[...zeitachse].reverse().map((m) => {
                    const max = Math.max(...zeitachse.map((x) => x.anzahl), 1);
                    return (
                      <div key={m.monat} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }} title={`${m.monat}: ${m.anzahl} Notizen`}>
                        <div style={{ width: 14, height: `${Math.max(3, (m.anzahl / max) * 30)}px`, background: AKZENT, opacity: 0.7, borderRadius: 2 }} />
                        <span style={{ fontSize: 8, opacity: 0.4 }}>{m.monat.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {!sucheQ.trim() && log.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.5 }}>📜 BEANTWORTET</span>
                  <button onClick={() => { loescheAntwortLog(); setLog([]); }} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.4, fontSize: 11 }} aria-label="Log löschen" title="Log löschen">🗑</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {log.slice(0, 5).map((e, i) => (
                    <button key={i} onClick={() => fragen(e.frage)} className="wow-card" style={{ padding: "6px 9px", textAlign: "left", cursor: "pointer", border: "1px solid rgba(255,255,255,0.06)" }} title="Nochmal fragen">
                      <div style={{ fontSize: 12.5, fontWeight: 600 }}>{e.frage}</div>
                      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 1 }}>{e.auszug}…</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {sucheQ.trim() && treffer.length === 0 && <div role="status" style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer für „{sucheQ}".</div>}
            {sucheQ.trim() && treffer.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span role="status" style={{ opacity: 0.5, fontSize: 11 }}>{treffer.length} Treffer{sucheOrdner ? ` in ${ORDNER.find((o) => o.id === sucheOrdner)?.name}` : ""}</span>
                <button onClick={exportTreffer} className="wow-chip" style={{ cursor: "pointer", fontSize: 10.5, marginLeft: "auto" }} title="Treffer als Markdown">⤓ .md</button>
              </div>
            )}
            {treffer.map((t) => (
              <div key={t.notiz.id} className="wow-card" style={{ padding: "8px 10px" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }} title={notizVorschau(t.notiz.inhalt, 4)}>{t.notiz.titel}
                      <span style={{ fontSize: 10, opacity: 0.4, fontWeight: 400, marginLeft: 6 }}>{ORDNER.find((o) => o.id === t.notiz.ordner)?.ico} {t.notiz.geaendert?.slice(0, 10)} · ⏱ {leseZeit(t.notiz.inhalt)} min</span>
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{hebeHervor(t.beleg, suchBegriffe)}</div>
                    {zusammen[t.notiz.id] && <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4, padding: "6px 8px", borderRadius: 6, background: `${AKZENT}12` }}>📄 {zusammen[t.notiz.id]}</div>}
                  </div>
                  <button onClick={() => setZusammen((z) => z[t.notiz.id] ? (() => { const n = { ...z }; delete n[t.notiz.id]; return n; })() : { ...z, [t.notiz.id]: zusammenfassung(t.notiz.inhalt, 3) })}
                    className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} aria-label="Kurz zusammenfassen" title="Kurz zusammenfassen">📄</button>
                  <button onClick={() => setAehnlich((a) => a === t.notiz.id ? null : t.notiz.id)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, background: aehnlich === t.notiz.id ? `${AKZENT}22` : undefined }} aria-label="Ähnliche Notizen" title="Ähnliche Notizen">🔍</button>
                  <button onClick={() => fragen(`Was steht in „${t.notiz.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} aria-label="Dazu fragen" title="Dazu fragen">❓</button>
                </div>
                {aehnlich === t.notiz.id && (() => {
                  const sim = findeAehnliche(t.notiz, notizen, 4);
                  return (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.5, marginBottom: 4 }}>🔍 ÄHNLICH</div>
                      {sim.length === 0 ? <div style={{ fontSize: 12, opacity: 0.5 }}>Keine ähnlichen Notizen.</div> : (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {sim.map((s) => (
                            <button key={s.notiz.id} onClick={() => setSucheQ(s.notiz.titel)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5 }} title={`${Math.round(s.score * 100)}% Überschneidung`}>{s.notiz.titel} <span style={{ opacity: 0.5 }}>{Math.round(s.score * 100)}%</span></button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
          {verwandt.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>🔗 VERWANDT (über [[Links]])</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {verwandt.map((n) => (
                  <button key={n.id} onClick={() => fragen(`Was steht in „${n.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} title="Dazu fragen">{n.titel}</button>
                ))}
              </div>
            </div>
          )}
          {onNavigate && (
            <button onClick={() => onNavigate("notizen")} className="wow-chip" style={{ cursor: "pointer", marginTop: 10 }}>📝 Zu den Notizen</button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Hebt Suchbegriffe im Text hervor (mehrere Begriffe, case-insensitiv). */
function hebeHervor(text: string, begriffe: string[]): React.ReactNode {
  const gute = begriffe.filter((b) => b.length > 1).map(regexEscape);
  if (!gute.length) return text;
  const teile = text.split(new RegExp(`(${gute.join("|")})`, "gi"));
  return teile.map((teil, i) =>
    gute.some((g) => new RegExp(`^${g}$`, "i").test(teil))
      ? <mark key={i} style={{ background: `${AKZENT}44`, color: "inherit", borderRadius: 2 }}>{teil}</mark>
      : teil,
  );
}

const inputStil: React.CSSProperties = {
  flex: "1 1 220px", minWidth: 0, fontSize: 14, padding: "9px 12px", borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit", width: "100%",
};
const btnStil: React.CSSProperties = {
  fontSize: 14, padding: "9px 18px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(255,255,255,0.08)", color: "inherit", cursor: "pointer",
};
