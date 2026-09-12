import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { rechteck, kreis, dreieck, trapez, pythagoras, quader, zylinder, r2 } from "./services/GeometrieService";

/* ============================================================
 * 📐 RED Geometrie (neuer Bereich, tools-Domäne).
 * Formen wählen → Flächen/Umfang/Volumen/Pythagoras.
 * Reine Formeln in GeometrieService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";
type Mode = "rechteck" | "kreis" | "dreieck" | "trapez" | "pythagoras" | "quader" | "zylinder";
const MODI: { id: Mode; lbl: string }[] = [
  { id: "rechteck", lbl: "▭ Rechteck" },
  { id: "kreis", lbl: "⭕ Kreis" },
  { id: "dreieck", lbl: "🔺 Dreieck" },
  { id: "trapez", lbl: "⏢ Trapez" },
  { id: "pythagoras", lbl: "📐 Pythagoras" },
  { id: "quader", lbl: "📦 Quader" },
  { id: "zylinder", lbl: "🥫 Zylinder" },
];

function Feld({ id, label, def }: { id: string; label: string; def?: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 170 }}>{label}</label>
      <input id={id} type="number" defaultValue={def} placeholder="?" style={{ width: 130 }} />
    </div>
  );
}

export function RedGeometrie() {
  const [mode, setMode] = useState<Mode>("rechteck");
  const [res, setRes] = useState<string>("");
  const n = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

  const rechne = () => {
    if (mode === "rechteck") { const x = rechteck(n("re_l"), n("re_b")); setRes(x ? `Fläche: ${r2(x.flaeche)}\nUmfang: ${r2(x.umfang)}` : "Bitte gültige, positive Werte."); }
    else if (mode === "kreis") { const x = kreis(n("kr_r")); setRes(x ? `Fläche: ${r2(x.flaeche)}\nUmfang: ${r2(x.umfang)}` : "Bitte gültigen Radius."); }
    else if (mode === "dreieck") { const x = dreieck(n("dr_a"), n("dr_b"), n("dr_c")); setRes(x ? `Fläche: ${r2(x.flaeche)}\nUmfang: ${r2(x.umfang)}${x.rechtwinklig ? "\n✅ rechtwinklig" : ""}` : "Ungültiges Dreieck (Seiten prüfen)."); }
    else if (mode === "trapez") { const x = trapez(n("tz_a"), n("tz_c"), n("tz_h")); setRes(x != null ? `Fläche: ${r2(x)}` : "Bitte gültige Werte."); }
    else if (mode === "pythagoras") { const x = pythagoras(n("py_a") || 0, n("py_b") || 0, n("py_c") || 0); setRes(x ? `Seite ${x.seite} = ${r2(x.wert, 4)}` : "Genau ein Feld frei lassen; Hypotenuse (c) muss die längste sein."); }
    else if (mode === "quader") { const x = quader(n("qu_l"), n("qu_b"), n("qu_h")); setRes(x ? `Volumen: ${r2(x.volumen)}\nOberfläche: ${r2(x.oberflaeche)}` : "Bitte gültige Werte."); }
    else { const x = zylinder(n("zy_r"), n("zy_h")); setRes(x ? `Volumen: ${r2(x.volumen)}\nOberfläche: ${r2(x.oberflaeche)}` : "Bitte gültige Werte."); }
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📐 RED Geometrie</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Flächen, Umfang, Volumen und Pythagoras — praktisch fürs Ausmessen. Einheiten frei (cm, m …), Ergebnis in gleicher Einheit.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setRes(""); }} aria-pressed={mode === m.id}
              style={{ fontWeight: mode === m.id ? 800 : 400, fontSize: 12.5 }}>{m.lbl}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {mode === "rechteck" && <div><Feld id="re_l" label="Länge" def="4" /><Feld id="re_b" label="Breite" def="3" /><button onClick={rechne}>Berechnen</button></div>}
          {mode === "kreis" && <div><Feld id="kr_r" label="Radius" def="5" /><button onClick={rechne}>Berechnen</button></div>}
          {mode === "dreieck" && <div><Feld id="dr_a" label="Seite a" def="3" /><Feld id="dr_b" label="Seite b" def="4" /><Feld id="dr_c" label="Seite c" def="5" /><button onClick={rechne}>Berechnen</button></div>}
          {mode === "trapez" && <div><Feld id="tz_a" label="Parallele a" def="6" /><Feld id="tz_c" label="Parallele c" def="4" /><Feld id="tz_h" label="Höhe h" def="3" /><button onClick={rechne}>Berechnen</button></div>}
          {mode === "pythagoras" && <div><div style={{ fontSize: 12.5, opacity: 0.75, marginBottom: 8 }}>Zwei Seiten eingeben, die dritte frei lassen (c = Hypotenuse).</div><Feld id="py_a" label="Kathete a" /><Feld id="py_b" label="Kathete b" /><Feld id="py_c" label="Hypotenuse c" /><button onClick={rechne}>Fehlende Seite</button></div>}
          {mode === "quader" && <div><Feld id="qu_l" label="Länge" def="2" /><Feld id="qu_b" label="Breite" def="3" /><Feld id="qu_h" label="Höhe" def="4" /><button onClick={rechne}>Berechnen</button></div>}
          {mode === "zylinder" && <div><Feld id="zy_r" label="Radius" def="3" /><Feld id="zy_h" label="Höhe" def="10" /><button onClick={rechne}>Berechnen</button></div>}

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
}
