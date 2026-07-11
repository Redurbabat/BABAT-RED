import { useEffect, useState } from "react";
import { subscribe, pausiere, weiter, stoppe, KLANGWELTEN, type SoundStatus } from "../services/SoundEngine";

/* ============================================================
 * 🎧 Globaler Mini-Player (100er-Liste #1) — hängt in der RedOsShell und ist
 * überall sichtbar, solange ein Klang läuft; der Klang selbst lebt in der
 * Sound Engine (Singleton) und läuft beim Modul-Wechsel weiter. In Block 4
 * übernimmt derselbe Player Spotify/YouTube (eine UI für alle Quellen).
 * ============================================================ */
export function MiniPlayer() {
  const [s, setS] = useState<SoundStatus | null>(null);
  useEffect(() => subscribe(setS), []);
  if (!s || !s.klang) return null;
  const k = KLANGWELTEN.find((x) => x.id === s.klang);
  return (
    <div className="red-mini-player" data-mini-player="1" role="region" aria-label="Mini-Player"
      style={k ? { borderColor: `${k.farbe}66`, boxShadow: `0 6px 24px rgba(0,0,0,.35), 0 0 12px ${k.farbe}22` } : undefined}>
      <span style={{ fontSize: 15 }}>{k?.icon ?? "🎵"}</span>
      <span style={{ fontSize: 11.5, fontWeight: 600, maxWidth: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {k?.name ?? "Klang"}
      </span>
      {s.autoPausiert && <span style={{ fontSize: 9.5, opacity: 0.65 }} title="pausiert für die Karteikarten-Frage">🃏</span>}
      {s.sleepBis && <span style={{ fontSize: 9.5, opacity: 0.65 }} title="Sleep-Timer aktiv">💤</span>}
      {s.zyklus && (
        <span style={{ fontSize: 9.5, opacity: 0.75 }} title={`Lern-Zyklus Runde ${s.zyklus.runde}/${s.zyklus.runden}`}>
          {s.zyklus.phase === "arbeit" ? "🔊" : "🤫"} {s.zyklus.runde}/{s.zyklus.runden}
        </span>
      )}
      <button onClick={() => (s.spielt ? pausiere() : weiter())} aria-label={s.spielt ? "Pause" : "Weiter"}
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, padding: "0 2px" }}>
        {s.spielt ? "⏸" : "▶"}
      </button>
      <button onClick={() => stoppe()} aria-label="Stopp"
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 12, opacity: 0.7, padding: "0 2px" }}>
        ✕
      </button>
    </div>
  );
}
