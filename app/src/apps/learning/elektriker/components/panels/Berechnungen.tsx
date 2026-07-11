import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { calcOhm, calcLeistung, calcSpfall, calcKabel, calcSicherung, calcReihe, bumpBerechnung } from "../../services/ElektrikerService";

type CalcMode = "ohm" | "leistung" | "spfall" | "kabel" | "sicherung" | "reihe_par";

/* Eingaben laufen über kontrollierten React-State (vorher imperativ per
 * document.getElementById — fragil bei Remounts/ID-Kollisionen). */
export function Berechnungen({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [calcMode, setCalcMode] = useState<CalcMode>("ohm");
  const [res, setRes] = useState<string>("");
  const [vals, setVals] = useState<Record<string, string>>({});

  const modes: { id: CalcMode; lbl: string }[] = [
    { id: "ohm", lbl: "📐 Ohmsches Gesetz" },
    { id: "leistung", lbl: "💡 Leistung" },
    { id: "spfall", lbl: "📉 Spannungsfall" },
    { id: "kabel", lbl: "🔌 Kabelquerschnitt" },
    { id: "sicherung", lbl: "⚡ Sicherung" },
    { id: "reihe_par", lbl: "⇉ Reihe / Parallel" },
  ];

  const num = (id: string, def?: number): number => {
    const roh = vals[id];
    const v = parseFloat(roh === undefined || roh === "" ? String(def ?? "") : roh);
    return v;
  };
  const feld = (id: string, label: string, def?: string) => (
    <Feld id={id} label={label} value={vals[id] ?? def ?? ""} onChange={(v) => setVals((s) => ({ ...s, [id]: v }))} />
  );

  const setMode = (m: CalcMode) => {
    setCalcMode(m);
    setRes("");
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🧮 Berechnungen</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {modes.map((m) => (
          <button key={m.id} aria-pressed={calcMode === m.id} onClick={() => setMode(m.id)} style={{ fontWeight: calcMode === m.id ? 800 : 400 }}>
            {m.lbl}
          </button>
        ))}
      </div>

      {calcMode === "ohm" && (
        <div>
          <div style={{ fontWeight: 700 }}>U = R × I — zwei Werte eingeben, dritten leer lassen</div>
          {feld("el_U", "Spannung U (V)")}
          {feld("el_I", "Strom I (A)")}
          {feld("el_R", "Widerstand R (Ω)")}
          <button onClick={() => { setRes(calcOhm(num("el_U"), num("el_I"), num("el_R"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "leistung" && (
        <div>
          <div style={{ fontWeight: 700 }}>P = U × I (min. 2 Werte)</div>
          {feld("el_pU", "Spannung U (V)")}
          {feld("el_pI", "Strom I (A)")}
          {feld("el_pP", "Leistung P (W)")}
          {feld("el_pR", "Widerstand R (Ω)")}
          <button onClick={() => { setRes(calcLeistung(num("el_pU"), num("el_pI"), num("el_pP"), num("el_pR"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "spfall" && (
        <div>
          <div style={{ fontWeight: 700 }}>ΔU = (2 × L × I × ρ) / A</div>
          {feld("el_sfL", "Länge L (m)")}
          {feld("el_sfI", "Strom I (A)")}
          {feld("el_sfA", "Querschnitt A (mm²)")}
          {feld("el_sfUn", "Nennspannung (V)", "230")}
          {feld("el_sfRho", "ρ (Cu=0.0172, Al=0.028)", "0.0172")}
          <button
            onClick={() => {
              const r = calcSpfall(num("el_sfL"), num("el_sfI"), num("el_sfA"), num("el_sfUn", 230), num("el_sfRho", 0.0172));
              if (!r) { setRes("Alle Felder ausfüllen!"); return; }
              update(bumpBerechnung());
              setRes(`${r.ok ? "✅" : "❌"} ΔU = ${r.dU.toFixed(2)} V (${r.dUPct.toFixed(2)}%)` +
                (r.ok ? " — zulässig (≤ 3% nach NIN)" : ` — zu gross! Empfehlung: A ≥ ${r.empfehlung} mm²`));
            }}
          >Berechnen</button>
        </div>
      )}

      {calcMode === "kabel" && (
        <div>
          <div style={{ fontWeight: 700 }}>A = (2 × ρ × L × I) / ΔU_max</div>
          {feld("el_kI", "Strom I (A)")}
          {feld("el_kL", "Länge L (m)")}
          {feld("el_kUn", "Nennspannung (V)", "230")}
          {feld("el_kDU", "Max. Spannungsfall %", "3")}
          <button
            onClick={() => {
              const r = calcKabel(num("el_kI"), num("el_kL"), num("el_kUn", 230), num("el_kDU", 3));
              if (!r) { setRes("Alle Felder ausfüllen!"); return; }
              update(bumpBerechnung());
              setRes(`Berechnet: ${r.berechnet.toFixed(2)} mm² → ✅ Empfehlung: ${r.empfehlung} mm² Kupfer (max. ${r.dUmax.toFixed(1)} V Fall)`);
            }}
          >Mindestquerschnitt berechnen</button>
        </div>
      )}

      {calcMode === "sicherung" && (
        <div>
          <div style={{ fontWeight: 700 }}>LS-Nennstrom aus Leistung</div>
          {feld("el_siP", "Leistung P (W)")}
          {feld("el_siU", "Spannung U (V)", "230")}
          {feld("el_siPF", "cos φ", "1")}
          {feld("el_siGF", "Gleichzeitigkeitsfaktor", "1")}
          <button
            onClick={() => {
              const r = calcSicherung(num("el_siP"), num("el_siU", 230), num("el_siPF", 1), num("el_siGF", 1));
              if (!r) { setRes("Leistung eingeben!"); return; }
              update(bumpBerechnung());
              setRes(`Betriebsstrom: ${r.betriebsstrom.toFixed(2)} A → ⚡ LS-Nennstrom: ${r.ls} A · Querschnitt: ${r.querschnitt} mm² Kupfer`);
            }}
          >LS-Nennstrom berechnen</button>
        </div>
      )}

      {calcMode === "reihe_par" && <ReiheParallel onResult={setRes} onBump={() => update(bumpBerechnung())} />}

      {res && <pre role="status" aria-live="polite" style={{ whiteSpace: "pre-wrap", marginTop: 12, fontWeight: 600 }}>{res}</pre>}
    </div>
  );
}

export function Feld({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>{label}</label>
      <input id={id} type="number" min="0" value={value} onChange={(e) => onChange(e.target.value)} placeholder="?" aria-label={label} />
    </div>
  );
}

export function ReiheParallel({ onResult, onBump }: { onResult: (s: string) => void; onBump: () => void }) {
  const [rpMode, setRpMode] = useState<"reihe" | "parallel">("reihe");
  const [rWerte, setRWerte] = useState("");
  const [uWert, setUWert] = useState("");
  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <label htmlFor="el_rpR" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Widerstände (kommagetrennt, Ω)</label>
        <input id="el_rpR" value={rWerte} onChange={(e) => setRWerte(e.target.value)} placeholder="z.B. 10, 20, 30" aria-label="Widerstände in Ohm, kommagetrennt" />
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <button aria-pressed={rpMode === "reihe"} onClick={() => setRpMode("reihe")} style={{ fontWeight: rpMode === "reihe" ? 800 : 400 }}>Reihenschaltung</button>
        <button aria-pressed={rpMode === "parallel"} onClick={() => setRpMode("parallel")} style={{ fontWeight: rpMode === "parallel" ? 800 : 400 }}>Parallelschaltung</button>
      </div>
      <div style={{ marginBottom: 6 }}>
        <label htmlFor="el_rpU" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Betriebsspannung U (V) — optional</label>
        <input id="el_rpU" type="number" value={uWert} onChange={(e) => setUWert(e.target.value)} placeholder="230" aria-label="Betriebsspannung U in Volt (optional)" />
      </div>
      <button
        onClick={() => {
          const U = parseFloat(uWert);
          const r = calcReihe(rWerte, U, rpMode);
          if (!r) { onResult("Widerstände eingeben!"); return; }
          onBump();
          onResult(r.details + (r.Iges !== null ? `\nI = ${r.Iges.toFixed(3)} A` : "") + (r.teilWerte ? `\n${r.teilWerte}` : ""));
        }}
      >Berechnen</button>
    </div>
  );
}
