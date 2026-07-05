import { useState } from "react";
import type { LexisWort } from "../../../database/schema";
import { useDB } from "../../../hooks/useDB";
import { leseLexis, lexisBonusXp } from "../services/LexisService";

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
  const [fragen] = useState(() => baueLexisQuiz(woerter));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [belohnt, setBelohnt] = useState(false);

  if (fragen.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 4 Wörter nötig — importiere das Starter-Lexikon.</p>;
  }

  if (idx >= fragen.length) {
    if (!belohnt) {
      setBelohnt(true);
      update(lexisBonusXp(richtig * 2));
    }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
        <h3 style={{ margin: 0 }}>❓ Quiz fertig: {richtig}/{fragen.length}</h3>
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
      <div style={{ fontSize: 12, opacity: 0.65 }}>Frage {idx + 1} / {fragen.length} · {richtig} richtig</div>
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
  const [karten] = useState<MemoryKarte[]>(() => {
    const paare = mischen(woerter).slice(0, 6);
    return mischen(paare.flatMap((w) => [
      { key: w.id + ":ku", paarId: w.id, text: w.wort },
      { key: w.id + ":de", paarId: w.id, text: w.uebers },
    ]));
  });
  const [offen, setOffen] = useState<string[]>([]);
  const [gefunden, setGefunden] = useState<Set<string>>(new Set());
  const [zuege, setZuege] = useState(0);
  const [belohnt, setBelohnt] = useState(false);

  if (karten.length < 4) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Mindestens 2 Wörter nötig — importiere das Starter-Lexikon.</p>;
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
