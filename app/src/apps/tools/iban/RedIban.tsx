import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { istGueltig, formatiere, land } from "./services/IbanService";

const AKZENT = "#7686a2";

const BEISPIELE: { label: string; wert: string }[] = [
  { label: "Schweiz (gültig)", wert: "CH93 0076 2011 6238 5295 7" },
  { label: "Deutschland (gültig)", wert: "DE89 3704 0044 0532 0130 00" },
  { label: "Ungültig", wert: "CH93 0076 2011 6238 5295 8" },
];

const LANDNAMEN: Record<string, string> = {
  CH: "Schweiz",
  DE: "Deutschland",
  AT: "Österreich",
  FR: "Frankreich",
  IT: "Italien",
  LI: "Liechtenstein",
  NL: "Niederlande",
  BE: "Belgien",
  ES: "Spanien",
  GB: "Vereinigtes Königreich",
  LU: "Luxemburg",
};

export function RedIban() {
  const [eingabe, setEingabe] = useState("");

  const clean = eingabe.replace(/\s/g, "");
  const hatEingabe = clean.length > 0;
  const gueltig = hatEingabe && istGueltig(eingabe);
  const formatiert = hatEingabe ? formatiere(eingabe) : "";
  const laenderCode = hatEingabe ? land(eingabe) : "";
  const laenderName = laenderCode ? LANDNAMEN[laenderCode] ?? "Unbekannt" : "";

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
          <h1 style={{ margin: 0, fontSize: 24 }}>🔢 RED IBAN-Prüfer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            IBAN auf Gültigkeit prüfen (Prüfsumme), formatieren und Land erkennen —
            rein lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <label
            htmlFor="iban-eingabe"
            style={{ display: "block", fontSize: 13, marginBottom: 6, opacity: 0.8 }}
          >
            IBAN eingeben
          </label>
          <input
            id="iban-eingabe"
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            aria-label="IBAN eingeben"
            placeholder="z. B. CH93 0076 2011 6238 5295 7"
            value={eingabe}
            onChange={(e) => setEingabe(e.target.value)}
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "10px 12px",
              fontSize: 16,
              letterSpacing: "0.04em",
              borderRadius: 10,
              border: `1px solid ${AKZENT}55`,
              background: "rgba(0,0,0,0.25)",
              color: "inherit",
              fontFamily: "monospace",
            }}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {BEISPIELE.map((b) => (
              <button
                key={b.wert}
                type="button"
                aria-label={`Beispiel einsetzen: ${b.label}`}
                title={b.label}
                onClick={() => setEingabe(b.wert)}
                className="wow-btn"
                style={{ fontSize: 12.5, padding: "6px 10px" }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {hatEingabe && (
          <div
            className="wow-card"
            role="status"
            aria-live="polite"
            style={{ padding: 16 }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: gueltig ? "#5fbf7a" : "#c96a6a",
                marginBottom: 10,
              }}
            >
              {gueltig ? "✓ Gültige IBAN" : "✕ Ungültige IBAN"}
            </div>

            <dl style={{ margin: 0, display: "grid", gap: 8 }}>
              <div>
                <dt style={{ fontSize: 12, opacity: 0.6 }}>Formatiert</dt>
                <dd
                  style={{
                    margin: 0,
                    fontFamily: "monospace",
                    fontSize: 15,
                    letterSpacing: "0.04em",
                  }}
                >
                  {formatiert}
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: 12, opacity: 0.6 }}>Land</dt>
                <dd style={{ margin: 0, fontSize: 15 }}>
                  {laenderCode
                    ? `${laenderCode}${laenderName ? " — " + laenderName : ""}`
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
