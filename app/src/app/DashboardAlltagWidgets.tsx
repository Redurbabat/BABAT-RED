import { useState } from "react";
import { useDB } from "../hooks/useDB";
import type { TabId } from "./redOsSpaces";
import { TiltCard } from "../components/wow/TiltCard";
import { iso } from "../utils/date";
import {
  addEintrag, entryHours, stempelStart, stempelEnde, getStempelStart,
} from "../apps/projects/baustelle/services/BaustelleService";

/* ============================================================
 * 🧰 Alltag-Widgets fürs Dashboard (500er #341 + #348) — Muster
 * DashboardExtraWidgets: Inline-Status statt Toast.
 * ============================================================ */

/** ⏱ Baustellen-Stunden (500er #341): heutige Stunden + Stempel-Uhr —
 * Start/Stop bucht direkt einen Arbeits-Eintrag im Baustellen-Modul. */
export function BaustellenWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const [status, setStatus] = useState("");
  const [laeuftSeit, setLaeuftSeit] = useState<string | null>(getStempelStart());

  const heute = iso(new Date());
  const stundenHeute = db.baustelle
    .filter((e) => e.datum === heute && e.typ === "arbeit")
    .reduce((s, e) => s + entryHours(e), 0);

  function handleStart() {
    const zeit = stempelStart();
    setLaeuftSeit(zeit);
    setStatus(`▶ Läuft seit ${zeit}`);
  }

  function handleStop() {
    const start = laeuftSeit;
    const ende = stempelEnde();
    if (!start || !ende) { setStatus("Kein laufender Stempel."); setLaeuftSeit(null); return; }
    update(addEintrag({
      typ: "arbeit", datum: heute, start, ende, pause: 0,
      baustelleId: db.baustellen[0]?.id || "", km: 0, spesen: 0, wetter: "", taetigkeit: "",
    }));
    setLaeuftSeit(null);
    setStatus(`✅ ${start}–${ende} gebucht — Pause/Details im Modul nachtragen.`);
  }

  return (
    <TiltCard className="wow-card" onClick={() => onNavigate("baustelle")} style={{ cursor: "pointer" }}>
      <strong>⏱ Baustelle heute</strong>
      <div style={{ fontSize: 22, fontWeight: 800, margin: "4px 0" }}>
        {stundenHeute > 0 ? `${stundenHeute.toFixed(2).replace(".", ",")} h` : "—"}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} onClick={(e) => e.stopPropagation()}>
        {laeuftSeit ? (
          <button className="wow-chip" onClick={handleStop} data-e2e="stempel-stop">⏹ Stopp ({laeuftSeit})</button>
        ) : (
          <button className="wow-chip" onClick={handleStart} data-e2e="stempel-start">▶ Einstempeln</button>
        )}
      </div>
      {status && <div style={{ fontSize: 11.5, marginTop: 6, opacity: 0.75 }}>{status}</div>}
    </TiltCard>
  );
}

/* 🍅 Pomodoro-Zähler (500er #348): Tages-Zähler in localStorage — der Timer
 * selbst lebt im Fokus-Modul; das Widget zeigt den Stand. */
const POMO_KEY = "redOs.pomodoroHeute";

export function lesePomodoroHeute(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(POMO_KEY) || "{}");
    return raw.datum === iso(new Date()) ? raw.n || 0 : 0;
  } catch {
    return 0;
  }
}

export function zaehlePomodoro(): number {
  const n = lesePomodoroHeute() + 1;
  try { localStorage.setItem(POMO_KEY, JSON.stringify({ datum: iso(new Date()), n })); } catch { /* Anzeige */ }
  return n;
}

export function PomodoroWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const n = lesePomodoroHeute();
  return (
    <TiltCard className="wow-card" onClick={() => onNavigate("fokus")} style={{ cursor: "pointer" }}>
      <strong>🍅 Pomodoro heute</strong>
      <div style={{ fontSize: 22, fontWeight: 800, margin: "4px 0" }}>{"🍅".repeat(Math.min(n, 8)) || "—"}{n > 8 ? ` +${n - 8}` : ""}</div>
      <small style={{ opacity: 0.65 }}>{n === 0 ? "Noch keine Fokus-Runde — im Fokus-Modul starten" : `${n} Runde${n === 1 ? "" : "n"} à 25 min geschafft`}</small>
    </TiltCard>
  );
}
