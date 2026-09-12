import { useEffect, useRef, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { bpmZuIntervallMs, istBetont, klemmeBpm, tapTempo } from "./services/MetronomService";
import { tinteAuf } from "../../../utils/kontrast";

const AKZENT = "#7686a2";
const TAKTARTEN = [2, 3, 4, 6] as const;

export function RedMetronom() {
  const [bpm, setBpm] = useState<number>(120);
  const [takt, setTakt] = useState<number>(4);
  const [laeuft, setLaeuft] = useState<boolean>(false);
  const [aktSchlagAnzeige, setAktSchlagAnzeige] = useState<number>(-1);

  const audioRef = useRef<AudioContext | null>(null);
  const schlagRef = useRef<number>(0);
  const bpmRef = useRef<number>(bpm);
  const taktRef = useRef<number>(takt);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    taktRef.current = takt;
  }, [takt]);

  // Klick über kurzlebigen Oscillator; betonter Schlag höher/lauter.
  const klick = (betont: boolean): void => {
    let ctx = audioRef.current;
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      audioRef.current = ctx;
    }
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = betont ? 1500 : 900;
    gain.gain.setValueAtTime(betont ? 0.5 : 0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  };

  // Lauf-Schleife: setInterval sauber aufräumen.
  useEffect(() => {
    if (!laeuft) {
      setAktSchlagAnzeige(-1);
      return;
    }
    schlagRef.current = 0;
    const tick = (): void => {
      const s = schlagRef.current;
      const betont = istBetont(s, taktRef.current);
      klick(betont);
      setAktSchlagAnzeige(s % taktRef.current);
      schlagRef.current = s + 1;
    };
    tick();
    const id = window.setInterval(tick, bpmZuIntervallMs(bpmRef.current));
    return () => {
      window.clearInterval(id);
    };
    // Neustart bei laeuft/bpm/takt-Änderung, damit das Intervall stimmt.
  }, [laeuft, bpm, takt]);

  useEffect(() => {
    return () => {
      void audioRef.current?.close();
    };
  }, []);

  const tap = (): void => {
    const jetzt = performance.now();
    const taps = [...tapsRef.current, jetzt].slice(-5);
    tapsRef.current = taps;
    const neu = tapTempo(taps);
    if (neu !== null) setBpm(klemmeBpm(neu));
  };

  const setzeBpm = (v: number): void => setBpm(klemmeBpm(v));

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎼 RED Metronom</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Takt halten: BPM, Taktart, Tap-Tempo — mit hörbarem Klick. Alles lokal.</div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {/* BPM-Anzeige */}
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1 }} aria-live="polite">
              {bpm.toLocaleString("de-CH")}
            </div>
            <div style={{ fontSize: 12, opacity: 0.6 }}>BPM · {takt}/4-Takt</div>
          </div>

          {/* Beat-Indikator */}
          <div role="img" aria-label={`Taktanzeige, ${takt} Schläge`} style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 16 }}>
            {Array.from({ length: takt }, (_, i) => {
              const aktiv = laeuft && aktSchlagAnzeige === i;
              const betont = i === 0;
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{
                    width: betont ? 20 : 16,
                    height: betont ? 20 : 16,
                    borderRadius: "50%",
                    background: aktiv ? (betont ? "#f2a7ab" : AKZENT) : "rgba(255,255,255,0.14)",
                    boxShadow: aktiv ? `0 0 10px ${betont ? "#f2a7ab" : AKZENT}` : "none",
                    transition: "background 60ms, box-shadow 60ms",
                  }}
                />
              );
            })}
          </div>

          {/* BPM Slider + Input */}
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="metronom-bpm-slider" style={{ display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 }}>
              Tempo (BPM)
            </label>
            <input
              id="metronom-bpm-slider"
              type="range"
              min={30}
              max={300}
              value={bpm}
              aria-label="Tempo in BPM per Schieberegler"
              onChange={(e) => setzeBpm(parseInt(e.target.value, 10))}
              style={{ width: "100%" }}
            />
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}>
              <input
                id="metronom-bpm-zahl"
                type="number"
                min={30}
                max={300}
                value={bpm}
                aria-label="Tempo in BPM als Zahl"
                onChange={(e) => setzeBpm(parseInt(e.target.value, 10) || 30)}
                style={{ width: 90, padding: "6px 8px", borderRadius: 8, background: "rgba(0,0,0,0.25)", color: "inherit", border: "1px solid rgba(255,255,255,0.14)" }}
              />
              <button type="button" aria-label="Tempo verringern" title="−5 BPM" onClick={() => setzeBpm(bpm - 5)} className="wow-btn" style={{ padding: "6px 10px" }}>
                −5
              </button>
              <button type="button" aria-label="Tempo erhöhen" title="+5 BPM" onClick={() => setzeBpm(bpm + 5)} className="wow-btn" style={{ padding: "6px 10px" }}>
                +5
              </button>
            </div>
          </div>

          {/* Taktart */}
          <div style={{ marginBottom: 14 }}>
            <span id="metronom-takt-label" style={{ display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 }}>
              Taktart
            </span>
            <div role="group" aria-labelledby="metronom-takt-label" style={{ display: "flex", gap: 8 }}>
              {TAKTARTEN.map((tk) => (
                <button
                  key={tk}
                  type="button"
                  aria-pressed={takt === tk}
                  aria-label={`Taktart ${tk} Viertel`}
                  onClick={() => setTakt(tk)}
                  className="wow-btn"
                  style={{
                    padding: "8px 14px",
                    fontWeight: 700,
                    background: takt === tk ? "#8f2d38" : undefined,
                    color: takt === tk ? "#fff" : undefined,
                  }}
                >
                  {tk}/4
                </button>
              ))}
            </div>
          </div>

          {/* Steuerung */}
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              aria-pressed={laeuft}
              aria-label={laeuft ? "Metronom stoppen" : "Metronom starten"}
              onClick={() => setLaeuft((v) => !v)}
              className="wow-btn"
              style={{ flex: 1, padding: "12px", fontWeight: 800, background: laeuft ? "#8f2d38" : "#315c3b", color: tinteAuf(laeuft ? "#8f2d38" : "#315c3b") }}
            >
              {laeuft ? "⏹ Stop" : "▶ Start"}
            </button>
            <button type="button" aria-label="Tap-Tempo: Tempo antippen" title="Im Takt tippen" onClick={tap} className="wow-btn" style={{ flex: 1, padding: "12px", fontWeight: 800 }}>
              👆 Tap
            </button>
          </div>

          <div role="status" aria-live="polite" aria-atomic="true">
            <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600, fontSize: 12.5, opacity: 0.7 }}>
              {laeuft ? "Läuft — betonter Schlag auf Takt-1." : "Bereit. Start drücken oder Tempo antippen."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
