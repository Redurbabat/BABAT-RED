import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { einRepMax, prozentTabelle, scheibenProSeite, fmt, type Formel } from "./services/KraftService";

const AKZENT = "#dd7f6e";
const STANDARD_SCHEIBEN = [25, 20, 15, 10, 5, 2.5, 1.25];

export function RedKraftrechner() {
  // Block 1
  const [gewicht, setGewicht] = useState("100");
  const [wdh, setWdh] = useState("5");
  const [formel, setFormel] = useState<Formel>("epley");

  const g = parseFloat(gewicht.replace(",", "."));
  const r = parseInt(wdh, 10);
  const oneRm = einRepMax(g, r, formel);
  const tabelle = Number.isFinite(oneRm) ? prozentTabelle(oneRm) : [];

  // Block 2
  const [ziel, setZiel] = useState("100");
  const [stange, setStange] = useState("20");
  const zielN = parseFloat(ziel.replace(",", "."));
  const stangeN = parseFloat(stange.replace(",", "."));
  const scheiben = scheibenProSeite(zielN, stangeN, STANDARD_SCHEIBEN);
  const scheibenSumme = scheiben.reduce((a, b) => a + b, 0);
  const gesamt = Number.isFinite(stangeN) ? stangeN + scheibenSumme * 2 : NaN;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏋️ RED Kraft-Rechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            1RM (Maximalkraft) schätzen und Hantelscheiben für ein Zielgewicht berechnen.
          </div>
        </div>

        {/* Block 1: 1RM */}
        <div className="wow-card" style={{ marginBottom: 16 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 16 }}>Maximalkraft (1RM)</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <label style={{ display: "flex", flexDirection: "column", fontSize: 12.5, gap: 4 }}>
              Gewicht (kg)
              <input
                type="number"
                inputMode="decimal"
                aria-label="Gewicht in Kilogramm"
                value={gewicht}
                onChange={(e) => setGewicht(e.target.value)}
                style={{ width: 120 }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", fontSize: 12.5, gap: 4 }}>
              Wiederholungen
              <input
                type="number"
                inputMode="numeric"
                aria-label="Anzahl Wiederholungen"
                value={wdh}
                onChange={(e) => setWdh(e.target.value)}
                style={{ width: 120 }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", fontSize: 12.5, gap: 4 }}>
              Formel
              <select
                aria-label="Berechnungs-Formel"
                value={formel}
                onChange={(e) => setFormel(e.target.value as Formel)}
                style={{ width: 140 }}
              >
                <option value="epley">Epley</option>
                <option value="brzycki">Brzycki</option>
              </select>
            </label>
          </div>

          <div role="status" aria-live="polite" style={{ marginTop: 12, fontSize: 15 }}>
            {Number.isFinite(oneRm) ? (
              <span>
                Geschätztes 1RM: <strong style={{ color: AKZENT }}>{fmt(oneRm)} kg</strong>
              </span>
            ) : (
              <span style={{ opacity: 0.65 }}>Bitte gültiges Gewicht und Wiederholungen eingeben.</span>
            )}
          </div>

          {tabelle.length > 0 && (
            <table style={{ width: "100%", marginTop: 12, borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: "left", padding: "4px 6px", opacity: 0.7 }}>
                    Prozent
                  </th>
                  <th scope="col" style={{ textAlign: "right", padding: "4px 6px", opacity: 0.7 }}>
                    Gewicht
                  </th>
                </tr>
              </thead>
              <tbody>
                {tabelle.map((z) => (
                  <tr key={z.prozent} style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                    <td style={{ padding: "4px 6px" }}>{z.prozent} %</td>
                    <td style={{ padding: "4px 6px", textAlign: "right" }}>{fmt(z.gewicht)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Block 2: Scheiben */}
        <div className="wow-card">
          <h2 style={{ margin: "0 0 10px", fontSize: 16 }}>Scheiben pro Seite</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <label style={{ display: "flex", flexDirection: "column", fontSize: 12.5, gap: 4 }}>
              Zielgewicht (kg)
              <input
                type="number"
                inputMode="decimal"
                aria-label="Zielgewicht in Kilogramm"
                value={ziel}
                onChange={(e) => setZiel(e.target.value)}
                style={{ width: 120 }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", fontSize: 12.5, gap: 4 }}>
              Stangengewicht (kg)
              <input
                type="number"
                inputMode="decimal"
                aria-label="Stangengewicht in Kilogramm"
                value={stange}
                onChange={(e) => setStange(e.target.value)}
                style={{ width: 120 }}
              />
            </label>
          </div>

          <div style={{ marginTop: 6, fontSize: 12, opacity: 0.6 }}>
            Standard-Scheibensatz: {STANDARD_SCHEIBEN.map((s) => fmt(s, 2)).join(", ")} kg
          </div>

          <div role="status" aria-live="polite" style={{ marginTop: 12, fontSize: 14 }}>
            {scheiben.length > 0 ? (
              <>
                <div>
                  Pro Seite:{" "}
                  {scheiben.map((s, i) => (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        margin: "2px 4px 2px 0",
                        padding: "2px 8px",
                        borderRadius: 6,
                        background: "rgba(221,127,110,0.18)",
                        color: AKZENT,
                        fontWeight: 600,
                      }}
                    >
                      {fmt(s, 2)}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 6, opacity: 0.75 }}>
                  Ergibt {fmt(gesamt)} kg gesamt ({fmt(scheibenSumme, 2)} kg je Seite + {fmt(stangeN)} kg Stange).
                </div>
              </>
            ) : (
              <span style={{ opacity: 0.65 }}>
                Zielgewicht muss über dem Stangengewicht liegen.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
