import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { alsDezimal, alsGemischt, alsProzent, kuerze, rechne } from "./services/BruchService";
import { tinteAuf } from "../../../utils/kontrast";

const AKZENT = "#7686a2";

type Op = "+" | "−" | "×" | "÷";
const OPS: Op[] = ["+", "−", "×", "÷"];

function Feld({ id, label, def }: { id: string; label: string; def: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label htmlFor={id} style={{ fontSize: 12, opacity: 0.7 }}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        defaultValue={def}
        aria-label={label}
        style={{
          width: "100%",
          padding: "8px 10px",
          borderRadius: 8,
          border: "1px solid rgba(255,255,255,0.15)",
          background: "rgba(0,0,0,0.25)",
          color: "inherit",
          fontSize: 15,
        }}
      />
    </div>
  );
}

export function RedBruch() {
  const [res, setRes] = useState<string>("");
  const [op, setOp] = useState<Op>("+");
  const n = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

  const berechnen = () => {
    const a = { z: n("az"), n: n("an") };
    const b = { z: n("bz"), n: n("bn") };
    if ([a.z, a.n, b.z, b.n].some((x) => Number.isNaN(x))) {
      setRes("Bitte alle vier Felder ausfüllen.");
      return;
    }
    const erg = rechne(a, op, b);
    if (!erg) {
      setRes("Fehler: Nenner darf nicht 0 sein (auch keine Division durch 0).");
      return;
    }
    const g = kuerze(erg);
    const dez = alsDezimal(g);
    const proz = alsProzent(g);
    setRes(
      [
        `Ergebnis (gekürzt): ${g.z}/${g.n}`,
        `Gemischt: ${alsGemischt(g)}`,
        `Dezimal: ${dez.toLocaleString("de-CH", { maximumFractionDigits: 6 })}`,
        `Prozent: ${proz.toLocaleString("de-CH", { maximumFractionDigits: 3 })} %`,
      ].join("\n"),
    );
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>➗ RED Bruchrechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Brüche addieren, subtrahieren, multiplizieren, dividieren &amp; kürzen — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
            <Feld id="az" label="Bruch 1 — Zähler" def={1} />
            <Feld id="an" label="Bruch 1 — Nenner" def={2} />
            <Feld id="bz" label="Bruch 2 — Zähler" def={1} />
            <Feld id="bn" label="Bruch 2 — Nenner" def={3} />
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>Rechenart</div>
            <div style={{ display: "flex", gap: 8 }}>
              {OPS.map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={op === o}
                  aria-label={`Rechenart ${o}`}
                  onClick={() => setOp(o)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.15)",
                    background: op === o ? AKZENT : "rgba(0,0,0,0.25)",
                    color: op === o ? "#fff" : "inherit",
                    fontSize: 18,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={berechnen}
            style={{
              width: "100%",
              padding: "10px 0",
              borderRadius: 8,
              border: "none",
              background: AKZENT,
              color: tinteAuf(AKZENT),
              fontSize: 15,
              fontWeight: 700,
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
