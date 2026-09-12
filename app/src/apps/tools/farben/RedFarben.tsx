import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  parseHex, rgbZuHex, rgbZuHsl, kontrast, kontrastBewertung,
  aufhellen, abdunkeln, komplement, palette, zufallsFarbe, type PalettenArt,
} from "./services/ColorService";

/* ============================================================
 * 🎨 RED Farben (neuer Bereich, tools-Domäne).
 * Farbwähler → HEX/RGB/HSL, Kontrast-Prüfer, Paletten. Logik in
 * ColorService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

function Swatch({ hex, gross }: { hex: string; gross?: boolean }) {
  const [kopiert, setKopiert] = useState(false);
  const kopieren = async () => { try { await navigator.clipboard.writeText(hex); setKopiert(true); setTimeout(() => setKopiert(false), 1200); } catch { /* ignore */ } };
  return (
    <button onClick={kopieren} title={`${hex} kopieren`} aria-label={`Farbe ${hex} kopieren`}
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 4, background: "transparent", border: "none", cursor: "pointer" }}>
      <span style={{ width: gross ? 88 : 56, height: gross ? 88 : 56, borderRadius: 10, background: hex, border: "1px solid rgba(255,255,255,.15)", display: "block" }} />
      <span style={{ fontSize: 11, fontFamily: "monospace" }}>{kopiert ? "kopiert!" : hex}</span>
    </button>
  );
}

export function RedFarben() {
  const [hex, setHex] = useState("#e0404d");
  const [bg, setBg] = useState("#101314");
  const [art, setArt] = useState<PalettenArt>("analog");

  const rgb = parseHex(hex);
  const hsl = rgb ? rgbZuHsl(rgb) : null;
  const norm = rgb ? rgbZuHex(rgb) : null;
  const k = kontrast(hex, bg);
  const kb = k != null ? kontrastBewertung(k) : null;
  const pal = palette(hex, art);
  const komp = komplement(hex);

  const Marke = ({ ok, txt }: { ok: boolean; txt: string }) => (
    <span style={{ fontSize: 12, padding: "1px 8px", borderRadius: 20, marginRight: 6, background: ok ? "rgba(120,180,120,.18)" : "rgba(180,120,120,.18)", border: `1px solid ${ok ? "rgba(120,180,120,.5)" : "rgba(180,120,120,.5)"}` }}>
      {ok ? "✓" : "✕"} {txt}
    </span>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎨 RED Farben</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Farbwähler, HEX/RGB/HSL, WCAG-Kontrast-Prüfer und harmonische Paletten — alles lokal.</div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input type="color" value={norm ?? "#000000"} onChange={(e) => setHex(e.target.value)} aria-label="Farbwähler" style={{ width: 56, height: 56, padding: 0, border: "none", background: "transparent" }} />
            <input value={hex} onChange={(e) => setHex(e.target.value)} aria-label="HEX-Wert" spellCheck={false} style={{ width: 130, fontFamily: "monospace" }} />
            <button onClick={() => setHex(zufallsFarbe())}>🎲 Zufallsfarbe</button>
          </div>
          {rgb && hsl ? (
            <div style={{ marginTop: 12, fontSize: 13, display: "flex", flexWrap: "wrap", gap: 16, fontFamily: "monospace" }}>
              <span>HEX {norm}</span>
              <span>RGB {rgb.r}, {rgb.g}, {rgb.b}</span>
              <span>HSL {hsl.h}°, {hsl.s}%, {hsl.l}%</span>
            </div>
          ) : <div style={{ marginTop: 12, fontSize: 13, opacity: 0.8 }}>Kein gültiger HEX-Wert (z. B. #e0404d).</div>}
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Kontrast-Prüfer (WCAG)</div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: "var(--muted-c)" }}>Hintergrund:</span>
            <input type="color" value={parseHex(bg) ? bg : "#000000"} onChange={(e) => setBg(e.target.value)} aria-label="Hintergrundfarbe" style={{ width: 40, height: 40, padding: 0, border: "none", background: "transparent" }} />
            <input value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Hintergrund-HEX" spellCheck={false} style={{ width: 110, fontFamily: "monospace" }} />
            {/* Diese Probe SOLL auch schlechte Kombinationen zeigen — das ist der Zweck
              des Moduls. Die Markierung nimmt sie aus der Kontrastprüfung heraus. */}
            <span data-kontrast-probe="1" style={{ padding: "8px 14px", borderRadius: 8, background: parseHex(bg) ? bg : "#000", color: norm ?? "#fff", fontWeight: 700 }}>Beispieltext</span>
          </div>
          {k != null && kb ? (
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Verhältnis {k}:1</div>
              <div>
                <Marke ok={kb.normalAA} txt="AA Text" /><Marke ok={kb.normalAAA} txt="AAA Text" />
                <Marke ok={kb.grossAA} txt="AA gross" /><Marke ok={kb.grossAAA} txt="AAA gross" />
              </div>
            </div>
          ) : <div style={{ fontSize: 13, opacity: 0.8 }}>Bitte zwei gültige Farben wählen.</div>}
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
            <div style={{ fontWeight: 700 }}>Palette</div>
            <select value={art} onChange={(e) => setArt(e.target.value as PalettenArt)} aria-label="Paletten-Art">
              <option value="analog">Analog</option><option value="komplementaer">Komplementär</option>
              <option value="triade">Triade</option><option value="monochrom">Monochrom</option>
            </select>
          </div>
          {pal ? <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{pal.map((c, i) => <Swatch key={c + i} hex={c} />)}</div> : <div style={{ fontSize: 13, opacity: 0.8 }}>Kein gültiger HEX-Wert.</div>}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Varianten</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "flex-start" }}>
            {abdunkeln(hex, 30) && <Swatch hex={abdunkeln(hex, 30)!} />}
            {abdunkeln(hex, 15) && <Swatch hex={abdunkeln(hex, 15)!} />}
            {norm && <Swatch hex={norm} gross />}
            {aufhellen(hex, 15) && <Swatch hex={aufhellen(hex, 15)!} />}
            {aufhellen(hex, 30) && <Swatch hex={aufhellen(hex, 30)!} />}
            {komp && <div style={{ marginLeft: 12 }}><div style={{ fontSize: 11, opacity: 0.7, textAlign: "center" }}>Komplement</div><Swatch hex={komp} /></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
