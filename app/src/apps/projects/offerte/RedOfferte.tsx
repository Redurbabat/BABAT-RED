import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  lese,
  speichere,
  zeilensumme,
  zwischensumme,
  mwstBetrag,
  brutto,
  positionHinzu,
  positionEntferne,
  positionAendere,
  chf,
  alsText,
  type Entwurf,
  type Position,
} from "./services/OfferteService";

const AKZENT = "#c57c53";

export function RedOfferte() {
  const [entwurf, setEntwurf] = useState<Entwurf>(() => lese());
  const [kopiert, setKopiert] = useState(false);

  const speichern = (next: Entwurf) => {
    setEntwurf(next);
    speichere(next);
  };

  const setKunde = (kunde: string) => speichern({ ...entwurf, kunde });
  const setTitel = (titel: string) => speichern({ ...entwurf, titel });
  const setSatz = (satz: number) => speichern({ ...entwurf, satz });

  const setPositionen = (positionen: Position[]) => speichern({ ...entwurf, positionen });

  const zeileHinzu = () =>
    setPositionen(
      positionHinzu(entwurf.positionen, { bezeichnung: "", menge: 1, einzelpreis: 0 }),
    );

  const zeileEntferne = (id: string) => setPositionen(positionEntferne(entwurf.positionen, id));

  const zeileAendere = (id: string, patch: Partial<Omit<Position, "id">>) =>
    setPositionen(positionAendere(entwurf.positionen, id, patch));

  const netto = zwischensumme(entwurf.positionen);
  const mwst = mwstBetrag(netto, entwurf.satz);
  const total = brutto(netto, entwurf.satz);

  const feld: React.CSSProperties = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: 8,
    padding: "8px 10px",
    color: "inherit",
    fontSize: 14,
    width: "100%",
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧾 RED Offerte</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Einfache Offerten/Kostenvoranschläge mit Positionen, MwSt und Total erstellen —
            gerätelokal gespeichert.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 14, display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 4 }}>
            <label htmlFor="offerte-kunde" style={{ fontSize: 12.5, opacity: 0.7 }}>
              Kunde
            </label>
            <input
              id="offerte-kunde"
              type="text"
              value={entwurf.kunde}
              onChange={(e) => setKunde(e.target.value)}
              aria-label="Kunde"
              placeholder="Name / Firma"
              style={feld}
            />
          </div>
          <div style={{ display: "grid", gap: 4 }}>
            <label htmlFor="offerte-titel" style={{ fontSize: 12.5, opacity: 0.7 }}>
              Titel
            </label>
            <input
              id="offerte-titel"
              type="text"
              value={entwurf.titel}
              onChange={(e) => setTitel(e.target.value)}
              aria-label="Titel der Offerte"
              placeholder="z. B. Elektroinstallation Küche"
              style={feld}
            />
          </div>
          <div style={{ display: "grid", gap: 4, maxWidth: 200 }}>
            <label htmlFor="offerte-satz" style={{ fontSize: 12.5, opacity: 0.7 }}>
              MwSt-Satz (%)
            </label>
            <input
              id="offerte-satz"
              type="number"
              step="0.1"
              min="0"
              value={entwurf.satz}
              onChange={(e) => setSatz(Number(e.target.value))}
              aria-label="MwSt-Satz in Prozent"
              style={feld}
            />
          </div>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <strong style={{ fontSize: 14 }}>Positionen</strong>
            <button type="button" className="wow-btn" onClick={zeileHinzu} aria-label="Zeile hinzufügen">
              + Zeile
            </button>
          </div>

          {entwurf.positionen.length === 0 ? (
            <div style={{ fontSize: 13, opacity: 0.6, padding: "8px 2px" }}>
              Noch keine Positionen. Füge eine Zeile hinzu.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {entwurf.positionen.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 70px 90px 90px auto",
                    gap: 6,
                    alignItems: "center",
                  }}
                >
                  <input
                    type="text"
                    value={p.bezeichnung}
                    onChange={(e) => zeileAendere(p.id, { bezeichnung: e.target.value })}
                    aria-label="Bezeichnung"
                    placeholder="Bezeichnung"
                    style={feld}
                  />
                  <input
                    type="number"
                    step="any"
                    value={p.menge}
                    onChange={(e) => zeileAendere(p.id, { menge: Number(e.target.value) })}
                    aria-label="Menge"
                    style={feld}
                  />
                  <input
                    type="number"
                    step="any"
                    value={p.einzelpreis}
                    onChange={(e) => zeileAendere(p.id, { einzelpreis: Number(e.target.value) })}
                    aria-label="Einzelpreis"
                    style={feld}
                  />
                  <div style={{ fontSize: 13, textAlign: "right", opacity: 0.85 }}>
                    {chf(zeilensumme(p))}
                  </div>
                  <button
                    type="button"
                    className="wow-btn"
                    onClick={() => zeileEntferne(p.id)}
                    aria-label={`Position ${p.bezeichnung || "ohne Namen"} entfernen`}
                    title="Position entfernen"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <div role="status" style={{ display: "grid", gap: 6, fontSize: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ opacity: 0.7 }}>Netto</span>
              <span>CHF {chf(netto)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ opacity: 0.7 }}>MwSt ({chf(entwurf.satz)}%)</span>
              <span>CHF {chf(mwst)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: 16,
                paddingTop: 6,
                borderTop: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              <span>Brutto (Total)</span>
              <span style={{ color: AKZENT }}>CHF {chf(total)}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            className="wow-btn"
            onClick={() => window.print()}
            aria-label="Offerte drucken"
          >
            🖨 Drucken
          </button>
          <button
            type="button"
            className="wow-btn"
            onClick={async () => {
              try { await navigator.clipboard.writeText(alsText(entwurf)); setKopiert(true); setTimeout(() => setKopiert(false), 1500); }
              catch { setKopiert(false); }
            }}
            aria-label="Offerte als Text kopieren"
          >
            {kopiert ? "✓ Kopiert" : "📋 Als Text kopieren"}
          </button>
          <span role="status" aria-live="polite" style={{ fontSize: 12, opacity: 0.65 }}>{kopiert ? "In die Zwischenablage — bereit zum Senden." : ""}</span>
        </div>
      </div>
    </div>
  );
}
