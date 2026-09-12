import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { fmt, kennzahlen, parseZahlen } from "./services/StatistikRechnerService";

const AKZENT = "#7686a2";

export function RedStatRechner() {
  const [res, setRes] = useState<string>("");

  const berechne = (): void => {
    const text =
      (document.getElementById("stat-eingabe") as HTMLTextAreaElement)?.value ?? "";
    const zahlen = parseZahlen(text);
    const k = kennzahlen(zahlen);
    if (!k) {
      setRes("Bitte Zahlen eingeben.");
      return;
    }
    const modusText =
      k.modus.length === 0 ? "kein (alle gleich häufig)" : k.modus.map((m) => fmt(m)).join(", ");
    const zeilen = [
      `Anzahl:              ${fmt(k.anzahl, 0)}`,
      `Summe:               ${fmt(k.summe)}`,
      `Mittelwert:          ${fmt(k.mittel)}`,
      `Median:              ${fmt(k.median)}`,
      `Minimum:             ${fmt(k.min)}`,
      `Maximum:             ${fmt(k.max)}`,
      `Spannweite:          ${fmt(k.spannweite)}`,
      `Modus:               ${modusText}`,
      `Q1 (25 %):           ${fmt(k.q1)}`,
      `Q3 (75 %):           ${fmt(k.q3)}`,
      `Varianz:             ${fmt(k.varianz)}`,
      `Standardabw.:        ${fmt(k.standardabweichung)}`,
    ];
    setRes(zeilen.join("\n"));
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📊 RED Statistik</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Zahlenreihe eingeben → Mittelwert, Median, Streuung &amp; mehr — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <label
            htmlFor="stat-eingabe"
            style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
          >
            Zahlen (Zeilen, Komma oder Semikolon getrennt)
          </label>
          <textarea
            id="stat-eingabe"
            aria-label="Zahlen"
            rows={5}
            defaultValue={"2, 4, 4, 4\n5, 5, 7, 9"}
            style={{
              width: "100%",
              boxSizing: "border-box",
              fontFamily: "inherit",
              fontSize: 14,
              padding: 10,
              borderRadius: 8,
              resize: "vertical",
            }}
          />
          <button
            type="button"
            onClick={berechne}
            style={{
              marginTop: 12,
              padding: "9px 18px",
              borderRadius: 8,
              fontWeight: 600,
              cursor: "pointer",
              border: `1px solid ${AKZENT}`,
            }}
          >
            Berechnen
          </button>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && (
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  marginTop: 14,
                  marginBottom: 0,
                  fontWeight: 600,
                }}
              >
                {res}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
