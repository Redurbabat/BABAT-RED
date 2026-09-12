import { type CSSProperties, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  base64Decode,
  base64Encode,
  caesar,
  morseDecode,
  morseEncode,
  rot13,
} from "./services/CodiererService";

const AKZENT = "#7686a2";

type Methode = "rot13" | "caesar" | "base64" | "morse";

const METHODEN: { id: Methode; label: string }[] = [
  { id: "rot13", label: "ROT13" },
  { id: "caesar", label: "Cäsar" },
  { id: "base64", label: "Base64" },
  { id: "morse", label: "Morse" },
];

export function RedCodierer() {
  const [methode, setMethode] = useState<Methode>("rot13");
  const [text, setText] = useState<string>("");
  const [shift, setShift] = useState<string>("3");
  const [res, setRes] = useState<string>("");
  const [kopiert, setKopiert] = useState<boolean>(false);

  const shiftZahl = (): number => {
    const n = parseInt(shift, 10);
    return Number.isFinite(n) ? n : 0;
  };

  const codieren = () => {
    setKopiert(false);
    if (methode === "rot13") setRes(rot13(text));
    else if (methode === "caesar") setRes(caesar(text, shiftZahl()));
    else if (methode === "base64") setRes(base64Encode(text));
    else setRes(morseEncode(text));
  };

  const decodieren = () => {
    setKopiert(false);
    if (methode === "rot13") setRes(rot13(text));
    else if (methode === "caesar") setRes(caesar(text, -shiftZahl()));
    else if (methode === "base64") {
      const out = base64Decode(text);
      setRes(out === null ? "⚠️ Kein gültiges Base64." : out);
    } else setRes(morseDecode(text));
  };

  const kopieren = async () => {
    try {
      await navigator.clipboard.writeText(res);
      setKopiert(true);
    } catch {
      setKopiert(false);
    }
  };

  const btn = (aktiv: boolean): CSSProperties => ({
    padding: "7px 14px",
    borderRadius: 10,
    border: `1px solid ${aktiv ? AKZENT : "rgba(255,255,255,0.14)"}`,
    background: aktiv ? "rgba(118,134,162,0.22)" : "transparent",
    color: "inherit",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  });

  const aktionBtn: CSSProperties = {
    padding: "9px 16px",
    borderRadius: 10,
    border: `1px solid ${AKZENT}`,
    background: "rgba(118,134,162,0.22)",
    color: "inherit",
    fontSize: 13.5,
    fontWeight: 700,
    cursor: "pointer",
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔡 RED Codierer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            ROT13, Cäsar, Base64 und Morse ver- und entschlüsseln — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {METHODEN.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={methode === m.id}
                onClick={() => {
                  setMethode(m.id);
                  setRes("");
                  setKopiert(false);
                }}
                style={btn(methode === m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <label htmlFor="codierer-text" style={{ display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 }}>
            Text
          </label>
          <textarea
            id="codierer-text"
            aria-label="Text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={methode === "morse" ? "Text oder Morse (z. B. ... --- ...)" : "Text eingeben …"}
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 10,
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(0,0,0,0.2)",
              color: "inherit",
              fontSize: 14,
              resize: "vertical",
            }}
          />

          {methode === "caesar" && (
            <div style={{ marginTop: 12 }}>
              <label htmlFor="codierer-shift" style={{ display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 }}>
                Verschiebung
              </label>
              <input
                id="codierer-shift"
                type="number"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                style={{
                  width: 120,
                  boxSizing: "border-box",
                  padding: 8,
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "rgba(0,0,0,0.2)",
                  color: "inherit",
                  fontSize: 14,
                }}
              />
            </div>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button type="button" onClick={codieren} style={aktionBtn}>
              Codieren
            </button>
            <button type="button" onClick={decodieren} style={aktionBtn}>
              Decodieren
            </button>
          </div>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && (
              <>
                <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>
                  {res}
                </pre>
                <button
                  type="button"
                  onClick={kopieren}
                  aria-label="Ergebnis kopieren"
                  title="Ergebnis kopieren"
                  style={{ ...btn(false), marginTop: 10 }}
                >
                  {kopiert ? "✓ Kopiert" : "Kopieren"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
