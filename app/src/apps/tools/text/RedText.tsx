import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  statistik, titelSchreibung, satzSchreibung, sortiereZeilen, entferneDuplikate,
  kehreZeilen, kehreText, raeumeLeerzeichen, ersetze, slug, wortHaeufigkeit,
  type SortModus,
} from "./services/TextService";

/* ============================================================
 * 🔤 RED Text-Werkzeuge (neuer Bereich, tools-Domäne).
 * Ein Eingabefeld → Live-Statistik + Aktionen (transformieren,
 * ersetzen, Häufigkeit). Ergebnis übernehmen/kopieren. Logik in
 * TextService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

export function RedText() {
  const [text, setText] = useState<string>("");
  const [res, setRes] = useState<string>("");
  const [info, setInfo] = useState<string>("");
  const s = statistik(text);

  const val = (id: string): string => (document.getElementById(id) as HTMLInputElement)?.value ?? "";
  const setzeErgebnis = (t: string, hinweis = "") => { setRes(t); setInfo(hinweis); };

  const kopieren = async () => {
    try { await navigator.clipboard.writeText(res); setInfo("In die Zwischenablage kopiert."); }
    catch { setInfo("Kopieren nicht möglich — bitte manuell markieren."); }
  };
  const uebernehmen = () => { setText(res); setInfo("Ergebnis ins Eingabefeld übernommen."); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔤 RED Text-Werkzeuge</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Zählen, Gross/Klein, sortieren, Duplikate entfernen, suchen &amp; ersetzen, Slug, Häufigkeiten — alles lokal.</div>
        </div>

        <label htmlFor="txt_in" style={{ fontSize: 12, color: "var(--muted-c)", display: "block", marginBottom: 4 }}>Text eingeben oder einfügen</label>
        <textarea id="txt_in" aria-label="Text eingeben" rows={7} value={text} onChange={(e) => setText(e.target.value)}
          style={{ width: "100%", marginBottom: 8, fontFamily: "inherit" }} placeholder={"Hier deinen Text einfügen …"} />

        <div className="wow-card" style={{ padding: "10px 14px", marginBottom: 12, display: "flex", flexWrap: "wrap", gap: 14, fontSize: 13 }}>
          <span>📝 {s.woerter} Wörter</span>
          <span>🔡 {s.zeichen} Zeichen ({s.zeichenOhneLeer} ohne Leer)</span>
          <span>📄 {s.zeilen} Zeilen</span>
          <span>🔵 {s.saetze} Sätze</span>
          <span>⏱ ~{s.lesezeitMin} Min Lesezeit</span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          <button onClick={() => setzeErgebnis(text.toUpperCase())}>GROSS</button>
          <button onClick={() => setzeErgebnis(text.toLowerCase())}>klein</button>
          <button onClick={() => setzeErgebnis(titelSchreibung(text))}>Titel-Schreibung</button>
          <button onClick={() => setzeErgebnis(satzSchreibung(text))}>Satz-Schreibung</button>
          <button onClick={() => setzeErgebnis(entferneDuplikate(text), "Doppelte Zeilen entfernt.")}>Duplikate weg</button>
          <button onClick={() => setzeErgebnis(kehreZeilen(text))}>Zeilen umkehren</button>
          <button onClick={() => setzeErgebnis(kehreText(text))}>Text umkehren</button>
          <button onClick={() => setzeErgebnis(raeumeLeerzeichen(text), "Leerzeichen aufgeräumt.")}>Leerzeichen putzen</button>
          <button onClick={() => setzeErgebnis(slug(text))}>Slug</button>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <label htmlFor="tx_sort" style={{ fontSize: 12, color: "var(--muted-c)" }}>Zeilen sortieren:</label>
            <select id="tx_sort" defaultValue="az" aria-label="Sortier-Modus">
              <option value="az">A → Z</option><option value="za">Z → A</option>
              <option value="laenge">kurz → lang</option><option value="laengeAb">lang → kurz</option>
              <option value="zufaellig">zufällig</option>
            </select>
            <button onClick={() => setzeErgebnis(sortiereZeilen(text, val("tx_sort") as SortModus))}>Sortieren</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <input id="tx_suche" aria-label="Suchbegriff" placeholder="suchen" style={{ width: 130 }} />
            <input id="tx_ersatz" aria-label="Ersetzen durch" placeholder="ersetzen durch" style={{ width: 130 }} />
            <label style={{ fontSize: 12.5 }}><input id="tx_ig" type="checkbox" /> Gross/klein egal</label>
            <button onClick={() => { const r = ersetze(text, val("tx_suche"), val("tx_ersatz"), (document.getElementById("tx_ig") as HTMLInputElement)?.checked); setzeErgebnis(r.text, `${r.treffer} Treffer ersetzt.`); }}>Ersetzen</button>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <button onClick={() => { const h = wortHaeufigkeit(text, 10); setzeErgebnis(h.length ? h.map((e, i) => `${i + 1}. ${e.wort} — ${e.anzahl}×`).join("\n") : "Keine Wörter gefunden.", "Top-10 Wörter"); }}>📊 Wort-Häufigkeit (Top 10)</button>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true">
          {info && <div style={{ fontSize: 12.5, opacity: 0.8, marginBottom: 6 }}>{info}</div>}
          {res !== "" && (
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <button onClick={kopieren}>📋 Kopieren</button>
                <button onClick={uebernehmen}>↑ Ins Eingabefeld</button>
              </div>
              <pre style={{ whiteSpace: "pre-wrap", margin: 0, fontWeight: 600 }}>{res}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
