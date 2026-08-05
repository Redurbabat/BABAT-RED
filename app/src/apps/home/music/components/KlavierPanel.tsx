import { useEffect, useMemo, useState } from "react";
import { NOTEN, tastaturZuNote, akkordToene, type Note } from "../services/Musiktheorie";
import { spieleNoten } from "../services/Klang";

/* ============================================================
 * 🎹 Klavier — spielbares 2-Oktaven-Keyboard (Maus + Computertastatur)
 * + Akkord-Speller (Symbol → Töne auf der Klaviatur). Klang über services/Klang.
 * ============================================================ */
const WEISS: { note: Note; halbton: number }[] = [
  { note: "C", halbton: 0 }, { note: "D", halbton: 2 }, { note: "E", halbton: 4 },
  { note: "F", halbton: 5 }, { note: "G", halbton: 7 }, { note: "A", halbton: 9 }, { note: "B", halbton: 11 },
];
const SCHWARZ: Record<number, number> = { 0: 1, 1: 3, 3: 6, 4: 8, 5: 10 }; // nach welcher weißen Taste

export function KlavierPanel({ akzent }: { akzent: string }) {
  const [oktave, setOktave] = useState(4);
  const [symbol, setSymbol] = useState("");

  const akkord = useMemo(() => akkordToene(symbol), [symbol]);
  const akkordIdx = useMemo(() => new Set(akkord.map((n) => NOTEN.indexOf(n))), [akkord]);

  function spiel(halbton: number, okt: number) {
    const idx = (halbton + 12) % 12;
    const o = okt + Math.floor(halbton / 12);
    spieleNoten([NOTEN[idx]], false, o);
  }

  // Computertastatur: a s d f … spielt die Töne der aktuellen Oktave.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const ht = tastaturZuNote(e.key);
      if (ht != null) { e.preventDefault(); spiel(ht, oktave); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [oktave]);

  const zweiOktaven = [0, 1];

  return (
    <div className="wow-card" style={{ padding: 16 }} data-e2e="klavier">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <b style={{ fontSize: 14 }}>🎹 Klavier</b>
        <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12 }}>
          <span style={{ opacity: 0.6 }}>Oktave:</span>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Oktave tiefer" title="Oktave tiefer" onClick={() => setOktave((o) => Math.max(2, o - 1))}>−</button>
          <b>{oktave}</b>
          <button className="wow-chip" style={{ cursor: "pointer" }} aria-label="Oktave höher" title="Oktave höher" onClick={() => setOktave((o) => Math.min(6, o + 1))}>+</button>
        </div>
      </div>

      {/* Akkord-Speller */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
        <input value={symbol} onChange={(e) => setSymbol(e.target.value)} placeholder="Akkord z. B. Am7, F, G7 …"
          aria-label="Akkord" style={{ fontSize: 13, padding: "6px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit", width: 150 }} />
        {akkord.length > 0 ? (
          <>
            <span style={{ fontSize: 13 }} data-e2e="akkord-toene"><b style={{ color: akzent }}>{akkord.join(" – ")}</b></span>
            <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => spieleNoten(akkord, false, oktave)}>▶ Akkord</button>
          </>
        ) : symbol.trim() && <span style={{ fontSize: 12, opacity: 0.5 }}>unbekannt</span>}
      </div>

      {/* Klaviatur (2 Oktaven) */}
      <div style={{ overflowX: "auto" }}>
        <div style={{ position: "relative", display: "flex", minWidth: 420 }}>
          {zweiOktaven.map((ok) => WEISS.map((w, wi) => {
            const gesamtHt = w.halbton + ok * 12;
            const anAkkord = akkordIdx.has((w.halbton) % 12);
            return (
              <button key={`w${ok}-${wi}`} onClick={() => spiel(gesamtHt, oktave)} data-e2e={ok === 0 && wi === 0 ? "taste-c" : undefined}
                style={{ position: "relative", width: 34, height: 120, background: anAkkord ? akzent : "#f2f2f5", color: "#222", border: "1px solid #333", borderRadius: "0 0 5px 5px", cursor: "pointer", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4 }}>
                {w.note}{oktave + ok}
              </button>
            );
          }))}
          {/* schwarze Tasten */}
          {zweiOktaven.map((ok) => WEISS.map((_w, wi) => {
            const bh = SCHWARZ[wi];
            if (bh === undefined) return null;
            const gesamtHt = bh + ok * 12;
            const anAkkord = akkordIdx.has(bh % 12);
            const links = (wi + ok * 7) * 34 + 23;
            return (
              <button key={`b${ok}-${wi}`} onClick={(e) => { e.stopPropagation(); spiel(gesamtHt, oktave); }}
                style={{ position: "absolute", left: links, top: 0, width: 22, height: 74, background: anAkkord ? akzent : "#1a1a20", border: "1px solid #000", borderRadius: "0 0 4px 4px", cursor: "pointer", zIndex: 2 }} />
            );
          }))}
        </div>
      </div>
      <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>Tastatur: a s d f g h j k = weiße Tasten · w e t y u = schwarze · lizenzfrei synthetisiert</div>
    </div>
  );
}
