import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  weckzeiten,
  schlafenGehen,
  EINSCHLAF_DEFAULT_MIN,
} from "./services/SchlafService";

const AKZENT = "#dd7f6e";

type Modus = "wecken" | "bett";

const ZYKLEN_AUF = [4, 5, 6];
const ZYKLEN_AB = [6, 5, 4];

export function RedSchlafrechner() {
  const [modus, setModus] = useState<Modus>("wecken");
  const [einschlafUhr, setEinschlafUhr] = useState("23:00");
  const [weckUhr, setWeckUhr] = useState("07:00");
  const [einschlafMin, setEinschlafMin] = useState(EINSCHLAF_DEFAULT_MIN);

  const weckErgebnis = weckzeiten(einschlafUhr, einschlafMin);
  const bettErgebnis = schlafenGehen(weckUhr, einschlafMin);

  const jetzt = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    setEinschlafUhr(`${hh}:${mm}`);
    setModus("wecken");
  };

  const zeilen =
    modus === "wecken"
      ? weckErgebnis.map((zeit, i) => ({ zeit, zyklen: ZYKLEN_AUF[i] }))
      : bettErgebnis.map((zeit, i) => ({ zeit, zyklen: ZYKLEN_AB[i] }));

  const gueltig = zeilen.length > 0;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌙 RED Schlafrechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Ideale Schlaf- und Weckzeiten nach 90-Minuten-Zyklen berechnen.
          </div>
        </div>

        <div className="wow-card" style={{ marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            aria-pressed={modus === "wecken"}
            onClick={() => setModus("wecken")}
            style={btnStil(modus === "wecken")}
          >
            Ins Bett → wann wecken
          </button>
          <button
            type="button"
            aria-pressed={modus === "bett"}
            onClick={() => setModus("bett")}
            style={btnStil(modus === "bett")}
          >
            Weckzeit → wann ins Bett
          </button>
        </div>

        <div className="wow-card" style={{ marginBottom: 14 }}>
          {modus === "wecken" ? (
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
              <label style={feldStil}>
                <span style={labelStil}>Ich gehe ins Bett um</span>
                <input
                  type="time"
                  aria-label="Uhrzeit, zu der du ins Bett gehst"
                  value={einschlafUhr}
                  onChange={(e) => setEinschlafUhr(e.target.value)}
                  style={inputStil}
                />
              </label>
              <button type="button" onClick={jetzt} style={btnStil(false)}>
                Jetzt
              </button>
            </div>
          ) : (
            <label style={feldStil}>
              <span style={labelStil}>Ich möchte geweckt werden um</span>
              <input
                type="time"
                aria-label="Gewünschte Weckzeit"
                value={weckUhr}
                onChange={(e) => setWeckUhr(e.target.value)}
                style={inputStil}
              />
            </label>
          )}

          <label style={{ ...feldStil, marginTop: 12 }}>
            <span style={labelStil}>Einschlafdauer (Minuten)</span>
            <input
              type="number"
              min={0}
              max={120}
              aria-label="Einschlafdauer in Minuten"
              value={einschlafMin}
              onChange={(e) => {
                const n = Number(e.target.value);
                setEinschlafMin(Number.isFinite(n) && n >= 0 ? n : 0);
              }}
              style={{ ...inputStil, width: 100 }}
            />
          </label>
        </div>

        <div className="wow-card" role="status" aria-live="polite">
          <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 10 }}>
            {modus === "wecken"
              ? "Wache am Ende eines Schlafzyklus auf — wähle eine dieser Weckzeiten:"
              : "Um erholt aufzuwachen, geh zu einer dieser Zeiten ins Bett:"}
          </div>
          {gueltig ? (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
              {zeilen.map(({ zeit, zyklen }) => (
                <li
                  key={`${zyklen}-${zeit}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.04)",
                    border: `1px solid ${AKZENT}33`,
                  }}
                >
                  <span style={{ fontSize: 20, fontWeight: 600 }}>{zeit}</span>
                  <span style={{ fontSize: 12.5, opacity: 0.65 }}>
                    {zyklen} Zyklen · {zyklen * 1.5} Std
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div style={{ opacity: 0.65, fontSize: 13 }}>Bitte eine gültige Uhrzeit (HH:MM) eingeben.</div>
          )}
        </div>
      </div>
    </div>
  );
}

const feldStil: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4 };
const labelStil: React.CSSProperties = { fontSize: 12.5, opacity: 0.7 };
const inputStil: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.15)",
  background: "rgba(0,0,0,0.25)",
  color: "inherit",
  fontSize: 15,
};

function btnStil(aktiv: boolean): React.CSSProperties {
  return {
    padding: "8px 14px",
    borderRadius: 8,
    border: `1px solid ${aktiv ? AKZENT : "rgba(255,255,255,0.15)"}`,
    background: aktiv ? `${AKZENT}22` : "transparent",
    color: "inherit",
    fontSize: 13.5,
    cursor: "pointer",
  };
}
