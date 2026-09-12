import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDB } from "../../../hooks/useDB";
import { EL_THEMEN, type ElUebung } from "../elektriker/data/elektrikerData";
import { ELEKTRO_QUIZ } from "../elektriker/data/elektroQuiz";
import { elektroXp, merkeBestwert } from "../schaltsim/services/SchaltSimService";
import { holeTagesBonus, merkeArenaLauf } from "./services/ArenaVerlauf";

/* ============================================================
 * ⚡ BLITZ-MODUS (VOLT-Arena-Ausbau): 60 Sekunden, so viele Fragen
 * wie möglich. 🔥 Combo-Multiplikator: ab 3 richtigen in Folge ×2,
 * ab 6 ×3. 🎯 Themen-Filter: alles oder EIN Thema gezielt trainieren.
 * ⌨️ Antworten auch per Taste 1–4. Bestwert → schaltsim.blitzBest,
 * XP → Elektriker-Konto (eine Quelle, nichts gedoppelt).
 * ============================================================ */

const DAUER_S = 60;
const PUNKTE_RICHTIG = 10;

function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function baueFragen(themaId: string | null): ElUebung[] {
  const alle = themaId
    ? (ELEKTRO_QUIZ[themaId] ?? [])
    : EL_THEMEN.flatMap((t) => ELEKTRO_QUIZ[t.id] ?? [t.uebung]);
  return mischen(alle);
}

export function BlitzQuiz({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [, update] = useDB();
  const [phase, setPhase] = useState<"bereit" | "laeuft" | "aus">("bereit");
  const [themaId, setThemaId] = useState<string | null>(null);
  const [fragen, setFragen] = useState<ElUebung[]>([]);
  const [index, setIndex] = useState(0);
  const [punkte, setPunkte] = useState(0);
  const [serie, setSerie] = useState(0);
  const [richtigAnz, setRichtigAnz] = useState(0);
  const [falschAnz, setFalschAnz] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [restZeit, setRestZeit] = useState(DAUER_S);
  const beendetRef = useRef(false);

  const frage = fragen.length ? fragen[index % fragen.length] : null;
  const multi = serie >= 6 ? 3 : serie >= 3 ? 2 : 1;

  // ⏱ Countdown — läuft unabhängig vom Antwort-Tempo.
  useEffect(() => {
    if (phase !== "laeuft") return;
    const timer = window.setInterval(() => {
      setRestZeit((z) => {
        if (z <= 1) { window.clearInterval(timer); return 0; }
        return z - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Ende bei 0 s — Auswertung genau einmal.
  useEffect(() => {
    if (phase !== "laeuft" || restZeit > 0 || beendetRef.current) return;
    beendetRef.current = true;
    const xp = Math.max(3, Math.floor(punkte / 15));
    const bonus = holeTagesBonus();
    update(elektroXp(xp + bonus, 1));
    update(merkeBestwert("blitzBest", punkte));
    merkeArenaLauf({ modus: "blitz", punkte, richtig: richtigAnz, falsch: falschAnz });
    showToast(`⚡ Blitz: ${punkte} Punkte — +${xp} XP${bonus ? ` (+${bonus} 🏁 Tages-Bonus)` : ""}`);
    setPhase("aus");
  }, [phase, restZeit, punkte, richtigAnz, falschAnz, update, showToast]);

  const starte = () => {
    beendetRef.current = false;
    setFragen(baueFragen(themaId));
    setIndex(0); setPunkte(0); setSerie(0); setRichtigAnz(0); setFalschAnz(0);
    setGewaehlt(null);
    setRestZeit(DAUER_S);
    setPhase("laeuft");
  };

  const antworte = (i: number) => {
    if (!frage || gewaehlt != null || phase !== "laeuft" || restZeit <= 0) return;
    setGewaehlt(i);
    const richtig = i === frage.richtig;
    if (richtig) {
      setPunkte((p) => p + PUNKTE_RICHTIG * multi);
      setSerie((s) => s + 1);
      setRichtigAnz((n) => n + 1);
    } else {
      setSerie(0);
      setFalschAnz((n) => n + 1);
    }
    window.setTimeout(() => {
      setGewaehlt(null);
      setIndex((x) => x + 1);
    }, richtig ? 350 : 1100);
  };

  // ⌨️ Tasten 1–4 antworten (nicht beim Tippen in Feldern).
  useEffect(() => {
    if (phase !== "laeuft") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const nr = Number(e.key);
      if (nr >= 1 && nr <= 4) antworte(nr - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase !== "laeuft") {
    return (
      <div>
        <button onClick={onZurueck}>← Volt Arena</button>
        <h2 style={{ margin: "10px 0 8px" }}>⚡ Blitz-Modus</h2>
        {phase === "aus" && (
          <div style={{ padding: 14, borderRadius: 10, background: "rgba(251,191,36,.16)", marginBottom: 10 }} data-e2e="blitz-ergebnis">
            ⏱ Zeit um! <strong>{punkte} Punkte</strong> · {richtigAnz} richtig / {falschAnz} falsch
          </div>
        )}
        <div style={{ marginBottom: 10, fontSize: 14, color: "var(--muted-c)" }}>
          60 Sekunden, so viele Fragen wie möglich. 🔥 Ab 3 richtigen in Folge zählt jede Antwort doppelt,
          ab 6 dreifach. Antworten per Klick oder Taste 1–4.
        </div>
        {/* 🎯 Themen-Filter */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }} data-e2e="blitz-themen">
          <button onClick={() => setThemaId(null)}
            style={{ fontSize: 12.5, fontWeight: themaId === null ? 700 : 400, borderColor: themaId === null ? "#fbbf24" : undefined }}>
            🎲 Alle Themen
          </button>
          {EL_THEMEN.map((t) => (
            <button key={t.id} onClick={() => setThemaId(t.id)}
              style={{ fontSize: 12.5, fontWeight: themaId === t.id ? 700 : 400, borderColor: themaId === t.id ? t.farbe : undefined }}>
              {t.ico} {t.titel}
            </button>
          ))}
        </div>
        <button onClick={starte} style={{ fontWeight: 700, fontSize: 16 }} data-e2e="blitz-start">
          {phase === "bereit" ? "▶ 60 Sekunden starten" : "🔄 Nochmal"}
        </button>
      </div>
    );
  }

  if (!frage) return null;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px 0 8px", fontSize: 14 }}>
        <span data-e2e="blitz-zeit" style={{ fontWeight: 700, color: restZeit <= 10 ? "var(--red-ink-schlecht)" : "inherit" }}>⏱ {restZeit}s</span>
        <span data-e2e="blitz-punkte">🏆 {punkte}</span>
        <span style={{ opacity: serie >= 3 ? 1 : 0.45 }} data-e2e="blitz-combo">🔥 {serie} {multi > 1 ? `(×${multi})` : ""}</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: "rgba(148,163,184,.2)", overflow: "hidden", marginBottom: 10 }}>
        <div style={{ height: "100%", width: `${(restZeit / DAUER_S) * 100}%`, background: restZeit <= 10 ? "#ef4444" : "#fbbf24", transition: "width 1s linear" }} />
      </div>
      <div style={{ padding: 10, borderRadius: 10, background: "rgba(148,163,184,.10)", marginBottom: 8, fontSize: 14.5 }} data-e2e="blitz-frage">
        ⚡ {frage.frage}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 8 }}>
        {frage.antworten.map((a, i) => {
          const zeige = gewaehlt != null;
          const stil: CSSProperties = { textAlign: "left", padding: 10 };
          if (zeige && i === frage.richtig) { stil.borderColor = "#3fb950"; stil.fontWeight = 700; }
          if (zeige && i === gewaehlt && i !== frage.richtig) stil.borderColor = "#ef4444";
          return (
            <button key={i} disabled={zeige} style={stil} onClick={() => antworte(i)}>
              <span style={{ opacity: 0.5, marginRight: 6 }}>{i + 1}</span>{a}
            </button>
          );
        })}
      </div>
    </div>
  );
}
