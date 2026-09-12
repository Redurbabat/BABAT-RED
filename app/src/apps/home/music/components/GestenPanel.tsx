import { useEffect, useState } from "react";
import {
  gestenSubscribe, starteGesten, stoppeGesten, setzeGeste, setzeEmpfindlichkeit, type GestenStatus,
} from "../services/GestenService";
import type { Empfindlichkeit } from "../services/GestenDetektoren";

/* ============================================================
 * 🖐 Freihand-Steuerung (Teil B, Gesten-Welle 1) — 👏👏 Play/Pause ·
 * 🎵 Pfeifen = Musik an · 📳 Schütteln = Zufalls-Klang. Live-Feedback (B24),
 * Empfindlichkeit (B26), ehrlicher Datenschutz-Hinweis (B39), Akku-Guard (B40).
 * Kamera-Handgesten (B1/B2) = MediaPipe-Dependency-Entscheid → bewusst offen.
 * ============================================================ */
const ARTEN: { art: "klatsch" | "pfeifen" | "schuetteln"; icon: string; label: string; tut: string }[] = [
  { art: "klatsch", icon: "👏", label: "Doppel-Klatschen", tut: "Play/Pause" },
  { art: "pfeifen", icon: "🎵", label: "Pfeifen", tut: "Musik an" },
  { art: "schuetteln", icon: "📳", label: "Schütteln (mobil)", tut: "Zufalls-Klang" },
];
const ART_ANZEIGE: Record<string, string> = { klatsch2: "👏👏 Doppel-Klatschen", pfeifen: "🎵 Pfeifen", schuetteln: "📳 Schütteln" };

export function GestenPanel({ showToast }: { showToast: (m: string) => void }) {
  const [g, setG] = useState<GestenStatus | null>(null);
  useEffect(() => gestenSubscribe(setG), []);
  // Beim Verlassen des Moduls die Erkennung (und damit das Mikro) freigeben.
  useEffect(() => () => stoppeGesten(), []);
  if (!g) return null;

  const toggleAn = async () => {
    if (g.an) { stoppeGesten(); return; }
    const ok = await starteGesten();
    showToast(ok ? "🖐 Freihand-Steuerung an — Mikro bleibt lokal" : (g.hinweis ?? "Start nicht möglich"));
  };

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="gesten-panel">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <b style={{ fontSize: 13 }}>🖐 Freihand-Steuerung</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>ohne Hände an der Tastatur — z. B. auf der Baustelle</span>
        <button className="wow-btn" data-e2e="gesten-toggle" onClick={toggleAn}
          style={{ marginLeft: "auto", fontSize: 12, padding: "6px 14px" }}>
          {g.an ? "⏹ Aus" : "▶ Aktivieren"}
        </button>
      </div>

      {/* B28 Cheatsheet + Schalter je Geste */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
        {ARTEN.map((a) => (
          <label key={a.art} className="wow-chip" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, cursor: "pointer", opacity: g[a.art] ? 1 : 0.5 }}>
            <input type="checkbox" checked={g[a.art]} onChange={(e) => setzeGeste(a.art, e.target.checked)} />
            {a.icon} {a.label} <span style={{ opacity: 0.6 }}>→ {a.tut}</span>
          </label>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11 }}>Empfindlichkeit:</span>
        {([1, 2, 3] as Empfindlichkeit[]).map((e) => (
          <button key={e} className="wow-chip" data-e2e={`gesten-empf-${e}`}
            style={{ fontSize: 10.5, background: g.empfindlichkeit === e ? "rgba(30,215,96,.18)" : undefined }}
            onClick={() => setzeEmpfindlichkeit(e)}>
            {e === 1 ? "streng" : e === 2 ? "normal" : "locker"}
          </button>
        ))}
        {/* B24: Live-Feedback der letzten Erkennung */}
        {g.an && (
          <span className="wow-chip" data-e2e="gesten-zuletzt" style={{ fontSize: 10.5, marginLeft: "auto" }}>
            {g.zuletzt ? `zuletzt: ${ART_ANZEIGE[g.zuletzt.art] ?? g.zuletzt.art} · ${new Date(g.zuletzt.zeit).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "lausche… (👏👏 probieren)"}
          </span>
        )}
      </div>

      {g.hinweis && <div style={{ fontSize: 11, color: "var(--red-ink-warn)", marginTop: 8 }}>{g.hinweis}</div>}
      <div style={{ fontSize: 10, opacity: 0.5, marginTop: 8 }}>
        🎙 B39: Das Mikrofon wird NUR lokal analysiert — nichts wird aufgenommen, gespeichert oder gesendet;
        beim Verlassen des Moduls geht es aus. 🔋 B40: unter 15 % Akku bleiben Gesten aus.
        🖐 Kamera-Handgesten (Wischen/Zeigen) brauchen ein ~8-MB-Modell (MediaPipe) — sag Bescheid, wenn RED das laden darf.
      </div>
    </div>
  );
}
