import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { sammleFokus, fokusStats, toggleTodo, neuesTodo, type FokusPunkt } from "./services/FokusService";
import { lesePomodoroHeute, zaehlePomodoro } from "../../../app/DashboardAlltagWidgets";

/* ============================================================
 * ✅ RED Fokus — alle offenen Dinge an einem Ort.
 * ============================================================ */

const AKZENT = "#f472b6";
const ICON: Record<FokusPunkt["quelle"], string> = { todo: "✅", notiz: "🧠", hausaufgabe: "📚", ziel: "🎯" };

export function RedFokus({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const punkte = useMemo(() => sammleFokus(db), [db]);
  const stats = useMemo(() => fokusStats(punkte), [punkte]);
  const [neu, setNeu] = useState("");

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <GlowRing value={stats.gesamt === 0 ? 100 : Math.max(0, 100 - stats.ueberfaellig * 20)} size={54} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>✅ RED Fokus</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              {stats.gesamt} offene Punkte{stats.ueberfaellig > 0 ? ` · ${stats.ueberfaellig} überfällig` : ""} — aus To-Dos, Notizen, Schule & Zielen.
            </div>
          </div>
        </div>

        {/* 🍅 Pomodoro (500er #348): 25-min-Runden, Zähler speist das Dashboard-Widget */}
        <PomodoroPanel />

        {/* Schnell-Anlegen */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", gap: 8 }}>
          <input value={neu} onChange={(e) => setNeu(e.target.value)} placeholder="Neue Aufgabe…" aria-label="Neue Aufgabe"
            onKeyDown={(e) => { if (e.key === "Enter" && neu.trim()) { update(neuesTodo(neu)); setNeu(""); showToast("Aufgabe hinzugefügt"); } }}
            style={{ flex: 1 }} />
          <button className="wow-btn" onClick={() => { if (neu.trim()) { update(neuesTodo(neu)); setNeu(""); showToast("Aufgabe hinzugefügt"); } }}>+ Hinzufügen</button>
        </div>

        {punkte.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center" }}>
            <div style={{ fontSize: 40 }}>🎉</div>
            <h2 style={{ marginTop: 8 }}>Alles erledigt</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>Keine offenen Aufgaben, Hausaufgaben oder fälligen Ziele. Stark!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {punkte.map((p) => (
              <div key={p.id} className="wow-card" style={{ padding: 12, display: "flex", alignItems: "center", gap: 12,
                borderLeft: `3px solid ${p.ueberfaellig ? "#f87171" : "var(--panel-2)"}` }}>
                {p.toggelbar ? (
                  <button onClick={() => update(toggleTodo(p.id.slice(5)))} aria-label="Erledigt"
                    style={{ width: 22, height: 22, borderRadius: 6, border: "2px solid var(--muted-c)", background: "transparent", cursor: "pointer", flexShrink: 0 }} />
                ) : (
                  <span style={{ fontSize: 18 }}>{ICON[p.quelle]}</span>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{p.text}</div>
                  {p.detail && <div style={{ fontSize: 11.5, opacity: 0.6 }}>{p.detail}{p.ueberfaellig ? " · überfällig" : ""}</div>}
                </div>
                <button className="wow-chip" style={{ fontSize: 12, whiteSpace: "nowrap" }} onClick={() => onNavigate(p.tab)}>öffnen →</button>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED Fokus bündelt nur — abhaken kannst du To-Dos direkt, den Rest im jeweiligen Bereich.
        </div>
      </div>
    </div>
  );
}

/** 🍅 Pomodoro-Panel (500er #348): 25-min-Countdown, solange der Tab offen
 * ist; fertige Runden zählen in den Tages-Zähler (Dashboard-Widget). */
function PomodoroPanel() {
  const [rest, setRest] = useState<number | null>(null);
  const [heute, setHeute] = useState(lesePomodoroHeute());
  const intRef = useRef<number>(0);

  useEffect(() => () => window.clearInterval(intRef.current), []);

  function starte() {
    window.clearInterval(intRef.current);
    setRest(25 * 60);
    intRef.current = window.setInterval(() => {
      setRest((r) => {
        if (r === null) return r;
        if (r <= 1) {
          window.clearInterval(intRef.current);
          setHeute(zaehlePomodoro());
          return null;
        }
        return r - 1;
      });
    }, 1000);
  }

  function stoppe() {
    window.clearInterval(intRef.current);
    setRest(null);
  }

  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} data-e2e="pomodoro-panel">
      <strong style={{ fontSize: 13 }}>🍅 Pomodoro</strong>
      {rest === null ? (
        <button className="wow-chip" onClick={starte} data-e2e="pomodoro-start">▶ 25 min starten</button>
      ) : (
        <>
          <span style={{ fontSize: 18, fontWeight: 800 }} role="timer">
            {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}
          </span>
          <button className="wow-chip" onClick={stoppe}>⏹ Abbrechen</button>
        </>
      )}
      <span style={{ fontSize: 12, opacity: 0.65, marginLeft: "auto" }}>
        Heute: {heute > 0 ? "🍅".repeat(Math.min(heute, 8)) + (heute > 8 ? ` +${heute - 8}` : "") : "—"}
      </span>
    </div>
  );
}
