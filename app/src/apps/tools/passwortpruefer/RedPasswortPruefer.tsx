import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { passphrase, staerke } from "./services/PasswortPrueferService";

const AKZENT = "#7686a2";

const STUFEN_FARBEN = ["#b5675f", "#c0885a", "#e0404d", "#8fa5ae", "#7fae86"];

export function RedPasswortPruefer() {
  const [pw, setPw] = useState<string>("");
  const [zeigen, setZeigen] = useState<boolean>(false);
  const [wortAnzahl, setWortAnzahl] = useState<number>(4);
  const [phrase, setPhrase] = useState<string>("");
  const [kopiert, setKopiert] = useState<boolean>(false);

  const bewertung = staerke(pw);
  const balken = pw ? ((bewertung.stufe + 1) / 5) * 100 : 0;
  const farbe = STUFEN_FARBEN[bewertung.stufe];

  function erzeugePhrase() {
    setPhrase(passphrase(wortAnzahl));
    setKopiert(false);
  }

  function kopiere() {
    if (!phrase) return;
    void navigator.clipboard?.writeText(phrase).then(() => setKopiert(true));
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔐 RED Passwort-Prüfer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Passwort-Stärke und Entropie schätzen und starke Passphrasen erzeugen — alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <label htmlFor="pw-eingabe" style={{ display: "block", fontSize: 13, marginBottom: 6, fontWeight: 600 }}>
            Passwort testen
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              id="pw-eingabe"
              type={zeigen ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              aria-label="Zu prüfendes Passwort eingeben"
              autoComplete="off"
              placeholder="Passwort eingeben …"
              style={{ flex: 1, minWidth: 0 }}
            />
            <button
              type="button"
              onClick={() => setZeigen((v) => !v)}
              aria-pressed={zeigen}
              aria-label={zeigen ? "Passwort verstecken" : "Passwort anzeigen"}
              title={zeigen ? "Passwort verstecken" : "Passwort anzeigen"}
              className="wow-btn"
            >
              {zeigen ? "🙈" : "👁"}
            </button>
          </div>

          <div style={{ marginTop: 14 }}>
            <div
              role="progressbar"
              aria-valuenow={Math.round(balken)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Passwort-Stärke"
              style={{
                height: 10,
                borderRadius: 6,
                background: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${balken}%`,
                  height: "100%",
                  background: farbe,
                  transition: "width 0.25s ease, background 0.25s ease",
                }}
              />
            </div>
            <div role="status" aria-live="polite" aria-atomic="true">
              {pw && (
                <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>
                  {`Stärke: ${bewertung.label}\n`}
                  {`Entropie: ${bewertung.bits.toLocaleString("de-CH", { maximumFractionDigits: 1 })} Bit\n`}
                  {`Geschätzte Knackdauer: ${bewertung.schaetzung}`}
                </pre>
              )}
            </div>
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 13, marginBottom: 8, fontWeight: 600 }}>Passphrase erzeugen</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label htmlFor="wort-anzahl" style={{ fontSize: 13 }}>
              Anzahl Wörter
            </label>
            <select
              id="wort-anzahl"
              value={wortAnzahl}
              onChange={(e) => setWortAnzahl(Number(e.target.value))}
              aria-label="Anzahl Wörter der Passphrase"
            >
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <button type="button" onClick={erzeugePhrase} className="wow-btn">
              Erzeugen
            </button>
            {phrase && (
              <button
                type="button"
                onClick={kopiere}
                className="wow-btn"
                aria-label="Passphrase in die Zwischenablage kopieren"
                title="Kopieren"
              >
                {kopiert ? "✓ Kopiert" : "📋 Kopieren"}
              </button>
            )}
          </div>
          <div role="status" aria-live="polite" aria-atomic="true">
            {phrase && (
              <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>{phrase}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
