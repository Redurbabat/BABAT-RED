import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  alkoholGramm,
  promille,
  promilleNach,
  abbauZeitStunden,
  fmt,
} from "./services/PromilleService";

const AKZENT = "#dd7f6e";

export function RedPromille() {
  const [getraenkMl, setGetraenkMl] = useState("500");
  const [volProzent, setVolProzent] = useState("5");
  const [gewichtKg, setGewichtKg] = useState("80");
  const [geschlecht, setGeschlecht] = useState<"m" | "w">("m");
  const [stunden, setStunden] = useState("");

  const ml = parseFloat(getraenkMl);
  const vol = parseFloat(volProzent);
  const kg = parseFloat(gewichtKg);
  const std = stunden.trim() === "" ? 0 : parseFloat(stunden);

  const gramm = alkoholGramm(ml, vol);
  const promilleStart = promille(gramm, kg, geschlecht);
  const gueltig = Number.isFinite(promilleStart);

  const stundenGueltig = Number.isFinite(std) && std >= 0;
  const promilleAktuell =
    gueltig && stundenGueltig ? promilleNach(promilleStart, std) : NaN;
  const abbauStunden = Number.isFinite(promilleAktuell)
    ? abbauZeitStunden(promilleAktuell)
    : NaN;

  const feld: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.04)",
    color: "inherit",
    fontSize: 14,
  };
  const labelStil: React.CSSProperties = {
    display: "block",
    fontSize: 12.5,
    opacity: 0.75,
    marginBottom: 4,
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div
        style={{
          position: "relative",
          maxWidth: 720,
          margin: "0 auto",
          padding: "4px 2px 24px",
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🍺 RED Promille-Rechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Blutalkohol grob nach Widmark schätzen — nur informativ, KEINE
            Grundlage fürs Fahren.
          </div>
        </div>

        <div
          className="wow-card"
          style={{
            padding: 16,
            borderRadius: 12,
            display: "grid",
            gap: 12,
            gridTemplateColumns: "1fr 1fr",
          }}
        >
          <div>
            <label style={labelStil} htmlFor="promille-ml">
              Getränk (ml)
            </label>
            <input
              id="promille-ml"
              type="number"
              min={0}
              inputMode="decimal"
              value={getraenkMl}
              onChange={(e) => setGetraenkMl(e.target.value)}
              style={feld}
            />
          </div>
          <div>
            <label style={labelStil} htmlFor="promille-vol">
              Vol-% Alkohol
            </label>
            <input
              id="promille-vol"
              type="number"
              min={0}
              inputMode="decimal"
              value={volProzent}
              onChange={(e) => setVolProzent(e.target.value)}
              style={feld}
            />
          </div>
          <div>
            <label style={labelStil} htmlFor="promille-kg">
              Körpergewicht (kg)
            </label>
            <input
              id="promille-kg"
              type="number"
              min={0}
              inputMode="decimal"
              value={gewichtKg}
              onChange={(e) => setGewichtKg(e.target.value)}
              style={feld}
            />
          </div>
          <div>
            <label style={labelStil} htmlFor="promille-geschlecht">
              Geschlecht
            </label>
            <select
              id="promille-geschlecht"
              value={geschlecht}
              onChange={(e) => setGeschlecht(e.target.value === "w" ? "w" : "m")}
              style={feld}
            >
              <option value="m">männlich</option>
              <option value="w">weiblich</option>
            </select>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={labelStil} htmlFor="promille-stunden">
              Stunden seit Trinkbeginn (optional)
            </label>
            <input
              id="promille-stunden"
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="0"
              value={stunden}
              onChange={(e) => setStunden(e.target.value)}
              style={feld}
            />
          </div>
        </div>

        <div
          className="wow-card"
          role="status"
          aria-live="polite"
          style={{ padding: 16, borderRadius: 12, marginTop: 14 }}
        >
          {gueltig ? (
            <>
              <div style={{ fontSize: 13, opacity: 0.75 }}>
                Reiner Alkohol: <strong>{fmt(gramm, 1)} g</strong>
              </div>
              <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6 }}>
                {fmt(promilleAktuell)} ‰
              </div>
              <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                {std > 0 ? (
                  <>
                    nach {fmt(std, 1)} h (Start: {fmt(promilleStart)} ‰)
                  </>
                ) : (
                  <>direkt nach dem Trinken</>
                )}
              </div>
              <div style={{ fontSize: 13, opacity: 0.8, marginTop: 8 }}>
                Rechnerischer Abbau bis 0 ‰: <strong>{fmt(abbauStunden, 1)} h</strong>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 14, opacity: 0.8 }}>
              Bitte gültige Werte für Getränk, Vol-% und Gewicht eingeben.
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 14,
            padding: "12px 14px",
            borderRadius: 12,
            border: `1px solid ${AKZENT}`,
            background: "rgba(221,127,110,0.12)",
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          ⚠️ Nur grobe Schätzung (Widmark) — hängt von vielen Faktoren ab und ist
          KEINE Grundlage für die Entscheidung zu fahren.
        </div>
      </div>
    </div>
  );
}
