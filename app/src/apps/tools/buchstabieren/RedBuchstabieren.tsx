import { useState } from "react";

import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { textZuDeutsch, textZuNato } from "./services/BuchstabierService";

const AKZENT = "#7686a2";

type Variante = "nato" | "deutsch";

export function RedBuchstabieren() {
  const [text, setText] = useState<string>("");
  const [variante, setVariante] = useState<Variante>("nato");
  const [res, setRes] = useState<string>("");
  const [kopiert, setKopiert] = useState<boolean>(false);

  function umsetzen() {
    const ergebnis = variante === "nato" ? textZuNato(text) : textZuDeutsch(text);
    setRes(ergebnis);
    setKopiert(false);
  }

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(res);
      setKopiert(true);
    } catch {
      setKopiert(false);
    }
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔤 RED Buchstabieren</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Text ins NATO- oder deutsche Buchstabieralphabet umsetzen — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <label htmlFor="buchst-text" style={{ display: "block", fontSize: 13, marginBottom: 6, opacity: 0.8 }}>
            Text
          </label>
          <textarea
            id="buchst-text"
            aria-label="Text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="z. B. SOS"
            style={{ width: "100%", boxSizing: "border-box", resize: "vertical", padding: 10, fontSize: 15 }}
          />

          <div role="group" aria-label="Variante" style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button
              type="button"
              aria-pressed={variante === "nato"}
              onClick={() => setVariante("nato")}
              className="wow-btn"
              style={{ flex: 1, opacity: variante === "nato" ? 1 : 0.6 }}
            >
              NATO
            </button>
            <button
              type="button"
              aria-pressed={variante === "deutsch"}
              onClick={() => setVariante("deutsch")}
              className="wow-btn"
              style={{ flex: 1, opacity: variante === "deutsch" ? 1 : 0.6 }}
            >
              Deutsch
            </button>
          </div>

          <button type="button" onClick={umsetzen} className="wow-btn" style={{ width: "100%", marginTop: 12 }}>
            Umsetzen
          </button>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && (
              <>
                <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>
                <button
                  type="button"
                  onClick={kopieren}
                  aria-label="Ergebnis kopieren"
                  title="Ergebnis kopieren"
                  className="wow-btn"
                  style={{ marginTop: 12 }}
                >
                  {kopiert ? "Kopiert ✓" : "Kopieren"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
