import { useEffect, useMemo, useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  ladeSprachen, ladePaket, ladeGrammatik, ladeTexte, ladeKonjugationen, ladeThemen, sucheWoerter,
  type SprachInfo, type PaketAsset, type PaketWort, type Grammatik, type LeseText, type Konjugation, type Thema,
} from "./services/SprachpaketeService";
import { ladeCsvHerunter } from "../../../utils/portabel";
import { merkListe, toggleMerk, baueQuiz, wortDesTages, sortiere, cefrVerteilung, zufallWort, bestWert, setzeBestWert, gelerntSet, type QuizFrage, type QuizRichtung } from "./services/LernwerkzeugService";
import { wortschatzInfo, baueSitzungBericht } from "./services/WortschatzAnalyse";
import { sprich, sprichAbsaetze, ttsVerfuegbar } from "../lexis/services/AudioService";
import { KartenModus } from "./components/KartenModus";
import { VerbenPanel, ThemenPanel } from "./components/InhaltPanels";
import { AbdeckungPanel } from "./components/AbdeckungPanel";
import { SprachSpiele } from "./components/SprachSpiele";
import { EigeneWoerter } from "./components/EigeneWoerter";

/* ============================================================
 * 🌍 RED Sprach-Pakete — Wörterbuch, Grammatik & Lesetexte in 9 Sprachen.
 * Inhalte aus PolyWorld (lerning-), als statische Assets geladen (nie localStorage).
 * Ergänzt RED Lexis (Kurmancî-Kern bleibt unberührt) um mehrsprachige Inhalte.
 * ============================================================ */

const AKZENT = "#e0404d";
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
type Unter = "woerter" | "karten" | "quiz" | "spiele" | "eigene" | "themen" | "grammatik" | "verben" | "texte" | "stats";

export function RedSprachpakete({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const [sprachen, setSprachen] = useState<SprachInfo[]>([]);
  const [code, setCode] = useState<string>("");
  const [paket, setPaket] = useState<PaketAsset | null>(null);
  const [ladend, setLadend] = useState(true);
  const [unter, setUnter] = useState<Unter>("woerter");

  const [q, setQ] = useState("");
  const [cefr, setCefr] = useState("");
  const [pos, setPos] = useState("");
  const [grammatik, setGrammatik] = useState<Grammatik[]>([]);
  const [texte, setTexte] = useState<LeseText[]>([]);
  const [konjugationen, setKonjugationen] = useState<Konjugation[]>([]);
  const [themen, setThemen] = useState<Thema[]>([]);
  const [offenerText, setOffenerText] = useState<string | null>(null);

  const [merk, setMerk] = useState<string[]>([]);
  const [nurGemerkt, setNurGemerkt] = useState(false);
  const [zufall, setZufall] = useState<PaketWort | null>(null);
  const [langsam, setLangsam] = useState(false);
  const sprechen = (t: string) => sprich(t, code, langsam ? 0.7 : 1);
  const [sortModus, setSortModus] = useState<"alpha" | "cefr">("cefr");
  const [quiz, setQuiz] = useState<QuizFrage[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [qGewaehlt, setQGewaehlt] = useState<number | null>(null);
  const [qScore, setQScore] = useState(0);
  const [qAntworten, setQAntworten] = useState<{ frage: string; loesung: string; richtig: boolean }[]>([]);
  const [quizRichtung, setQuizRichtung] = useState<QuizRichtung>("fremdZuDe");
  const [themaWoerter, setThemaWoerter] = useState<PaketWort[] | null>(null);

  useEffect(() => {
    ladeSprachen().then((s) => {
      setSprachen(s);
      setCode((c) => c || s.find((x) => x.code === "ku-kmr")?.code || s[0]?.code || "");
      setLadend(false);
    });
    ladeGrammatik().then(setGrammatik);
    ladeTexte().then(setTexte);
    ladeKonjugationen().then(setKonjugationen);
    ladeThemen().then(setThemen);
  }, []);

  useEffect(() => {
    if (!code) return;
    setPaket(null);
    setMerk(merkListe(code));
    setQuiz([]); setQIdx(0); setQGewaehlt(null); setQScore(0); setQAntworten([]);
    setThemaWoerter(null);
    let aktiv = true; // Stale-Guard: verspätetes Paket einer alten Sprache nicht übernehmen
    ladePaket(code).then((p) => { if (aktiv) setPaket(p); });
    return () => { aktiv = false; };
  }, [code]);

  const treffer = useMemo(() => {
    if (!paket) return [];
    let gefiltert = nurGemerkt ? paket.eintraege.filter((e) => merk.includes(e.w)) : paket.eintraege;
    if (pos) gefiltert = gefiltert.filter((e) => e.pos === pos);
    return sucheWoerter(sortiere(gefiltert, sortModus), q, cefr);
  }, [paket, q, cefr, pos, nurGemerkt, merk, sortModus]);

  const wdt = useMemo(() => (paket ? wortDesTages(paket.eintraege) : null), [paket]);
  const verteilung = useMemo(() => (paket ? cefrVerteilung(paket.eintraege) : null), [paket]);
  const info = useMemo(() => (paket ? wortschatzInfo(paket.eintraege) : null), [paket]);
  const merkLower = useMemo(() => new Set(merk.map((m) => m.toLowerCase())), [merk]);

  // Quiz-Bestwert am Ende sichern.
  useEffect(() => {
    if (quiz.length && qIdx >= quiz.length && code) setzeBestWert(code, qScore);
  }, [qIdx, quiz.length, qScore, code]);
  const wortIndex = useMemo(() => {
    const m = new Map<string, PaketWort>();
    if (paket) for (const e of paket.eintraege) { const k = e.w.toLowerCase(); if (!m.has(k)) m.set(k, e); }
    return m;
  }, [paket]);

  function leseWort(tok: string) {
    const clean = tok.replace(/[.,!?;:„""»«()\d]/g, "").toLowerCase().trim();
    if (!clean) return;
    const e = wortIndex.get(clean);
    showToast(e ? `${clean} → ${e.ue.join(", ")}` : `„${clean}" nicht im Wörterbuch`);
  }

  function exportiereFavoriten() {
    if (!paket) return;
    const eintr = paket.eintraege.filter((e) => merk.includes(e.w));
    if (!eintr.length) { showToast("Keine gemerkten Wörter"); return; }
    ladeCsvHerunter(`favoriten-${code}.csv`, ["Wort", "Bedeutung", "CEFR", "Wortart"],
      eintr.map((e) => [e.w, e.ue.join("; "), e.cefr ?? "", e.pos ?? ""]));
    showToast(`${eintr.length} Wörter exportiert`);
  }

  function umschaltenMerk(lemma: string) { setMerk(toggleMerk(code, lemma)); }
  function merkeAlle() {
    const neu = treffer.filter((e) => !merk.includes(e.w)).map((e) => e.w);
    if (!neu.length) { showToast("Alles schon gemerkt"); return; }
    let list = merk;
    for (const w of neu) list = toggleMerk(code, w);
    setMerk(list);
    showToast(`${neu.length} gemerkt`);
  }

  function starteQuiz() {
    if (!paket) return;
    setThemaWoerter(null);
    const basis = merk.length >= 4 ? paket.eintraege.filter((e) => merk.includes(e.w)) : paket.eintraege;
    setQuiz(baueQuiz(basis, 10, quizRichtung)); setQIdx(0); setQGewaehlt(null); setQScore(0); setQAntworten([]);
  }
  function starteThemaQuiz(w: PaketWort[]) {
    setThemaWoerter(w);
    setQuiz(baueQuiz(w, Math.min(10, w.length), quizRichtung)); setQIdx(0); setQGewaehlt(null); setQScore(0); setQAntworten([]);
    setUnter("quiz");
  }
  function starteThemaKarten(w: PaketWort[]) { setThemaWoerter(w); setUnter("karten"); }

  // Tastatur im Quiz: 1–4 wählt eine Option, Enter/→ geht weiter.
  useEffect(() => {
    if (unter !== "quiz" || !quiz.length || qIdx >= quiz.length) return;
    function onKey(e: KeyboardEvent) {
      const f = quiz[qIdx];
      if (qGewaehlt == null && e.key >= "1" && e.key <= "4") {
        const i = Number(e.key) - 1;
        if (i < f.optionen.length) {
          const richtig = i === f.richtig;
          setQGewaehlt(i);
          if (richtig) setQScore((s) => s + 1);
          setQAntworten((a) => [...a, { frage: f.prompt, loesung: f.optionen[f.richtig], richtig }]);
        }
      } else if (qGewaehlt != null && (e.key === "Enter" || e.key === "ArrowRight")) {
        setQGewaehlt(null); setQIdx((x) => x + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unter, quiz, qIdx, qGewaehlt]);
  function quizAntwort(i: number) {
    if (qGewaehlt != null) return;
    const f = quiz[qIdx];
    const richtig = i === f.richtig;
    setQGewaehlt(i);
    if (richtig) setQScore((s) => s + 1);
    setQAntworten((a) => [...a, { frage: f.prompt, loesung: f.optionen[f.richtig], richtig }]);
  }
  function quizWeiter() { setQGewaehlt(null); setQIdx((i) => i + 1); }
  const [gramSuche, setGramSuche] = useState("");
  const gramFuer = useMemo(() => {
    const alle = grammatik.filter((g) => g.sprache === code);
    const q2 = gramSuche.trim().toLowerCase();
    return q2 ? alle.filter((g) => (g.titel + " " + g.kategorie).toLowerCase().includes(q2)) : alle;
  }, [grammatik, code, gramSuche]);
  const texteFuer = useMemo(() => texte.filter((t) => t.sprache === code), [texte, code]);
  const konjFuer = useMemo(() => konjugationen.filter((k) => k.sprache === code), [konjugationen, code]);
  const themenFuer = useMemo(() => themen.filter((t) => (t.woerter[code]?.length ?? 0) > 0), [themen, code]);

  if (ladend) return <div style={{ padding: 24, opacity: 0.7 }}>Lade Sprach-Pakete …</div>;
  if (!sprachen.length) return (
    <div style={{ padding: 24, opacity: 0.75 }}>
      Sprach-Pakete nicht gefunden. Erzeuge sie mit <code>node tools/lexikon/polyworld-etl.mjs</code> und baue neu.
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌍 Sprach-Pakete</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wörterbuch, Grammatik & Lesetexte in 9 Sprachen — Inhalte aus PolyWorld, deutsch übersetzt.
          </div>
        </div>

        {/* Sprachwahl */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {sprachen.map((s) => (
            <button key={s.code} onClick={() => { setCode(s.code); setOffenerText(null); }} className="wow-chip" aria-pressed={code === s.code}
              style={{ cursor: "pointer", background: code === s.code ? `${AKZENT}33` : undefined, fontWeight: code === s.code ? 700 : 400 }}>
              {s.name} <span style={{ opacity: 0.55, fontSize: 11 }}>{s.anzahl}</span>
            </button>
          ))}
        </div>

        {/* Unter-Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
          {([["woerter", "📖 Wörterbuch"], ["karten", "🃏 Karten"], ["quiz", "🎯 Quiz"], ["spiele", "🎮 Üben"], ["eigene", "➕ Eigene"], ["themen", `🗂 Themen (${themenFuer.length})`], ["grammatik", `🧩 Grammatik (${gramFuer.length})`], ["verben", `🔤 Verben (${konjFuer.length})`], ["texte", `📚 Texte (${texteFuer.length})`], ["stats", "📊 Statistik"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => { setThemaWoerter(null); setUnter(id as Unter); }} className="wow-chip" aria-pressed={unter === id}
              style={{ cursor: "pointer", background: unter === id ? `${AKZENT}22` : undefined, fontWeight: unter === id ? 700 : 400 }}>
              {label}
            </button>
          ))}
          {ttsVerfuegbar() && (
            <button onClick={() => setLangsam((v) => !v)} className="wow-chip" title="Aussprache-Tempo" aria-pressed={langsam}
              style={{ cursor: "pointer", marginLeft: "auto", background: langsam ? `${AKZENT}22` : undefined }}>{langsam ? "🐢 langsam" : "🐇 normal"}</button>
          )}
        </div>

        {/* Wörterbuch */}
        {unter === "woerter" && (
          <div className="wow-card" style={{ padding: 16 }}>
            {(zufall ?? wdt) && !q && !nurGemerkt && (() => {
              const zeig = zufall ?? wdt!;
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", marginBottom: 10, borderRadius: 10, background: `${AKZENT}14`, border: `1px solid ${AKZENT}33` }}>
                  <span style={{ fontSize: 18 }}>{zufall ? "🎲" : "📅"}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, opacity: 0.6, textTransform: "uppercase", letterSpacing: 0.5 }}>{zufall ? "Zufalls-Wort" : "Wort des Tages"}</div>
                    <div style={{ fontSize: 14 }}><b>{zeig.w}</b> — {zeig.ue.join(", ")}{zeig.cefr ? ` · ${zeig.cefr}` : ""}</div>
                  </div>
                  <button onClick={() => setZufall(zufallWort(paket?.eintraege ?? []))} style={miniBtn} aria-label="Zufallswort" title="Zufalls-Wort">🎲</button>
                  {ttsVerfuegbar() && <button onClick={() => sprechen(zeig.w)} style={miniBtn} aria-label="vorlesen" title="vorlesen">🔊</button>}
                  <button onClick={() => umschaltenMerk(zeig.w)} style={{ ...miniBtn, color: merk.includes(zeig.w) ? "#eab308" : undefined }} aria-label="Merken" title="Merken">{merk.includes(zeig.w) ? "★" : "☆"}</button>
                </div>
              );
            })()}
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wort oder deutsche Bedeutung suchen …"
              aria-label="Wörterbuch durchsuchen" style={inputStil} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
              <button onClick={() => setCefr("")} className="wow-chip" aria-pressed={!cefr} style={{ cursor: "pointer", background: !cefr ? `${AKZENT}22` : undefined }}>Alle</button>
              {CEFR.map((c) => (
                <button key={c} onClick={() => setCefr(cefr === c ? "" : c)} className="wow-chip" aria-pressed={cefr === c}
                  style={{ cursor: "pointer", background: cefr === c ? `${AKZENT}22` : undefined }}>{c}</button>
              ))}
              <button onClick={() => setSortModus((m) => (m === "cefr" ? "alpha" : "cefr"))} className="wow-chip"
                style={{ cursor: "pointer", marginLeft: "auto" }} title="Sortierung">
                ⇅ {sortModus === "cefr" ? "CEFR" : "A–Z"}
              </button>
              <button onClick={() => setNurGemerkt((v) => !v)} className="wow-chip" aria-pressed={nurGemerkt}
                style={{ cursor: "pointer", background: nurGemerkt ? "#eab30833" : undefined, color: nurGemerkt ? "#eab308" : undefined }}>
                ★ Gemerkt ({merk.length})
              </button>
              {merk.length > 0 && (
                <button onClick={exportiereFavoriten} className="wow-chip" style={{ cursor: "pointer" }} title="Gemerkte Wörter als CSV">⤓ CSV</button>
              )}
              {(q || cefr || pos) && treffer.length > 0 && treffer.length <= 50 && (
                <button onClick={merkeAlle} className="wow-chip" style={{ cursor: "pointer" }} title="Alle sichtbaren merken">★ alle</button>
              )}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontSize: 11, opacity: 0.5, alignSelf: "center" }}>Wortart:</span>
              {[["", "Alle"], ["noun", "Nomen"], ["verb", "Verb"], ["adj", "Adjektiv"], ["adv", "Adverb"]].map(([p, label]) => (
                <button key={p} onClick={() => setPos(pos === p ? "" : p)} className="wow-chip" aria-pressed={pos === p || (!pos && p === "")}
                  style={{ cursor: "pointer", fontSize: 11, background: pos === p || (!pos && p === "") ? `${AKZENT}22` : undefined }}>{label}</button>
              ))}
            </div>
            {!paket && <div style={{ opacity: 0.6 }}>Lade Wörterbuch …</div>}
            {paket && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 11, opacity: 0.45 }}>{treffer.length}{q || cefr || pos || nurGemerkt ? ` von ${paket.eintraege.length}` : ""} Wörter</div>
                {treffer.length === 0 && (
                  <div style={{ opacity: 0.7, fontSize: 13, padding: "4px 0", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    {q || cefr || pos || nurGemerkt ? (
                      <>
                        <span>Kein Treffer.</span>
                        <button onClick={() => { setQ(""); setCefr(""); setPos(""); setNurGemerkt(false); }} className="wow-chip"
                          style={{ cursor: "pointer", fontSize: 12 }}>↺ Filter zurücksetzen</button>
                      </>
                    ) : <span>Kein Wort in diesem Paket.</span>}
                  </div>
                )}
                {treffer.map((e, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 8px", borderRadius: 8, background: i % 2 ? "transparent" : "rgba(255,255,255,0.03)" }}>
                    <div style={{ fontWeight: 600, minWidth: 90 }}>{markiere(e.w, q, AKZENT)}{e.cefr && <span style={{ fontSize: 10, opacity: 0.5, marginLeft: 6 }}>{e.cefr}</span>}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5 }}>{markiere(e.ue.join(", "), q, AKZENT)} {e.pos && <span style={{ fontSize: 10, opacity: 0.45 }}>· {e.pos}</span>}{e.ipa && <span style={{ fontSize: 11, opacity: 0.5, marginLeft: 6 }}>/{e.ipa.replace(/^\/|\/$/g, "")}/</span>}</div>
                      {e.bsp?.t && (
                        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>
                          „{e.bsp.t}"{e.bsp.ue && ` — ${e.bsp.ue}`}
                          {ttsVerfuegbar() && <button onClick={() => sprechen(e.bsp!.t)} style={{ ...miniBtn, fontSize: 11, marginLeft: 4 }} aria-label="Satz vorlesen" title="Satz vorlesen">🔊</button>}
                        </div>
                      )}
                    </div>
                    {ttsVerfuegbar() && (
                      <button onClick={() => sprechen(e.w)} aria-label={`${e.w} vorlesen`} title="Aussprache"
                        style={miniBtn}>🔊</button>
                    )}
                    <button onClick={() => umschaltenMerk(e.w)} aria-label={merk.includes(e.w) ? "Aus Merkliste" : "Merken"} title="Merken"
                      style={{ ...miniBtn, color: merk.includes(e.w) ? "#eab308" : undefined }}>{merk.includes(e.w) ? "★" : "☆"}</button>
                    <button onClick={() => { navigator.clipboard?.writeText(`${e.w} — ${e.ue.join(", ")}`); showToast("Kopiert"); }}
                      aria-label="Kopieren" title="Kopieren" style={miniBtn}>📋</button>
                  </div>
                ))}
                {treffer.length >= 200 && <div style={{ opacity: 0.5, fontSize: 12, marginTop: 6 }}>… erste 200 — Suche eingrenzen.</div>}
              </div>
            )}
          </div>
        )}

        {unter === "spiele" && paket && <SprachSpiele woerter={paket.eintraege} code={code} akzent={AKZENT} />}
        {unter === "eigene" && <EigeneWoerter code={code} akzent={AKZENT} />}
        {unter === "karten" && paket && (
          <KartenModus woerter={themaWoerter ?? (merk.length >= 4 ? paket.eintraege.filter((e) => merk.includes(e.w)) : paket.eintraege)} code={code} akzent={AKZENT} />
        )}
        {unter === "quiz" && (
          <div className="wow-card" style={{ padding: 16 }}>
            {quiz.length === 0 && (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13.5, opacity: 0.75, marginBottom: 12 }}>
                  Multiple-Choice: Fremdwort → richtige deutsche Bedeutung.
                  {merk.length >= 4 ? ` Aus deinen ${merk.length} gemerkten Wörtern.` : " Aus dem ganzen Wortschatz (merke ≥4 Wörter für ein gezieltes Quiz)."}
                </div>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 12 }}>
                  {([["fremdZuDe", "Fremd → Deutsch"], ["deZuFremd", "Deutsch → Fremd"]] as const).map(([r, label]) => (
                    <button key={r} onClick={() => setQuizRichtung(r)} className="wow-chip" aria-pressed={quizRichtung === r}
                      style={{ cursor: "pointer", background: quizRichtung === r ? `${AKZENT}22` : undefined, fontWeight: quizRichtung === r ? 700 : 400 }}>{label}</button>
                  ))}
                </div>
                {bestWert(code) > 0 && <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>🏅 Bestwert: {bestWert(code)}</div>}
                <button onClick={starteQuiz} className="wow-btn" style={{ fontSize: 14, padding: "9px 20px" }} data-e2e="quiz-start">🎯 Quiz starten</button>
              </div>
            )}
            {quiz.length > 0 && qIdx < quiz.length && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 4 }}>
                  <span>Frage {qIdx + 1} / {quiz.length}</span><span>Punkte: {qScore}</span>
                </div>
                <div role="progressbar" aria-valuenow={Math.round((qIdx / quiz.length) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Quiz-Fortschritt" style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: 10 }}>
                  <div style={{ width: `${(qIdx / quiz.length) * 100}%`, height: "100%", background: AKZENT }} />
                </div>
                <div style={{ textAlign: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 30, fontWeight: 800 }}>{quiz[qIdx].prompt}</span>
                  {quiz[qIdx].sprich && ttsVerfuegbar() && <button onClick={() => sprechen(quiz[qIdx].sprich!)} style={{ ...miniBtn, fontSize: 18, marginLeft: 8 }} aria-label="vorlesen" title="vorlesen">🔊</button>}
                </div>
                <div style={{ fontSize: 12, opacity: 0.55, textAlign: "center", marginBottom: 14 }}>{quizRichtung === "fremdZuDe" ? "Was bedeutet das?" : "Wie heißt das?"}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {quiz[qIdx].optionen.map((opt, oi) => {
                    const richtig = oi === quiz[qIdx].richtig;
                    const zeigen = qGewaehlt != null;
                    const bg = zeigen ? (richtig ? "#22c55e33" : oi === qGewaehlt ? "#ef444433" : undefined) : undefined;
                    return (
                      <button key={oi} onClick={() => quizAntwort(oi)} disabled={zeigen} className="wow-card"
                        data-e2e={`quiz-opt-${oi}`}
                        style={{ padding: "10px 14px", textAlign: "left", cursor: zeigen ? "default" : "pointer", background: bg, border: "1px solid rgba(255,255,255,0.1)" }}>
                        {opt} {zeigen && richtig && "✓"} {zeigen && oi === qGewaehlt && !richtig && "✗"}
                      </button>
                    );
                  })}
                </div>
                {qGewaehlt != null && (
                  <button onClick={quizWeiter} className="wow-btn" style={{ fontSize: 13, padding: "8px 18px", marginTop: 14 }} data-e2e="quiz-weiter">
                    {qIdx + 1 < quiz.length ? "Weiter →" : "Ergebnis"}
                  </button>
                )}
              </div>
            )}
            {quiz.length > 0 && qIdx >= quiz.length && (() => {
              const bericht = baueSitzungBericht(qAntworten.map((a) => ({ wort: a.frage, richtig: a.richtig })));
              const fehler = qAntworten.filter((a) => !a.richtig);
              return (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 40, marginBottom: 6 }}>{bericht.emoji}</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{qScore} / {quiz.length} richtig</div>
                  <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 3 }}>{bericht.note} · {bericht.prozent}%</div>
                  {fehler.length > 0 && (
                    <div style={{ marginTop: 14, textAlign: "left", background: `${AKZENT}10`, border: `1px solid ${AKZENT}2b`, borderRadius: 10, padding: "10px 12px" }} data-e2e="quiz-fehler">
                      <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, marginBottom: 6 }}>Diese Wörter nochmal ({fehler.length})</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {fehler.map((a, fi) => {
                          const lemma = quizRichtung === "fremdZuDe" ? a.frage : a.loesung;
                          return (
                            <div key={fi} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                              <b style={{ minWidth: 90 }}>{a.frage}</b>
                              <span style={{ flex: 1, minWidth: 0, opacity: 0.8 }}>{a.loesung}</span>
                              <button onClick={() => umschaltenMerk(lemma)} aria-label={merk.includes(lemma) ? "Aus Merkliste" : "Merken"} title="Merken"
                                style={{ ...miniBtn, color: merk.includes(lemma) ? "#eab308" : undefined }}>{merk.includes(lemma) ? "★" : "☆"}</button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <button onClick={starteQuiz} className="wow-btn" style={{ fontSize: 14, padding: "9px 20px", marginTop: 14 }}>↻ Nochmal</button>
                </div>
              );
            })()}
          </div>
        )}

        {/* Grammatik */}
        {unter === "grammatik" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {grammatik.filter((g) => g.sprache === code).length > 3 && (
              <input value={gramSuche} onChange={(e) => setGramSuche(e.target.value)} placeholder="Grammatik-Themen filtern …"
                aria-label="Grammatik filtern" style={inputStil} />
            )}
            {gramFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>{gramSuche ? "Kein Thema passt." : "Keine Grammatik für diese Sprache."}</div>}
            {gramFuer.map((g) => (
              <div key={g.id} className="wow-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{g.titel} <span style={{ fontSize: 11, opacity: 0.5 }}>{g.cefr}</span>{g.kategorie && <span style={{ fontSize: 10, opacity: 0.4, marginLeft: 6 }}>· {g.kategorie}</span>}</div>
                <div style={{ fontSize: 13.5, opacity: 0.85, whiteSpace: "pre-wrap" }}>{g.md}</div>
                {g.tabellen.map((tab, ti) => (
                  <div key={ti} style={{ overflowX: "auto", marginTop: 10 }}>
                    {tab.title && <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.7, marginBottom: 4 }}>{tab.title}</div>}
                    <table style={{ fontSize: 12.5, borderCollapse: "collapse", width: "100%" }}>
                      <thead><tr>{tab.header.map((h, hi) => <th key={hi} scope="col" style={thStil}>{h}</th>)}</tr></thead>
                      <tbody>{tab.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci} style={tdStil}>{c}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                ))}
                {g.ausnahmen.length > 0 && (
                  <ul style={{ fontSize: 12, opacity: 0.7, marginTop: 8, paddingLeft: 18 }}>
                    {g.ausnahmen.map((a, ai) => <li key={ai}>{a}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Themen & Verben (ausgelagert nach InhaltPanels) */}
        {unter === "themen" && <ThemenPanel themenFuer={themenFuer} code={code} sprechen={sprechen} merk={merk} umschaltenMerk={umschaltenMerk} onQuiz={starteThemaQuiz} onKarten={starteThemaKarten} />}
        {unter === "verben" && <VerbenPanel konjFuer={konjFuer} sprechen={sprechen} />}

        {/* Texte */}
        {unter === "texte" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {texteFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Lesetexte für diese Sprache.</div>}
            {texteFuer.map((t) => (
              <div key={t.id} className="wow-card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button onClick={() => setOffenerText(offenerText === t.id ? null : t.id)}
                    style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700, fontSize: 15, padding: 0, textAlign: "left", flex: 1 }}>
                    {offenerText === t.id ? "▾" : "▸"} {t.titel} <span style={{ fontSize: 11, opacity: 0.5 }}>{t.cefr} · {t.genre}</span>
                  </button>
                  {offenerText === t.id && ttsVerfuegbar() && (
                    <button onClick={() => sprichAbsaetze(t.saetze.map((s) => s.text), code)} style={miniBtn} aria-label="Text vorlesen" title="Ganzen Text vorlesen">🔊</button>
                  )}
                </div>
                {offenerText === t.id && (
                  <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ fontSize: 11, opacity: 0.5 }}>Tippe ein Wort für die Bedeutung.</div>
                    {t.saetze.map((s, si) => (
                      <div key={si}>
                        <div style={{ fontSize: 14 }}>
                          {s.text.split(/(\s+)/).map((tok, ti) => {
                            if (!/\S/.test(tok)) return tok;
                            const gemerkt = merkLower.has(tok.replace(/[.,!?;:„""»«()\d]/g, "").toLowerCase());
                            return <button key={ti} onClick={() => leseWort(tok)} style={{ ...wortBtn, color: gemerkt ? "#eab308" : undefined, fontWeight: gemerkt ? 700 : undefined }}>{tok}</button>;
                          })}
                        </div>
                        <div style={{ fontSize: 12.5, opacity: 0.6 }}>{s.translation}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Statistik */}
        {unter === "stats" && paket && verteilung && (
          <div className="wow-card" style={{ padding: 16 }}>
            <AbdeckungPanel gesamt={paket.eintraege.length} code={code} akzent={AKZENT} woerter={paket.eintraege} alleCodes={sprachen.map((sp) => sp.code)} />
            {info && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, opacity: 0.75, marginBottom: 14 }} data-e2e="wortschatz-info">
                <span>📖 {info.gesamt} Wörter</span>
                <span>💬 {info.mitBeispiel} mit Beispiel</span>
                {info.mitIpa > 0 && <span>🔉 {info.mitIpa} mit Lautschrift</span>}
                <span>🏷 {info.mitCefr} mit Niveau</span>
                <span>📏 Ø {info.durchschnittsLaenge} Zeichen</span>
                {info.laengstesWort && <span title="längstes Wort">🔤 {info.laengstesWort}</span>}
              </div>
            )}
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>CEFR-Verteilung · {paket.meta.name} ({paket.eintraege.length} Wörter)</div>
            {["A1", "A2", "B1", "B2", "C1", "C2", "?"].map((st) => {
              const max = Math.max(...Object.values(verteilung), 1);
              return (
                <div key={st} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ width: 24, fontSize: 12, opacity: 0.7 }}>{st}</span>
                  <div style={{ flex: 1, height: 14, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${(verteilung[st] / max) * 100}%`, height: "100%", background: AKZENT, opacity: 0.7 }} />
                  </div>
                  <span style={{ width: 44, fontSize: 11, textAlign: "right", opacity: 0.7 }}>{verteilung[st]}</span>
                </div>
              );
            })}
            <div style={{ fontSize: 13, fontWeight: 700, margin: "16px 0 8px" }}>Fortschritt je Sprache</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, opacity: 0.5, padding: "0 0 4px" }}>
              <span>Sprache</span><span style={{ display: "flex", gap: 16 }}><span>★ gemerkt</span><span>✓ gelernt</span><span>🏅 Best</span></span>
            </div>
            {(() => {
              const zeilen = sprachen.map((sp) => ({ sp, m: merkListe(sp.code).length, g: gelerntSet(sp.code).size, b: bestWert(sp.code) })).filter((z) => z.m || z.g || z.b);
              return zeilen.length === 0
                ? <div style={{ opacity: 0.6, fontSize: 13 }}>Noch kein Fortschritt — merke Wörter (★), übe Karten (✓) oder mach ein Quiz (🏅).</div>
                : zeilen.map((z) => (
                    <div key={z.sp.code} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "2px 0" }}>
                      <span>{z.sp.name}</span>
                      <span style={{ display: "flex", gap: 16 }}><b style={{ width: 24, textAlign: "right" }}>{z.m}</b><b style={{ width: 24, textAlign: "right" }}>{z.g}</b><b style={{ width: 24, textAlign: "right" }}>{z.b}</b></span>
                    </div>
                  ));
            })()}
          </div>
        )}

        {onNavigate && (
          <button onClick={() => onNavigate("lexis")} className="wow-chip" style={{ cursor: "pointer", marginTop: 14 }}>🗣 Zu RED Lexis (Kurmancî-Training)</button>
        )}
      </div>
    </div>
  );
}

const inputStil: React.CSSProperties = {
  fontSize: 14, padding: "9px 12px", borderRadius: 10, width: "100%",
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit",
};
function markiere(text: string, q: string, akzent: string): React.ReactNode {
  const norm = q.trim();
  if (!norm) return text;
  const idx = text.toLowerCase().indexOf(norm.toLowerCase());
  if (idx < 0) return text;
  return (
    <>{text.slice(0, idx)}<mark style={{ background: `${akzent}55`, color: "inherit", borderRadius: 2 }}>{text.slice(idx, idx + norm.length)}</mark>{text.slice(idx + norm.length)}</>
  );
}

const miniBtn: React.CSSProperties = {
  background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, padding: "2px 4px", lineHeight: 1,
};
const wortBtn: React.CSSProperties = {
  background: "none", border: "none", borderBottom: "1px dotted rgba(255,255,255,0.22)", color: "inherit",
  cursor: "pointer", font: "inherit", padding: 0,
};
const thStil: React.CSSProperties = { textAlign: "left", padding: "4px 8px", borderBottom: "1px solid rgba(255,255,255,0.15)", opacity: 0.7 };
const tdStil: React.CSSProperties = { padding: "4px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)" };
