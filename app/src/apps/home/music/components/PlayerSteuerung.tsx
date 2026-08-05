import { useEffect, useState } from "react";
import {
  playerSubscribe, playerPause, playerWeiter, playerStopp, weiterSchalten, zurueck, springe, springeZu,
  setzeRepeat, setzeShuffle, setzeStoppNachSong, setzeTempo, toggleAbLoop, setzeBalance, setzeMono, zufallsSong,
  type PlayerStatus,
} from "../services/PlayerEngine";
import { GymModus } from "./GymModus";
import { useDB } from "../../../../hooks/useDB";
import { setzeDaumen, daumenFuer } from "../services/DjService";

/* ============================================================
 * ▶️ Player-Leiste (MEGA-500 K1) — springbarer Fortschritt (#2), ⏮⏯⏭ (#1),
 * ±10 s (#11), Shuffle (#4), Repeat (#5), Tempo (#10), A-B-Loop (#14),
 * Stopp-nach-Song (#21), Zufall (#23), Balance/Mono (#24/#25).
 * ============================================================ */
function fmt(s: number): string {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function PlayerSteuerung({ akzent }: { akzent: string }) {
  const [s, setS] = useState<PlayerStatus | null>(null);
  const [mehr, setMehr] = useState(false);
  const [gym, setGym] = useState(false); // K10 #238
  const [db, update] = useDB();
  useEffect(() => playerSubscribe(setS), []);
  if (!s || s.index < 0 || !s.queue.length) return null;
  const track = s.queue[s.index];
  const anteil = s.dauerS > 0 ? s.positionS / s.dauerS : 0;
  const daumen = track ? daumenFuer(db, track.id) : 0; // K11 #266

  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="player-leiste">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <b style={{ fontSize: 13, flex: 1, minWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} data-e2e="player-titel">
          🎵 {track?.titel ?? "—"}
        </b>
        {track && (
          <span style={{ display: "flex", gap: 2 }}>
            <button className="wow-chip" style={{ fontSize: 10, background: daumen === 1 ? `${akzent}2e` : undefined }}
              data-e2e="daumen-hoch" aria-label="Gefällt mir" title="Gefällt mir — der DJ spielt es öfter"
              onClick={() => update(setzeDaumen(track.id, 1))}>👍</button>
            <button className="wow-chip" style={{ fontSize: 10, background: daumen === -1 ? "rgba(239,68,68,.25)" : undefined }}
              aria-label="Gefällt mir nicht" title="Nicht mein Ding — fliegt aus dem DJ-Mix"
              onClick={() => update(setzeDaumen(track.id, -1))}>👎</button>
          </span>
        )}
        <span style={{ fontSize: 10.5, opacity: 0.6 }}>{s.index + 1}/{s.queue.length}</span>
        {s.abLoop && <span className="wow-chip" style={{ fontSize: 9.5 }} title="A-B-Loop aktiv">🔁 A–B</span>}
        {s.stoppNachSong && <span className="wow-chip" style={{ fontSize: 9.5 }} title="stoppt nach diesem Song">⏹ danach</span>}
      </div>

      {/* #2: springbarer Fortschritt */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span style={{ fontSize: 10.5, opacity: 0.7, minWidth: 34, textAlign: "right" }}>{fmt(s.positionS)}</span>
        <input type="range" min={0} max={1000} value={Math.round(anteil * 1000)} aria-label="Fortschritt"
          data-e2e="player-fortschritt" style={{ flex: 1 }}
          onChange={(e) => springeZu(Number(e.target.value) / 1000)} />
        <span style={{ fontSize: 10.5, opacity: 0.7, minWidth: 34 }}>{fmt(s.dauerS)}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="wow-chip" onClick={() => springe(-10)} title="10 s zurück" aria-label="10 Sekunden zurück">↺10</button>
        <button className="wow-chip" onClick={() => void zurueck()} title="Vorheriger Titel" aria-label="Vorheriger Titel">⏮</button>
        <button className="wow-btn" data-e2e="player-playpause" style={{ minWidth: 52 }}
          onClick={() => (s.spielt ? playerPause() : playerWeiter())} aria-label={s.spielt ? "Pause" : "Weiter"}>
          {s.spielt ? "⏸" : "▶"}
        </button>
        <button className="wow-chip" data-e2e="player-next" onClick={() => void weiterSchalten()} title="Nächster Titel" aria-label="Nächster Titel">⏭</button>
        <button className="wow-chip" onClick={() => springe(10)} title="10 s vor" aria-label="10 Sekunden vor">10↻</button>
        <button className="wow-chip" onClick={() => playerStopp()} title="Stopp (leert die Warteschlange)" aria-label="Stopp">⏹</button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="wow-chip" style={{ fontSize: 10.5, background: s.shuffle ? `${akzent}2e` : undefined }}
          onClick={() => setzeShuffle(!s.shuffle)} aria-label="Zufallswiedergabe" title="Shuffle">🔀</button>
        <button className="wow-chip" style={{ fontSize: 10.5, background: s.repeat !== "aus" ? `${akzent}2e` : undefined }}
          onClick={() => setzeRepeat(s.repeat === "aus" ? "liste" : s.repeat === "liste" ? "track" : "aus")}
          title={`Repeat: ${s.repeat}`}>
          {s.repeat === "track" ? "🔂" : "🔁"}{s.repeat === "aus" ? " aus" : ""}
        </button>
        <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => zufallsSong()} aria-label="Zufalls-Song" title="Zufalls-Song aus der Warteschlange">🎲</button>
        <button className="wow-chip" style={{ fontSize: 10.5, background: s.stoppNachSong ? `${akzent}2e` : undefined }}
          onClick={() => setzeStoppNachSong(!s.stoppNachSong)} title="Nach diesem Song stoppen">⏹ nach Song</button>
        <button className="wow-chip" style={{ fontSize: 10.5, background: s.abLoop ? `${akzent}2e` : undefined }}
          onClick={() => toggleAbLoop()} title="A-B-Loop: 1. Klick = A jetzt, 2. Klick = B jetzt, 3. Klick = aus (Übungsstelle wiederholen)">🔁 A-B</button>
        <button className="wow-chip" style={{ fontSize: 10.5 }} data-e2e="gym-auf" onClick={() => setGym(true)}
          aria-label="Gym-Modus" title="Gym-Modus: riesige Buttons + Lautstärke-Boost">🏋️</button>
        <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => setMehr((v) => !v)} aria-expanded={mehr} aria-label="Weitere Einstellungen" title="Tempo, Balance, Mono">⚙ {mehr ? "▴" : "▾"}</button>
      </div>
      {gym && <GymModus akzent={akzent} onClose={() => setGym(false)} />}

      {mehr && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8, flexWrap: "wrap", fontSize: 11 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
            ⏱ Tempo
            <select value={s.tempo} onChange={(e) => setzeTempo(Number(e.target.value))} aria-label="Wiedergabe-Tempo">
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((t) => <option key={t} value={t}>{t}×</option>)}
            </select>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
            ↔ Balance
            <input type="range" min={-100} max={100} value={Math.round(s.balance * 100)} style={{ width: 90 }}
              aria-label="Balance links/rechts" disabled={s.mono}
              onChange={(e) => setzeBalance(Number(e.target.value) / 100)} />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
            <input type="checkbox" checked={s.mono} onChange={(e) => setzeMono(e.target.checked)} /> Mono
          </label>
        </div>
      )}
    </div>
  );
}
