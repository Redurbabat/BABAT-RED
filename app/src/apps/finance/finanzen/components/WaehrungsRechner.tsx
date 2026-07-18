import { useEffect, useState } from "react";
import {
  FX_WAEHRUNGEN,
  type FxStand,
  type FxWaehrung,
  holeKurse,
  leseKurseCache,
  rechneUm,
} from "../services/WechselkursService";

/* 💱 Währungsrechner (Scout-Daten-Paket): EZB-Referenzkurse, 1 Abruf/Tag,
 * offline = letzter Stand mit ehrlichem Datum. Kein neuer DB-State. */

export function WaehrungsRechner() {
  const [stand, setStand] = useState<FxStand | null>(() => leseKurseCache());
  const [laedt, setLaedt] = useState(false);
  const [betrag, setBetrag] = useState("100");
  const [von, setVon] = useState<FxWaehrung>("CHF");
  const [nach, setNach] = useState<FxWaehrung>("EUR");

  useEffect(() => {
    let aktiv = true;
    void holeKurse().then((s) => { if (aktiv && s) setStand(s); });
    return () => { aktiv = false; };
  }, []);

  const zahl = parseFloat(betrag.replace(",", "."));
  const ergebnis = stand ? rechneUm(zahl, von, nach, stand.kurse) : null;
  const alle: FxWaehrung[] = ["CHF", ...FX_WAEHRUNGEN];

  return (
    <div className="wow-card" style={{ padding: 14 }} data-e2e="fx-rechner">
      <b style={{ fontSize: 12.5 }}>💱 Währungsrechner</b>
      {!stand ? (
        <div style={{ fontSize: 12.5, opacity: 0.7, marginTop: 8 }}>
          Kurse noch nicht geladen — beim nächsten Online-Moment holt RED die
          EZB-Referenzkurse automatisch (1×/Tag).
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
            <input
              value={betrag}
              onChange={(e) => setBetrag(e.target.value)}
              inputMode="decimal"
              aria-label="Betrag"
              style={{ width: 110 }}
            />
            <select value={von} onChange={(e) => setVon(e.target.value as FxWaehrung)} aria-label="Von Währung">
              {alle.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <button
              className="wow-chip"
              aria-label="Richtung tauschen" title="Richtung tauschen"
              onClick={() => { setVon(nach); setNach(von); }}
            >
              ⇄
            </button>
            <select value={nach} onChange={(e) => setNach(e.target.value as FxWaehrung)} aria-label="Nach Währung">
              {alle.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <span style={{ fontSize: 15, fontWeight: 700 }} data-e2e="fx-ergebnis">
              {ergebnis === null ? "—" : `= ${ergebnis.toLocaleString("de-CH")} ${nach}`}
            </span>
          </div>
          <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 8 }}>
            EZB-Referenzkurse vom {stand.datum} (frankfurter.dev, offene Daten) —
            Bank-/Kartenkurse weichen ab.{" "}
            <button
              className="wow-chip"
              style={{ fontSize: 11 }}
              disabled={laedt}
              onClick={() => {
                setLaedt(true);
                void holeKurse(true).then((s) => { if (s) setStand(s); }).finally(() => setLaedt(false));
              }}
            >
              {laedt ? "…" : "aktualisieren"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
