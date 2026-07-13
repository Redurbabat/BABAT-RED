import { useMemo, useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { baueQuiz, baueSatzPuzzle } from "../services/LernwerkzeugService";
import { sprich, ttsVerfuegbar } from "../../lexis/services/AudioService";

/* ============================================================
 * 🎮 Sprach-Spiele — 🎧 Hör-Quiz (TTS spielt das Wort, Bedeutung raten) und
 * 🧩 Satz-Puzzle (Beispielsatz aus gemischten Wörtern zusammensetzen).
 * Nutzt vorhandene Bausteine (baueQuiz, baueSatzPuzzle, AudioService).
 * ============================================================ */
export function SprachSpiele({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const [modus, setModus] = useState<"hoeren" | "satz">("hoeren");
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        {([["hoeren", "🎧 Hör-Quiz"], ["satz", "🧩 Satz-Puzzle"]] as const).map(([m, label]) => (
          <button key={m} className="wow-chip" onClick={() => setModus(m)}
            style={{ cursor: "pointer", background: modus === m ? `${akzent}33` : undefined, fontWeight: modus === m ? 700 : 400 }}>{label}</button>
        ))}
      </div>
      {modus === "hoeren" ? <HoerQuiz woerter={woerter} code={code} akzent={akzent} /> : <SatzPuzzle woerter={woerter} code={code} akzent={akzent} />}
    </div>
  );
}

function HoerQuiz({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const [runde, setRunde] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [score, setScore] = useState({ richtig: 0, gesamt: 0 });
  const fragen = useMemo(() => { void runde; return baueQuiz(woerter, 10, "fremdZuDe"); }, [woerter, runde]);
  const f = fragen[0];

  if (!ttsVerfuegbar()) return <div style={{ opacity: 0.7, fontSize: 13 }}>Keine Sprachausgabe verfügbar — Hör-Quiz nicht möglich.</div>;
  if (!f) return <div style={{ opacity: 0.7, fontSize: 13 }}>Zu wenige Wörter für ein Hör-Quiz.</div>;

  function antwort(i: number) {
    if (gewaehlt != null) return;
    setGewaehlt(i);
    setScore((s) => ({ richtig: s.richtig + (i === f!.richtig ? 1 : 0), gesamt: s.gesamt + 1 }));
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 10 }}>
        <span>🎧 Höre das Wort und wähle die Bedeutung</span><span>{score.richtig}/{score.gesamt}</span>
      </div>
      <div style={{ textAlign: "center", marginBottom: 14 }}>
        <button className="wow-btn" style={{ fontSize: 20, padding: "12px 24px" }} data-e2e="hoer-play" onClick={() => sprich(f.sprich || f.prompt, code)}>🔊 Abspielen</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const richtig = oi === f.richtig;
          const zeigen = gewaehlt != null;
          const bg = zeigen ? (richtig ? "#22c55e33" : oi === gewaehlt ? "#ef444433" : undefined) : undefined;
          return (
            <button key={oi} onClick={() => antwort(oi)} disabled={zeigen} className="wow-card" data-e2e={`hoer-opt-${oi}`}
              style={{ padding: "10px 14px", textAlign: "left", cursor: zeigen ? "default" : "pointer", background: bg, border: "1px solid rgba(255,255,255,0.1)" }}>
              {opt} {zeigen && richtig && "✓"}
            </button>
          );
        })}
      </div>
      {gewaehlt != null && (
        <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, opacity: 0.7 }}>Wort: <b style={{ color: akzent }}>{f.prompt}</b></span>
          <button className="wow-btn" style={{ fontSize: 13, padding: "8px 18px", marginLeft: "auto" }} data-e2e="hoer-weiter"
            onClick={() => { setGewaehlt(null); setRunde((r) => r + 1); }}>Nächstes →</button>
        </div>
      )}
    </div>
  );
}

function SatzPuzzle({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const mitSatz = useMemo(() => woerter.filter((w) => w.bsp?.t && w.bsp.t.trim().split(/\s+/).length >= 3 && w.bsp.t.trim().split(/\s+/).length <= 9), [woerter]);
  const [runde, setRunde] = useState(0);
  const eintrag = useMemo(() => { void runde; return mitSatz.length ? mitSatz[Math.floor(Math.random() * mitSatz.length)] : null; }, [mitSatz, runde]);
  const puzzle = useMemo(() => eintrag ? baueSatzPuzzle(eintrag.bsp!.t) : null, [eintrag]);
  const [gebaut, setGebaut] = useState<number[]>([]);

  if (!eintrag || !puzzle) return <div style={{ opacity: 0.7, fontSize: 13 }}>Keine Beispielsätze für diese Sprache.</div>;

  const fertig = gebaut.length === puzzle.gemischt.length;
  const gebauterSatz = gebaut.map((i) => puzzle.gemischt[i]).join(" ");
  const korrekt = fertig && gebauterSatz === puzzle.woerter.join(" ");

  return (
    <div>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>🧩 Bringe die Wörter in die richtige Reihenfolge:</div>
      <div style={{ fontSize: 12.5, opacity: 0.7, marginBottom: 8 }}>Übersetzung: {eintrag.bsp!.ue || "—"}</div>
      <div style={{ minHeight: 40, display: "flex", gap: 6, flexWrap: "wrap", padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)", marginBottom: 10 }} data-e2e="puzzle-bau">
        {gebaut.length === 0
          ? <span style={{ opacity: 0.4, fontSize: 13 }}>Tippe die Wörter unten an …</span>
          : gebaut.map((gi, pos) => (
            <button key={pos} className="wow-chip" onClick={() => setGebaut((g) => g.filter((_, p) => p !== pos))}
              style={{ cursor: "pointer", background: `${akzent}22` }}>{puzzle.gemischt[gi]}</button>
          ))}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {puzzle.gemischt.map((w, i) => (
          <button key={i} className="wow-chip" disabled={gebaut.includes(i)} onClick={() => setGebaut((g) => [...g, i])}
            style={{ cursor: gebaut.includes(i) ? "default" : "pointer", opacity: gebaut.includes(i) ? 0.3 : 1 }}>{w}</button>
        ))}
      </div>
      {fertig && (
        <div style={{ fontSize: 14, fontWeight: 700, color: korrekt ? "#22c55e" : "#f87171", marginBottom: 10 }}>
          {korrekt ? "✓ Richtig!" : "✗ Noch nicht — vergleiche mit dem Original."}
          {!korrekt && <div style={{ fontSize: 12.5, fontWeight: 400, opacity: 0.8, marginTop: 4 }}>Original: {puzzle.woerter.join(" ")}</div>}
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        {ttsVerfuegbar() && <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => sprich(eintrag.bsp!.t, code)}>🔊 Original hören</button>}
        <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setGebaut([])}>↺ Zurücksetzen</button>
        <button className="wow-btn" style={{ fontSize: 13, padding: "7px 16px", marginLeft: "auto" }} onClick={() => { setGebaut([]); setRunde((r) => r + 1); }}>Nächster Satz →</button>
      </div>
    </div>
  );
}
