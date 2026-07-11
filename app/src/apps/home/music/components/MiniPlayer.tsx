import { useEffect, useState } from "react";
import { subscribe, pausiere, weiter, stoppe, KLANGWELTEN, type SoundStatus } from "../services/SoundEngine";
import { playerSubscribe, playerPause, playerWeiter, playerStopp, weiterSchalten, type PlayerStatus } from "../services/PlayerEngine";

/* ============================================================
 * 🎧 Globaler Mini-Player (100er-Liste #1 · MEGA-500 K2 #41) — hängt in der
 * RedOsShell und ist überall sichtbar; Klangwelten (SoundEngine) UND eigene
 * Titel (PlayerEngine) laufen beim Modul-Wechsel weiter. Beide Engines sind
 * Singletons — der Mini-Player ist nur die Fernbedienung.
 * ============================================================ */
export function MiniPlayer() {
  const [s, setS] = useState<SoundStatus | null>(null);
  const [p, setP] = useState<PlayerStatus | null>(null);
  useEffect(() => subscribe(setS), []);
  useEffect(() => playerSubscribe(setP), []);

  const klangAktiv = !!s?.klang;
  const trackAktiv = !!p && p.index >= 0 && p.queue.length > 0;
  if (!klangAktiv && !trackAktiv) return null;
  const k = KLANGWELTEN.find((x) => x.id === s?.klang);
  const track = trackAktiv ? p!.queue[p!.index] : null;

  const btn = (onClick: () => void, label: string, inhalt: string, klein = false) => (
    <button onClick={onClick} aria-label={label}
      style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: klein ? 12 : 15, opacity: klein ? 0.7 : 1, padding: "0 2px" }}>
      {inhalt}
    </button>
  );

  return (
    <div className="red-mini-player" data-mini-player="1" role="region" aria-label="Mini-Player"
      style={k ? { borderColor: `${k.farbe}66`, boxShadow: `0 6px 24px rgba(0,0,0,.35), 0 0 12px ${k.farbe}22` } : undefined}>
      {klangAktiv && (
        <>
          <span style={{ fontSize: 15 }}>{k?.icon ?? "🎵"}</span>
          <span style={{ fontSize: 11.5, fontWeight: 600, maxWidth: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {k?.name ?? "Klang"}
          </span>
          {s?.autoPausiert && <span style={{ fontSize: 9.5, opacity: 0.65 }} title="pausiert für die Karteikarten-Frage">🃏</span>}
          {s?.sleepBis && <span style={{ fontSize: 9.5, opacity: 0.65 }} title="Sleep-Timer aktiv">💤</span>}
          {s?.zyklus && (
            <span style={{ fontSize: 9.5, opacity: 0.75 }} title={`Lern-Zyklus Runde ${s.zyklus.runde}/${s.zyklus.runden}`}>
              {s.zyklus.phase === "arbeit" ? "🔊" : "🤫"} {s.zyklus.runde}/{s.zyklus.runden}
            </span>
          )}
          {btn(() => (s?.spielt ? pausiere() : weiter()), s?.spielt ? "Pause" : "Weiter", s?.spielt ? "⏸" : "▶")}
          {btn(() => stoppe(), "Stopp", "✕", true)}
        </>
      )}
      {klangAktiv && track && <span style={{ opacity: 0.25 }}>·</span>}
      {track && (
        <>
          <span style={{ fontSize: 13 }}>🎵</span>
          <span style={{ fontSize: 11.5, fontWeight: 600, maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} data-e2e="mini-track">
            {track.titel}
          </span>
          {btn(() => (p!.spielt ? playerPause() : playerWeiter()), p!.spielt ? "Titel pausieren" : "Titel weiter", p!.spielt ? "⏸" : "▶")}
          {btn(() => void weiterSchalten(), "Nächster Titel", "⏭", true)}
          {btn(() => playerStopp(), "Titel stoppen", "✕", true)}
        </>
      )}
    </div>
  );
}
