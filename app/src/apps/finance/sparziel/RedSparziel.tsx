import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { endkapital, rateFuerZiel, monateBisZiel, eingezahlt, chf, dauerText } from "./services/SparzielService";

/* ============================================================
 * 💰 RED Sparziel (neuer Bereich, finance-Domäne).
 * Drei Modi: nötige Rate · Endkapital · Dauer bis Ziel.
 * Reine Formeln in SparzielService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#6fa999";
type Mode = "rate" | "endkapital" | "dauer";
const MODI: { id: Mode; lbl: string }[] = [
  { id: "rate", lbl: "🎯 Rate für Ziel" },
  { id: "endkapital", lbl: "📈 Endkapital" },
  { id: "dauer", lbl: "⏳ Dauer bis Ziel" },
];

function Feld({ id, label, def }: { id: string; label: string; def: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 190 }}>{label}</label>
      <input id={id} type="number" defaultValue={def} style={{ width: 140 }} />
    </div>
  );
}

export function RedSparziel() {
  const [mode, setMode] = useState<Mode>("rate");
  const [res, setRes] = useState<string>("");
  const n = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

  const rechne = () => {
    if (mode === "rate") {
      const ziel = n("sp_ziel"), start = n("sp_start"), monate = n("sp_monate"), zins = n("sp_zins");
      if ([ziel, start, monate, zins].some(isNaN)) { setRes("Bitte alle Felder ausfüllen."); return; }
      const rate = rateFuerZiel(ziel, start, monate, zins);
      if (rate == null) { setRes("Bitte eine Laufzeit ≥ 1 Monat wählen."); return; }
      const ein = eingezahlt(start, rate, monate);
      setRes(rate === 0
        ? `Dein Startkapital reicht bereits — keine monatliche Rate nötig.`
        : `Nötige Monatsrate: CHF ${chf(rate)}\nEingezahlt gesamt: CHF ${chf(ein)}\nZinsertrag: CHF ${chf(ziel - ein)}`);
    } else if (mode === "endkapital") {
      const start = n("ek_start"), rate = n("ek_rate"), monate = n("ek_monate"), zins = n("ek_zins");
      if ([start, rate, monate, zins].some(isNaN)) { setRes("Bitte alle Felder ausfüllen."); return; }
      const end = endkapital(start, rate, monate, zins);
      const ein = eingezahlt(start, rate, monate);
      setRes(`Endkapital: CHF ${chf(end)}\nEingezahlt: CHF ${chf(ein)}\nZinsertrag: CHF ${chf(end - ein)}`);
    } else {
      const ziel = n("da_ziel"), start = n("da_start"), rate = n("da_rate"), zins = n("da_zins");
      if ([ziel, start, rate, zins].some(isNaN)) { setRes("Bitte alle Felder ausfüllen."); return; }
      const monate = monateBisZiel(ziel, start, rate, zins);
      if (monate == null) { setRes("Mit dieser Rate wird das Ziel in 100 Jahren nicht erreicht."); return; }
      setRes(monate === 0 ? "Ziel bereits erreicht." : `Dauer bis zum Ziel: ${dauerText(monate)} (${monate} Monate)\nEingezahlt: CHF ${chf(eingezahlt(start, rate, monate))}`);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>💰 RED Sparziel</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wie viel pro Monat, wie viel am Ende, wie lange bis zum Ziel — mit oder ohne Zins. Alles lokal.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setRes(""); }} aria-pressed={mode === m.id}
              style={{ fontWeight: mode === m.id ? 800 : 400 }}>{m.lbl}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {mode === "rate" && (
            <div>
              <Feld id="sp_ziel" label="Sparziel (CHF)" def="10000" />
              <Feld id="sp_start" label="Startkapital (CHF)" def="1000" />
              <Feld id="sp_monate" label="Laufzeit (Monate)" def="24" />
              <Feld id="sp_zins" label="Zins p.a. (%)" def="1" />
              <button onClick={rechne}>Rate berechnen</button>
            </div>
          )}
          {mode === "endkapital" && (
            <div>
              <Feld id="ek_start" label="Startkapital (CHF)" def="1000" />
              <Feld id="ek_rate" label="Monatsrate (CHF)" def="200" />
              <Feld id="ek_monate" label="Laufzeit (Monate)" def="60" />
              <Feld id="ek_zins" label="Zins p.a. (%)" def="2" />
              <button onClick={rechne}>Endkapital berechnen</button>
            </div>
          )}
          {mode === "dauer" && (
            <div>
              <Feld id="da_ziel" label="Sparziel (CHF)" def="10000" />
              <Feld id="da_start" label="Startkapital (CHF)" def="1000" />
              <Feld id="da_rate" label="Monatsrate (CHF)" def="250" />
              <Feld id="da_zins" label="Zins p.a. (%)" def="1" />
              <button onClick={rechne}>Dauer berechnen</button>
            </div>
          )}
          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>}
          </div>
        </div>
        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>Vereinfachte Rechnung (monatliche Verzinsung, keine Steuern/Gebühren) — keine Finanzberatung.</div>
      </div>
    </div>
  );
}
