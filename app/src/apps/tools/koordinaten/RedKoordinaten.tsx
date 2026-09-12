import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ddZuDms, distanzKm, dmsZuDd, fmt } from "./services/KoordinatenService";

const AKZENT = "#7686a2";

type Modus = "dd2dms" | "dms2dd" | "distanz";

const MODI: { id: Modus; label: string }[] = [
  { id: "dd2dms", label: "DD → DMS" },
  { id: "dms2dd", label: "DMS → DD" },
  { id: "distanz", label: "Distanz" },
];

const feld: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(0,0,0,0.22)",
  color: "inherit",
  fontSize: 14,
};
const zeile: React.CSSProperties = { marginBottom: 10 };
const beschriftung: React.CSSProperties = { display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 };

export function RedKoordinaten() {
  const [modus, setModus] = useState<Modus>("dd2dms");
  const [res, setRes] = useState<string>("");

  // DD → DMS
  const [dd, setDd] = useState("47.3769");
  const [ddBreite, setDdBreite] = useState(true);

  // DMS → DD
  const [grad, setGrad] = useState("47");
  const [minute, setMinute] = useState("33");
  const [sekunde, setSekunde] = useState("0");
  const [richtung, setRichtung] = useState<"N" | "S" | "E" | "W">("N");

  // Distanz
  const [lat1, setLat1] = useState("47.3769");
  const [lon1, setLon1] = useState("8.5417");
  const [lat2, setLat2] = useState("46.9481");
  const [lon2, setLon2] = useState("7.4474");

  function num(s: string): number {
    return Number.parseFloat(s.replace(",", "."));
  }

  function rechne() {
    if (modus === "dd2dms") {
      setRes(ddZuDms(num(dd), ddBreite));
      return;
    }
    if (modus === "dms2dd") {
      const d = dmsZuDd(num(grad), num(minute), num(sekunde), richtung);
      setRes(Number.isNaN(d) ? "Ungültige Eingabe." : `${fmt(d, 6)}°`);
      return;
    }
    const km = distanzKm(num(lat1), num(lon1), num(lat2), num(lon2));
    setRes(Number.isNaN(km) ? "Ungültige Eingabe." : `Distanz: ${fmt(km, 2)} km`);
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🗺 RED Koordinaten</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            GPS-Koordinaten umrechnen (Dezimal ↔ Grad/Minute/Sekunde) und Distanz berechnen — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            {MODI.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={modus === m.id}
                onClick={() => {
                  setModus(m.id);
                  setRes("");
                }}
                style={{
                  padding: "6px 12px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: modus === m.id ? AKZENT : "rgba(255,255,255,0.05)",
                  color: modus === m.id ? "#0b0b0e" : "inherit",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {modus === "dd2dms" && (
            <>
              <div style={zeile}>
                <label htmlFor="k-dd" style={beschriftung}>Dezimalgrad</label>
                <input id="k-dd" type="number" step="any" style={feld} value={dd} onChange={(e) => setDd(e.target.value)} aria-label="Dezimalgrad" />
              </div>
              <div style={zeile}>
                <label htmlFor="k-achse" style={beschriftung}>Achse</label>
                <select
                  id="k-achse"
                  style={feld}
                  value={ddBreite ? "breite" : "laenge"}
                  onChange={(e) => setDdBreite(e.target.value === "breite")}
                  aria-label="Achse"
                >
                  <option value="breite">Breite (N/S)</option>
                  <option value="laenge">Länge (E/W)</option>
                </select>
              </div>
            </>
          )}

          {modus === "dms2dd" && (
            <>
              <div style={zeile}>
                <label htmlFor="k-grad" style={beschriftung}>Grad</label>
                <input id="k-grad" type="number" step="any" style={feld} value={grad} onChange={(e) => setGrad(e.target.value)} aria-label="Grad" />
              </div>
              <div style={zeile}>
                <label htmlFor="k-minute" style={beschriftung}>Minute</label>
                <input id="k-minute" type="number" step="any" style={feld} value={minute} onChange={(e) => setMinute(e.target.value)} aria-label="Minute" />
              </div>
              <div style={zeile}>
                <label htmlFor="k-sekunde" style={beschriftung}>Sekunde</label>
                <input id="k-sekunde" type="number" step="any" style={feld} value={sekunde} onChange={(e) => setSekunde(e.target.value)} aria-label="Sekunde" />
              </div>
              <div style={zeile}>
                <label htmlFor="k-richtung" style={beschriftung}>Richtung</label>
                <select
                  id="k-richtung"
                  style={feld}
                  value={richtung}
                  onChange={(e) => setRichtung(e.target.value as "N" | "S" | "E" | "W")}
                  aria-label="Richtung"
                >
                  <option value="N">N (Nord)</option>
                  <option value="S">S (Süd)</option>
                  <option value="E">E (Ost)</option>
                  <option value="W">W (West)</option>
                </select>
              </div>
            </>
          )}

          {modus === "distanz" && (
            <>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ ...zeile, flex: 1 }}>
                  <label htmlFor="k-lat1" style={beschriftung}>Breite 1</label>
                  <input id="k-lat1" type="number" step="any" style={feld} value={lat1} onChange={(e) => setLat1(e.target.value)} aria-label="Breite Punkt 1" />
                </div>
                <div style={{ ...zeile, flex: 1 }}>
                  <label htmlFor="k-lon1" style={beschriftung}>Länge 1</label>
                  <input id="k-lon1" type="number" step="any" style={feld} value={lon1} onChange={(e) => setLon1(e.target.value)} aria-label="Länge Punkt 1" />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ ...zeile, flex: 1 }}>
                  <label htmlFor="k-lat2" style={beschriftung}>Breite 2</label>
                  <input id="k-lat2" type="number" step="any" style={feld} value={lat2} onChange={(e) => setLat2(e.target.value)} aria-label="Breite Punkt 2" />
                </div>
                <div style={{ ...zeile, flex: 1 }}>
                  <label htmlFor="k-lon2" style={beschriftung}>Länge 2</label>
                  <input id="k-lon2" type="number" step="any" style={feld} value={lon2} onChange={(e) => setLon2(e.target.value)} aria-label="Länge Punkt 2" />
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={rechne}
            style={{
              marginTop: 6,
              padding: "9px 16px",
              borderRadius: 8,
              border: "none",
              background: AKZENT,
              color: "#0b0b0e",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Berechnen
          </button>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
}
