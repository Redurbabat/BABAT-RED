import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { useDB } from "../../../../hooks/useDB";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { editDistance, normAntwort } from "../../../../utils/text";
import { leseLexis, lexisBonusXp, lexisStats } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { sprich } from "../services/AudioService";

/* 🎮 LEXIS-Spiele: ❓ Multiple-Choice-Quiz und 🃏 Memory —
 * beide arbeiten mit DEINEM Wörterbuch (keine Fremddaten). */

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
    const falsch = mischen(woerter.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.uebers);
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

  if (idx >= fragen.length) {
    if (!belohnt) {
      setBelohnt(true);
      update(lexisBonusXp(richtig * 2));
    }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="quiz-fertig">
        <h3 style={{ margin: 0 }}>❓ {niveau === "alle" ? "Quiz" : `Level-Test ${niveau}`} fertig: {richtig}/{fragen.length}</h3>
        <p style={{ margin: "8px 0 0" }}>+{richtig * 2} XP fürs Wörterbuch-Wissen.</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  const antworten = (opt: string) => {
    if (gewaehlt) return;
    setGewaehlt(opt);
    if (opt === f.richtig) setRichtig((r) => r + 1);
    setTimeout(() => { setGewaehlt(null); setIdx((i) => i + 1); }, 900);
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
        {f.optionen.map((opt) => {
          const zustand = gewaehlt
            ? opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined
            : undefined;
          return (
            <button key={opt} onClick={() => antworten(opt)}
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
  const [runde, setRunde] = useState(0); // neue Karten bei Themen-Wechsel
  const [karten, setKarten] = useState<MemoryKarte[]>([]);
  const [offen, setOffen] = useState<string[]>([]);
  const [gefunden, setGefunden] = useState<Set<string>>(new Set());
  const [zuege, setZuege] = useState(0);
  const [belohnt, setBelohnt] = useState(false);

  // Karten je Runde/Thema neu bauen (LX-049)
  const starteRunde = (t: string) => {
    const pool = t === "alle" ? woerter : woerter.filter((w) => (w.thema || "Sonstiges") === t);
    const paare = mischen(pool).slice(0, 6);
    setKarten(mischen(paare.flatMap((w) => [
      { key: w.id + ":ku", paarId: w.id, text: w.wort },
      { key: w.id + ":de", paarId: w.id, text: w.uebers },
    ])));
    setOffen([]); setGefunden(new Set()); setZuege(0); setBelohnt(false);
    setThema(t); setRunde((r) => r + 1);
  };
  if (karten.length === 0 && woerter.length >= 2 && runde === 0) starteRunde("alle");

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

  const fertig = gefunden.size === karten.length / 2;
  if (fertig && !belohnt) {
    setBelohnt(true);
    update(lexisBonusXp(10));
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
        setTimeout(() => setOffen([]), 800);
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
          <p style={{ margin: "8px 0 0" }}>+10 XP.</p>
          <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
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

/* ---------- 🏆 Duell-Historie (500er #86): Sieger + Stand + Datum ----------
 * Klein & lokal in localStorage (kein Schema-Feld nötig), gekappt auf 20. */

const DUELL_KEY = "redOs.duellHistorie";

type DuellEintrag = {
  datum: string;          // ISO-Zeitstempel
  a: number; b: number;   // Endstand Spieler A : Spieler B
  nameA: string; nameB: string;
  sieger: string | null;  // null = Unentschieden
};

function leseDuellHistorie(): DuellEintrag[] {
  try {
    const roh = localStorage.getItem(DUELL_KEY);
    const arr = roh ? JSON.parse(roh) : [];
    return Array.isArray(arr) ? (arr as DuellEintrag[]).slice(0, 20) : [];
  } catch {
    return [];
  }
}

function DuellHistorie({ eintraege }: { eintraege: DuellEintrag[] }) {
  if (eintraege.length === 0) return null;
  return (
    <div style={{ marginTop: 14, textAlign: "left" }} data-e2e="duell-historie">
      <b style={{ fontSize: 12.5 }}>🏆 Letzte Duelle</b>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
        {eintraege.slice(0, 8).map((e, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12, padding: "4px 8px", background: "var(--panel-2)", borderRadius: 8 }}>
            <span style={{ color: "#e0404d", fontWeight: 600 }}>{e.sieger ? `🏆 ${e.sieger}` : "🤝 Remis"}</span>
            <span style={{ opacity: 0.75 }}>{e.nameA} {e.a} : {e.b} {e.nameB}</span>
            <span style={{ opacity: 0.5, whiteSpace: "nowrap" }}>{(e.datum || "").slice(0, 10)}</span>
          </div>
        ))}
      </div>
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
  // 500er #86: Namen (Standard „Spieler A/B") + Sieger-Historie (localStorage)
  const [nameA, setNameA] = useState("Spieler A");
  const [nameB, setNameB] = useState("Spieler B");
  const [historie, setHistorie] = useState<DuellEintrag[]>(() => leseDuellHistorie());
  const [gespeichert, setGespeichert] = useState(false);
  // ✍️ 500er #97: Spielart wählbar — Auswahl (klassisch) oder Diktat (tippen).
  const [spielart, setSpielart] = useState<"quiz" | "diktat">("quiz");
  const [tipp, setTipp] = useState("");
  const [tippErgebnis, setTippErgebnis] = useState<"" | "richtig" | "falsch">("");

  const fertig = fragen.length >= 2 && idx >= fragen.length;
  const nA = nameA.trim() || "Spieler A";
  const nB = nameB.trim() || "Spieler B";

  // Ergebnis genau einmal in die Historie schreiben, wenn das Duell endet
  useEffect(() => {
    if (!fertig || gespeichert) return;
    setGespeichert(true);
    const [a, b] = punkte;
    const eintrag: DuellEintrag = {
      datum: new Date().toISOString(), a, b, nameA: nA, nameB: nB,
      sieger: a === b ? null : a > b ? nA : nB,
    };
    setHistorie((prev) => {
      const neu = [eintrag, ...prev].slice(0, 20);
      try { localStorage.setItem(DUELL_KEY, JSON.stringify(neu)); } catch { /* Speicher gesperrt/voll */ }
      return neu;
    });
  }, [fertig, gespeichert, punkte, nA, nB]);

  if (fragen.length < 2) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 4 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }
  const spieler = idx % 2; // 0 = A, 1 = B — abwechselnd
  if (fertig) {
    const [a, b] = punkte;
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="duell-fertig">
        <h3 style={{ margin: 0 }}>🤝 Duell vorbei: {a} : {b}</h3>
        <p style={{ margin: "8px 0 0" }}>{a === b ? "Unentschieden — Rückspiel!" : `🏆 ${a > b ? nA : nB} gewinnt!`}</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
        <DuellHistorie eintraege={historie} />
      </div>
    );
  }

  const f = fragen[idx];
  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="duell">
      {/* ✍️ 500er #97: Spielart — vor der ersten Frage wählbar */}
      {idx === 0 && gewaehlt === null && tippErgebnis === "" && (
        <div style={{ display: "flex", gap: 6, justifyContent: "center" }} data-e2e="duell-spielart">
          {([["quiz", "🎯 Auswahl"], ["diktat", "⌨️ Diktat"]] as const).map(([id, label]) => (
            <button key={id} className="wow-chip" aria-pressed={spielart === id}
              onClick={() => setSpielart(id)}
              style={spielart === id ? { background: "var(--accent-c)", color: "#111" } : undefined}>{label}</button>
          ))}
        </div>
      )}
      {/* 500er #86: Namensfelder für die beiden Spieler (Standard „Spieler A/B") */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input aria-label="Name Spieler A" value={nameA} onChange={(e) => setNameA(e.target.value)}
          style={{ flex: 1, minWidth: 120, padding: "5px 8px", borderRadius: 8, fontSize: 12.5, color: "#8fa5ae" }} />
        <input aria-label="Name Spieler B" value={nameB} onChange={(e) => setNameB(e.target.value)}
          style={{ flex: 1, minWidth: 120, padding: "5px 8px", borderRadius: 8, fontSize: 12.5, color: "#e0404d" }} />
      </div>
      <div style={{ fontSize: 12, opacity: 0.65 }}>
        🤝 Frage {idx + 1}/{fragen.length} · <b style={{ color: spieler === 0 ? "#8fa5ae" : "#e0404d" }}>{spieler === 0 ? nA : nB}</b> ist dran · Stand {punkte[0]} : {punkte[1]}
      </div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <div style={{ fontSize: 13, opacity: 0.6 }}>Was heißt …</div>
        <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{f.wort.wort}</div>
      </div>
      {spielart === "diktat" ? (
        /* ⌨️ #97: Diktat-Duell — Antwort tippen, 1 Tippfehler ist verziehen (editDistance ≤ 1). */
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }} data-e2e="duell-diktat">
          <input aria-label="Antwort tippen" value={tipp} autoFocus
            disabled={tippErgebnis !== ""}
            onChange={(e) => setTipp(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || tippErgebnis !== "" || !tipp.trim()) return;
              const ok = editDistance(normAntwort(tipp), normAntwort(f.richtig)) <= 1;
              setTippErgebnis(ok ? "richtig" : "falsch");
              if (ok) setPunkte((p) => (spieler === 0 ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]));
              setTimeout(() => { setTipp(""); setTippErgebnis(""); setIdx((i) => i + 1); }, 1200);
            }}
            placeholder="Übersetzung tippen + Enter"
            style={{ width: "min(360px, 90%)", padding: "10px 12px", fontSize: 15, textAlign: "center" }} />
          {tippErgebnis !== "" && (
            <div style={{ fontSize: 13, color: tippErgebnis === "richtig" ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
              {tippErgebnis === "richtig" ? "✅ Richtig!" : `❌ Richtig wäre: ${f.richtig}`}
            </div>
          )}
        </div>
      ) : (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        {f.optionen.map((opt) => {
          const zustand = gewaehlt ? (opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined) : undefined;
          return (
            <button key={opt} disabled={gewaehlt !== null} data-e2e="duell-option"
              onClick={() => {
                setGewaehlt(opt);
                if (opt === f.richtig) setPunkte((p) => (spieler === 0 ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]));
                setTimeout(() => { setGewaehlt(null); setIdx((i) => i + 1); }, 1000);
              }}
              style={{ padding: "12px 10px", fontWeight: 600, borderColor: zustand, color: zustand }}>
              {opt}
            </button>
          );
        })}
      </div>
      )}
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
        <div style={{ marginTop: 10, fontSize: 13.5, whiteSpace: "pre-wrap", background: "var(--panel-2)", padding: 10, borderRadius: 10 }}>
          {laedt ? "🦁 RED Lexis schreibt …" : inhalt}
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

  if (fragen.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 4 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }
  if (idx >= fragen.length) {
    if (!belohnt) { setBelohnt(true); update(lexisBonusXp(richtig * 2)); }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="hoer-fertig">
        <h3 style={{ margin: 0 }}>🔊 Hör-Quiz fertig: {richtig}/{fragen.length}</h3>
        <p style={{ margin: "8px 0 0" }}>+{richtig * 2} XP fürs Hörverstehen.</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  const antworten = (opt: string) => {
    if (gewaehlt) return;
    setGewaehlt(opt);
    if (opt === f.richtig) setRichtig((r) => r + 1);
    setTimeout(() => { setGewaehlt(null); setAufgedeckt(false); setIdx((i) => i + 1); }, 1100);
  };

  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="hoerquiz">
      <div style={{ fontSize: 12, opacity: 0.65 }}>Frage {idx + 1} / {fragen.length} · {richtig} richtig · erst hören, dann wählen</div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <SpeakButton text={f.wort.wort} label="🔊 Wort anhören" className="wow-btn" />
        {/* 500er #84: Wiedergabe-Tempo je Frage (0.75× fürs genaue Hinhören) */}
        <div style={{ marginTop: 6, display: "flex", gap: 6, justifyContent: "center" }}>
          <button className="wow-chip" style={{ fontSize: 11, cursor: "pointer" }} data-e2e="hoer-langsam"
            onClick={() => sprich(f.wort.wort, l.aktiv, 0.75)}>🐢 0.75×</button>
          <button className="wow-chip" style={{ fontSize: 11, cursor: "pointer" }}
            onClick={() => sprich(f.wort.wort, l.aktiv, 1)}>▶ 1×</button>
        </div>
        <div style={{ marginTop: 8 }}>
          {aufgedeckt || gewaehlt
            ? <span style={{ fontSize: 20, fontWeight: 700 }}>{f.wort.wort}</span>
            : <button onClick={() => setAufgedeckt(true)} style={{ fontSize: 11.5, opacity: 0.55 }} data-e2e="hoer-zeigen">Wort anzeigen (wenn TTS fehlt)</button>}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
        {f.optionen.map((opt) => {
          const zustand = gewaehlt
            ? opt === f.richtig ? "#34d399" : opt === gewaehlt ? "#f87171" : undefined
            : undefined;
          return (
            <button key={opt} onClick={() => antworten(opt)} data-e2e="hoer-option"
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
