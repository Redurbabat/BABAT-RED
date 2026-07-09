import { useEffect, useState } from "react";
import { leseTtsConfig, setzeTtsConfig, sprachAusgabeVerfuegbar, sprich, verfuegbareStimmen } from "./VoiceService";

/* 🔊 Stimmen-Wahl (LX-078): Stimme + Tempo für ALLE SpeakButtons —
 * Einstellung geräte-lokal (localStorage), ehrlicher Hinweis wenn
 * der Browser keine Stimmen mitbringt. */

export function StimmenWahl() {
  const [cfg, setCfg] = useState(leseTtsConfig());
  const [stimmen, setStimmen] = useState(verfuegbareStimmen());

  useEffect(() => {
    if (!sprachAusgabeVerfuegbar()) return;
    const lade = () => setStimmen(verfuegbareStimmen());
    window.speechSynthesis.addEventListener?.("voiceschanged", lade);
    lade();
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", lade);
  }, []);

  if (!sprachAusgabeVerfuegbar()) {
    return <span style={{ fontSize: 11.5, opacity: 0.55 }}>🔇 Dieser Browser hat keine Sprachausgabe.</span>;
  }

  const setze = (patch: Partial<{ stimme?: string; rate: number }>) => {
    setzeTtsConfig(patch);
    setCfg(leseTtsConfig());
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12 }} data-e2e="stimmenwahl">
      <span style={{ opacity: 0.7 }}>🔊 Stimme:</span>
      <select value={cfg.stimme ?? ""} aria-label="Vorlese-Stimme"
        onChange={(e) => setze({ stimme: e.target.value || undefined })}
        style={{ fontSize: 12, maxWidth: 220 }}>
        <option value="">Automatisch (Deutsch)</option>
        {stimmen.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
      </select>
      <span style={{ opacity: 0.7 }}>Tempo:</span>
      <input type="range" min={0.5} max={1.5} step={0.1} value={cfg.rate} aria-label="Sprech-Tempo"
        onChange={(e) => setze({ rate: Number(e.target.value) })} style={{ width: 90 }} />
      <span style={{ opacity: 0.55, width: 28 }}>{cfg.rate.toFixed(1)}×</span>
      <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => sprich("Silav! Ez RED im.")}>▶ Test</button>
    </div>
  );
}
