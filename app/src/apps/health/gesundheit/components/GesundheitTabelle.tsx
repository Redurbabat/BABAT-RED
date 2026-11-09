import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso, fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import { schlafStunden } from "../services/GesundheitService";
import { WASSER_ZIEL_ML } from "../services/GesundheitKonstanten";
import "./GesundheitTabelle.css";

/* ============================================================
 * 📋 Gesundheits-Tabelle (Notion-artige Datenbank-Ansicht):
 * ALLE datierten Messwerte (Gewicht, Wasser, Schlaf inkl. Qualität,
 * Blutdruck, Schritte) in EINER chronologischen Tabelle — je Zeile
 * ein Tag, je Metrik eine Spalte (Join über das Datum). Sortierbar
 * nach jeder Spalte, filterbar nach Metrik & Zeitraum (7/30/90/alle
 * Tage), gruppierbar nach Monat, mit CSV-Export.
 * Rein abgeleitet aus db.gesundheit — KEIN neuer Speicher, kein Schema,
 * keine KI. Muster-Vorlage: schule/components/NotenTabelle.tsx.
 * ============================================================ */

// Gold-Graphit-Palette (RED Visual Standard) — kein Neon.
const GOLD = "#e0404d";
const STAHL = "#8fa5ae";
const GUT = "#3fb950";
const WARN = "#b5675f";

type SortFeld = "datum" | "gewicht" | "wasser" | "schlaf" | "bp" | "schritte";
type SortRichtung = "asc" | "desc";
type MetrikFilter = "alle" | "gewicht" | "wasser" | "schlaf" | "blutdruck" | "schritte";

interface TagZeile {
  datum: string;
  gewicht: number | null;
  wasserMl: number;
  schlafH: number | null;
  schlafQual: number | null;
  bpSys: number | null;
  bpDia: number | null;
  bpPuls: number | null;
  schritte: number | null;
}

// Zeitraum-Optionen (0 = alle Tage).
const ZEITRAEUME: { v: number; l: string }[] = [
  { v: 7, l: "7 Tage" },
  { v: 30, l: "30 Tage" },
  { v: 90, l: "90 Tage" },
  { v: 0, l: "Alle" },
];

// Schlafqualität 1–5 → Emoji (wie im Erfassungs-Formular).
const QUAL_EMOJI: Record<number, string> = { 5: "😴", 4: "😊", 3: "😐", 2: "😪", 1: "😵" };

export function GesundheitTabelle() {
  const [db] = useDB();

  const [metrik, setMetrik] = useState<MetrikFilter>("alle");
  const [zeitraum, setZeitraum] = useState(30);
  const [sortFeld, setSortFeld] = useState<SortFeld>("datum");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("desc");
  const [gruppiert, setGruppiert] = useState(false);

  // Alle Metriken je Datum zu EINER Zeile joinen (letzter Wert je Tag gewinnt;
  // Wasser wird über den Tag summiert). Rein abgeleitet aus db.gesundheit.
  const alle: TagZeile[] = useMemo(() => {
    const g = db.gesundheit;
    const map = new Map<string, TagZeile>();
    const hole = (datum: string): TagZeile => {
      let z = map.get(datum);
      if (!z) {
        z = { datum, gewicht: null, wasserMl: 0, schlafH: null, schlafQual: null, bpSys: null, bpDia: null, bpPuls: null, schritte: null };
        map.set(datum, z);
      }
      return z;
    };
    for (const e of g.gewicht || []) if (e.date) hole(e.date).gewicht = e.kg;
    for (const w of g.wasser || []) if (w.date) hole(w.date).wasserMl += w.ml ?? 0;
    for (const s of g.schlaf || []) {
      if (!s.date) continue;
      const z = hole(s.date);
      z.schlafH = schlafStunden(s);
      z.schlafQual = s.qual ?? null;
    }
    for (const b of g.blutdruck || []) {
      if (!b.date) continue;
      const z = hole(b.date);
      z.bpSys = b.sys;
      z.bpDia = b.dia;
      z.bpPuls = b.puls || null;
    }
    for (const s of g.schritte || []) if (s.date) hole(s.date).schritte = s.n;
    return [...map.values()];
  }, [db]);

  const gefiltert = useMemo(() => {
    let r = alle;
    // Zeitraum (0 = alle Tage).
    if (zeitraum > 0) {
      const d = new Date();
      d.setDate(d.getDate() - (zeitraum - 1));
      const grenze = iso(d);
      r = r.filter((z) => z.datum >= grenze);
    }
    // Metrik-Filter: nur Tage, an denen diese Metrik erfasst wurde.
    if (metrik === "gewicht") r = r.filter((z) => z.gewicht !== null);
    else if (metrik === "wasser") r = r.filter((z) => z.wasserMl > 0);
    else if (metrik === "schlaf") r = r.filter((z) => z.schlafH !== null);
    else if (metrik === "blutdruck") r = r.filter((z) => z.bpSys !== null);
    else if (metrik === "schritte") r = r.filter((z) => z.schritte !== null);

    const richtung = sortRichtung === "asc" ? 1 : -1;
    // null-Werte immer ans Ende (unabhängig von der Richtung).
    const num = (v: number | null) => (v === null ? (sortRichtung === "asc" ? Infinity : -Infinity) : v);
    return [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "datum") v = a.datum.localeCompare(b.datum);
      else if (sortFeld === "gewicht") v = num(a.gewicht) - num(b.gewicht);
      else if (sortFeld === "wasser") v = a.wasserMl - b.wasserMl;
      else if (sortFeld === "schlaf") v = num(a.schlafH) - num(b.schlafH);
      else if (sortFeld === "bp") v = num(a.bpSys) - num(b.bpSys);
      else v = num(a.schritte) - num(b.schritte);
      return v * richtung;
    });
  }, [alle, metrik, zeitraum, sortFeld, sortRichtung]);

  // Gruppierung nach Monat (Notion „Group by") mit Kennzahlen je Monat.
  const gruppen = useMemo(() => {
    if (!gruppiert) return null;
    const map = new Map<string, TagZeile[]>();
    for (const z of gefiltert) {
      const key = z.datum.slice(0, 7); // YYYY-MM
      const arr = map.get(key) || [];
      arr.push(z);
      map.set(key, arr);
    }
    return [...map.entries()].map(([monat, zeilen]) => {
      const mit = (sel: (z: TagZeile) => number | null) => zeilen.map(sel).filter((v): v is number => v !== null && v > 0);
      const schnitt = (arr: number[]) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null);
      return {
        monat,
        zeilen,
        wasser: schnitt(zeilen.map((z) => z.wasserMl).filter((v) => v > 0)),
        schlaf: schnitt(mit((z) => z.schlafH)),
        schritte: schnitt(mit((z) => z.schritte)),
      };
    });
  }, [gefiltert, gruppiert]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "datum" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");
  const sortAria = (feld: SortFeld): "ascending" | "descending" | undefined =>
    feld === sortFeld ? (sortRichtung === "asc" ? "ascending" : "descending") : undefined;

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-gesundheit.csv",
      ["Datum", "Gewicht (kg)", "Wasser (L)", "Schlaf (h)", "Schlafqualität", "Systolisch", "Diastolisch", "Puls", "Schritte"],
      gefiltert.map((z) => [
        z.datum,
        z.gewicht ?? "",
        z.wasserMl ? (z.wasserMl / 1000).toFixed(2) : "",
        z.schlafH !== null ? z.schlafH.toFixed(1) : "",
        z.schlafQual ?? "",
        z.bpSys ?? "",
        z.bpDia ?? "",
        z.bpPuls ?? "",
        z.schritte ?? "",
      ]),
    );
  };

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const kopfStil: CSSProperties = { ...zelleStil, padding: "0 4px", fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--red-text-secondary)" };
  const num: CSSProperties = { ...zelleStil, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const kopfNum: CSSProperties = { ...kopfStil, textAlign: "right" };
  const leer = <span style={{ opacity: 0.3 }}>—</span>;

  // Einzelne Mess-Zellen (Gold-Graphit, „gut"-Grün / Warnung).
  const gewZelle = (z: TagZeile) => (z.gewicht === null ? leer : <span style={{ fontWeight: 700 }}>{z.gewicht.toFixed(z.gewicht % 1 === 0 ? 0 : 1)} <span style={{ opacity: 0.5, fontWeight: 400 }}>kg</span></span>);
  const wasserZelle = (z: TagZeile) => {
    if (!z.wasserMl) return leer;
    const l = z.wasserMl / 1000;
    return <span style={{ fontWeight: 700, color: z.wasserMl >= WASSER_ZIEL_ML ? GUT : STAHL }}>{l.toFixed(1)} <span style={{ opacity: 0.5, fontWeight: 400 }}>L</span></span>;
  };
  const schlafZelle = (z: TagZeile) => {
    if (z.schlafH === null) return leer;
    const farbe = z.schlafH >= 7 ? GUT : z.schlafH < 6 ? WARN : "inherit";
    return (
      <span style={{ fontWeight: 700, color: farbe }}>
        {z.schlafH.toFixed(1)} <span style={{ opacity: 0.5, fontWeight: 400 }}>h</span>
        {z.schlafQual ? <span title={`Qualität ${z.schlafQual}/5`} style={{ marginLeft: 5 }}>{QUAL_EMOJI[z.schlafQual] || ""}</span> : null}
      </span>
    );
  };
  const bpZelle = (z: TagZeile) => {
    if (z.bpSys === null || z.bpDia === null) return leer;
    const hoch = z.bpSys >= 140 || z.bpDia >= 90;
    const grenz = !hoch && (z.bpSys >= 130 || z.bpDia >= 85);
    return <span style={{ fontWeight: 700, color: hoch ? WARN : grenz ? GOLD : GUT }}>{z.bpSys}/{z.bpDia}{z.bpPuls ? <span style={{ opacity: 0.5, fontWeight: 400 }}> · {z.bpPuls}♥</span> : null}</span>;
  };
  const schritteZelle = (z: TagZeile) => (z.schritte === null ? leer : <span style={{ fontWeight: 700, color: z.schritte >= 8000 ? GUT : "inherit" }}>{z.schritte.toLocaleString("de-CH")}</span>);

  const datenZeile = (z: TagZeile) => (
    <>
      <td style={num}>{gewZelle(z)}</td>
      <td style={num}>{wasserZelle(z)}</td>
      <td style={num}>{schlafZelle(z)}</td>
      <td style={num}>{bpZelle(z)}</td>
      <td style={num}>{schritteZelle(z)}</td>
    </>
  );

  const monatName = (m: string) => {
    const [j, mo] = m.split("-");
    const namen = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    return `${namen[parseInt(mo) - 1] || m} ${j}`;
  };

  if (!alle.length) {
    return (
      <div className="panel" style={{ textAlign: "center", color: "var(--muted-c)", padding: "28px 16px" }}>
        Noch keine Gesundheitswerte erfasst. Trage oben Wasser, Gewicht, Schlaf, Blutdruck oder Schritte ein — sie erscheinen dann hier als chronologische Tabelle.
      </div>
    );
  }

  return (
    <div className="red-health-table-view" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Filter-/Ansichts-Leiste (Notion-Datenbank-Kopf) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={metrik} onChange={(e) => setMetrik(e.target.value as MetrikFilter)} aria-label="Nach Metrik filtern" style={{ width: "auto" }}>
          <option value="alle">Alle Metriken</option>
          <option value="gewicht">⚖️ Nur mit Gewicht</option>
          <option value="wasser">💧 Nur mit Wasser</option>
          <option value="schlaf">😴 Nur mit Schlaf</option>
          <option value="blutdruck">❤️ Nur mit Blutdruck</option>
          <option value="schritte">🚶 Nur mit Schritten</option>
        </select>
        <select value={zeitraum} onChange={(e) => setZeitraum(parseInt(e.target.value))} aria-label="Zeitraum wählen" style={{ width: "auto" }}>
          {ZEITRAEUME.map((z) => <option key={z.v} value={z.v}>{z.l}</option>)}
        </select>
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((v) => !v)} title="Nach Monat gruppieren">
          {gruppiert ? "▦ Nach Monat" : "▤ Gruppieren"}
        </button>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Tag{gefiltert.length === 1 ? "" : "e"}
        </span>
        <button className="ghost" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>

      {/* Tabelle */}
      <div className="panel red-health-table-scroll" role="region" aria-label="Gesundheitsmessungen, horizontal scrollbar" tabIndex={0} style={{ padding: 0 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" aria-sort={sortAria("datum")} style={kopfStil}><button type="button" className="red-health-table-sort" onClick={() => sortieren("datum")}>Datum<span aria-hidden="true">{pfeil("datum")}</span></button></th>
              <th scope="col" aria-sort={sortAria("gewicht")} style={kopfNum}><button type="button" className="red-health-table-sort" data-numeric="true" onClick={() => sortieren("gewicht")}>⚖️ Gewicht<span aria-hidden="true">{pfeil("gewicht")}</span></button></th>
              <th scope="col" aria-sort={sortAria("wasser")} style={kopfNum}><button type="button" className="red-health-table-sort" data-numeric="true" onClick={() => sortieren("wasser")}>💧 Wasser<span aria-hidden="true">{pfeil("wasser")}</span></button></th>
              <th scope="col" aria-sort={sortAria("schlaf")} style={kopfNum}><button type="button" className="red-health-table-sort" data-numeric="true" onClick={() => sortieren("schlaf")}>😴 Schlaf<span aria-hidden="true">{pfeil("schlaf")}</span></button></th>
              <th scope="col" aria-sort={sortAria("bp")} style={kopfNum}><button type="button" className="red-health-table-sort" data-numeric="true" onClick={() => sortieren("bp")}>❤️ Blutdruck<span aria-hidden="true">{pfeil("bp")}</span></button></th>
              <th scope="col" aria-sort={sortAria("schritte")} style={kopfNum}><button type="button" className="red-health-table-sort" data-numeric="true" onClick={() => sortieren("schritte")}>🚶 Schritte<span aria-hidden="true">{pfeil("schritte")}</span></button></th>
            </tr>
          </thead>
          <tbody>
            {gruppiert && gruppen
              ? gruppen.map((gr) => (
                <Fragment key={gr.monat}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={6} style={{ ...zelleStil, fontWeight: 700 }}>
                      {monatName(gr.monat)}
                      <span style={{ opacity: 0.6, fontWeight: 400 }}>
                        {" "}· {gr.zeilen.length} Tag{gr.zeilen.length === 1 ? "" : "e"}
                        {gr.wasser !== null && <> · Ø 💧 {gr.wasser >= 0 ? (gr.wasser / 1000).toFixed(1) : "0"} L</>}
                        {gr.schlaf !== null && <> · Ø 😴 {gr.schlaf.toFixed(1)} h</>}
                        {gr.schritte !== null && <> · Ø 🚶 {Math.round(gr.schritte).toLocaleString("de-CH")}</>}
                      </span>
                    </td>
                  </tr>
                  {gr.zeilen.map((z) => (
                    <tr key={z.datum} style={{ borderBottom: "1px solid var(--border-c)" }}>
                      <td style={{ ...zelleStil, paddingLeft: 20, color: "var(--muted-c)" }}>{fmtDate(z.datum)}</td>
                      {datenZeile(z)}
                    </tr>
                  ))}
                </Fragment>
              ))
              : gefiltert.map((z) => (
                <tr key={z.datum} style={{ borderBottom: "1px solid var(--border-c)" }}>
                  <td style={zelleStil}>{fmtDate(z.datum)}</td>
                  {datenZeile(z)}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
