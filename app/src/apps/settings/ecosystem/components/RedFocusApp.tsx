import { useEffect, useRef, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { spaceById } from "../EcosystemService";
import { setKV, useKV } from "../RecordsService";
import { zaehlePomodoro } from "../../../projects/fokus/services/PomodoroService";

/* 🎯 RED Focus — Pomodoro-Timer (25 min Fokus / 5 min Pause) mit
 * Session-Zähler (persistent). Start/Pause/Reset. */
const WORK = 25 * 60;
const BREAK = 5 * 60;

export function RedFocusApp({ spaceId, onBack }: { spaceId: string; onBack: () => void }) {
  const space = spaceById(spaceId);
  const farbe = space?.colorHint ?? "#f472b6";
  const sessions = useKV(spaceId, "sessions");
  const sessionsRef = useRef(sessions);
  sessionsRef.current = sessions;

  const [mode, setMode] = useState<"work" | "break">("work");
  const [left, setLeft] = useState(WORK);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (left !== 0) return;
    if (mode === "work") {
      setKV(spaceId, "sessions", sessionsRef.current + 1);
      zaehlePomodoro(); // 500er #348: Tageszähler für RED Fokus
      setMode("break");
      setLeft(BREAK);
    } else {
      setMode("work");
      setLeft(WORK);
    }
  }, [left, mode, spaceId]);

  const reset = () => { setRunning(false); setMode("work"); setLeft(WORK); };
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const gesamt = mode === "work" ? WORK : BREAK;
  const pct = Math.round(((gesamt - left) / gesamt) * 100);

  return (
    <div className="wow-view">
      <AuroraBackground accent={farbe} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Space-Detail</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: farbe }}>{space?.icon} {space?.redName} · FOKUS</p>
          <h1>{space?.displayName}</h1>
          <p>Pomodoro: 25 Minuten fokussiert, 5 Minuten Pause. Ein Klick — los.</p>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16, placeItems: "center" }}>
        <div className="wow-card" style={{ padding: 28, display: "grid", gap: 16, placeItems: "center", minWidth: 280 }}>
          <span className="wow-chip" style={{ borderColor: farbe, color: farbe }}>
            {mode === "work" ? "🎯 Fokus" : "☕ Pause"}
          </span>
          <div style={{ fontSize: 64, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: farbe, letterSpacing: 2 }}>
            {mm}:{ss}
          </div>
          <div role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Fokus-Fortschritt" style={{ width: 240, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: farbe, transition: "width 1s linear" }} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="wow-btn primary" onClick={() => setRunning((r) => !r)}>
              {running ? "⏸ Pause" : "▶ Start"}
            </button>
            <button className="wow-btn" onClick={reset}>↺ Reset</button>
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, textAlign: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: farbe }}>{sessions}</div>
          <div style={{ fontSize: 13, opacity: 0.7 }}>abgeschlossene Fokus-Sessions</div>
        </div>
      </div>
    </div>
  );
}
