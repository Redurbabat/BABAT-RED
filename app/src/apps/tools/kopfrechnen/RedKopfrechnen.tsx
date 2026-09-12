import { useRef, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { generiereAufgabe, pruefe, punkteFuer, type Aufgabe, type Stufe } from "./services/KopfrechnenService";

/* ============================================================
 * 🧮 RED Kopfrechnen (neuer Bereich, tools-Domäne).
 * Kopfrechen-Trainer: Stufe wählen → Aufgaben lösen, Punkte & Serie.
 * Aufgaben-Logik in KopfrechnenService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";
const STUFEN: { id: Stufe; lbl: string }[] = [
  { id: 1, lbl: "1 · Leicht (+ −)" },
  { id: 2, lbl: "2 · Mittel (+ − ×)" },
  { id: 3, lbl: "3 · Schwer (× ÷)" },
];

export function RedKopfrechnen() {
  const [stufe, setStufe] = useState<Stufe>(1);
  const [aufgabe, setAufgabe] = useState<Aufgabe | null>(null);
  const [punkte, setPunkte] = useState(0);
  const [serie, setSerie] = useState(0);
  const [gesamt, setGesamt] = useState(0);
  const [richtig, setRichtig] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const naechste = (s: Stufe = stufe) => { setAufgabe(generiereAufgabe(s)); setFeedback(null); setTimeout(() => inputRef.current?.focus(), 0); };
  const start = (s: Stufe) => { setStufe(s); setPunkte(0); setSerie(0); setGesamt(0); setRichtig(0); naechste(s); };

  const pruefen = () => {
    if (!aufgabe || !inputRef.current) return;
    const eingabe = inputRef.current.value;
    if (eingabe.trim() === "") return;
    const ok = pruefe(aufgabe, eingabe);
    setGesamt((g) => g + 1);
    if (ok) {
      const p = punkteFuer(stufe, serie);
      setPunkte((x) => x + p); setSerie((x) => x + 1); setRichtig((x) => x + 1);
      setFeedback({ ok: true, text: `Richtig! +${p} Punkte` });
    } else {
      setSerie(0);
      setFeedback({ ok: false, text: `Falsch — richtig wäre ${aufgabe.loesung}` });
    }
    inputRef.current.value = "";
    setTimeout(() => naechste(), ok ? 350 : 1100);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px", textAlign: "center" }}>
        <div style={{ marginBottom: 14, textAlign: "left" }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧮 RED Kopfrechnen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Trainiere Kopfrechnen — wähle eine Stufe und löse so viele Aufgaben wie möglich. Serie gibt Bonuspunkte.</div>
        </div>

        <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
          {STUFEN.map((s) => (
            <button key={s.id} onClick={() => start(s.id)} aria-pressed={stufe === s.id && aufgabe !== null}
              style={{ fontWeight: stufe === s.id ? 800 : 400, fontSize: 12.5 }}>{s.lbl}</button>
          ))}
        </div>

        {aufgabe ? (
          <div className="wow-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-around", fontSize: 12.5, opacity: 0.75, marginBottom: 14 }}>
              <span>🏆 {punkte} Punkte</span><span>🔥 Serie {serie}</span><span>✅ {richtig}/{gesamt}</span>
            </div>
            <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 1, marginBottom: 16, fontVariantNumeric: "tabular-nums" }}>{aufgabe.text} = ?</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <input ref={inputRef} type="number" inputMode="numeric" aria-label="Deine Antwort" autoFocus
                onKeyDown={(e) => e.key === "Enter" && pruefen()} style={{ width: 130, fontSize: 22, textAlign: "center" }} />
              <button onClick={pruefen} style={{ fontWeight: 700 }}>Prüfen</button>
            </div>
            <div role="status" aria-live="polite" style={{ minHeight: 24, marginTop: 12, fontWeight: 700, color: feedback ? (feedback.ok ? "#7ea88b" : "#c98a6a") : undefined }}>
              {feedback?.text}
            </div>
            <button onClick={() => naechste()} style={{ fontSize: 12, marginTop: 6, opacity: 0.7 }}>Überspringen →</button>
          </div>
        ) : (
          <div className="wow-card" style={{ padding: 28, opacity: 0.8 }}>Wähle oben eine Stufe, um zu starten.</div>
        )}
      </div>
    </div>
  );
}
