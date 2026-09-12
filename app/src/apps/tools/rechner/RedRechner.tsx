import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  prozentVon, prozentAnteil, prozentAenderung, mwstAufschlag, mwstHerausrechnen,
  rabatt, dreisatz, bmi, trinkgeld, zins, temperatur, laenge, gewicht, geschwindigkeit,
  zeitdifferenz, roemisch,
} from "./services/RechnerService";

/* ============================================================
 * 🧮 RED Rechner — Alltags-Rechner (neuer Bereich, tools-Domäne).
 * Modus-Picker + Eingabefelder → Ergebnis (aria-live). Reine
 * Ableitung über RechnerService (getestet), kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

type Mode =
  | "prozent" | "mwst" | "rabatt" | "dreisatz" | "bmi" | "trinkgeld" | "zins"
  | "temperatur" | "laenge" | "gewicht" | "tempo" | "zeit" | "roemisch";

const MODI: { id: Mode; lbl: string }[] = [
  { id: "prozent", lbl: "％ Prozent" },
  { id: "mwst", lbl: "🧾 MwSt" },
  { id: "rabatt", lbl: "🏷 Rabatt" },
  { id: "dreisatz", lbl: "⚖️ Dreisatz" },
  { id: "bmi", lbl: "⚕️ BMI" },
  { id: "trinkgeld", lbl: "🍽 Trinkgeld" },
  { id: "zins", lbl: "💰 Zinsen" },
  { id: "temperatur", lbl: "🌡 Temperatur" },
  { id: "laenge", lbl: "📏 Länge" },
  { id: "gewicht", lbl: "⚖️ Gewicht" },
  { id: "tempo", lbl: "🚗 Tempo" },
  { id: "zeit", lbl: "📅 Tage" },
  { id: "roemisch", lbl: "🏛 Römisch" },
];

function Feld({ id, label, def, type = "number" }: { id: string; label: string; def?: string; type?: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 150 }}>{label}</label>
      <input id={id} type={type} defaultValue={def} placeholder={type === "number" ? "?" : ""} style={{ width: 160 }} />
    </div>
  );
}
function Wahl({ id, label, optionen, def }: { id: string; label: string; optionen: [string, string][]; def: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 150 }}>{label}</label>
      <select id={id} defaultValue={def} aria-label={label}>
        {optionen.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

export function RedRechner() {
  const [mode, setMode] = useState<Mode>("prozent");
  const [res, setRes] = useState<string>("");
  const num = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");
  const val = (id: string): string => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement)?.value ?? "";
  const proz = (id: string): string => (document.getElementById(id) as HTMLSelectElement)?.value ?? "";

  const LAENGE_OPT: [string, string][] = [["mm", "mm"], ["cm", "cm"], ["m", "m"], ["km", "km"], ["in", "Zoll (in)"], ["ft", "Fuss (ft)"], ["mi", "Meile (mi)"]];
  const GEWICHT_OPT: [string, string][] = [["g", "g"], ["kg", "kg"], ["t", "Tonne (t)"], ["lb", "Pfund (lb)"], ["oz", "Unze (oz)"]];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧮 RED Rechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Alltags-Rechner: Prozente, MwSt, Einheiten, BMI, Trinkgeld, Zinsen und mehr — alles lokal.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setRes(""); }} aria-pressed={mode === m.id}
              style={{ fontWeight: mode === m.id ? 800 : 400 }}>{m.lbl}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {mode === "prozent" && (
            <div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Prozentrechnung — eine der drei Zeilen ausfüllen</div>
              <Feld id="pz_p" label="X % von" /><Feld id="pz_b" label="… von Betrag" />
              <button onClick={() => setRes(prozentVon(num("pz_p"), num("pz_b")))}>X % von Betrag</button>
              <hr style={{ opacity: 0.15, margin: "12px 0" }} />
              <Feld id="pz_t" label="Teil" /><Feld id="pz_g" label="Ganzes" />
              <button onClick={() => setRes(prozentAnteil(num("pz_t"), num("pz_g")))}>Anteil in %</button>
              <hr style={{ opacity: 0.15, margin: "12px 0" }} />
              <Feld id="pz_a" label="Alt" /><Feld id="pz_n" label="Neu" />
              <button onClick={() => setRes(prozentAenderung(num("pz_a"), num("pz_n")))}>Veränderung in %</button>
            </div>
          )}
          {mode === "mwst" && (
            <div>
              <Feld id="mw_w" label="Betrag" /><Feld id="mw_s" label="MwSt-Satz %" def="8.1" />
              <button onClick={() => setRes(mwstAufschlag(num("mw_w"), num("mw_s")))}>Netto → Brutto</button>{" "}
              <button onClick={() => setRes(mwstHerausrechnen(num("mw_w"), num("mw_s")))}>Brutto → Netto</button>
            </div>
          )}
          {mode === "rabatt" && (
            <div>
              <Feld id="rb_p" label="Preis" /><Feld id="rb_r" label="Rabatt %" def="20" />
              <button onClick={() => setRes(rabatt(num("rb_p"), num("rb_r")))}>Berechnen</button>
            </div>
          )}
          {mode === "dreisatz" && (
            <div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Wenn a → b, dann c → ?</div>
              <Feld id="ds_a" label="a" /><Feld id="ds_b" label="b" /><Feld id="ds_c" label="c" />
              <button onClick={() => setRes(dreisatz(num("ds_a"), num("ds_b"), num("ds_c")))}>Berechnen</button>
            </div>
          )}
          {mode === "bmi" && (
            <div>
              <Feld id="bmi_kg" label="Gewicht (kg)" /><Feld id="bmi_cm" label="Grösse (cm)" />
              <button onClick={() => setRes(bmi(num("bmi_kg"), num("bmi_cm")))}>BMI berechnen</button>
            </div>
          )}
          {mode === "trinkgeld" && (
            <div>
              <Feld id="tg_b" label="Rechnungsbetrag" /><Feld id="tg_p" label="Trinkgeld %" def="10" /><Feld id="tg_n" label="Personen" def="1" />
              <button onClick={() => setRes(trinkgeld(num("tg_b"), num("tg_p"), num("tg_n")))}>Berechnen</button>
            </div>
          )}
          {mode === "zins" && (
            <div>
              <Feld id="zi_k" label="Kapital" /><Feld id="zi_s" label="Zinssatz % p.a." def="2" /><Feld id="zi_j" label="Jahre" def="10" />
              <button onClick={() => setRes(zins(num("zi_k"), num("zi_s"), num("zi_j")))}>Berechnen</button>
            </div>
          )}
          {mode === "temperatur" && (
            <div>
              <Feld id="tp_w" label="Wert" />
              <Wahl id="tp_v" label="Von Einheit" def="c" optionen={[["c", "°C"], ["f", "°F"], ["k", "Kelvin"]]} />
              <button onClick={() => setRes(temperatur(num("tp_w"), proz("tp_v") as "c" | "f" | "k"))}>Umrechnen</button>
            </div>
          )}
          {mode === "laenge" && (
            <div>
              <Feld id="ln_w" label="Wert" /><Wahl id="ln_v" label="Von Einheit" def="m" optionen={LAENGE_OPT} />
              <button onClick={() => setRes(laenge(num("ln_w"), val("ln_v")))}>Umrechnen</button>
            </div>
          )}
          {mode === "gewicht" && (
            <div>
              <Feld id="gw_w" label="Wert" /><Wahl id="gw_v" label="Von Einheit" def="kg" optionen={GEWICHT_OPT} />
              <button onClick={() => setRes(gewicht(num("gw_w"), val("gw_v")))}>Umrechnen</button>
            </div>
          )}
          {mode === "tempo" && (
            <div>
              <Feld id="sp_w" label="Wert" /><Wahl id="sp_v" label="Von Einheit" def="kmh" optionen={[["kmh", "km/h"], ["ms", "m/s"], ["mph", "mph"]]} />
              <button onClick={() => setRes(geschwindigkeit(num("sp_w"), proz("sp_v") as "kmh" | "ms" | "mph"))}>Umrechnen</button>
            </div>
          )}
          {mode === "zeit" && (
            <div>
              <Feld id="zt_1" label="Von Datum" type="date" /><Feld id="zt_2" label="Bis Datum" type="date" />
              <button onClick={() => setRes(zeitdifferenz(val("zt_1"), val("zt_2")))}>Tage berechnen</button>
            </div>
          )}
          {mode === "roemisch" && (
            <div>
              <Feld id="rm_n" label="Zahl (1–3999)" />
              <button onClick={() => setRes(roemisch(num("rm_n")))}>In römische Zahl</button>
            </div>
          )}

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
}
