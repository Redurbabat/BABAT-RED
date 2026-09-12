import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  zufallsInt, wuerfel, muenze, ausLosen, mischen, teams, zerlege,
  passwort, passwortStaerke, jaNein,
} from "./services/ZufallService";

/* ============================================================
 * 🎲 RED Zufall & Entscheider (neuer Bereich, tools-Domäne).
 * Modus-Picker → Ergebnis (aria-live). Zufall live über Math.random,
 * Logik in ZufallService (getestet, rng injizierbar). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

type Mode = "wuerfel" | "muenze" | "zahl" | "auslosen" | "mischen" | "teams" | "passwort" | "janein";

const MODI: { id: Mode; lbl: string }[] = [
  { id: "wuerfel", lbl: "🎲 Würfel" },
  { id: "muenze", lbl: "🪙 Münze" },
  { id: "zahl", lbl: "🔢 Zufallszahl" },
  { id: "auslosen", lbl: "🎯 Auslosen" },
  { id: "mischen", lbl: "🔀 Mischen" },
  { id: "teams", lbl: "👥 Teams" },
  { id: "passwort", lbl: "🔑 Passwort" },
  { id: "janein", lbl: "❓ Ja / Nein" },
];

function Feld({ id, label, def, type = "number" }: { id: string; label: string; def?: string; type?: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 8, display: "inline-block", minWidth: 150 }}>{label}</label>
      <input id={id} type={type} defaultValue={def} placeholder={type === "number" ? "?" : ""} style={{ width: 160 }} />
    </div>
  );
}

export function RedZufall() {
  const [mode, setMode] = useState<Mode>("wuerfel");
  const [res, setRes] = useState<string>("");
  const [pwStaerke, setPwStaerke] = useState<{ stufe: number; label: string } | null>(null);
  const num = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");
  const val = (id: string): string => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)?.value ?? "";
  const bool = (id: string): boolean => (document.getElementById(id) as HTMLInputElement)?.checked ?? false;

  const zeigen = (t: string) => { setRes(t); setPwStaerke(null); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎲 RED Zufall & Entscheider</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Würfeln, Münze werfen, auslosen, Teams bilden, Passwörter erzeugen — alles lokal, nichts gespeichert.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {MODI.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setRes(""); setPwStaerke(null); }} aria-pressed={mode === m.id}
              style={{ fontWeight: mode === m.id ? 800 : 400 }}>{m.lbl}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {mode === "wuerfel" && (
            <div>
              <Feld id="wf_s" label="Seiten je Würfel" def="6" /><Feld id="wf_n" label="Anzahl Würfel" def="1" />
              <button onClick={() => { const r = wuerfel(num("wf_s"), num("wf_n")); zeigen(`🎲 ${r.werte.join(" · ")}` + (r.werte.length > 1 ? `\nSumme: ${r.summe}` : "")); }}>Würfeln</button>
            </div>
          )}
          {mode === "muenze" && (
            <div>
              <button onClick={() => zeigen(muenze() === "Kopf" ? "🪙 Kopf" : "🪙 Zahl")}>Münze werfen</button>
            </div>
          )}
          {mode === "zahl" && (
            <div>
              <Feld id="zz_min" label="Von (min)" def="1" /><Feld id="zz_max" label="Bis (max)" def="100" />
              <button onClick={() => zeigen(`🔢 ${zufallsInt(num("zz_min"), num("zz_max"))}`)}>Zufallszahl</button>
            </div>
          )}
          {mode === "auslosen" && (
            <div>
              <label htmlFor="al_l" style={{ fontSize: 12, color: "var(--muted-c)", display: "block", marginBottom: 4 }}>Einträge (je Zeile oder mit Komma)</label>
              <textarea id="al_l" aria-label="Einträge zum Auslosen" rows={4} style={{ width: "100%", marginBottom: 8 }} placeholder={"Anna\nBen\nCem"} />
              <button onClick={() => { const w = ausLosen(zerlege(val("al_l"))); zeigen(w ? `🎯 Gewinner: ${w}` : "Bitte mindestens einen Eintrag."); }}>Auslosen</button>
            </div>
          )}
          {mode === "mischen" && (
            <div>
              <label htmlFor="mi_l" style={{ fontSize: 12, color: "var(--muted-c)", display: "block", marginBottom: 4 }}>Einträge (je Zeile oder mit Komma)</label>
              <textarea id="mi_l" aria-label="Einträge zum Mischen" rows={4} style={{ width: "100%", marginBottom: 8 }} placeholder={"Anna\nBen\nCem"} />
              <button onClick={() => { const l = mischen(zerlege(val("mi_l"))); zeigen(l.length ? "🔀 " + l.map((e, i) => `${i + 1}. ${e}`).join("\n") : "Bitte mindestens einen Eintrag."); }}>Reihenfolge mischen</button>
            </div>
          )}
          {mode === "teams" && (
            <div>
              <label htmlFor="tm_l" style={{ fontSize: 12, color: "var(--muted-c)", display: "block", marginBottom: 4 }}>Namen (je Zeile oder mit Komma)</label>
              <textarea id="tm_l" aria-label="Namen für Teams" rows={4} style={{ width: "100%", marginBottom: 8 }} placeholder={"Anna\nBen\nCem\nDilan"} />
              <Feld id="tm_n" label="Anzahl Teams" def="2" />
              <button onClick={() => { const t = teams(zerlege(val("tm_l")), num("tm_n")); zeigen(t.some((g) => g.length) ? t.map((g, i) => `Team ${i + 1}: ${g.join(", ") || "—"}`).join("\n") : "Bitte mindestens zwei Namen."); }}>Teams bilden</button>
            </div>
          )}
          {mode === "passwort" && (
            <div>
              <Feld id="pw_len" label="Länge" def="16" />
              <label style={{ display: "block", fontSize: 13, marginBottom: 4 }}><input id="pw_zeichen" type="checkbox" defaultChecked /> Sonderzeichen (!@#…)</label>
              <label style={{ display: "block", fontSize: 13, marginBottom: 8 }}><input id="pw_ohne" type="checkbox" defaultChecked /> Ähnliche Zeichen weglassen (0/O, 1/l/I…)</label>
              <button onClick={() => {
                const pw = passwort(num("pw_len"), { zeichen: bool("pw_zeichen"), ohneAehnliche: bool("pw_ohne") });
                setRes("🔑 " + pw); setPwStaerke(passwortStaerke(pw));
              }}>Passwort erzeugen</button>
            </div>
          )}
          {mode === "janein" && (
            <div>
              <label style={{ display: "block", fontSize: 13, marginBottom: 8 }}><input id="jn_v" type="checkbox" /> „Vielleicht" zulassen</label>
              <button onClick={() => zeigen("❓ " + jaNein(bool("jn_v")))}>Entscheiden lassen</button>
            </div>
          )}

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{res}</pre>}
            {pwStaerke && <div style={{ marginTop: 6, fontSize: 12.5, opacity: 0.8 }}>Stärke: {"★".repeat(pwStaerke.stufe) + "☆".repeat(4 - pwStaerke.stufe)} {pwStaerke.label}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
