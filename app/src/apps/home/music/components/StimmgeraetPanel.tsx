import { useEffect, useState } from "react";
import { stimmSubscribe, stimmStart, stimmStopp, setzeA4, type StimmStatus } from "../services/Stimmgeraet";
import { STIMMUNGEN, naechsteSaite, noteZuFreq, transponierStimmung } from "../services/Musiktheorie";

/* ============================================================
 * 🎤 Stimmgerät-Panel — erkannte Note + Cent-Abweichung, optional mit
 * Instrumenten-Stimmung (Ziel-Saite + saiten-relative Führung).
 * Feature-Idee aus rhythmverse-3d, clean-room neu (kein Fremdcode).
 * ============================================================ */

let toneCtx: AudioContext | null = null;
/** Kurzer Referenzton (zum Stimmen nach Gehör). */
function spieleTon(freq: number, dauer = 1.3) {
  toneCtx = toneCtx ?? new AudioContext();
  const osc = toneCtx.createOscillator();
  const gain = toneCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const t0 = toneCtx.currentTime + 0.02;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.2, t0 + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osc.connect(gain); gain.connect(toneCtx.destination);
  osc.start(t0); osc.stop(t0 + dauer + 0.05);
}
export function StimmgeraetPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [s, setS] = useState<StimmStatus | null>(null);
  const [stimmungId, setStimmungId] = useState("gitarre");
  const [kapo, setKapo] = useState(0);
  useEffect(() => stimmSubscribe(setS), []);
  useEffect(() => () => stimmStopp(), []); // Panel/Modul verlassen = Mikrofon frei

  async function umschalten() {
    if (s?.laeuft) { stimmStopp(); return; }
    try { await stimmStart(); }
    catch { showToast("Mikrofon nicht verfügbar oder abgelehnt"); }
  }

  const basis = STIMMUNGEN.find((x) => x.id === stimmungId) || null;
  const stimmung = basis ? (kapo !== 0 ? transponierStimmung(basis, kapo) : basis) : null;
  const ziel = stimmung && s?.freq ? naechsteSaite(s.freq, stimmung, s.a4) : null;

  function spieleAlle() {
    if (!stimmung) return;
    stimmung.saiten.forEach((sa, i) => window.setTimeout(() => spieleTon(noteZuFreq(sa.note, sa.oktave, s?.a4 ?? 440), 1.0), i * 700));
  }

  const note = ziel ? ziel.saite.note : s?.note ?? null;
  const oktave = ziel ? ziel.saite.oktave : s?.oktave ?? 0;
  const cents = ziel ? ziel.cents : s?.cents ?? 0;
  const gestimmt = note != null && Math.abs(cents) < 5;
  const nadelLinks = 50 + Math.max(-50, Math.min(50, cents));

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <b style={{ fontSize: 13 }}>🎤 Stimmgerät</b>
        <button className="wow-btn" style={{ fontSize: 12 }} data-e2e="stimm-toggle" onClick={umschalten}>
          {s?.laeuft ? "■ Stopp" : "● Start"}
        </button>
      </div>

      {/* Instrument */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 12, flexWrap: "wrap" }}>
        <span style={{ opacity: 0.7 }}>Instrument:</span>
        <select value={stimmungId} onChange={(e) => setStimmungId(e.target.value)} aria-label="Stimmung"
          style={{ fontSize: 12.5, padding: "5px 8px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" }}>
          <option value="">Frei (chromatisch)</option>
          {STIMMUNGEN.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
        </select>
        {basis && <button className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} onClick={spieleAlle} title="Alle Saiten der Reihe nach">▶ Alle Saiten</button>}
      </div>
      {basis && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, fontSize: 12 }}>
          <span style={{ opacity: 0.7 }}>🎸 Kapodaster:</span>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Kapodaster verringern" title="Kapodaster verringern" onClick={() => setKapo((k) => Math.max(0, k - 1))}>−</button>
          <b>{kapo === 0 ? "aus" : `${kapo}. Bund`}</b>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Kapodaster erhöhen" title="Kapodaster erhöhen" onClick={() => setKapo((k) => Math.min(7, k + 1))}>+</button>
        </div>
      )}

      {/* Saiten-Chips */}
      {stimmung && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          {stimmung.saiten.map((sa, i) => {
            const aktiv = ziel?.index === i;
            return (
              <button key={i} className="wow-chip" data-e2e={`saite-${i}`} title="Referenzton anhören"
                onClick={() => spieleTon(noteZuFreq(sa.note, sa.oktave, s?.a4 ?? 440))}
                style={{ cursor: "pointer", fontWeight: aktiv ? 700 : 400, background: aktiv ? (gestimmt ? "#22c55e33" : `${akzent}33`) : undefined, border: aktiv ? `1px solid ${gestimmt ? "#22c55e" : akzent}` : undefined }}>
                {sa.note}{sa.oktave} ♪
              </button>
            );
          })}
        </div>
      )}

      {/* Note groß */}
      <div style={{ textAlign: "center", padding: "14px 0 6px" }}>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1, color: gestimmt ? "var(--red-ink-gut)" : akzent }} data-e2e="stimm-note">
          {note ? `${note}` : "—"}
          {note && <span style={{ fontSize: 22, opacity: 0.6 }}>{oktave}</span>}
        </div>
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>
          {s?.freq ? `${s.freq} Hz · ${cents > 0 ? "+" : ""}${cents} Cent${ziel ? ` · Ziel ${Math.round(noteZuFreq(ziel.saite.note, ziel.saite.oktave, s.a4))} Hz` : ""}` : s?.laeuft ? "Spiele/singe einen Ton …" : "Gestoppt"}
        </div>
        {ziel && s?.freq && <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{gestimmt ? "✓ gestimmt" : cents < 0 ? "↑ höher stimmen" : "↓ tiefer stimmen"}</div>}
      </div>

      {/* Signalstärke */}
      <div style={{ height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden", margin: "0 4px 8px", maxWidth: 240 }}>
        <div style={{ width: `${(s?.staerke ?? 0) * 100}%`, height: "100%", background: (s?.staerke ?? 0) > 0.05 ? akzent : "#555", transition: "width 80ms" }} />
      </div>

      {/* Cent-Nadel */}
      <div style={{ position: "relative", height: 34, margin: "6px 4px 2px", borderRadius: 8, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.35)" }} />
        {[-50, -25, 25, 50].map((c) => (
          <div key={c} style={{ position: "absolute", left: `${50 + c}%`, top: 4, bottom: 4, width: 1, background: "rgba(255,255,255,0.12)" }} />
        ))}
        {note != null && (
          <div style={{
            position: "absolute", left: `${nadelLinks}%`, top: 2, bottom: 2, width: 4, borderRadius: 2,
            background: gestimmt ? "#22c55e" : "#eab308", transform: "translateX(-50%)", transition: "left 80ms linear",
          }} />
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, opacity: 0.5, padding: "0 4px" }}>
        <span>♭ zu tief</span><span>{gestimmt ? "✓ gestimmt" : "Ziel"}</span><span>zu hoch ♯</span>
      </div>

      {/* A4-Referenz */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 12 }}>
        <span style={{ opacity: 0.7 }}>Kammerton A4:</span>
        <input type="range" min={430} max={446} value={s?.a4 ?? 440} onChange={(e) => setzeA4(Number(e.target.value))} style={{ flex: 1 }} />
        <b>{s?.a4 ?? 440} Hz</b>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
        {[432, 440, 442].map((hz) => (
          <button key={hz} className="wow-chip" onClick={() => setzeA4(hz)}
            style={{ cursor: "pointer", fontSize: 11, background: (s?.a4 ?? 440) === hz ? `${akzent}22` : undefined }}>{hz}</button>
        ))}
      </div>
      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>
        Das Mikrofon geht nur in die lokale Analyse — nichts wird aufgenommen oder gesendet.
      </div>
    </div>
  );
}
