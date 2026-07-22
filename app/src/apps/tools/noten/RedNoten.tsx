import { useState } from "react";

import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  frequenzZuNote,
  noteZuFrequenz,
  transponiere,
} from "./services/NotenService";

const AKZENT = "#7686a2";

/** Spielt kurz einen Sinuston der gegebenen Frequenz ab (kurzlebiger AudioContext). */
function spieleTon(hz: number): void {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.05);
    osc.onended = () => {
      try {
        void ctx.close();
      } catch {
        /* egal */
      }
    };
  } catch {
    /* Audio nicht verfügbar — still ignorieren */
  }
}

function fmt(n: number, max = 3): string {
  return n.toLocaleString("de-CH", { maximumFractionDigits: max });
}

export function RedNoten() {
  const [noteEin, setNoteEin] = useState<string>("A4");
  const [noteRes, setNoteRes] = useState<string>("");
  const [noteHz, setNoteHz] = useState<number | null>(null);

  const [hzEin, setHzEin] = useState<string>("440");
  const [hzRes, setHzRes] = useState<string>("");
  const [hzTon, setHzTon] = useState<number | null>(null);

  function rechneNote() {
    const f = noteZuFrequenz(noteEin);
    if (f === null) {
      setNoteRes("Ungültige Note. Beispiel: A4, C#3, Db5");
      setNoteHz(null);
      return;
    }
    setNoteHz(f);
    setNoteRes(`${noteEin.trim().toUpperCase()} = ${fmt(f)} Hz`);
  }

  function rechneHz() {
    const hz = Number(hzEin.replace(",", "."));
    const r = frequenzZuNote(hz);
    if (r === null) {
      setHzRes("Ungültige Frequenz. Bitte eine Zahl > 0 eingeben.");
      setHzTon(null);
      return;
    }
    setHzTon(r.frequenz);
    const vorzeichen = r.centAbweichung > 0 ? "+" : "";
    const rein =
      r.centAbweichung === 0
        ? "genau in Stimmung"
        : `${vorzeichen}${r.centAbweichung} Cent`;
    setHzRes(
      `Nächste Note: ${r.note}\nReine Frequenz: ${fmt(r.frequenz)} Hz\nAbweichung: ${rein}`,
    );
  }

  function transponiereNote(halbtoene: number) {
    const neu = transponiere(noteEin, halbtoene);
    if (neu === null) {
      setNoteRes("Ungültige Note zum Transponieren.");
      setNoteHz(null);
      return;
    }
    setNoteEin(neu);
    const f = noteZuFrequenz(neu);
    setNoteHz(f);
    setNoteRes(f === null ? "" : `${neu} = ${fmt(f)} Hz`);
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div
        style={{
          position: "relative",
          maxWidth: 640,
          margin: "0 auto",
          padding: "4px 2px 24px",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎵 RED Noten &amp; Frequenz</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Töne in Frequenzen umrechnen und stimmen — A4 = 440 Hz. Alles lokal.
          </div>
        </div>

        {/* Note -> Frequenz */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 16 }}>Note → Frequenz</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="noten-note" style={{ fontSize: 13, opacity: 0.8 }}>
              Note
            </label>
            <input
              id="noten-note"
              aria-label="Note eingeben, z.B. A4 oder C#3"
              value={noteEin}
              onChange={(e) => setNoteEin(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") rechneNote();
              }}
              placeholder="A4"
              style={{ width: 120, padding: "8px 10px", fontSize: 15 }}
            />
            <button type="button" className="wow-btn" onClick={rechneNote}>
              Umrechnen
            </button>
            <button
              type="button"
              className="wow-btn"
              aria-label="Einen Halbton tiefer transponieren"
              title="Einen Halbton tiefer"
              onClick={() => transponiereNote(-1)}
            >
              −1 Halbton
            </button>
            <button
              type="button"
              className="wow-btn"
              aria-label="Einen Halbton höher transponieren"
              title="Einen Halbton höher"
              onClick={() => transponiereNote(1)}
            >
              +1 Halbton
            </button>
            {noteHz !== null && (
              <button
                type="button"
                className="wow-btn"
                aria-label="Ton abspielen"
                title="Ton abspielen"
                onClick={() => spieleTon(noteHz)}
              >
                🔊 Ton
              </button>
            )}
          </div>
          <div role="status" aria-live="polite" aria-atomic="true">
            {noteRes && (
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  marginTop: 14,
                  marginBottom: 0,
                  fontWeight: 600,
                }}
              >
                {noteRes}
              </pre>
            )}
          </div>
        </div>

        {/* Frequenz -> Note */}
        <div className="wow-card" style={{ padding: 16 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 16 }}>Frequenz → Note</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="noten-hz" style={{ fontSize: 13, opacity: 0.8 }}>
              Frequenz (Hz)
            </label>
            <input
              id="noten-hz"
              aria-label="Frequenz in Hertz eingeben"
              inputMode="decimal"
              value={hzEin}
              onChange={(e) => setHzEin(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") rechneHz();
              }}
              placeholder="440"
              style={{ width: 120, padding: "8px 10px", fontSize: 15 }}
            />
            <button type="button" className="wow-btn" onClick={rechneHz}>
              Note finden
            </button>
            {hzTon !== null && (
              <button
                type="button"
                className="wow-btn"
                aria-label="Reinen Ton abspielen"
                title="Reinen Ton abspielen"
                onClick={() => spieleTon(hzTon)}
              >
                🔊 Ton
              </button>
            )}
          </div>
          <div role="status" aria-live="polite" aria-atomic="true">
            {hzRes && (
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  marginTop: 14,
                  marginBottom: 0,
                  fontWeight: 600,
                }}
              >
                {hzRes}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
