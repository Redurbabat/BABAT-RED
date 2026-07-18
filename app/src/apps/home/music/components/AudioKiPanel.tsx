import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseMusic, addVogelFund, loescheVogelFund } from "../services/MusicService";
import { mikrofonAn, mikrofonAus, mikroAnalyser, mikroMediaStream, kontextSampleRate, subscribe } from "../services/SoundEngine";
import { analyser as hauptAnalyser } from "../services/SoundEngine";
import { playerAnalyser } from "../services/PlayerEngine";
import { merkmaleAusSpektrum, klassifiziere, artenTipp, TYP_LABEL, type KlangMerkmale, type KlangTyp } from "../services/KlangKlassifikator";
import { schaetzeBpm } from "../services/BpmSchaetzer";
import { speichereBlob } from "../services/LokalAudio";
import { RhythmusPanel } from "./RhythmusPanel";

/* ============================================================
 * 🐦 Audio-KI (MEGA-500 Block E, K5 #101–#125) — 100 % LOKAL:
 * Live-Klassifikation (Vogel/Musik/Sprache/Lärm) mit Konfidenz + Schwelle,
 * Vogel-Modus mit Arten-TIPP (ehrlich: Vermutung, kein ML-Modell),
 * Spektrogramm, Aufnahme→Bibliothek (sichtbarer Indikator), Fundliste,
 * dB-Richtwert, BPM-Schätzer. KEIN Audio-Upload — alles bleibt im Gerät.
 * ============================================================ */
const FPS = 4; // Analyse-Frames pro Sekunde (Klassifikation)

export function AudioKiPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const m = leseMusic(db);
  const [mikro, setMikro] = useState(false);
  const [erg, setErg] = useState<{ typ: KlangTyp; konfidenz: number } | null>(null);
  const [dominantHz, setDominantHz] = useState(0);
  const [fluss, setFluss] = useState(0);
  const [db_, setDb_] = useState(-90);
  const [schwelle, setSchwelle] = useState(60);
  const [nimmtAuf, setNimmtAuf] = useState(false);
  const [bpmLaeuft, setBpmLaeuft] = useState(false);
  const [bpm, setBpm] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bpmTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => subscribe((s) => setMikro(s.mikro)), []);
  // Mikro + Aufnahme beim Modul-Verlassen sicher beenden.
  useEffect(() => () => {
    if (recRef.current?.state === "recording") recRef.current.stop();
    if (bpmTimerRef.current) clearInterval(bpmTimerRef.current); // BPM-Messung nicht weiterlaufen lassen
    mikrofonAus();
  }, []);

  // Analyse-Loop: Merkmale sammeln → klassifizieren + Spektrogramm zeichnen.
  useEffect(() => {
    if (!mikro) { setErg(null); return; }
    const frames: KlangMerkmale[] = [];
    let vorher: Uint8Array | undefined;
    const timer = setInterval(() => {
      const a = mikroAnalyser();
      if (!a) return;
      const bins = new Uint8Array(a.frequencyBinCount);
      a.getByteFrequencyData(bins);
      const mm = merkmaleAusSpektrum(bins, kontextSampleRate(), a.fftSize, vorher);
      vorher = bins.slice();
      frames.push(mm);
      if (frames.length > FPS * 2) frames.shift(); // ~2 s Fenster
      setErg(klassifiziere(frames));
      setFluss(mm.fluss);
      // dominante Frequenz (für den Arten-Tipp)
      let maxI = 0;
      for (let i = 1; i < bins.length; i++) if (bins[i] > bins[maxI]) maxI = i;
      setDominantHz(Math.round(maxI * (kontextSampleRate() / a.fftSize)));
      // dB-Richtwert (#121): RMS relativ zur Vollaussteuerung
      const rms = Math.sqrt(bins.reduce((s, v) => s + (v / 255) ** 2, 0) / bins.length);
      setDb_(rms > 0 ? Math.round(20 * Math.log10(rms)) : -90);
      // Spektrogramm (#107): 1 Spalte pro Frame, nach links scrollen
      const c = canvasRef.current;
      const g = c?.getContext("2d");
      if (c && g) {
        g.drawImage(c, -2, 0);
        for (let y = 0; y < c.height; y++) {
          const bin = Math.floor(((c.height - 1 - y) / c.height) * bins.length * 0.6); // bis ~60 % Nyquist
          const v = bins[bin] / 255;
          g.fillStyle = `rgba(${Math.round(40 + v * 215)}, ${Math.round(30 + v * 120)}, ${Math.round(80 + v * 40)}, 1)`;
          g.fillRect(c.width - 2, y, 2, 1);
        }
      }
    }, 1000 / FPS);
    return () => clearInterval(timer);
  }, [mikro]);

  const toggleMikro = async () => {
    if (mikro) { mikrofonAus(); return; }
    const ok = await mikrofonAn();
    showToast(ok ? "🎙 Lauschen an — alles bleibt lokal, nichts wird gesendet" : "Mikrofon nicht verfügbar / abgelehnt");
  };

  /** #105: Aufnahme → eigene Bibliothek (IndexedDB), sichtbarer Indikator (#430/#296). */
  const toggleAufnahme = () => {
    if (nimmtAuf) { recRef.current?.stop(); return; }
    const stream = mikroMediaStream();
    if (!stream) { showToast("Erst 🎙 Lauschen starten (Mikrofon-Freigabe)"); return; }
    try {
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        setNimmtAuf(false);
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        const name = `🎙 Aufnahme ${new Date().toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`;
        void speichereBlob(name, blob)
          .then(() => showToast("💾 Aufnahme in der Bibliothek (📚 Player) gespeichert — nur auf diesem Gerät"))
          .catch((e2) => showToast(`⚠️ ${String((e2 as Error).message ?? e2)}`));
      };
      rec.start();
      recRef.current = rec;
      setNimmtAuf(true);
    } catch { showToast("Aufnahme wird von diesem Browser nicht unterstützt"); }
  };

  /** #119: BPM über 8 s aus dem MUSIK-Analyser (Player oder Klangwelt) schätzen. */
  const messeBpm = () => {
    const quelle = playerAnalyser() ?? hauptAnalyser();
    if (!quelle) { showToast("Erst Musik starten (Player oder Klangwelt)"); return; }
    setBpmLaeuft(true);
    setBpm("");
    const fps = 30;
    const huelle: number[] = [];
    const bins = new Uint8Array(quelle.frequencyBinCount);
    const timer = setInterval(() => {
      quelle.getByteFrequencyData(bins);
      let s = 0;
      for (let i = 0; i < 16; i++) s += bins[i]; // Bass-Band = Beat
      huelle.push(s / 16 / 255);
      if (huelle.length >= fps * 8) {
        clearInterval(timer);
        bpmTimerRef.current = null;
        setBpmLaeuft(false);
        const e = schaetzeBpm(huelle, fps);
        setBpm(e ? `≈ ${e.bpm} BPM` : "kein gleichmäßiger Beat erkennbar");
      }
    }, 1000 / fps);
    bpmTimerRef.current = timer;
  };

  const vogelAktiv = erg && erg.typ === "vogel" && erg.konfidenz * 100 >= schwelle;
  const tipps = vogelAktiv ? artenTipp(dominantHz, fluss) : [];
  const funde = m.vogelFunde ?? [];

  return (
    <>
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="audioki-panel">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <b style={{ fontSize: 13 }}>🐦 Audio-KI — Lauschen &amp; Erkennen</b>
          <span style={{ fontSize: 10.5, opacity: 0.55 }}>100 % lokal — kein Audio verlässt dein Gerät</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button className="wow-btn" style={{ fontSize: 11, background: mikro ? "rgba(239,68,68,.25)" : undefined }}
              data-e2e="audioki-mikro" onClick={() => void toggleMikro()}>
              {mikro ? "⏹ Lauschen stoppen" : "🎙 Lauschen starten"}
            </button>
            <button className="wow-chip" style={{ fontSize: 11, background: nimmtAuf ? "rgba(239,68,68,.35)" : undefined }}
              onClick={toggleAufnahme} title="Aufnahme in die eigene Bibliothek (nur dieses Gerät)">
              {nimmtAuf ? "🔴 Aufnahme läuft — stoppen" : "⏺ Aufnehmen"}
            </button>
          </span>
        </div>

        {mikro && erg && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }} data-e2e="audioki-live">
            <span className="wow-chip" style={{ fontSize: 12, background: `${akzent}22` }} data-e2e="audioki-typ">
              {TYP_LABEL[erg.typ]} · {Math.round(erg.konfidenz * 100)} %
            </span>
            <span className="wow-chip" style={{ fontSize: 10.5 }} title="dominante Frequenz">🎼 {dominantHz} Hz</span>
            <span className="wow-chip" style={{ fontSize: 10.5 }} title="Pegel-Richtwert (relativ, KEIN geeichtes Messgerät)">🔊 {db_} dBFS</span>
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, marginLeft: "auto" }}>
              Schwelle
              <input type="range" min={30} max={95} value={schwelle} style={{ width: 80 }}
                onChange={(e) => setSchwelle(Number(e.target.value))} aria-label="Konfidenz-Schwelle" />
              {schwelle} %
            </label>
          </div>
        )}

        {mikro && <canvas ref={canvasRef} width={640} height={120} data-e2e="audioki-spektro" aria-hidden="true"
          style={{ width: "100%", height: 100, display: "block", borderRadius: 8, background: "#0a0c14" }} />}

        {vogelAktiv && (
          <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: `${akzent}14`, border: `1px solid ${akzent}44` }} data-e2e="audioki-vogel">
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <b style={{ fontSize: 12 }}>🐦 Vogel-artiger Klang erkannt!</b>
              <button className="wow-chip" style={{ fontSize: 10.5 }}
                onClick={() => { update(addVogelFund(TYP_LABEL[erg!.typ], erg!.konfidenz, tipps[0]?.name)); showToast("📗 In die Fundliste eingetragen"); }}>
                📗 In die Fundliste
              </button>
            </div>
            {tipps.length > 0 && (
              <div style={{ fontSize: 11, opacity: 0.85, marginTop: 6 }}>
                <b>Arten-Tipp (Vermutung nach Frequenz/Muster — keine sichere Bestimmung):</b>
                {tipps.map((t) => <div key={t.name} style={{ marginTop: 3 }}>· <b>{t.name}</b> ({t.muster}, {t.minHz}–{t.maxHz} Hz): {t.info}</div>)}
              </div>
            )}
          </div>
        )}

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10, alignItems: "center" }}>
          <button className="wow-chip" style={{ fontSize: 11 }} onClick={messeBpm} disabled={bpmLaeuft} data-e2e="audioki-bpm">
            {bpmLaeuft ? "🥁 misst (8 s)…" : "🥁 BPM der Musik messen"}
          </button>
          {bpm && <span className="wow-chip" style={{ fontSize: 11 }} data-e2e="audioki-bpm-wert">{bpm}</span>}
        </div>

        <div style={{ fontSize: 10.5, opacity: 0.55, marginTop: 10 }}>
          🔒 <b>Datenschutz (#125):</b> Analyse und Aufnahme laufen komplett im Browser; nichts wird hochgeladen.
          Die Typ-Erkennung ist heuristisch; der Arten-Tipp ist eine Vermutung. Ein echtes Arten-Modell
          (TensorFlow.js, mehrere MB) ist ein offener Dependency-Entscheid — wird nicht vorgetäuscht.
        </div>
      </div>

      {/* 🥁 Metronom + Beat-Tap (K12 #283 · K19 #453) */}
      <RhythmusPanel akzent={akzent} />

      {/* 📗 Fundliste (#110) */}
      {funde.length > 0 && (
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="fundliste">
          <b style={{ fontSize: 13 }}>📗 Fundliste ({funde.length})</b>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 8, maxHeight: 200, overflowY: "auto" }}>
            {funde.map((f) => (
              <div key={f.zeit} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, padding: "4px 6px", borderRadius: 6, background: "rgba(255,255,255,.03)" }}>
                <span style={{ opacity: 0.55, minWidth: 108 }}>{new Date(f.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
                <span style={{ flex: 1 }}>{f.typ}{f.tipp ? ` — Tipp: ${f.tipp}` : ""} · {Math.round(f.konfidenz * 100)} %</span>
                <button className="wow-chip" style={{ fontSize: 9, opacity: 0.7 }} aria-label="Entfernen" title="Entfernen" onClick={() => update(loescheVogelFund(f.zeit))}>✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
