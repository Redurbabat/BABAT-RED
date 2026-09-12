import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  addMonate,
  addTage,
  alter,
  arbeitstage,
  naechsterGeburtstag,
  tageZwischen,
  wochentag,
} from "./services/DatumService";

const AKZENT = "#7686a2";

type Modus =
  | "addTage"
  | "addMonate"
  | "wochentag"
  | "zwischen"
  | "arbeit"
  | "alter"
  | "geburtstag";

const MODI: { id: Modus; label: string }[] = [
  { id: "addTage", label: "± Tage" },
  { id: "addMonate", label: "± Monate" },
  { id: "wochentag", label: "Wochentag" },
  { id: "zwischen", label: "Tage dazwischen" },
  { id: "arbeit", label: "Arbeitstage" },
  { id: "alter", label: "Alter" },
  { id: "geburtstag", label: "Nächster Geburtstag" },
];

const heuteIso = (): string => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const t = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${t}`;
};

export function RedDatum() {
  const [modus, setModus] = useState<Modus>("addTage");
  const [res, setRes] = useState<string>("");

  const val = (id: string): string =>
    (document.getElementById(id) as HTMLInputElement | null)?.value ?? "";
  const num = (id: string): number =>
    parseFloat((document.getElementById(id) as HTMLInputElement | null)?.value ?? "");

  const fmtZahl = (z: number): string => z.toLocaleString("de-CH", { maximumFractionDigits: 0 });

  const rechne = () => {
    if (modus === "addTage") {
      const iso = val("d_datum");
      const tage = num("d_tage");
      const r = addTage(iso, tage);
      setRes(r ? `Ergebnis: ${r} (${wochentag(r)})` : "Bitte gültiges Datum und Anzahl Tage eingeben.");
    } else if (modus === "addMonate") {
      const iso = val("d_datum2");
      const mon = num("d_monate");
      const r = addMonate(iso, mon);
      setRes(r ? `Ergebnis: ${r} (${wochentag(r)})` : "Bitte gültiges Datum und Anzahl Monate eingeben.");
    } else if (modus === "wochentag") {
      const iso = val("d_wt");
      const r = wochentag(iso);
      setRes(r ? `${iso} ist ein ${r}.` : "Bitte gültiges Datum eingeben.");
    } else if (modus === "zwischen") {
      const a = val("d_von");
      const b = val("d_bis");
      const r = tageZwischen(a, b);
      setRes(Number.isNaN(r) ? "Bitte beide Datumsfelder gültig ausfüllen." : `${fmtZahl(r)} Tage (${a} → ${b}).`);
    } else if (modus === "arbeit") {
      const a = val("d_avon");
      const b = val("d_abis");
      const r = arbeitstage(a, b);
      setRes(
        Number.isNaN(r)
          ? "Bitte beide Datumsfelder gültig ausfüllen."
          : `${fmtZahl(r)} Arbeitstage (Mo–Fr, inklusiv).`,
      );
    } else if (modus === "alter") {
      const geb = val("d_geb");
      const bis = val("d_bis_alter") || heuteIso();
      const r = alter(geb, bis);
      setRes(
        r
          ? `${r.jahre} Jahre, ${r.monate} Monate, ${r.tage} Tage.`
          : "Geburtsdatum muss gültig sein und darf nicht in der Zukunft liegen.",
      );
    } else {
      const geb = val("d_gebnext");
      const bis = val("d_bis_next") || heuteIso();
      const r = naechsterGeburtstag(geb, bis);
      setRes(
        r.datum
          ? `Am ${r.datum} (${wochentag(r.datum)}) — in ${fmtZahl(r.inTagen)} Tagen.`
          : "Bitte gültiges Geburtsdatum eingeben.",
      );
    }
  };

  const feldStil: React.CSSProperties = {
    width: "100%",
    padding: "9px 10px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.25)",
    color: "inherit",
    fontSize: 14,
  };
  const labelStil: React.CSSProperties = { display: "block", fontSize: 12.5, opacity: 0.75, marginBottom: 4 };
  const zeileStil: React.CSSProperties = { marginBottom: 12 };

  const DatumFeld = (id: string, label: string, def = "") => (
    <div style={zeileStil}>
      <label htmlFor={id} style={labelStil}>
        {label}
      </label>
      <input id={id} type="date" defaultValue={def} style={feldStil} aria-label={label} />
    </div>
  );

  const ZahlFeld = (id: string, label: string, def = "0") => (
    <div style={zeileStil}>
      <label htmlFor={id} style={labelStil}>
        {label}
      </label>
      <input id={id} type="number" defaultValue={def} style={feldStil} aria-label={label} />
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📆 RED Datum-Rechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Tage addieren, Wochentag, Alter &amp; Arbeitstage berechnen — alles lokal.
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {MODI.map((m) => {
            const aktiv = modus === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={aktiv}
                onClick={() => {
                  setModus(m.id);
                  setRes("");
                }}
                style={{
                  padding: "7px 12px",
                  borderRadius: 999,
                  border: `1px solid ${aktiv ? AKZENT : "rgba(255,255,255,0.16)"}`,
                  background: aktiv ? AKZENT : "transparent",
                  color: aktiv ? "#0b0b0d" : "inherit",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          {modus === "addTage" && (
            <>
              {DatumFeld("d_datum", "Startdatum", heuteIso())}
              {ZahlFeld("d_tage", "Tage (auch negativ)", "7")}
            </>
          )}
          {modus === "addMonate" && (
            <>
              {DatumFeld("d_datum2", "Startdatum", heuteIso())}
              {ZahlFeld("d_monate", "Monate (auch negativ)", "1")}
            </>
          )}
          {modus === "wochentag" && <>{DatumFeld("d_wt", "Datum", heuteIso())}</>}
          {modus === "zwischen" && (
            <>
              {DatumFeld("d_von", "Von", heuteIso())}
              {DatumFeld("d_bis", "Bis", heuteIso())}
            </>
          )}
          {modus === "arbeit" && (
            <>
              {DatumFeld("d_avon", "Von", heuteIso())}
              {DatumFeld("d_abis", "Bis", heuteIso())}
            </>
          )}
          {modus === "alter" && (
            <>
              {DatumFeld("d_geb", "Geburtsdatum")}
              {DatumFeld("d_bis_alter", "Stichtag (leer = heute)", heuteIso())}
            </>
          )}
          {modus === "geburtstag" && (
            <>
              {DatumFeld("d_gebnext", "Geburtsdatum")}
              {DatumFeld("d_bis_next", "Ab (leer = heute)", heuteIso())}
            </>
          )}

          <button
            type="button"
            onClick={rechne}
            style={{
              marginTop: 4,
              padding: "10px 18px",
              borderRadius: 8,
              border: "none",
              background: AKZENT,
              color: "#0b0b0d",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Berechnen
          </button>

          <div role="status" aria-live="polite" aria-atomic="true">
            {res && (
              <pre style={{ whiteSpace: "pre-wrap", marginTop: 14, marginBottom: 0, fontWeight: 600 }}>
                {res}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
