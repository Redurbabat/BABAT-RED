import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  basen, ausBasis, inWorten, istPrim, primfaktorenText, teiler, ggT, kgV,
} from "./services/ZahlenService";

/* ============================================================
 * 🔢 RED Zahlen (neuer Bereich, tools-Domäne).
 * Modus-Picker → Ergebnis (aria-live). Reine Ableitung über
 * ZahlenService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";
type Mode = "basis" | "worte" | "prim" | "teiler" | "ggtkgv";
const MODI: { id: Mode; lbl: string }[] = [
  { id: "basis", lbl: "🔢 Basis (Bin/Hex)" },
  { id: "worte", lbl: "🔡 Zahl in Worten" },
  { id: "prim", lbl: "🧩 Primzahl / Faktoren" },
  { id: "teiler", lbl: "➗ Teiler" },
  { id: "ggtkgv", lbl: "🔗 ggT / kgV" },
];

function Feld({ id, label, def, type = "number" }: { id: string; label: string; def?: string; type?: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 150 }}>{label}</label>
      <input id={id} type={type} defaultValue={def} style={{ width: 180 }} />
    </div>
  );
}

export function RedZahlen() {
  const [mode, setMode] = useState<Mode>("basis");
  const [res, setRes] = useState<string>("");
  const num = (id: string): number => parseInt((document.getElementById(id) as HTMLInputElement)?.value ?? "", 10);
  const val = (id: string): string => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement)?.value ?? "";

  const zeigeBasis = () => {
    const von = parseInt(val("bs_basis"), 10);
    const dez = ausBasis(val("bs_in"), von);
    if (dez == null) { setRes("Ungültige Eingabe für die gewählte Basis."); return; }
    const b = basen(dez)!;
    setRes(`Dezimal: ${b.dez}\nBinär: ${b.bin}\nOktal: ${b.okt}\nHex: ${b.hex}`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔢 RED Zahlen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Zahlenbasen, Zahl in Worten, Primzahlen &amp; Faktoren, Teiler, ggT/kgV — alles lokal.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setRes(""); }} aria-pressed={mode === m.id}
              style={{ fontWeight: mode === m.id ? 800 : 400 }}>{m.lbl}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {mode === "basis" && (
            <div>
              <div style={{ marginBottom: 8 }}>
                <label htmlFor="bs_in" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 150 }}>Wert</label>
                <input id="bs_in" defaultValue="255" style={{ width: 120, marginRight: 8 }} />
                <select id="bs_basis" defaultValue="10" aria-label="Basis der Eingabe">
                  <option value="10">Dezimal</option><option value="2">Binär</option><option value="8">Oktal</option><option value="16">Hex</option>
                </select>
              </div>
              <button onClick={zeigeBasis}>Umrechnen</button>
            </div>
          )}
          {mode === "worte" && (
            <div>
              <Feld id="wt_n" label="Zahl (0–999'999'999)" def="1234" />
              <button onClick={() => setRes(inWorten(num("wt_n")))}>In Worten</button>
            </div>
          )}
          {mode === "prim" && (
            <div>
              <Feld id="pr_n" label="Zahl" def="360" />
              <button onClick={() => { const n = num("pr_n"); setRes(`${n} ist ${istPrim(n) ? "eine Primzahl ✅" : "keine Primzahl"}\nPrimfaktoren: ${primfaktorenText(n)}`); }}>Prüfen &amp; zerlegen</button>
            </div>
          )}
          {mode === "teiler" && (
            <div>
              <Feld id="tl_n" label="Zahl" def="28" />
              <button onClick={() => { const t = teiler(num("tl_n")); setRes(t.length ? `${t.length} Teiler:\n${t.join(", ")}` : "Bitte eine ganze Zahl ≥ 1."); }}>Teiler auflisten</button>
            </div>
          )}
          {mode === "ggtkgv" && (
            <div>
              <Feld id="gk_a" label="Zahl a" def="12" /><Feld id="gk_b" label="Zahl b" def="18" />
              <button onClick={() => { const a = num("gk_a"), b = num("gk_b"); setRes(`ggT(${a}, ${b}) = ${ggT(a, b)}\nkgV(${a}, ${b}) = ${kgV(a, b)}`); }}>Berechnen</button>
            </div>
          )}

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600, fontFamily: "monospace" }}>{res}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
}
