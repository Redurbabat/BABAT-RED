import { useEffect, useRef, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { formatZeit, formatStoppuhr, parseZeit, pomodoroPlan, planDauer, type PomoPhase } from "./services/TimerService";

/* ============================================================
 * ⏱ RED Timer (neuer Bereich, tools-Domäne).
 * Stoppuhr · Countdown · Pomodoro. Zeit-Formeln in TimerService
 * (getestet), laufende Zeit über Date.now-Diffs (driftarm). Piep
 * über einen kurzlebigen AudioContext (nur bei Nutzer-Aktion). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

function piep() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "sine"; osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.62);
    osc.onended = () => ctx.close();
  } catch { /* Audio nicht verfügbar — still */ }
}

type Mode = "stoppuhr" | "countdown" | "pomodoro";

export function RedTimer() {
  const [mode, setMode] = useState<Mode>("stoppuhr");
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⏱ RED Timer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Stoppuhr, Countdown und Pomodoro-Fokus — alles lokal, nichts gespeichert.</div>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          {(["stoppuhr", "countdown", "pomodoro"] as Mode[]).map((m) => (
            <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} style={{ fontWeight: mode === m ? 800 : 400 }}>
              {m === "stoppuhr" ? "⏱ Stoppuhr" : m === "countdown" ? "⏳ Countdown" : "🍅 Pomodoro"}
            </button>
          ))}
        </div>
        {mode === "stoppuhr" && <Stoppuhr />}
        {mode === "countdown" && <Countdown />}
        {mode === "pomodoro" && <Pomodoro />}
      </div>
    </div>
  );
}

const anzeigeStil: React.CSSProperties = { fontSize: 52, fontWeight: 800, fontVariantNumeric: "tabular-nums", textAlign: "center", margin: "8px 0 16px", letterSpacing: 1 };

function Stoppuhr() {
  const [ms, setMs] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [runden, setRunden] = useState<number[]>([]);
  const basis = useRef(0), start = useRef(0);

  useEffect(() => {
    if (!laeuft) return;
    const id = setInterval(() => setMs(basis.current + (Date.now() - start.current)), 43);
    return () => clearInterval(id);
  }, [laeuft]);

  const los = () => { start.current = Date.now(); setLaeuft(true); };
  const halt = () => { basis.current += Date.now() - start.current; setMs(basis.current); setLaeuft(false); };
  const reset = () => { basis.current = 0; setMs(0); setRunden([]); setLaeuft(false); };

  return (
    <div className="wow-card" style={{ padding: 20 }}>
      <div role="status" aria-live="off" style={anzeigeStil}>{formatStoppuhr(ms)}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        {!laeuft ? <button onClick={los}>▶ Start</button> : <button onClick={halt}>⏸ Stopp</button>}
        <button onClick={() => setRunden((r) => [...r, ms])} disabled={!laeuft}>🚩 Runde</button>
        <button onClick={reset}>↺ Zurücksetzen</button>
      </div>
      {runden.length > 0 && (
        <ol style={{ marginTop: 14, fontFamily: "monospace", fontSize: 14, paddingLeft: 28 }}>
          {runden.map((r, i) => <li key={i}>{formatStoppuhr(r)}{i > 0 ? `  (+${formatStoppuhr(r - runden[i - 1])})` : ""}</li>)}
        </ol>
      )}
    </div>
  );
}

function Countdown() {
  const [restMs, setRestMs] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [fertig, setFertig] = useState(false);
  const ziel = useRef(0);

  useEffect(() => {
    if (!laeuft) return;
    const id = setInterval(() => {
      const rest = ziel.current - Date.now();
      if (rest <= 0) { setRestMs(0); setLaeuft(false); setFertig(true); piep(); }
      else setRestMs(rest);
    }, 50);
    return () => clearInterval(id);
  }, [laeuft]);

  const starten = () => {
    const sek = parseZeit((document.getElementById("cd_in") as HTMLInputElement)?.value ?? "");
    if (sek <= 0) return;
    ziel.current = Date.now() + sek * 1000;
    setRestMs(sek * 1000); setFertig(false); setLaeuft(true);
  };
  const schnell = (min: number) => { ziel.current = Date.now() + min * 60_000; setRestMs(min * 60_000); setFertig(false); setLaeuft(true); };

  return (
    <div className="wow-card" style={{ padding: 20 }}>
      <div role="status" aria-live="polite" style={{ ...anzeigeStil, color: fertig ? "#c98a6a" : undefined }}>{fertig ? "Fertig! ⏰" : formatZeit(restMs)}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
        <input id="cd_in" aria-label="Dauer (z. B. 5, 1:30, 25min)" placeholder="z. B. 5 oder 1:30" defaultValue="5" style={{ width: 130 }} />
        {!laeuft ? <button onClick={starten}>▶ Start</button> : <button onClick={() => setLaeuft(false)}>⏸ Stopp</button>}
      </div>
      <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
        {[1, 3, 5, 10, 15, 25].map((m) => <button key={m} onClick={() => schnell(m)} style={{ fontSize: 12.5 }}>{m} Min</button>)}
      </div>
    </div>
  );
}

function Pomodoro() {
  const [plan, setPlan] = useState<PomoPhase[]>(() => pomodoroPlan());
  const [idx, setIdx] = useState(0);
  const [restMs, setRestMs] = useState(plan[0].sekunden * 1000);
  const [laeuft, setLaeuft] = useState(false);
  const ziel = useRef(0);

  useEffect(() => {
    if (!laeuft) return;
    const id = setInterval(() => {
      const rest = ziel.current - Date.now();
      if (rest <= 0) { piep(); weiter(); }
      else setRestMs(rest);
    }, 50);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [laeuft, idx]);

  const phaseStart = (i: number) => { ziel.current = Date.now() + plan[i].sekunden * 1000; setRestMs(plan[i].sekunden * 1000); };
  const weiter = () => {
    if (idx + 1 < plan.length) { const n = idx + 1; setIdx(n); phaseStart(n); }
    else { setLaeuft(false); setRestMs(0); }
  };
  const los = () => { phaseStart(idx); setLaeuft(true); };
  const reset = () => { setLaeuft(false); setIdx(0); setRestMs(plan[0].sekunden * 1000); };
  const neuBauen = () => {
    const r = parseInt((document.getElementById("pm_runden") as HTMLInputElement)?.value ?? "4") || 4;
    const a = parseInt((document.getElementById("pm_arbeit") as HTMLInputElement)?.value ?? "25") || 25;
    const p = pomodoroPlan({ runden: r, arbeitMin: a });
    setPlan(p); setIdx(0); setRestMs(p[0].sekunden * 1000); setLaeuft(false);
  };

  const aktuell = plan[idx];
  const farbe = aktuell.art === "arbeit" ? "#e0404d" : "#8fa5ae";

  return (
    <div className="wow-card" style={{ padding: 20 }}>
      <div style={{ textAlign: "center", fontWeight: 700, color: farbe, marginBottom: 2 }}>{aktuell.label}</div>
      <div role="status" aria-live="polite" style={{ ...anzeigeStil, color: farbe }}>{formatZeit(restMs)}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 12 }}>
        {!laeuft ? <button onClick={los}>▶ Start</button> : <button onClick={() => setLaeuft(false)}>⏸ Pause</button>}
        <button onClick={weiter}>⏭ Nächste Phase</button>
        <button onClick={reset}>↺ Zurücksetzen</button>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center", flexWrap: "wrap", fontSize: 12.5, opacity: 0.85 }}>
        <label>Runden <input id="pm_runden" type="number" defaultValue={4} min={1} max={12} style={{ width: 52 }} /></label>
        <label>Fokus-Min <input id="pm_arbeit" type="number" defaultValue={25} min={1} max={90} style={{ width: 52 }} /></label>
        <button onClick={neuBauen}>Plan bauen</button>
        <span>· gesamt ~{Math.round(planDauer(plan) / 60)} Min</span>
      </div>
    </div>
  );
}
