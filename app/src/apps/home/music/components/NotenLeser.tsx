import { useMemo, useState } from "react";
import { notenPosition, noteZuFreq, type Note } from "../services/Musiktheorie";
import { spieleNoten } from "../services/Klang";

/* ============================================================
 * 🎼 Noten-Lese-Trainer — eine Note im Violin-/Bassschlüssel wird gezeigt,
 * der Notenname ist zu erraten. SVG-Notensystem, Position aus notenPosition.
 * ============================================================ */
const NAMEN: Note[] = ["C", "D", "E", "F", "G", "A", "B"]; // nur Stammtöne (ohne Vorzeichen)

function zufallsNote(schluessel: "violin" | "bass"): { name: Note; oktave: number } {
  const name = NAMEN[Math.floor(Math.random() * NAMEN.length)];
  const oktave = schluessel === "violin" ? (Math.random() < 0.5 ? 4 : 5) : (Math.random() < 0.5 ? 2 : 3);
  return { name, oktave };
}

export function NotenLeser({ akzent }: { akzent: string }) {
  const [schluessel, setSchluessel] = useState<"violin" | "bass">("violin");
  const [runde, setRunde] = useState(0);
  const aufgabe = useMemo(() => { void runde; void schluessel; return zufallsNote(schluessel); }, [runde, schluessel]);
  const [gewaehlt, setGewaehlt] = useState<Note | null>(null);
  const [score, setScore] = useState({ richtig: 0, gesamt: 0 });

  const pos = notenPosition(aufgabe.name, aufgabe.oktave, schluessel); // 0 = unterste Linie
  // SVG: y = 90 (unterste Linie) − pos*6 (halber Zeilenabstand = 6px)
  const y = 90 - pos * 6;

  function antwort(n: Note) {
    if (gewaehlt) return;
    setGewaehlt(n);
    setScore((s) => ({ richtig: s.richtig + (n === aufgabe.name ? 1 : 0), gesamt: s.gesamt + 1 }));
    spieleNoten([aufgabe.name], false, aufgabe.oktave);
  }

  return (
    <div className="wow-card" style={{ padding: 16 }} data-e2e="notenleser">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <b style={{ fontSize: 14 }}>🎼 Noten lesen</b>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {(["violin", "bass"] as const).map((s) => (
            <button key={s} className="wow-chip" onClick={() => { setSchluessel(s); setGewaehlt(null); setRunde((r) => r + 1); }}
              style={{ cursor: "pointer", fontSize: 12, background: schluessel === s ? `${akzent}33` : undefined }}>{s === "violin" ? "𝄞 Violin" : "𝄢 Bass"}</button>
          ))}
          <span style={{ fontSize: 12, opacity: 0.6 }}>{score.richtig}/{score.gesamt}</span>
        </div>
      </div>

      {/* Notensystem */}
      <svg viewBox="0 0 260 130" style={{ width: "100%", maxWidth: 320, display: "block", margin: "0 auto" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="20" x2="240" y1={90 - i * 12} y2={90 - i * 12} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        ))}
        <text x="26" y={schluessel === "violin" ? 82 : 70} fontSize="42" fill="rgba(255,255,255,0.8)">{schluessel === "violin" ? "𝄞" : "𝄢"}</text>
        {/* Hilfslinien bei Bedarf */}
        {pos < 0 && [-2, -4, -6].filter((h) => h >= pos - 1).map((h) => (
          <line key={h} x1="120" x2="150" y1={90 - h * 6} y2={90 - h * 6} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        ))}
        {pos > 8 && [10, 12].filter((h) => h <= pos + 1).map((h) => (
          <line key={h} x1="120" x2="150" y1={90 - h * 6} y2={90 - h * 6} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        ))}
        <ellipse cx="135" cy={y} rx="9" ry="7" fill={gewaehlt ? (gewaehlt === aufgabe.name ? "#22c55e" : "#f87171") : akzent} transform={`rotate(-20 135 ${y})`} />
      </svg>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 12 }} data-e2e="noten-optionen">
        {NAMEN.map((n) => {
          const zeigen = gewaehlt != null;
          const bg = zeigen ? (n === aufgabe.name ? "#22c55e33" : n === gewaehlt ? "#ef444433" : undefined) : undefined;
          return (
            <button key={n} onClick={() => antwort(n)} disabled={zeigen} className="wow-chip"
              style={{ cursor: zeigen ? "default" : "pointer", fontSize: 15, fontWeight: 700, minWidth: 34, background: bg }}>{n}</button>
          );
        })}
      </div>
      {gewaehlt && (
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <span style={{ fontSize: 13, opacity: 0.7 }}>{aufgabe.name}{aufgabe.oktave} · {noteZuFreq(aufgabe.name, aufgabe.oktave).toFixed(0)} Hz</span>
          <button className="wow-btn" style={{ fontSize: 13, padding: "8px 18px", marginLeft: 12 }} onClick={() => { setGewaehlt(null); setRunde((r) => r + 1); }}>Weiter →</button>
        </div>
      )}
    </div>
  );
}
