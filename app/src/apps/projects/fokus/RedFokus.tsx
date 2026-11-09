import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { sammleFokus, fokusStats, toggleTodo, neuesTodo, type FokusPunkt } from "./services/FokusService";
import { pomodorosHeute } from "./services/PomodoroService";
import "./RedFokus.css";

/* ============================================================
 * ✅ RED Fokus — alle offenen Dinge an einem Ort.
 * ============================================================ */

const AKZENT = "#e0404d";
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
    <div className="red-focus-view" style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div className="red-focus-content">
        <div className="red-focus-heading">
          <GlowRing value={stats.gesamt === 0 ? 100 : Math.max(0, 100 - stats.ueberfaellig * 20)} size={54} color={AKZENT} />
          <div className="red-focus-heading-copy">
            <h1 style={{ margin: 0, fontSize: 24 }}>✅ RED Fokus</h1>
            <div>
              {stats.gesamt} offene Punkte{stats.ueberfaellig > 0 ? ` · ${stats.ueberfaellig} überfällig` : ""} — aus To-Dos, Notizen, Schule & Zielen.
              {/* 500er #348: heutige Pomodoro-Sessions (Timer im Ecosystem-Space) */}
              {pomodorosHeute() > 0 && <span data-e2e="pomodoro-heute"> · 🍅 {pomodorosHeute()} Pomodoro{pomodorosHeute() === 1 ? "" : "s"} heute</span>}
            </div>
          </div>
        </div>

        {/* Schnell-Anlegen */}
        <div className="wow-card red-focus-create">
          <input value={neu} onChange={(e) => setNeu(e.target.value)} placeholder="Neue Aufgabe…" aria-label="Neue Aufgabe"
            onKeyDown={(e) => { if (e.key === "Enter" && neu.trim()) { update(neuesTodo(neu)); setNeu(""); showToast("Aufgabe hinzugefügt"); } }}
            />
          <button type="button" className="wow-btn" onClick={() => { if (neu.trim()) { update(neuesTodo(neu)); setNeu(""); showToast("Aufgabe hinzugefügt"); } }}>+ Hinzufügen</button>
        </div>

        {punkte.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center" }}>
            <div style={{ fontSize: 40 }}>🎉</div>
            <h2 style={{ marginTop: 8 }}>Alles erledigt</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>Keine offenen Aufgaben, Hausaufgaben oder fälligen Ziele. Stark!</p>
          </div>
        ) : (
          <div className="red-focus-items">
            {punkte.map((p) => (
              <div key={p.id} className="wow-card red-focus-item" data-overdue={p.ueberfaellig ? "true" : "false"}>
                {p.toggelbar ? (
                  <button type="button" className="red-focus-complete" onClick={() => update(toggleTodo(p.id.slice(5)))}
                    aria-label={`Aufgabe „${p.text}“ als erledigt markieren`} title="Als erledigt markieren" />
                ) : (
                  <span style={{ fontSize: 18 }}>{ICON[p.quelle]}</span>
                )}
                <div className="red-focus-item-copy">
                  <div className="red-focus-item-title">{p.text}</div>
                  {p.detail && <div className="red-focus-item-detail">{p.detail}{p.ueberfaellig ? " · überfällig" : ""}</div>}
                </div>
                <button type="button" className="wow-chip red-focus-open" aria-label={`„${p.text}“ öffnen`} onClick={() => onNavigate(p.tab)}>öffnen →</button>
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
