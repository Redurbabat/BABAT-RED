import { useMemo, useState } from "react";
import {
  NOTEN, SKALEN, AKKORDE, QUINTENZIRKEL, toeneAus, noteZuFreq, noteIndex, diatonischeAkkorde, type Note,
} from "../services/Musiktheorie";

/* ============================================================
 * 🎼 Theorie-Panel — Skalen, Akkorde, Quintenzirkel + Anhören.
 * Feature-Idee aus rhythmverse-3d, clean-room neu (kein Fremdcode).
 * ============================================================ */

let ctx: AudioContext | null = null;
function spiele(toene: Note[], arpeggio: boolean) {
  ctx = ctx ?? new AudioContext();
  const start = ctx.currentTime + 0.02;
  const dauer = arpeggio ? 0.28 : 0.9;
  toene.forEach((t, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = "triangle";
    osc.frequency.value = noteZuFreq(t, 4);
    const t0 = arpeggio ? start + i * dauer : start;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    osc.connect(gain); gain.connect(ctx!.destination);
    osc.start(t0); osc.stop(t0 + dauer + 0.05);
  });
}

function spieleAkkorde(liste: Note[][], proAkkord = 0.85) {
  ctx = ctx ?? new AudioContext();
  const start = ctx.currentTime + 0.05;
  liste.forEach((toene, ci) => {
    toene.forEach((t) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.value = noteZuFreq(t, 4);
      const t0 = start + ci * proAkkord;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + proAkkord * 0.95);
      osc.connect(gain); gain.connect(ctx!.destination);
      osc.start(t0); osc.stop(t0 + proAkkord);
    });
  });
}

export function TheoriePanel({ akzent }: { akzent: string; showToast: (m: string) => void }) {
  const [modus, setModus] = useState<"skala" | "akkord">("skala");
  const [grund, setGrund] = useState<Note>("C");
  const [skalaId, setSkalaId] = useState("dur");
  const [akkordId, setAkkordId] = useState("dur");

  const toene = useMemo(() => {
    if (modus === "skala") return toeneAus(grund, SKALEN.find((s) => s.id === skalaId)!.schritte);
    return toeneAus(grund, AKKORDE.find((a) => a.id === akkordId)!.schritte);
  }, [modus, grund, skalaId, akkordId]);

  const aktivIdx = useMemo(() => new Set(toene.map((t) => noteIndex(t))), [toene]);
  const stufen = useMemo(
    () => (modus === "skala" ? diatonischeAkkorde(grund, SKALEN.find((s) => s.id === skalaId)!.schritte) : []),
    [modus, grund, skalaId],
  );

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        {(["skala", "akkord"] as const).map((m) => (
          <button key={m} className="wow-chip" onClick={() => setModus(m)}
            style={{ cursor: "pointer", background: modus === m ? `${akzent}33` : undefined, fontWeight: modus === m ? 700 : 400 }}>
            {m === "skala" ? "🎵 Skalen" : "🎹 Akkorde"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={grund} onChange={(e) => setGrund(e.target.value as Note)} style={selStil} aria-label="Grundton">
          {NOTEN.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        {modus === "skala" ? (
          <select value={skalaId} onChange={(e) => setSkalaId(e.target.value)} style={selStil} aria-label="Skala">
            {SKALEN.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        ) : (
          <select value={akkordId} onChange={(e) => setAkkordId(e.target.value)} style={selStil} aria-label="Akkord">
            {AKKORDE.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        )}
        <button className="wow-btn" style={{ fontSize: 12 }} data-e2e="theorie-play"
          onClick={() => spiele(toene, modus === "skala")}>▶ Anhören</button>
      </div>

      {/* Töne als Chips */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }} data-e2e="theorie-toene">
        {toene.map((t, i) => (
          <span key={i} className="wow-chip" style={{ background: `${akzent}22`, fontWeight: 600 }}>{t}</span>
        ))}
      </div>

      {/* Stufenakkorde (nur bei 7-Ton-Skalen) */}
      {stufen.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6 }}>STUFENAKKORDE</div>
            <button className="wow-chip" data-e2e="progression-play" style={{ cursor: "pointer" }}
              onClick={() => spieleAkkorde([0, 4, 5, 3].map((i) => stufen[i].toene))}>▶ I–V–vi–IV</button>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="stufen">
            {stufen.map((a) => (
              <button key={a.stufe} onClick={() => spieleAkkorde([a.toene])} className="wow-chip"
                style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, minWidth: 46 }}>
                <span style={{ fontSize: 11, opacity: 0.6 }}>{a.symbol}</span>
                <b>{a.toene[0]}{a.typ === "moll" ? "m" : a.typ === "dim" ? "°" : a.typ === "aug" ? "+" : ""}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quintenzirkel */}
      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>QUINTENZIRKEL</div>
        <svg viewBox="0 0 220 220" style={{ width: "100%", maxWidth: 260, display: "block", margin: "0 auto" }}>
          <circle cx="110" cy="110" r="92" fill="none" stroke="rgba(255,255,255,0.1)" />
          {QUINTENZIRKEL.map((n, i) => {
            const winkel = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const x = 110 + Math.cos(winkel) * 92;
            const y = 110 + Math.sin(winkel) * 92;
            const aktiv = aktivIdx.has(noteIndex(n));
            const grundton = noteIndex(n) === noteIndex(grund);
            return (
              <g key={n}>
                <circle cx={x} cy={y} r="17" fill={grundton ? akzent : aktiv ? `${akzent}55` : "rgba(255,255,255,0.06)"} stroke={aktiv ? akzent : "transparent"} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight={aktiv ? 700 : 400} fill={grundton ? "#04120a" : "#fff"}>{n}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const selStil: React.CSSProperties = {
  fontSize: 13, padding: "7px 10px", borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit",
};
