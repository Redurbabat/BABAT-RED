import { useEffect, useRef, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  ATEM_MUSTER, musterVonId, aktivePhasen, gesamtSekunden, mmss, skalaZiel, PHASEN_LABEL,
} from "./services/AtemService";

/* ============================================================
 * 🧘 RED Atem (neuer Bereich, health-Domäne).
 * Geführte Atem-Übungen mit animiertem Kreis. Muster/Phasen-Logik
 * in AtemService (getestet). Ablauf über Timeout-Kette (saubere
 * Cleanups), Kreis-Animation per CSS-Transition = Phasendauer.
 * reduced-motion-fest. Kein Speicher.
 * ============================================================ */

const AKZENT = "#dd7f6e";

export function RedAtem() {
  const [musterId, setMusterId] = useState("box");
  const [zyklen, setZyklen] = useState(6);
  const [laeuft, setLaeuft] = useState(false);
  const [idx, setIdx] = useState(0);
  const [zyklus, setZyklus] = useState(1);
  const [restSek, setRestSek] = useState(0);
  const [fertig, setFertig] = useState(false);

  const muster = musterVonId(musterId);
  const phasen = aktivePhasen(muster);
  const phase = phasen[Math.min(idx, phasen.length - 1)];
  const skala = laeuft ? skalaZiel(phase.art) : 0;

  const endeRef = useRef(0);

  // Phasen-Ablauf: bei jedem Phasen-/Zyklus-Wechsel neu terminieren.
  useEffect(() => {
    if (!laeuft) return;
    const dauerMs = phase.sekunden * 1000;
    endeRef.current = Date.now() + dauerMs;
    setRestSek(phase.sekunden);
    const tick = setInterval(() => setRestSek(Math.max(0, Math.ceil((endeRef.current - Date.now()) / 1000))), 200);
    const weiter = setTimeout(() => {
      if (idx + 1 < phasen.length) setIdx(idx + 1);
      else if (zyklus < zyklen) { setZyklus(zyklus + 1); setIdx(0); }
      else { setLaeuft(false); setFertig(true); }
    }, dauerMs);
    return () => { clearInterval(tick); clearTimeout(weiter); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [laeuft, idx, zyklus]);

  const start = () => { setIdx(0); setZyklus(1); setFertig(false); setLaeuft(true); };
  const stopp = () => setLaeuft(false);
  const reset = () => { setLaeuft(false); setIdx(0); setZyklus(1); setFertig(false); setRestSek(0); };

  const kreisGroesse = 220;
  const scaleWert = 0.42 + 0.58 * skala;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px", textAlign: "center" }}>
        <div style={{ marginBottom: 14, textAlign: "left" }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧘 RED Atem</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Geführte Atem-Übungen für Ruhe, Fokus und Entspannung — alles lokal.</div>
        </div>

        {!laeuft && !fertig && (
          <div className="wow-card" style={{ padding: 16, marginBottom: 16, textAlign: "left" }}>
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>Übung wählen</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {ATEM_MUSTER.map((m) => (
                <button key={m.id} onClick={() => { setMusterId(m.id); setZyklen(m.standardZyklen); }} aria-pressed={musterId === m.id}
                  style={{ fontWeight: musterId === m.id ? 800 : 400, fontSize: 12.5 }}>{m.name}</button>
              ))}
            </div>
            <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 10 }}>{muster.beschreibung}</div>
            <label style={{ fontSize: 12.5 }}>Zyklen{" "}
              <input type="number" value={zyklen} min={1} max={30} onChange={(e) => setZyklen(Math.max(1, Math.min(30, parseInt(e.target.value) || 1)))} style={{ width: 60 }} />
            </label>
            <span style={{ fontSize: 12.5, opacity: 0.7, marginLeft: 10 }}>≈ {mmss(gesamtSekunden(muster, zyklen))} Min gesamt</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: kreisGroesse + 40, margin: "8px 0 16px" }}>
          <div style={{ position: "relative", width: kreisGroesse, height: kreisGroesse, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div aria-hidden style={{
              position: "absolute", width: kreisGroesse, height: kreisGroesse, borderRadius: "50%",
              background: `radial-gradient(circle, ${AKZENT}55, ${AKZENT}18 60%, transparent 72%)`,
              border: `2px solid ${AKZENT}88`,
              transform: `scale(${scaleWert})`,
              transition: laeuft ? `transform ${phase.sekunden}s ease-in-out` : "transform .4s ease",
            }} />
            <div role="status" aria-live="polite" style={{ position: "relative", fontWeight: 800 }}>
              {fertig ? <span style={{ fontSize: 22 }}>Geschafft 🌿</span>
                : laeuft ? <><div style={{ fontSize: 22 }}>{PHASEN_LABEL[phase.art]}</div><div style={{ fontSize: 40, fontVariantNumeric: "tabular-nums" }}>{restSek}</div></>
                  : <span style={{ fontSize: 16, opacity: 0.7 }}>bereit</span>}
            </div>
          </div>
        </div>

        {laeuft && <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 10 }}>Zyklus {zyklus} / {zyklen}</div>}

        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {!laeuft ? <button onClick={start} style={{ fontWeight: 800 }}>{fertig ? "↻ Nochmal" : "▶ Start"}</button>
            : <button onClick={stopp}>⏸ Pause</button>}
          {(laeuft || fertig || idx > 0) && <button onClick={reset}>↺ Zurücksetzen</button>}
        </div>
      </div>
    </div>
  );
}
