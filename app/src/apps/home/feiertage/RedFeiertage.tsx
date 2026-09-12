import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { feiertage } from "./services/FeiertageService";

const AKZENT = "#e0404d";

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONATE = [
  "Jan.",
  "Feb.",
  "März",
  "Apr.",
  "Mai",
  "Juni",
  "Juli",
  "Aug.",
  "Sept.",
  "Okt.",
  "Nov.",
  "Dez.",
];

function formatiere(iso: string): string {
  const [j, m, t] = iso.split("-").map((x) => parseInt(x, 10));
  const d = new Date(j, m - 1, t);
  return `${WOCHENTAGE[d.getDay()]}, ${t}. ${MONATE[m - 1]} ${j}`;
}

export function RedFeiertage() {
  const [jahr, setJahr] = useState<number>(() => new Date().getFullYear());

  const gueltig = Number.isInteger(jahr) && jahr >= 1583 && jahr <= 4000;
  const liste = useMemo(() => (gueltig ? feiertage(jahr) : []), [jahr, gueltig]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📅 RED Feiertage</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Schweizer Feiertage eines Jahres berechnen (inkl. beweglicher Oster-Feiertage).
          </div>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <label htmlFor="feiertage-jahr" style={{ display: "block", fontSize: 13, marginBottom: 6 }}>
            Jahr
          </label>
          <input
            id="feiertage-jahr"
            type="number"
            min={1583}
            max={4000}
            value={Number.isFinite(jahr) ? jahr : ""}
            onChange={(e) => setJahr(parseInt(e.target.value, 10))}
            style={{
              width: 140,
              padding: "8px 10px",
              fontSize: 15,
              borderRadius: 8,
              border: `1px solid ${AKZENT}55`,
              background: "rgba(255,255,255,0.04)",
              color: "inherit",
            }}
          />
          {!gueltig && (
            <div style={{ fontSize: 12, marginTop: 6, color: "#d68a7a" }}>
              Bitte ein Jahr zwischen 1583 und 4000 eingeben.
            </div>
          )}
        </div>

        <div role="status" aria-live="polite" className="wow-card" style={{ padding: 14 }}>
          {gueltig ? (
            <>
              <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 10 }}>
                {liste.length} Feiertage im Jahr {jahr}
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {liste.map((f) => (
                  <li
                    key={f.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "9px 0",
                      borderBottom: `1px solid ${AKZENT}22`,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{f.name}</div>
                      <div style={{ fontSize: 12.5, opacity: 0.7 }}>{formatiere(f.datum)}</div>
                    </div>
                    <span
                      style={{
                        flexShrink: 0,
                        fontSize: 11,
                        padding: "3px 9px",
                        borderRadius: 999,
                        border: `1px solid ${AKZENT}66`,
                        background: f.beweglich ? `${AKZENT}22` : "transparent",
                        opacity: f.beweglich ? 1 : 0.7,
                      }}
                    >
                      {f.beweglich ? "beweglich" : "fest"}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div style={{ fontSize: 13, opacity: 0.7 }}>Keine gültige Jahreszahl.</div>
          )}
        </div>
      </div>
    </div>
  );
}
