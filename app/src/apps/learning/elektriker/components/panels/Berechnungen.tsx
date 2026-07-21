import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { calcOhm, calcLeistung, calcSpfall, calcKabel, calcSicherung, calcReihe, calcDrehstrom, calcEnergiekosten, calcTrafo, calcWirkungsgrad, calcLeiterwiderstand, calcKompensation, calcMotorstrom, calcBeleuchtung, bumpBerechnung } from "../../services/ElektrikerService";
import { ipDecode, IP_BEISPIELE } from "../../data/ipSchutz";
import { FarbcodeDecoder } from "./Farbcode";
import { EinheitenUmrechner } from "./EinheitenUmrechner";

type CalcMode = "ohm" | "leistung" | "spfall" | "kabel" | "sicherung" | "reihe_par" | "drehstrom" | "energie" | "trafo" | "wirkungsgrad" | "leiterwid" | "kompensation" | "motorstrom" | "beleuchtung" | "ip" | "farbcode" | "einheiten";

export function Berechnungen({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [calcMode, setCalcMode] = useState<CalcMode>("ohm");
  const [res, setRes] = useState<string>("");

  const modes: { id: CalcMode; lbl: string }[] = [
    { id: "ohm", lbl: "📐 Ohmsches Gesetz" },
    { id: "leistung", lbl: "💡 Leistung" },
    { id: "spfall", lbl: "📉 Spannungsfall" },
    { id: "kabel", lbl: "🔌 Kabelquerschnitt" },
    { id: "sicherung", lbl: "⚡ Sicherung" },
    { id: "reihe_par", lbl: "⇉ Reihe / Parallel" },
    { id: "drehstrom", lbl: "⚡ Drehstrom" },
    { id: "energie", lbl: "💶 Energiekosten" },
    { id: "trafo", lbl: "🔁 Transformator" },
    { id: "wirkungsgrad", lbl: "📊 Wirkungsgrad" },
    { id: "leiterwid", lbl: "🔩 Leiterwiderstand" },
    { id: "kompensation", lbl: "🧲 Kompensation" },
    { id: "motorstrom", lbl: "🌀 Motorstrom" },
    { id: "beleuchtung", lbl: "🔆 Beleuchtung" },
    { id: "ip", lbl: "🛡 IP-Schutzart" },
    { id: "farbcode", lbl: "🎨 Farbcode" },
    { id: "einheiten", lbl: "🔁 Einheiten" },
  ];

  const num = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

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
          <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={calcMode === m.id} style={{ fontWeight: calcMode === m.id ? 800 : 400 }}>
            {m.lbl}
          </button>
        ))}
      </div>

      {calcMode === "ohm" && (
        <div>
          <div style={{ fontWeight: 700 }}>U = R × I — zwei Werte eingeben, dritten leer lassen</div>
          <Feld id="el_U" label="Spannung U (V)" />
          <Feld id="el_I" label="Strom I (A)" />
          <Feld id="el_R" label="Widerstand R (Ω)" />
          <button onClick={() => { setRes(calcOhm(num("el_U"), num("el_I"), num("el_R"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "leistung" && (
        <div>
          <div style={{ fontWeight: 700 }}>P = U × I (min. 2 Werte)</div>
          <Feld id="el_pU" label="Spannung U (V)" />
          <Feld id="el_pI" label="Strom I (A)" />
          <Feld id="el_pP" label="Leistung P (W)" />
          <Feld id="el_pR" label="Widerstand R (Ω)" />
          <button onClick={() => { setRes(calcLeistung(num("el_pU"), num("el_pI"), num("el_pP"), num("el_pR"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "spfall" && (
        <div>
          <div style={{ fontWeight: 700 }}>ΔU = (2 × L × I × ρ) / A</div>
          <Feld id="el_sfL" label="Länge L (m)" />
          <Feld id="el_sfI" label="Strom I (A)" />
          <Feld id="el_sfA" label="Querschnitt A (mm²)" />
          <Feld id="el_sfUn" label="Nennspannung (V)" def="230" />
          <Feld id="el_sfRho" label="ρ (Cu=0.0172, Al=0.028)" def="0.0172" />
          <button
            onClick={() => {
              const r = calcSpfall(num("el_sfL"), num("el_sfI"), num("el_sfA"), num("el_sfUn") || 230, num("el_sfRho") || 0.0172);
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
          <Feld id="el_kI" label="Strom I (A)" />
          <Feld id="el_kL" label="Länge L (m)" />
          <Feld id="el_kUn" label="Nennspannung (V)" def="230" />
          <Feld id="el_kDU" label="Max. Spannungsfall %" def="3" />
          <button
            onClick={() => {
              const r = calcKabel(num("el_kI"), num("el_kL"), num("el_kUn") || 230, num("el_kDU") || 3);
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
          <Feld id="el_siP" label="Leistung P (W)" />
          <Feld id="el_siU" label="Spannung U (V)" def="230" />
          <Feld id="el_siPF" label="cos φ" def="1" />
          <Feld id="el_siGF" label="Gleichzeitigkeitsfaktor" def="1" />
          <button
            onClick={() => {
              const r = calcSicherung(num("el_siP"), num("el_siU") || 230, num("el_siPF") || 1, num("el_siGF") || 1);
              if (!r) { setRes("Leistung eingeben!"); return; }
              update(bumpBerechnung());
              setRes(`Betriebsstrom: ${r.betriebsstrom.toFixed(2)} A → ⚡ LS-Nennstrom: ${r.ls} A · Querschnitt: ${r.querschnitt} mm² Kupfer`);
            }}
          >LS-Nennstrom berechnen</button>
        </div>
      )}

      {calcMode === "reihe_par" && <ReiheParallel onResult={setRes} onBump={() => update(bumpBerechnung())} />}

      {calcMode === "drehstrom" && (
        <div>
          <div style={{ fontWeight: 700 }}>P = √3 × U × I × cos φ (Dreiphasen-Wechselstrom)</div>
          <Feld id="el_dsU" label="Spannung U (V)" def="400" />
          <Feld id="el_dsI" label="Strom I (A)" />
          <Feld id="el_dsCos" label="cos φ" def="0.9" />
          <button onClick={() => { setRes(calcDrehstrom(num("el_dsU") || 400, num("el_dsI"), num("el_dsCos"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "energie" && (
        <div>
          <div style={{ fontWeight: 700 }}>Energiekosten aus Leistung, Betriebszeit und Strompreis</div>
          <Feld id="el_enP" label="Leistung P (W)" />
          <Feld id="el_enH" label="Betrieb (Stunden/Tag)" def="4" />
          <Feld id="el_enPr" label="Preis (CHF/kWh)" def="0.29" />
          <button onClick={() => { setRes(calcEnergiekosten(num("el_enP"), num("el_enH"), num("el_enPr"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "trafo" && (
        <div>
          <div style={{ fontWeight: 700 }}>U1 / U2 = N1 / N2 — genau 3 Werte, einen leer lassen</div>
          <Feld id="el_trU1" label="Primärspannung U1 (V)" />
          <Feld id="el_trU2" label="Sekundärspannung U2 (V)" />
          <Feld id="el_trN1" label="Windungen primär N1" />
          <Feld id="el_trN2" label="Windungen sekundär N2" />
          <button onClick={() => { setRes(calcTrafo(num("el_trU1"), num("el_trU2"), num("el_trN1"), num("el_trN2"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "wirkungsgrad" && (
        <div>
          <div style={{ fontWeight: 700 }}>η = P_ab / P_zu × 100 %</div>
          <Feld id="el_wgZu" label="Zugeführte Leistung P_zu (W)" />
          <Feld id="el_wgAb" label="Abgegebene Leistung P_ab (W)" />
          <button onClick={() => { setRes(calcWirkungsgrad(num("el_wgZu"), num("el_wgAb"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "leiterwid" && (
        <div>
          <div style={{ fontWeight: 700 }}>R = ρ × L / A</div>
          <Feld id="el_lwRho" label="ρ (Cu=0.0172, Al=0.028)" def="0.0172" />
          <Feld id="el_lwL" label="Länge L (m)" />
          <Feld id="el_lwA" label="Querschnitt A (mm²)" />
          <button onClick={() => { setRes(calcLeiterwiderstand(num("el_lwRho") || 0.0172, num("el_lwL"), num("el_lwA"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "kompensation" && (
        <div>
          <div style={{ fontWeight: 700 }}>Blindleistungs-Kompensation (cos-φ-Korrektur)</div>
          <Feld id="el_koP" label="Wirkleistung P (W)" />
          <Feld id="el_koC1" label="cos φ vorher" def="0.7" />
          <Feld id="el_koC2" label="cos φ Ziel" def="0.95" />
          <Feld id="el_koU" label="Spannung U (V)" def="400" />
          <Feld id="el_koF" label="Frequenz f (Hz)" def="50" />
          <button onClick={() => { setRes(calcKompensation(num("el_koP"), num("el_koC1") || 0.7, num("el_koC2") || 0.95, num("el_koU") || 400, num("el_koF") || 50)); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "motorstrom" && (
        <div>
          <div style={{ fontWeight: 700 }}>I = P / (√3 × U × cos φ × η)</div>
          <Feld id="el_moP" label="Wellenleistung P (W)" />
          <Feld id="el_moU" label="Spannung U (V)" def="400" />
          <Feld id="el_moCos" label="cos φ" def="0.85" />
          <Feld id="el_moEta" label="Wirkungsgrad η" def="0.9" />
          <button onClick={() => { setRes(calcMotorstrom(num("el_moP"), num("el_moU") || 400, num("el_moCos") || 0.85, num("el_moEta") || 0.9)); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "beleuchtung" && (
        <div>
          <div style={{ fontWeight: 700 }}>Anzahl Leuchten n = (E × A) / (Φ × η_B × MF)</div>
          <Feld id="el_beE" label="Beleuchtungsstärke E (Lux)" def="500" />
          <Feld id="el_beA" label="Raumfläche A (m²)" />
          <Feld id="el_bePhi" label="Lichtstrom je Leuchte Φ (lm)" def="3000" />
          <Feld id="el_beMf" label="Wartungsfaktor MF" def="0.8" />
          <button onClick={() => { setRes(calcBeleuchtung(num("el_beE") || 500, num("el_beA"), num("el_bePhi") || 3000, num("el_beMf") || 0.8)); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "ip" && (
        <div>
          <div style={{ fontWeight: 700 }}>IP-Schutzart nachschlagen (IEC 60529)</div>
          <div style={{ marginBottom: 6 }}>
            <label htmlFor="el_ip" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>IP-Code (z.B. IP44)</label>
            <input id="el_ip" placeholder="IP44" />
          </div>
          <button onClick={() => {
            const r = ipDecode((document.getElementById("el_ip") as HTMLInputElement)?.value ?? "");
            setRes(r
              ? `1. Ziffer (${r.erste}): ${r.fremdkoerper}\n2. Ziffer (${r.zweite}): ${r.wasser}`
              : "Ungültiger IP-Code — erwartet z.B. IP44.");
          }}>Nachschlagen</button>
          <div style={{ marginTop: 10, fontSize: 12.5, color: "var(--muted-c)" }}>
            {IP_BEISPIELE.map((b) => <div key={b.code}><strong style={{ color: "var(--red-off-white, inherit)" }}>{b.code}</strong> — {b.einsatz}</div>)}
          </div>
        </div>
      )}

      {calcMode === "farbcode" && <FarbcodeDecoder />}

      {calcMode === "einheiten" && <EinheitenUmrechner />}

      {/* Ergebnis-/Fehlermeldung wird für Screenreader angesagt (aria-live). */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 12, fontWeight: 600 }}>{res}</pre>}
      </div>
    </div>
  );
}

export function Feld({ id, label, def }: { id: string; label: string; def?: string }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>{label}</label>
      <input id={id} type="number" defaultValue={def} placeholder="?" />
    </div>
  );
}

export function ReiheParallel({ onResult, onBump }: { onResult: (s: string) => void; onBump: () => void }) {
  const [rpMode, setRpMode] = useState<"reihe" | "parallel">("reihe");
  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <label htmlFor="el_rpR" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Widerstände (kommagetrennt, Ω)</label>
        <input id="el_rpR" placeholder="z.B. 10, 20, 30" />
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <button onClick={() => setRpMode("reihe")} aria-pressed={rpMode === "reihe"} style={{ fontWeight: rpMode === "reihe" ? 800 : 400 }}>Reihenschaltung</button>
        <button onClick={() => setRpMode("parallel")} aria-pressed={rpMode === "parallel"} style={{ fontWeight: rpMode === "parallel" ? 800 : 400 }}>Parallelschaltung</button>
      </div>
      <div style={{ marginBottom: 6 }}>
        <label htmlFor="el_rpU" style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Betriebsspannung U (V) — optional</label>
        <input id="el_rpU" type="number" placeholder="230" />
      </div>
      <button
        onClick={() => {
          const raw = (document.getElementById("el_rpR") as HTMLInputElement)?.value ?? "";
          const U = parseFloat((document.getElementById("el_rpU") as HTMLInputElement)?.value ?? "");
          const r = calcReihe(raw, U, rpMode);
          if (!r) { onResult("Widerstände eingeben!"); return; }
          onBump();
          onResult(r.details + (r.Iges !== null ? `\nI = ${r.Iges.toFixed(3)} A` : "") + (r.teilWerte ? `\n${r.teilWerte}` : ""));
        }}
      >Berechnen</button>
    </div>
  );
}
