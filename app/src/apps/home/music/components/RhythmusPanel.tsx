import { useEffect, useRef, useState } from "react";
import {
  metronomSubscribe, metronomStart, metronomStopp, metronomBpm, metronomTaktart, metronomUnterteilung, metronomSwing,
  metronomGroove, GROOVES, metronomAkzent, metronomLautstaerke, metronomPresets, speicherePreset, loeschePreset, wendePresetAn,
  tapTempo, tapGenauigkeit, letzteBeatZeiten, tempoName, type MetronomStatus, type MetronomPreset,
} from "../services/Metronom";

const UNTERTEILUNGEN: [number, string, string][] = [[1, "♩", "Viertel"], [2, "♫", "Achtel"], [3, "³", "Triole"], [4, "♬", "Sechzehntel"]];

/* ============================================================
 * 🥁 Rhythmus-Werkzeuge (MEGA-500 K12 #283 · K19 #453/#454):
 * Metronom (synthetisierte Klicks, Tap-Tempo) + Beat-Tap-Spiel
 * (Genauigkeit in ms gegen den laufenden Beat — 8 Taps, Ø-Wertung).
 * ============================================================ */
export function RhythmusPanel({ akzent }: { akzent: string }) {
  const [m, setM] = useState<MetronomStatus | null>(null);
  const [offsets, setOffsets] = useState<number[]>([]);
  const [presets, setPresets] = useState<MetronomPreset[]>(() => metronomPresets());
  const tapsRef = useRef<number[]>([]);
  useEffect(() => metronomSubscribe(setM), []);
  useEffect(() => () => metronomStopp(), []); // Modul verlassen = Stille

  const tap = () => {
    // Tap-Tempo (BPM aus den letzten Taps ableiten)
    tapsRef.current.push(performance.now());
    if (tapsRef.current.length > 8) tapsRef.current.shift();
    const bpm = tapTempo(tapsRef.current);
    if (bpm && !m?.laeuft) metronomBpm(bpm);
  };

  /** #453: Tap gegen den Beat — Abweichung in ms sammeln (Ø über 8). */
  const beatTap = () => {
    const off = tapGenauigkeit(performance.now(), letzteBeatZeiten());
    if (off === null) return;
    setOffsets((alt) => [...alt.slice(-7), off]);
  };
  const mittel = offsets.length ? Math.round(offsets.reduce((s, o) => s + o, 0) / offsets.length) : null;
  const wertung = mittel === null ? null : mittel < 60 ? "🎯 Beat-Maschine!" : mittel < 120 ? "👍 solide" : "🐌 üben, üben";

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="rhythmus-panel">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>🥁 Metronom & Beat-Tap</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>Klicks synthetisiert — lizenzfrei, offline</span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="metronom-start"
          onClick={() => (m?.laeuft ? metronomStopp() : metronomStart())}>
          {m?.laeuft ? "⏹ Stopp" : "▶ Start"}
        </button>
        <button className="wow-chip" style={{ fontSize: 12, padding: "3px 8px" }} aria-label="5 BPM langsamer" title="−5 BPM" onClick={() => metronomBpm((m?.bpm ?? 100) - 5)}>−</button>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
          <input type="range" min={40} max={220} value={m?.bpm ?? 100} style={{ width: 110 }} aria-label="BPM"
            onChange={(e) => metronomBpm(Number(e.target.value))} />
          <b data-e2e="metronom-bpm">{m?.bpm ?? 100} BPM</b>
          <span style={{ opacity: 0.55, fontStyle: "italic" }}>{tempoName(m?.bpm ?? 100)}</span>
        </label>
        <button className="wow-chip" style={{ fontSize: 12, padding: "3px 8px" }} aria-label="5 BPM schneller" title="+5 BPM" onClick={() => metronomBpm((m?.bpm ?? 100) + 5)}>+</button>
        <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={tap} title="Tempo klopfen (min. 3×)">👆 Tap-Tempo</button>
        <span style={{ display: "flex", gap: 4, alignItems: "center", fontSize: 11 }}>
          <span style={{ opacity: 0.55 }}>Takt:</span>
          {[2, 3, 4, 6].map((t) => (
            <button key={t} className="wow-chip" data-e2e={`taktart-${t}`} onClick={() => metronomTaktart(t)}
              style={{ cursor: "pointer", fontSize: 10.5, padding: "3px 7px", background: (m?.taktart ?? 4) === t ? `${akzent}33` : undefined, fontWeight: (m?.taktart ?? 4) === t ? 700 : 400 }}>
              {t}/4
            </button>
          ))}
        </span>
        {m?.laeuft && (
          <span style={{ display: "flex", gap: 4 }} aria-label="Taktanzeige">
            {Array.from({ length: m.taktart }, (_, i) => (
              <span key={i} style={{
                width: 10, height: 10, borderRadius: "50%",
                background: m.schlag === i ? (i === 0 ? "#eab308" : akzent) : "rgba(255,255,255,.15)",
              }} />
            ))}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 11 }}>
        <span style={{ opacity: 0.55 }}>Unterteilung:</span>
        {UNTERTEILUNGEN.map(([n, sym, titel]) => (
          <button key={n} className="wow-chip" data-e2e={`unterteilung-${n}`} title={titel} onClick={() => metronomUnterteilung(n)}
            style={{ cursor: "pointer", fontSize: 12, padding: "3px 9px", background: (m?.unterteilung ?? 1) === n ? `${akzent}33` : undefined, fontWeight: (m?.unterteilung ?? 1) === n ? 700 : 400 }}>
            {sym}
          </button>
        ))}
        <button className="wow-chip" data-e2e="swing" title="Swing-Feel (Achtel) — für Jazz/Blues; wirkt bei Achtel-Unterteilung"
          onClick={() => metronomSwing((m?.swing ?? 0) > 0 ? 0 : 0.33)}
          style={{ cursor: "pointer", fontSize: 11, marginLeft: 6, background: (m?.swing ?? 0) > 0 ? `${akzent}33` : undefined }}>
          🎷 Swing {(m?.swing ?? 0) > 0 ? "an" : ""}
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 11 }}>
        <button className="wow-chip" data-e2e="akzent" onClick={() => metronomAkzent(!(m?.akzent ?? true))}
          style={{ cursor: "pointer", fontSize: 10.5, background: (m?.akzent ?? true) ? `${akzent}33` : undefined }} title="Erste Zählzeit betonen">
          {(m?.akzent ?? true) ? "◉ Akzent an" : "○ Akzent aus"}
        </button>
        <label style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ opacity: 0.55 }}>🔊</span>
          <input type="range" min={0} max={100} value={Math.round((m?.lautstaerke ?? 1) * 100)} style={{ width: 80 }} aria-label="Lautstärke"
            onChange={(e) => metronomLautstaerke(Number(e.target.value) / 100)} />
        </label>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 11 }}>
        <span style={{ opacity: 0.55 }}>Presets:</span>
        {presets.map((p) => (
          <span key={p.name} className="wow-chip" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 10.5 }}>
            <button onClick={() => wendePresetAn(p)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit" }} title={`${p.bpm} BPM · ${p.taktart}/4`}>{p.name}</button>
            <button onClick={() => setPresets(loeschePreset(p.name))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, opacity: 0.5 }} aria-label="Löschen" title="Löschen">✕</button>
          </span>
        ))}
        <button className="wow-chip" style={{ cursor: "pointer", fontSize: 10.5 }} data-e2e="preset-save"
          onClick={() => { const n = prompt("Preset-Name?"); if (n) setPresets(speicherePreset(n)); }} title="Aktuelle Einstellung speichern">💾 speichern</button>
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap", marginTop: 8, fontSize: 11 }}>
        <span style={{ opacity: 0.55 }}>Groove:</span>
        {GROOVES.map((g) => (
          <button key={g.id} className="wow-chip" data-e2e={`groove-${g.id}`} onClick={() => metronomGroove(g.id)}
            style={{ cursor: "pointer", fontSize: 10.5, padding: "3px 8px" }} title={`${g.taktart}/4 · ${g.unterteilung === 1 ? "Viertel" : "Achtel"}${g.swing ? " · Swing" : ""}`}>
            {g.name}
          </button>
        ))}
      </div>
      {m?.laeuft && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
          <button className="wow-chip" style={{ fontSize: 12, padding: "10px 18px" }} data-e2e="beat-tap" onClick={beatTap}>
            🎯 Auf den Beat tippen!
          </button>
          {mittel !== null && (
            <span className="wow-chip" style={{ fontSize: 11 }} data-e2e="beat-wertung">
              Ø {mittel} ms daneben ({offsets.length}/8) {wertung}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
