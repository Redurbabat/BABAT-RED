import { useState, type CSSProperties } from "react";
import {
  KATEGORIEN, konvertiere, formatZahl, naechsterQuerschnitt,
  QUERSCHNITT_REIHE, findeKategorie,
} from "../../data/einheiten";

/* 🔁 Einheiten-Umrechner — UI-Modus der Berechnungen-Ansicht.
 * Reine Ableitung aus Eingabe + Auswahl, kein neuer Speicher. Gold-Graphit-Palette. */

const GOLD = "#c9a76a";
const CHAMPAGNER = "#e2c892";
const STAHL = "#8fa5ae";
const GRUEN = "#3fb950";
const ZIEGEL = "#b5675f";

/** Sinnvolle Standard-Paare je Kategorie (nur UI-Vorbelegung). */
const STANDARD_PAAR: Record<string, [string, string]> = {
  strom: ["mA", "A"],
  spannung: ["kV", "V"],
  leistung: ["W", "kW"],
  energie: ["kWh", "J"],
};

const kartenStil: CSSProperties = {
  marginTop: 16, padding: "12px 14px", borderRadius: 10,
  border: `1px solid ${GOLD}44`, background: "var(--card-2, rgba(255,255,255,.03))",
};

export function EinheitenUmrechner() {
  const [katId, setKatId] = useState<string>("strom");
  const [wert, setWert] = useState<string>("");
  const [von, setVon] = useState<string>(STANDARD_PAAR.strom[0]);
  const [nach, setNach] = useState<string>(STANDARD_PAAR.strom[1]);

  const istQuerschnitt = katId === "querschnitt";
  const kat = findeKategorie(katId);

  const setKat = (id: string) => {
    setKatId(id);
    setWert("");
    if (id !== "querschnitt") {
      const paar = STANDARD_PAAR[id] ?? [findeKategorie(id)!.einheiten[0].id, findeKategorie(id)!.einheiten[1].id];
      setVon(paar[0]);
      setNach(paar[1]);
    }
  };

  const tauschen = () => { setVon(nach); setNach(von); };

  const zahl = parseFloat(wert);
  const ergebnis = kat ? konvertiere(katId, zahl, von, nach) : null;
  const vonSym = kat?.einheiten.find((e) => e.id === von)?.id ?? "";
  const nachSym = kat?.einheiten.find((e) => e.id === nach)?.id ?? "";
  const qs = istQuerschnitt ? naechsterQuerschnitt(zahl) : null;

  return (
    <div>
      <div style={{ fontWeight: 700 }}>Einheiten umrechnen</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 2, marginBottom: 10 }}>
        Größe wählen, Wert eingeben — das Ergebnis wird sofort berechnet.
      </div>

      {/* Kategorie-Auswahl */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {KATEGORIEN.map((k) => (
          <button key={k.id} onClick={() => setKat(k.id)} aria-pressed={katId === k.id}
            style={{ fontWeight: katId === k.id ? 800 : 400, color: katId === k.id ? GOLD : undefined }}>
            {k.label}
          </button>
        ))}
        <button onClick={() => setKat("querschnitt")} aria-pressed={istQuerschnitt}
          style={{ fontWeight: istQuerschnitt ? 800 : 400, color: istQuerschnitt ? GOLD : undefined }}>
          Querschnitt
        </button>
      </div>

      {!istQuerschnitt && kat && (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label htmlFor="eu_wert" style={{ fontSize: 11.5, color: "var(--muted-c)" }}>Wert ({kat.symbol})</label>
              <input id="eu_wert" type="number" value={wert} placeholder="?" aria-label="Umzurechnender Wert"
                onChange={(e) => setWert(e.target.value)} style={{ width: 120 }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label htmlFor="eu_von" style={{ fontSize: 11.5, color: "var(--muted-c)" }}>von</label>
              <select id="eu_von" aria-label="Ausgangseinheit" value={von} onChange={(e) => setVon(e.target.value)}>
                {kat.einheiten.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <button onClick={tauschen} aria-label="Einheiten tauschen" title="Einheiten tauschen"
              style={{ height: 32, color: STAHL }}>⇄</button>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label htmlFor="eu_nach" style={{ fontSize: 11.5, color: "var(--muted-c)" }}>nach</label>
              <select id="eu_nach" aria-label="Zieleinheit" value={nach} onChange={(e) => setNach(e.target.value)}>
                {kat.einheiten.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>

          {ergebnis !== null ? (
            <div style={kartenStil}>
              <div style={{ fontSize: 22, fontWeight: 800, color: GOLD }}>
                {formatZahl(ergebnis)} {nachSym}
              </div>
              <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
                {formatZahl(zahl)} {vonSym} = {formatZahl(ergebnis)} {nachSym}
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 16, fontSize: 13, color: "var(--muted-c)" }}>
              Wert eingeben, um umzurechnen.
            </div>
          )}
        </div>
      )}

      {istQuerschnitt && (
        <div>
          <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 8 }}>
            Berechneten Leiterquerschnitt der Normreihe zuordnen (IEC 60228). In der Praxis wird immer aufgerundet.
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, maxWidth: 200 }}>
            <label htmlFor="eu_qs" style={{ fontSize: 11.5, color: "var(--muted-c)" }}>Querschnitt (mm²)</label>
            <input id="eu_qs" type="number" value={wert} placeholder="z.B. 3.2" aria-label="Querschnitt in Quadratmillimeter"
              onChange={(e) => setWert(e.target.value)} />
          </div>

          {qs ? (
            <div style={kartenStil}>
              <div style={{ fontSize: 22, fontWeight: 800, color: GOLD }}>{qs.aufrunden} mm²</div>
              <div style={{ fontSize: 13, marginTop: 4, color: qs.istNorm ? GRUEN : STAHL }}>
                {qs.istNorm
                  ? "✓ Bereits ein genormter Querschnitt"
                  : `Nächstgrößerer Normquerschnitt für ${formatZahl(zahl)} mm²`}
              </div>
              {qs.ueberMax && (
                <div style={{ fontSize: 13, marginTop: 4, color: ZIEGEL }}>
                  Wert liegt über der hinterlegten Normreihe — größten Wert angezeigt.
                </div>
              )}
            </div>
          ) : (
            <div style={{ marginTop: 16, fontSize: 13, color: "var(--muted-c)" }}>
              Querschnitt eingeben, um den Normwert zu finden.
            </div>
          )}

          {/* Normreihe als Referenz */}
          <div aria-hidden style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 14 }}>
            {QUERSCHNITT_REIHE.map((q) => {
              const aktiv = qs?.aufrunden === q;
              return (
                <span key={q} style={{
                  fontSize: 11.5, padding: "2px 7px", borderRadius: 6,
                  border: `1px solid ${aktiv ? GOLD : "var(--border-c, #ffffff22)"}`,
                  color: aktiv ? CHAMPAGNER : "var(--muted-c)",
                  fontWeight: aktiv ? 700 : 400,
                }}>{q}</span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
