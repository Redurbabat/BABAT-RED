import { useEffect, useRef, useState } from "react";
import { SpeakButton } from "../../../ai/voice/SpeakButton";

/* 👂 Minimal-Paare (LX-068): fast gleiche Wörter, EIN Laut Unterschied —
 * hören (TTS) oder lesen und das richtige wählen. Kuratiert, ohne KI. */

interface Paar { a: string; aUe: string; b: string; bUe: string; laut: string }

const PAARE: Paar[] = [
  { a: "dil", aUe: "Herz", b: "dîl", bUe: "Gefangener", laut: "i / î" },
  { a: "ser", aUe: "Kopf, auf", b: "şer", bUe: "Krieg, Streit", laut: "s / ş" },
  { a: "sal", aUe: "Jahr", b: "şal", bUe: "Hose (trad.)", laut: "s / ş" },
  { a: "kur", aUe: "Sohn, Junge", b: "kûr", bUe: "tief", laut: "u / û" },
  { a: "bin", aUe: "unten, unter", b: "bîn", bUe: "Atem, Geruch", laut: "i / î" },
  { a: "ce", aUe: "Gerste (ceh)", b: "çe", bUe: "wie in çem (Fluss)", laut: "c / ç" },
  { a: "gel", aUe: "Volk", b: "gêl", bUe: "träge, dumm", laut: "e / ê" },
  { a: "der", aUe: "Ort (-derê)", b: "dêr", bUe: "Kirche, Kloster", laut: "e / ê" },
];

export function MinimalPaare() {
  const [idx, setIdx] = useState(0);
  const [ziel] = useState(() => PAARE.map((_, i) => (i * 7 + 3) % 2)); // deterministisch a/b
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [richtig, setRichtig] = useState(0);
  // TQ-W5-Bugfix: Weiter-Timer aufraeumen — sonst setState nach Unmount (Tab-Wechsel in den 900 ms)
  const timerRef = useRef<number | null>(null);
  useEffect(() => () => { if (timerRef.current !== null) window.clearTimeout(timerRef.current); }, []);

  const fertig = idx >= PAARE.length;
  const p = PAARE[Math.min(idx, PAARE.length - 1)];
  const zielWort = ziel[Math.min(idx, PAARE.length - 1)] === 0 ? p.a : p.b;

  return (
    <div className="wow-card" style={{ padding: 14 }} data-e2e="minimalpaare">
      <b style={{ fontSize: 13 }}>👂 Minimal-Paare</b>
      <span style={{ fontSize: 11, opacity: 0.55 }}> — ein Laut Unterschied, andere Bedeutung</span>
      {fertig ? (
        <div style={{ marginTop: 10, textAlign: "center" }} data-e2e="paare-fertig">
          <b>👂 {richtig}/{PAARE.length} richtig gehört!</b>
          <button className="wow-chip" style={{ marginLeft: 8, cursor: "pointer" }} onClick={() => { setIdx(0); setRichtig(0); setGewaehlt(null); }}>🔁 Nochmal</button>
        </div>
      ) : (
        <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, opacity: 0.65 }}>Paar {idx + 1}/{PAARE.length} ({p.laut}) · gesucht:</span>
            <SpeakButton text={zielWort} label="🔊 Anhören" className="wow-btn" />
            <span style={{ fontSize: 12, opacity: 0.55 }}>oder: „{ziel[idx] === 0 ? p.aUe : p.bUe}“</span>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            {[0, 1].map((w) => {
              const wort = w === 0 ? p.a : p.b;
              const stil = gewaehlt === null ? {} : w === ziel[idx] ? { borderColor: "#34d399", color: "var(--red-ink-gut)" } : w === gewaehlt ? { borderColor: "#f87171", color: "var(--red-ink-schlecht)" } : {};
              return (
                <button key={w} disabled={gewaehlt !== null} data-e2e="paar-option"
                  onClick={() => { setGewaehlt(w); if (w === ziel[idx]) setRichtig((r) => r + 1); timerRef.current = window.setTimeout(() => { setGewaehlt(null); setIdx((i) => i + 1); }, 900); }}
                  style={{ fontSize: 18, fontWeight: 700, minWidth: 100, padding: "10px 0", ...stil }}>
                  {wort}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, textAlign: "center" }}>{p.a} = {p.aUe} · {p.b} = {p.bUe}</div>
        </div>
      )}
    </div>
  );
}
