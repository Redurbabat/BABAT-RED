import { useEffect, useRef, useState } from "react";

/* ============================================================
 * 🧘 Dehnpausen-Timer für die Baustelle (500er #284) — opt-in:
 * 2-h-Countdown, solange die App offen ist; bei 0 erscheinen drei
 * kurze Dehnübungen. Ehrlich: ohne offenen Tab kein Wecker —
 * Push/Hintergrund-Timer gibt es im reinen Browser nicht.
 * ============================================================ */

const INTERVALL_S = 2 * 60 * 60;

const UEBUNGEN = [
  "Nacken: Kopf langsam zur Seite neigen, 15 s halten, Seite wechseln.",
  "Rücken: Hände ins Kreuz, Becken nach vorn schieben, sanft strecken.",
  "Schultern: 10× rückwärts kreisen, Arme locker ausschütteln.",
];

export function DehnpausenTimer() {
  const [aktiv, setAktiv] = useState(false);
  const [rest, setRest] = useState(INTERVALL_S);
  const intRef = useRef<number>(0);

  useEffect(() => () => window.clearInterval(intRef.current), []);

  function starte() {
    window.clearInterval(intRef.current);
    setAktiv(true);
    setRest(INTERVALL_S);
    intRef.current = window.setInterval(() => {
      setRest((r) => (r <= 1 ? 0 : r - 1));
    }, 1000);
  }

  function stoppe() {
    window.clearInterval(intRef.current);
    setAktiv(false);
    setRest(INTERVALL_S);
  }

  const h = Math.floor(rest / 3600);
  const m = Math.floor((rest % 3600) / 60);
  const s = rest % 60;

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>🧘 Dehnpausen (Baustelle)</h3>
      <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 8 }}>
        Alle 2 Stunden kurz dehnen — der Timer läuft, solange RED offen ist (Browser können ohne offenen Tab nicht wecken).
      </div>
      {!aktiv ? (
        <button onClick={starte} data-e2e="dehnpause-start">▶ 2-h-Timer starten</button>
      ) : rest > 0 ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 22, fontWeight: 800 }} role="timer">
            {h}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
          </span>
          <span style={{ fontSize: 12, opacity: 0.6 }}>bis zur nächsten Dehnpause</span>
          <button onClick={stoppe} style={{ fontSize: 12 }}>Stopp</button>
        </div>
      ) : (
        <div>
          <div style={{ fontWeight: 700, color: "var(--red-ink-gut)", marginBottom: 6 }}>🧘 Zeit für die Dehnpause!</div>
          <ul style={{ margin: "0 0 8px", paddingLeft: 18, fontSize: 13 }}>
            {UEBUNGEN.map((u) => <li key={u}>{u}</li>)}
          </ul>
          <button onClick={starte} style={{ fontWeight: 700 }}>✓ Pause gemacht — Timer neu starten</button>{" "}
          <button onClick={stoppe} style={{ fontSize: 12 }}>Beenden</button>
        </div>
      )}
    </div>
  );
}
