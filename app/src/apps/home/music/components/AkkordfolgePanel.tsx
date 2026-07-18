import { useMemo, useRef, useState } from "react";
import { NOTEN, SKALEN, diatonischeAkkorde, erkenneTonart, transponiereAkkordText, type Note } from "../services/Musiktheorie";
import { spieleAkkorde } from "../services/Klang";

/* ============================================================
 * 🎹 Akkordfolge-Baukasten — Stufenakkorde einer Tonart zu einer eigenen
 * Progression zusammenklicken, abspielen und in Schleife üben.
 * Wiedergabe über services/Klang; reine Musiktheorie aus Musiktheorie.ts.
 * ============================================================ */
export function AkkordfolgePanel({ akzent }: { akzent: string }) {
  const [grund, setGrund] = useState<Note>("C");
  const [tonart, setTonart] = useState<"dur" | "moll">("dur");
  const [folge, setFolge] = useState<{ symbol: string; toene: Note[]; label: string }[]>([]);
  const [bpm, setBpm] = useState(100);
  const [loop, setLoop] = useState(false);
  const loopRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [transText, setTransText] = useState("C G Am F");
  const [transN, setTransN] = useState(0);

  const stufen = useMemo(
    () => diatonischeAkkorde(grund, SKALEN.find((s) => s.id === tonart)!.schritte),
    [grund, tonart],
  );
  const proAkkord = 60 / bpm;
  const erkannt = useMemo(() => erkenneTonart(folge.map((f) => f.toene[0])), [folge]);

  function anhaengen(s: (typeof stufen)[number]) {
    const suffix = s.typ === "moll" ? "m" : s.typ === "dim" ? "°" : s.typ === "aug" ? "+" : "";
    setFolge((f) => [...f, { symbol: s.symbol, toene: s.toene, label: `${s.toene[0]}${suffix}` }].slice(0, 16));
  }
  function abspielen() {
    if (!folge.length) return;
    spieleAkkorde(folge.map((f) => f.toene), proAkkord);
  }
  function loopUmschalten() {
    if (loop) { if (loopRef.current) clearTimeout(loopRef.current); loopRef.current = null; setLoop(false); return; }
    if (!folge.length) return;
    setLoop(true);
    const takt = () => { abspielen(); loopRef.current = setTimeout(takt, proAkkord * folge.length * 1000); };
    takt();
  }

  return (
    <div className="wow-card" style={{ padding: 16 }} data-e2e="akkordfolge">
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>🎹 Akkordfolge-Baukasten</div>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 10 }}>Wähle eine Tonart, klicke Stufenakkorde zusammen und übe die Folge (auch in Schleife).</div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
        <select value={grund} onChange={(e) => setGrund(e.target.value as Note)} style={selStil} aria-label="Grundton">
          {NOTEN.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        {(["dur", "moll"] as const).map((t) => (
          <button key={t} className="wow-chip" onClick={() => setTonart(t)}
            style={{ cursor: "pointer", background: tonart === t ? `${akzent}33` : undefined, fontWeight: tonart === t ? 700 : 400 }}>
            {t === "dur" ? "Dur" : "Moll"}
          </button>
        ))}
      </div>

      {/* Stufenakkorde zum Anhängen */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }} data-e2e="stufen-palette">
        {stufen.map((s) => (
          <button key={s.stufe} onClick={() => anhaengen(s)} className="wow-chip"
            style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", minWidth: 46 }}>
            <span style={{ fontSize: 11, opacity: 0.6 }}>{s.symbol}</span>
            <b>{s.toene[0]}{s.typ === "moll" ? "m" : s.typ === "dim" ? "°" : s.typ === "aug" ? "+" : ""}</b>
          </button>
        ))}
      </div>

      {/* Aktuelle Folge */}
      <div style={{ minHeight: 44, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)", marginBottom: 10 }}>
        {folge.length === 0
          ? <span style={{ opacity: 0.5, fontSize: 13 }}>Noch leer — klicke oben Akkorde an.</span>
          : folge.map((f, i) => (
            <span key={i} className="wow-chip" style={{ background: `${akzent}22`, fontWeight: 600 }}>{f.label}</span>
          ))}
      </div>

      {erkannt && folge.length >= 2 && (
        <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 10 }}>
          🎯 wahrscheinliche Tonart: <b>{erkannt.dur}-Dur</b> / {erkannt.moll}-Moll ({erkannt.treffer}/{folge.length} passend)
        </div>
      )}

      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button className="wow-btn" style={{ fontSize: 13 }} data-e2e="folge-play" onClick={abspielen} disabled={!folge.length}>▶ Abspielen</button>
        <button className="wow-chip" style={{ cursor: "pointer", background: loop ? `${akzent}33` : undefined }} onClick={loopUmschalten} disabled={!folge.length}>{loop ? "⏹ Schleife aus" : "🔁 Schleife"}</button>
        <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setFolge((f) => f.slice(0, -1))} disabled={!folge.length}>⌫ Letzten</button>
        <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setFolge([])} disabled={!folge.length}>✕ Leeren</button>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, marginLeft: "auto" }}>
          <input type="range" min={50} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} style={{ width: 90 }} aria-label="Tempo" />
          <b>{bpm} BPM</b>
        </label>
      </div>

      {/* Akkord-Transponierer */}
      <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)" }} data-e2e="transponierer">
        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>🎼 AKKORDE TRANSPONIEREN</div>
        <input value={transText} onChange={(e) => setTransText(e.target.value)} placeholder="z. B. C G Am F"
          aria-label="Akkorde eingeben" style={{ ...selStil, width: "100%", boxSizing: "border-box", marginBottom: 8 }} />
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Halbton tiefer" title="Halbton tiefer" onClick={() => setTransN((n) => n - 1)}>−½</button>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Halbton höher" title="Halbton höher" onClick={() => setTransN((n) => n + 1)}>+½</button>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Zurücksetzen" title="Zurücksetzen" onClick={() => setTransN(0)}>0</button>
          <span style={{ fontSize: 12, opacity: 0.6 }}>{transN >= 0 ? "+" : ""}{transN} Halbtöne</span>
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }} data-e2e="trans-ergebnis">{transponiereAkkordText(transText, transN)}</div>
        {transN > 0 && (
          <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 4 }}>
            🎸 Capo {transN}. Bund: greife die Originalakkorde „{transText}" und es klingt {transN} Halbtöne höher.
          </div>
        )}
        <button className="wow-chip" style={{ cursor: "pointer", marginTop: 8, fontSize: 11 }}
          onClick={() => navigator.clipboard?.writeText(transponiereAkkordText(transText, transN))}>📋 Kopieren</button>
      </div>
    </div>
  );
}

const selStil: React.CSSProperties = {
  fontSize: 13, padding: "7px 10px", borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit",
};
