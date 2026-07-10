import { useEffect, useMemo, useRef, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { useDB } from "../../../../hooks/useDB";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { leseLexis, lexisBonusXp, lexisStats } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { sprich, sprachAusgabeVerfuegbar } from "../../../ai/voice/VoiceService";

/* 🎮 LEXIS-Spiele: ❓ Multiple-Choice-Quiz und 🃏 Memory —
 * beide arbeiten mit DEINEM Wörterbuch (keine Fremddaten). */

// Benannte Konstanten (vorher als Magic Numbers über die Spiele verstreut)
const REVEAL_DELAY_MS = 1000;   // Antwort kurz einfärben, dann zur nächsten Frage
const MEMORY_MISMATCH_MS = 800; // falsches Memory-Paar wieder verdecken
const XP_PER_CORRECT = 2;       // XP je richtiger Quiz-/Hörquiz-Antwort
const XP_MEMORY_WIN = 10;       // XP für ein gelöstes Memory

function mischen<T>(liste: T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- ❓ Quiz ---------- */

type QuizFrage = { wort: LexisWort; optionen: string[]; richtig: string };

function baueLexisQuiz(woerter: LexisWort[], anzahl = 8): QuizFrage[] {
  if (woerter.length < 4) return [];
  return mischen(woerter).slice(0, anzahl).map((w) => {
    // Distraktoren EINDEUTIG (verschieden voneinander und von der richtigen
    // Antwort) — sonst kollidieren gleiche Übersetzungen als React-key.
    const falsch: string[] = [];
    for (const x of mischen(woerter.filter((y) => y.id !== w.id))) {
      if (x.uebers !== w.uebers && !falsch.includes(x.uebers)) falsch.push(x.uebers);
      if (falsch.length === 3) break;
    }
    return { wort: w, optionen: mischen([w.uebers, ...falsch]), richtig: w.uebers };
  });
}

export function LexisQuiz({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter = l.sprachen[l.aktiv]?.woerter ?? [];
  // LX-071: Level-Test — Quiz auf ein Niveau eingrenzen
  const [niveau, setNiveau] = useState("alle");
  const [fragen, setFragen] = useState(() => baueLexisQuiz(woerter));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [belohnt, setBelohnt] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fertig = idx >= fragen.length;
  // Belohnung als Nebeneffekt (nicht während des Renderns) — sonst React-Warnung.
  useEffect(() => {
    if (fertig && fragen.length > 0 && !belohnt) { setBelohnt(true); update(lexisBonusXp(richtig * XP_PER_CORRECT)); }
  }, [fertig, fragen.length, belohnt, richtig, update]);
  const starteNiveau = (n: string) => {
    setNiveau(n);
    setFragen(baueLexisQuiz(n === "alle" ? woerter : woerter.filter((w) => w.niveau === n)));
    setIdx(0); setGewaehlt(null); setRichtig(0); setBelohnt(false);
  };
  const niveauLeiste = (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="quiz-niveau">
      {["alle", "A1", "A2", "B1", "B2"].map((n) => (
        <button key={n} aria-pressed={niveau === n} onClick={() => starteNiveau(n)}
          style={{ fontSize: 12, ...(niveau === n ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>{n}</button>
      ))}
    </div>
  );

  if (fragen.length === 0) {
    return (
      <div style={{ display: "grid", gap: 8 }}>
        {niveauLeiste}
        <p style={{ opacity: 0.7, textAlign: "center", padding: 12 }}>Mindestens 4 Wörter {niveau === "alle" ? "" : `auf ${niveau} `}nötig — importiere das Starter-Lexikon.</p>
      </div>
    );
  }

  if (fertig) {
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="quiz-fertig">
        <h3 style={{ margin: 0 }}>❓ {niveau === "alle" ? "Quiz" : `Level-Test ${niveau}`} fertig: {richtig}/{fragen.length}</h3>
        <p style={{ margin: "8px 0 0" }}>+{richtig * XP_PER_CORRECT} XP fürs Wörterbuch-Wissen.</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  const antworten = (opt: string) => {
    if (gewaehlt) return;
    setGewaehlt(opt);
    if (opt === f.richtig) setRichtig((r) => r + 1);
    timer.current = window.setTimeout(() => { setGewaehlt(null); setIdx((i) => i + 1); }, REVEAL_DELAY_MS);
  };

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {niveauLeiste}
      <div style={{ fontSize: 12, opacity: 0.65 }}>Frage {idx + 1} / {fragen.length} · {richtig} richtig{niveau !== "alle" ? ` · 🎓 Level-Test ${niveau}` : ""}</div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <div style={{ fontSize: 13, opacity: 0.6 }}>Was heißt …</div>
        <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{f.wort.wort}</div>
        {f.wort.aussprache && <div style={{ fontSize: 12, opacity: 0.55, marginTop: 4 }}>🗣 {f.wort.aussprache}</div>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const zustand = gewaehlt
            ? opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined
            : undefined;
          return (
            <button key={`${idx}-${oi}-${opt}`} onClick={() => antworten(opt)}
              style={{ padding: "12px 10px", fontWeight: 600, borderColor: zustand, color: zustand }}>
              {opt}
            </button>
          );
        })}
      </div>
      <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6, justifySelf: "center" }}>Quiz beenden</button>
    </div>
  );
}

/* ---------- 🃏 Memory ---------- */

type MemoryKarte = { key: string; paarId: string; text: string };

export function LexisMemory({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter = l.sprachen[l.aktiv]?.woerter ?? [];
  const themen = [...new Set(woerter.map((w) => w.thema || "Sonstiges"))]; // LX-049
  const [thema, setThema] = useState("alle");
  const [karten, setKarten] = useState<MemoryKarte[]>([]);
  const [offen, setOffen] = useState<string[]>([]);
  const [gefunden, setGefunden] = useState<Set<string>>(new Set());
  const [zuege, setZuege] = useState(0);
  const [belohnt, setBelohnt] = useState(false);
  const [mstart, setMstart] = useState(() => Date.now()); // 500er #85: Zeit
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Karten je Runde/Thema neu bauen (LX-049)
  const starteRunde = (t: string) => {
    const pool = t === "alle" ? woerter : woerter.filter((w) => (w.thema || "Sonstiges") === t);
    const paare = mischen(pool).slice(0, 6);
    setKarten(mischen(paare.flatMap((w) => [
      { key: w.id + ":ku", paarId: w.id, text: w.wort },
      { key: w.id + ":de", paarId: w.id, text: w.uebers },
    ])));
    setOffen([]); setGefunden(new Set()); setZuege(0); setBelohnt(false); setMstart(Date.now());
    setThema(t);
  };
  // Erste Runde als Nebeneffekt (nicht im Render) — einmalig beim Mounten.
  useEffect(() => {
    if (woerter.length >= 2) starteRunde("alle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fertig = karten.length >= 4 && gefunden.size === karten.length / 2;
  // 500er #85: Bestenliste je Thema (Züge, dann Zeit) lokal
  const bestKey = "redOs.memoryBest";
  const leseBest = (): Record<string, { z: number; s: number }> => { try { return JSON.parse(localStorage.getItem(bestKey) ?? "{}"); } catch { return {}; } };
  // Belohnung + Bestwert als Nebeneffekt (nicht während des Renderns).
  useEffect(() => {
    if (!fertig || belohnt) return;
    setBelohnt(true);
    update(lexisBonusXp(XP_MEMORY_WIN));
    const sek = Math.round((Date.now() - mstart) / 1000);
    const best = leseBest();
    const alt = best[thema];
    if (!alt || zuege < alt.z || (zuege === alt.z && sek < alt.s)) {
      best[thema] = { z: zuege, s: sek };
      try { localStorage.setItem(bestKey, JSON.stringify(best)); } catch { /* voll */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fertig, belohnt]);
  // Bestwert nur bei Themen-/Abschluss-Wechsel neu aus localStorage lesen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const bestHier = useMemo(() => leseBest()[thema], [thema, belohnt]);

  if (woerter.length < 2) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 2 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }
  if (karten.length < 4) {
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <ThemenFilter themen={themen} thema={thema} onWechsel={starteRunde} />
        <p style={{ opacity: 0.7, textAlign: "center", padding: 12 }}>Zu wenige Wörter in diesem Thema — anderes wählen.</p>
      </div>
    );
  }

  const klick = (k: MemoryKarte) => {
    if (offen.includes(k.key) || gefunden.has(k.paarId) || offen.length === 2) return;
    const neu = [...offen, k.key];
    setOffen(neu);
    if (neu.length === 2) {
      setZuege((z) => z + 1);
      const [a, b] = neu.map((key) => karten.find((x) => x.key === key)!);
      if (a.paarId === b.paarId) {
        setGefunden((g) => new Set([...g, a.paarId]));
        setOffen([]);
      } else {
        timer.current = window.setTimeout(() => setOffen([]), MEMORY_MISMATCH_MS);
      }
    }
  };

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <ThemenFilter themen={themen} thema={thema} onWechsel={starteRunde} />
      <div style={{ fontSize: 12, opacity: 0.65 }}>
        🃏 Finde die Paare (Kurmancî ↔ Deutsch) · {gefunden.size}/{karten.length / 2} · {zuege} Züge
      </div>
      {fertig ? (
        <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
          <h3 style={{ margin: 0 }}>🎉 Alle Paare in {zuege} Zügen!</h3>
          <p style={{ margin: "8px 0 0" }}>+10 XP · ⏱ {Math.round((Date.now() - mstart) / 1000)}s</p>
          {/* 500er #85: Bestwert je Thema */}
          {bestHier && <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "#fbbf24" }} data-e2e="memory-best">🏆 Bestwert „{thema}": {bestHier.z} Züge · {bestHier.s}s</p>}
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
            <button onClick={() => starteRunde(thema)} style={{ fontWeight: 600 }}>🔁 Nochmal</button>
            <button onClick={onFertig} style={{ fontWeight: 600 }}>Zurück</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
          {karten.map((k) => {
            const sichtbar = offen.includes(k.key) || gefunden.has(k.paarId);
            return (
              <button key={k.key} onClick={() => klick(k)}
                style={{
                  padding: "16px 6px", minHeight: 58, fontWeight: 600, fontSize: 14,
                  background: gefunden.has(k.paarId) ? "rgba(52,211,153,0.16)" : sichtbar ? "var(--panel-2)" : undefined,
                  opacity: gefunden.has(k.paarId) ? 0.75 : 1,
                }}>
                {sichtbar ? k.text : "❔"}
              </button>
            );
          })}
        </div>
      )}
      {!fertig && <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6, justifySelf: "center" }}>Beenden</button>}
    </div>
  );
}

/** LX-049: Themen-Chips fürs Memory (Wechsel startet eine neue Runde). */
function ThemenFilter({ themen, thema, onWechsel }: { themen: string[]; thema: string; onWechsel: (t: string) => void }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="memory-themen">
      {["alle", ...themen].map((t) => (
        <button key={t} aria-pressed={thema === t} onClick={() => onWechsel(t)}
          style={{ fontSize: 12, ...(thema === t ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* ---------- 🤝 Familien-Duell (LX-080): 2 Spieler, ein Gerät ---------- */

export function FamilienQuiz({ onFertig }: { onFertig: () => void }) {
  const [db] = useDB();
  const l = leseLexis(db);
  const woerter = l.sprachen[l.aktiv]?.woerter ?? [];
  const [fragen] = useState(() => baueLexisQuiz(woerter, 10));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [punkte, setPunkte] = useState<[number, number]>([0, 0]);
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (fragen.length < 2) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 4 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }
  const spieler = idx % 2; // 0 = A, 1 = B — abwechselnd
  if (idx >= fragen.length) {
    const [a, b] = punkte;
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="duell-fertig">
        <h3 style={{ margin: 0 }}>🤝 Duell vorbei: {a} : {b}</h3>
        <p style={{ margin: "8px 0 0" }}>{a === b ? "Unentschieden — Rückspiel!" : `🏆 Spieler ${a > b ? "A" : "B"} gewinnt!`}</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="duell">
      <div style={{ fontSize: 12, opacity: 0.65 }}>
        🤝 Frage {idx + 1}/{fragen.length} · <b style={{ color: spieler === 0 ? "#38bdf8" : "#f472b6" }}>Spieler {spieler === 0 ? "A" : "B"}</b> ist dran · Stand {punkte[0]} : {punkte[1]}
      </div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <div style={{ fontSize: 13, opacity: 0.6 }}>Was heißt …</div>
        <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{f.wort.wort}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const zustand = gewaehlt ? (opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined) : undefined;
          return (
            <button key={`${idx}-${oi}-${opt}`} disabled={gewaehlt !== null} data-e2e="duell-option"
              onClick={() => {
                setGewaehlt(opt);
                if (opt === f.richtig) setPunkte((p) => (spieler === 0 ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]));
                timer.current = window.setTimeout(() => { setGewaehlt(null); setIdx((i) => i + 1); }, REVEAL_DELAY_MS);
              }}
              style={{ padding: "12px 10px", fontWeight: 600, borderColor: zustand, color: zustand }}>
              {opt}
            </button>
          );
        })}
      </div>
      <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6, justifySelf: "center" }}>Beenden</button>
    </div>
  );
}

/* ---------- ✨ Übungs-Studio (AI Content Generator, Vision 2.0 Säule 12) ----------
 * Die KI erstellt Übung/Dialog/Diktat passend zum Lernstand — ohne
 * erreichbare KI gibt es einen ehrlichen Hinweis statt Fake-Inhalt. */

export function LexisUebungsStudio() {
  const [inhalt, setInhalt] = useState("");
  const [laedt, setLaedt] = useState(false);

  const erstelle = async (art: string) => {
    setLaedt(true);
    setInhalt("");
    try {
      const snap = dbStore.getSnapshot();
      const s = lexisStats(snap);
      const l = snap.redOs?.lexis;
      const woerter = (l ? l.sprachen[l.aktiv]?.woerter ?? [] : [])
        .filter((w) => w.srsWdh !== undefined)
        .slice(0, 12)
        .map((w) => `${w.wort} (${w.uebers})`);
      const SYSTEM = "Du bist RED Lexis, ein Kurdisch-Sprachassistent (Kurmancî, Hawar-Alphabet). "
        + "Erstelle Lernmaterial auf Deutsch mit kurdischen Inhalten, immer mit Übersetzung. Kurz und machbar.";
      const text = await ollamaEinzelAnfrage(snap, SYSTEM,
        `Erstelle ${art} passend zu diesem Lernstand: ${s.gelernt} von ${s.gesamt} Wörtern geübt.`
        + (woerter.length ? ` Benutze bevorzugt diese bekannten Wörter: ${woerter.join(", ")}.` : " Der Lernende ist Anfänger (A1)."));
      setInhalt(text);
    } catch {
      setInhalt("🦁 RED Lexis ist gerade offline — trag im RED-AI-Panel einen API-Key ein (Groq ist kostenlos), dann erstelle ich dir hier Übungen, Dialoge und Diktate passend zu deinem Lernstand.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
        ✨ Übungs-Studio — RED Lexis erstellt Material passend zu deinem Lernstand
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button disabled={laedt} style={{ fontSize: 12.5 }} onClick={() => erstelle("eine kleine Übung (5 Aufgaben: Übersetzen und Lückentext)")}>📝 Übung</button>
        <button disabled={laedt} style={{ fontSize: 12.5 }} onClick={() => erstelle("einen kurzen Alltags-Dialog (6-8 Zeilen) zum Nachsprechen")}>🎭 Dialog</button>
        <button disabled={laedt} style={{ fontSize: 12.5 }} onClick={() => erstelle("ein kurzes Diktat (4 Sätze, erst kurdisch, dann Lösung mit Übersetzung)")}>🖊 Diktat</button>
      </div>
      {(laedt || inhalt) && (
        <div aria-busy={laedt} aria-live="polite"
          style={{ marginTop: 10, fontSize: 13.5, whiteSpace: "pre-wrap", background: "var(--panel-2)", padding: 10, borderRadius: 10, opacity: laedt ? 0.7 : 1, transition: "opacity .2s" }}>
          {laedt ? "🦁 RED Lexis schreibt … (das dauert einen Moment)" : inhalt}
        </div>
      )}
    </div>
  );
}

/* ---------- 🔊 Hör-Quiz (LX-031): TTS spricht, du wählst die Übersetzung ---------- */

export function HoerQuiz({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter = l.sprachen[l.aktiv]?.woerter ?? [];
  const [fragen] = useState(() => baueLexisQuiz(woerter));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [aufgedeckt, setAufgedeckt] = useState(false);
  const [richtig, setRichtig] = useState(0);
  const [belohnt, setBelohnt] = useState(false);
  const [tempo, setTempo] = useState(1); // 500er #84: Wiedergabe-Tempo
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fertig = idx >= fragen.length;
  useEffect(() => {
    if (fertig && fragen.length > 0 && !belohnt) { setBelohnt(true); update(lexisBonusXp(richtig * XP_PER_CORRECT)); }
  }, [fertig, fragen.length, belohnt, richtig, update]);

  if (fragen.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 4 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }
  if (fertig) {
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="hoer-fertig">
        <h3 style={{ margin: 0 }}>🔊 Hör-Quiz fertig: {richtig}/{fragen.length}</h3>
        <p style={{ margin: "8px 0 0" }}>+{richtig * XP_PER_CORRECT} XP fürs Hörverstehen.</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  const antworten = (opt: string) => {
    if (gewaehlt) return;
    setGewaehlt(opt);
    if (opt === f.richtig) setRichtig((r) => r + 1);
    timer.current = window.setTimeout(() => { setGewaehlt(null); setAufgedeckt(false); setIdx((i) => i + 1); }, REVEAL_DELAY_MS);
  };

  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="hoerquiz">
      <div style={{ fontSize: 12, opacity: 0.65 }}>Frage {idx + 1} / {fragen.length} · {richtig} richtig · erst hören, dann wählen</div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <SpeakButton text={f.wort.wort} label="🔊 Wort anhören" className="wow-btn" />
        {/* 500er #84: Tempo-Chip (0.75× / 1×) — spricht direkt mit gewählter Rate */}
        {sprachAusgabeVerfuegbar() && (
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 8 }}>
            {[[0.75, "🐢 0.75×"], [1, "▶ 1×"]].map(([r, lbl]) => (
              <button key={r} className="wow-chip" aria-pressed={tempo === r} data-e2e="tempo-chip"
                style={{ fontSize: 11.5, cursor: "pointer", ...(tempo === r ? { outline: "1px solid #f59e0b" } : {}) }}
                onClick={() => { setTempo(r as number); sprich(f.wort.wort, { rate: r as number }); }}>
                {lbl}
              </button>
            ))}
          </div>
        )}
        <div style={{ marginTop: 8 }}>
          {aufgedeckt || gewaehlt
            ? <span style={{ fontSize: 20, fontWeight: 700 }}>{f.wort.wort}</span>
            : <button onClick={() => setAufgedeckt(true)} style={{ fontSize: 11.5, opacity: 0.55 }} data-e2e="hoer-zeigen">Wort anzeigen (wenn TTS fehlt)</button>}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const zustand = gewaehlt
            ? opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined
            : undefined;
          return (
            <button key={`${idx}-${oi}-${opt}`} onClick={() => antworten(opt)} data-e2e="hoer-option"
              style={{ padding: "12px 10px", fontWeight: 600, borderColor: zustand, color: zustand }}>
              {opt}
            </button>
          );
        })}
      </div>
      <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6, justifySelf: "center" }}>Beenden</button>
    </div>
  );
}
