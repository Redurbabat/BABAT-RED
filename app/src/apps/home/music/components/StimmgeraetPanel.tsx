import { useEffect, useState } from "react";
import { stimmSubscribe, stimmStart, stimmStopp, setzeA4, type StimmStatus } from "../services/Stimmgeraet";

/* ============================================================
 * 🎤 Stimmgerät-Panel — zeigt erkannte Note + Cent-Abweichung.
 * Feature-Idee aus rhythmverse-3d, clean-room neu (kein Fremdcode).
 * ============================================================ */
export function StimmgeraetPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [s, setS] = useState<StimmStatus | null>(null);
  useEffect(() => stimmSubscribe(setS), []);
  useEffect(() => () => stimmStopp(), []); // Panel/Modul verlassen = Mikrofon frei

  async function umschalten() {
    if (s?.laeuft) { stimmStopp(); return; }
    try { await stimmStart(); }
    catch { showToast("Mikrofon nicht verfügbar oder abgelehnt"); }
  }

  const cents = s?.cents ?? 0;
  const gestimmt = s?.note != null && Math.abs(cents) < 5;
  const nadelLinks = 50 + Math.max(-50, Math.min(50, cents)); // 0…100 %

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <b style={{ fontSize: 13 }}>🎤 Stimmgerät</b>
        <button className="wow-btn" style={{ fontSize: 12 }} data-e2e="stimm-toggle" onClick={umschalten}>
          {s?.laeuft ? "■ Stopp" : "● Start"}
        </button>
      </div>

      {/* Note groß */}
      <div style={{ textAlign: "center", padding: "14px 0 6px" }}>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1, color: gestimmt ? "#22c55e" : akzent }} data-e2e="stimm-note">
          {s?.note ? `${s.note}` : "—"}
          {s?.note && <span style={{ fontSize: 22, opacity: 0.6 }}>{s.oktave}</span>}
        </div>
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>
          {s?.freq ? `${s.freq} Hz · ${cents > 0 ? "+" : ""}${cents} Cent` : s?.laeuft ? "Spiele/singe einen Ton …" : "Gestoppt"}
        </div>
      </div>

      {/* Cent-Nadel */}
      <div style={{ position: "relative", height: 34, margin: "6px 4px 2px", borderRadius: 8, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,0.35)" }} />
        {[-50, -25, 25, 50].map((c) => (
          <div key={c} style={{ position: "absolute", left: `${50 + c}%`, top: 4, bottom: 4, width: 1, background: "rgba(255,255,255,0.12)" }} />
        ))}
        {s?.note != null && (
          <div style={{
            position: "absolute", left: `${nadelLinks}%`, top: 2, bottom: 2, width: 4, borderRadius: 2,
            background: gestimmt ? "#22c55e" : "#eab308", transform: "translateX(-50%)", transition: "left 80ms linear",
          }} />
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, opacity: 0.5, padding: "0 4px" }}>
        <span>♭ zu tief</span><span>{gestimmt ? "✓ gestimmt" : "Kammerton"}</span><span>zu hoch ♯</span>
      </div>

      {/* A4-Referenz */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 12 }}>
        <span style={{ opacity: 0.7 }}>Kammerton A4:</span>
        <input type="range" min={430} max={446} value={s?.a4 ?? 440} onChange={(e) => setzeA4(Number(e.target.value))} style={{ flex: 1 }} />
        <b>{s?.a4 ?? 440} Hz</b>
      </div>
      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>
        Das Mikrofon geht nur in die lokale Analyse — nichts wird aufgenommen oder gesendet.
      </div>
    </div>
  );
}
