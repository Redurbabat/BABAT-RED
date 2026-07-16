import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  playerSubscribe, playerPause, playerWeiter, weiterSchalten, setzeBoost, boostAktiv, type PlayerStatus,
} from "../services/PlayerEngine";

/* ============================================================
 * 🏋️ Gym-Modus (MEGA-500 K10 #238/#239/#236) — RIESIGE Buttons für
 * verschwitzte Hände: Play/Pause, Skip, Lautstärke-Boost. Vollflächiges
 * Overlay, große Touch-Ziele, Esc/✕ schließt. Ehrlich: der Boost hebt
 * per WebAudio-Gain (+35 %) — Gehörschutz-Hinweis inklusive.
 * ============================================================ */
export function GymModus({ akzent, onClose }: { akzent: string; onClose: () => void }) {
  const [s, setS] = useState<PlayerStatus | null>(null);
  const [boost, setBoost] = useState(boostAktiv());
  useEffect(() => playerSubscribe(setS), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const track = s && s.index >= 0 ? s.queue[s.index] : null;
  const gross = {
    fontSize: 44, borderRadius: 20, border: `2px solid ${akzent}66`, background: "rgba(255,255,255,.06)",
    color: "inherit", cursor: "pointer", padding: "26px 0", width: "100%",
  } as const;

  // Portal: raus aus dem wow-card-Stacking-Context, sonst liegt das
  // fixed-Overlay unter späteren Karten.
  return createPortal(
    <div role="dialog" aria-label="Gym-Modus" data-e2e="gym-overlay"
      style={{ position: "fixed", inset: 0, zIndex: 5000, background: "#05070d", display: "flex", flexDirection: "column", padding: "18px 16px", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <b style={{ fontSize: 18 }}>🏋️ Gym-Modus</b>
        <span style={{ flex: 1, fontSize: 13, opacity: 0.7, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {track ? `🎵 ${track.titel}` : "kein Titel geladen — erst in 📚 Bibliothek starten"}
        </span>
        <button onClick={onClose} aria-label="Schließen" title="Schließen" data-e2e="gym-zu"
          style={{ background: "none", border: "none", color: "inherit", fontSize: 26, cursor: "pointer", padding: "4px 10px" }}>✕</button>
      </div>

      <button style={{ ...gross, flex: 2, fontSize: 72, background: `${akzent}1c` }} data-e2e="gym-playpause"
        onClick={() => (s?.spielt ? playerPause() : playerWeiter())} aria-label={s?.spielt ? "Pause" : "Weiter"}>
        {s?.spielt ? "⏸" : "▶"}
      </button>
      <button style={{ ...gross, flex: 1 }} onClick={() => void weiterSchalten()} aria-label="Nächster Titel">⏭ Nächster</button>
      <button style={{ ...gross, flex: 1, background: boost ? "rgba(239,68,68,.25)" : "rgba(255,255,255,.06)" }}
        data-e2e="gym-boost"
        onClick={() => { const an = !boost; setzeBoost(an); setBoost(an); }} aria-label="Lautstärke-Boost">
        {boost ? "🔊 BOOST AN" : "🔊 Boost"}
      </button>
      <div style={{ fontSize: 11, opacity: 0.5, textAlign: "center" }}>
        Boost = +35 % — Gehör schützen, Pausen machen. Esc oder ✕ zum Schließen.
      </div>
    </div>,
    document.body,
  );
}
