import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  fmt,
  gefaelleProzent,
  gradZuProzent,
  planZuReal,
  prozentZuGrad,
  realZuPlan,
} from "./services/MassstabService";

const AKZENT = "#7686a2";

type Modus = "planReal" | "realPlan" | "gefaelle" | "prozentGrad";

const MODI: { id: Modus; label: string }[] = [
  { id: "planReal", label: "Plan → Real" },
  { id: "realPlan", label: "Real → Plan" },
  { id: "gefaelle", label: "Gefälle %" },
  { id: "prozentGrad", label: "% ↔ Grad" },
];

export function RedMassstab() {
  const [modus, setModus] = useState<Modus>("planReal");
  const [res, setRes] = useState<string>("");

  const n = (id: string): number =>
    parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

  const rechne = () => {
    if (modus === "planReal") {
      const plan = n("m-plan");
      const nenner = n("m-nenner");
      if (Number.isNaN(plan) || Number.isNaN(nenner)) {
        setRes("Bitte Plan-Länge und Maßstab-Nenner eingeben.");
        return;
      }
      setRes(`Reale Länge: ${fmt(planZuReal(plan, nenner))} (Maßstab 1:${fmt(nenner)})`);
    } else if (modus === "realPlan") {
      const real = n("m-real");
      const nenner = n("m-nenner2");
      const wert = realZuPlan(real, nenner);
      if (Number.isNaN(wert)) {
        setRes("Bitte reale Länge und Nenner (≠ 0) eingeben.");
        return;
      }
      setRes(`Plan-Länge: ${fmt(wert)} (Maßstab 1:${fmt(nenner)})`);
    } else if (modus === "gefaelle") {
      const hoehe = n("m-hoehe");
      const laenge = n("m-laenge");
      const proz = gefaelleProzent(hoehe, laenge);
      if (Number.isNaN(proz)) {
        setRes("Bitte Höhe und Länge (≠ 0) eingeben.");
        return;
      }
      setRes(`Gefälle: ${fmt(proz)} %  =  ${fmt(prozentZuGrad(proz))}°`);
    } else {
      const proz = n("m-prozent");
      const grad = n("m-grad");
      if (!Number.isNaN(proz)) {
        setRes(`${fmt(proz)} %  =  ${fmt(prozentZuGrad(proz))}°`);
      } else if (!Number.isNaN(grad)) {
        setRes(`${fmt(grad)}°  =  ${fmt(gradZuProzent(grad))} %`);
      } else {
        setRes("Bitte Prozent ODER Grad eingeben.");
      }
    }
  };

  const feld = (id: string, label: string, def: string) => (
    <div style={{ marginBottom: 10 }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 3 }}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        defaultValue={def}
        style={{ width: "100%", padding: "8px 10px", boxSizing: "border-box" }}
      />
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📏 RED Maßstab &amp; Gefälle</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Plan-Maßstab umrechnen und Gefälle in % oder Grad — fürs Ausmessen — alles lokal.
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={modus === m.id}
              onClick={() => {
                setModus(m.id);
                setRes("");
              }}
              className="wow-chip"
              style={{
                padding: "6px 12px",
                cursor: "pointer",
                fontWeight: modus === m.id ? 700 : 400,
                borderColor: modus === m.id ? AKZENT : undefined,
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {modus === "planReal" && (
            <>
              {feld("m-plan", "Plan-Länge (z. B. cm)", "2")}
              {feld("m-nenner", "Maßstab-Nenner (1:X)", "50")}
            </>
          )}
          {modus === "realPlan" && (
            <>
              {feld("m-real", "Reale Länge (z. B. cm)", "100")}
              {feld("m-nenner2", "Maßstab-Nenner (1:X)", "50")}
            </>
          )}
          {modus === "gefaelle" && (
            <>
              {feld("m-hoehe", "Höhenunterschied", "3")}
              {feld("m-laenge", "Länge (Strecke)", "60")}
            </>
          )}
          {modus === "prozentGrad" && (
            <>
              {feld("m-prozent", "Prozent (%)", "")}
              {feld("m-grad", "Grad (°)", "")}
              <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: -4, marginBottom: 6 }}>
                Nur eines der Felder ausfüllen — % hat Vorrang.
              </div>
            </>
          )}

          <button
            type="button"
            onClick={rechne}
            className="wow-btn"
            style={{ padding: "8px 16px", cursor: "pointer", fontWeight: 700 }}
          >
            Berechnen
          </button>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && (
              <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>
                {res}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
