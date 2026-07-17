import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import { gradeColor } from "../services/SchuleService";

/* ============================================================
 * 📋 Noten-Gesamttabelle (Notion-artige Datenbank-Ansicht):
 * ALLE Noten aller Fächer in EINER Tabelle — sortierbar nach jeder
 * Spalte, filterbar nach Fach/Semester, gruppierbar nach Fach, mit
 * gewichtetem Schnitt der aktuellen Auswahl und CSV-Export.
 * Rein abgeleitet aus db.faecher — kein neuer Speicher, kein Schema.
 * ============================================================ */

type SortFeld = "fach" | "titel" | "typ" | "wert" | "gewichtung" | "datum";
type SortRichtung = "asc" | "desc";

interface FlacheNote {
  id: string;
  fachId: string;
  fachName: string;
  fachColor: string;
  semesterId: string;
  titel: string;
  typ: string;
  wert: number;
  gewichtung: number;
  datum: string;
  dispensiert?: boolean;
}

export function NotenTabelle() {
  const [db] = useDB();
  const faecher = db.faecher || [];
  const semester = db.semester || [];

  const [fachFilter, setFachFilter] = useState("");
  const [semFilter, setSemFilter] = useState("");
  const [typFilter, setTypFilter] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("datum");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("desc");
  const [gruppiert, setGruppiert] = useState(false);

  const alle: FlacheNote[] = useMemo(
    () =>
      faecher.flatMap((f) =>
        (f.noten || []).map((n) => ({
          id: n.id,
          fachId: f.id,
          fachName: f.name,
          fachColor: f.color,
          semesterId: f.semesterId,
          titel: n.titel || "Note",
          typ: n.typ || "",
          wert: n.wert,
          gewichtung: n.gewichtung,
          datum: n.datum || "",
          dispensiert: n.dispensiert,
        })),
      ),
    [faecher],
  );

  const gefiltert = useMemo(() => {
    let r = alle;
    if (fachFilter) r = r.filter((n) => n.fachId === fachFilter);
    if (semFilter) r = r.filter((n) => n.semesterId === semFilter);
    if (typFilter) r = r.filter((n) => (n.typ || "—") === typFilter);
    const richtung = sortRichtung === "asc" ? 1 : -1;
    return [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "fach") v = a.fachName.localeCompare(b.fachName);
      else if (sortFeld === "titel") v = a.titel.localeCompare(b.titel);
      else if (sortFeld === "typ") v = a.typ.localeCompare(b.typ);
      else if (sortFeld === "wert") v = a.wert - b.wert;
      else if (sortFeld === "gewichtung") v = a.gewichtung - b.gewichtung;
      else v = a.datum.localeCompare(b.datum);
      return v * richtung;
    });
  }, [alle, fachFilter, semFilter, typFilter, sortFeld, sortRichtung]);

  // Vorhandene Typ-Werte für den Filter (Notion-Select-Optionen dynamisch).
  const typOptionen = useMemo(() => [...new Set(alle.map((n) => n.typ || "—"))].sort(), [alle]);

  // Gewichteter Schnitt der aktuellen Auswahl (dispensierte zählen nicht).
  const schnitt = useMemo(() => {
    const aktiv = gefiltert.filter((n) => !n.dispensiert);
    const w = aktiv.reduce((s, n) => s + n.gewichtung, 0);
    if (!w) return null;
    return aktiv.reduce((s, n) => s + n.wert * n.gewichtung, 0) / w;
  }, [gefiltert]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "wert" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-noten.csv",
      ["Fach", "Titel", "Art", "Note", "Gewicht", "Datum", "Semester"],
      gefiltert.map((n) => [
        n.fachName, n.titel, n.typ, n.wert, n.gewichtung, n.datum,
        semester.find((s) => s.id === n.semesterId)?.name || "",
      ]),
    );
  };

  // Gruppierung nach Fach (Notion „Group by")
  const gruppen = useMemo(() => {
    if (!gruppiert) return null;
    const map = new Map<string, FlacheNote[]>();
    for (const n of gefiltert) {
      const arr = map.get(n.fachId) || [];
      arr.push(n);
      map.set(n.fachId, arr);
    }
    return [...map.entries()].map(([fachId, noten]) => {
      const aktiv = noten.filter((n) => !n.dispensiert);
      const w = aktiv.reduce((s, n) => s + n.gewichtung, 0);
      const sn = w ? aktiv.reduce((s, n) => s + n.wert * n.gewichtung, 0) / w : null;
      return { fachId, fachName: noten[0].fachName, fachColor: noten[0].fachColor, noten, schnitt: sn };
    });
  }, [gefiltert, gruppiert]);

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none" };

  const noteZelle = (n: FlacheNote) => (
    <span style={{ fontWeight: 700, color: gradeColor(n.wert), opacity: n.dispensiert ? 0.4 : 1 }}>
      {n.wert.toFixed(n.wert % 1 === 0 ? 0 : 2)}{n.dispensiert ? " (disp.)" : ""}
    </span>
  );
  const typBadge = (t: string) => t
    ? <span style={{ fontSize: 11, padding: "2px 7px", borderRadius: 999, border: "1px solid var(--border-c)", background: "rgba(201,167,106,0.12)", color: "var(--muted-c)", whiteSpace: "nowrap" }}>{t}</span>
    : <span style={{ opacity: 0.35 }}>—</span>;

  if (!alle.length) {
    return (
      <div className="panel" style={{ textAlign: "center", color: "var(--muted-c)", padding: "28px 0" }}>
        Noch keine Noten erfasst. Lege in „🏆 Noten" ein Fach an und trage Noten ein — sie erscheinen dann hier als Tabelle.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Filter-/Ansichts-Leiste (Notion-Datenbank-Kopf) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select value={fachFilter} onChange={(e) => setFachFilter(e.target.value)} aria-label="Nach Fach filtern" style={{ width: "auto" }}>
          <option value="">Alle Fächer</option>
          {faecher.map((f) => <option key={f.id} value={f.id}>{f.icon ? f.icon + " " : ""}{f.name}</option>)}
        </select>
        {semester.length > 1 && (
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} aria-label="Nach Semester filtern" style={{ width: "auto" }}>
            <option value="">Alle Semester</option>
            {semester.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
        {typOptionen.length > 1 && (
          <select value={typFilter} onChange={(e) => setTypFilter(e.target.value)} aria-label="Nach Art filtern" style={{ width: "auto" }}>
            <option value="">Alle Arten</option>
            {typOptionen.map((t) => <option key={t} value={t}>{t === "—" ? "(ohne Art)" : t}</option>)}
          </select>
        )}
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((g) => !g)} title="Nach Fach gruppieren">
          {gruppiert ? "▦ Gruppiert" : "▤ Gruppieren"}
        </button>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Note{gefiltert.length === 1 ? "" : "n"}
          {schnitt !== null && <> · Ø <strong style={{ color: gradeColor(schnitt) }}>{schnitt.toFixed(2)}</strong></>}
        </span>
        <button className="ghost" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>

      {/* Tabelle */}
      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
          {!gruppiert && (
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
                <th scope="col" style={kopfStil} onClick={() => sortieren("fach")}>Fach{pfeil("fach")}</th>
                <th scope="col" style={kopfStil} onClick={() => sortieren("titel")}>Titel{pfeil("titel")}</th>
                <th scope="col" style={kopfStil} onClick={() => sortieren("typ")}>Art{pfeil("typ")}</th>
                <th scope="col" style={{ ...kopfStil, textAlign: "right" }} onClick={() => sortieren("wert")}>Note{pfeil("wert")}</th>
                <th scope="col" style={{ ...kopfStil, textAlign: "right" }} onClick={() => sortieren("gewichtung")}>Gew.{pfeil("gewichtung")}</th>
                <th scope="col" style={kopfStil} onClick={() => sortieren("datum")}>Datum{pfeil("datum")}</th>
              </tr>
            </thead>
          )}
          <tbody>
            {gruppiert && gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.fachId}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={6} style={{ ...zelleStil, fontWeight: 700 }}>
                      <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: g.fachColor, marginRight: 8 }} />
                      {g.fachName} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.noten.length} Noten{g.schnitt !== null && <> · Ø <span style={{ color: gradeColor(g.schnitt), fontWeight: 700 }}>{g.schnitt.toFixed(2)}</span></>}</span>
                    </td>
                  </tr>
                  {g.noten.map((n) => (
                    <tr key={n.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                      <td style={{ ...zelleStil, paddingLeft: 26, color: "var(--muted-c)" }}>—</td>
                      <td style={zelleStil}>{n.titel}</td>
                      <td style={zelleStil}>{typBadge(n.typ)}</td>
                      <td style={{ ...zelleStil, textAlign: "right" }}>{noteZelle(n)}</td>
                      <td style={{ ...zelleStil, textAlign: "right", opacity: 0.7 }}>×{n.gewichtung}</td>
                      <td style={{ ...zelleStil, opacity: 0.7 }}>{n.datum ? fmtDate(n.datum) : "—"}</td>
                    </tr>
                  ))}
                </Fragment>
              ))
              : gefiltert.map((n) => (
                <tr key={n.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                  <td style={zelleStil}>
                    <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: n.fachColor, marginRight: 8 }} />
                    {n.fachName}
                  </td>
                  <td style={zelleStil}>{n.titel}</td>
                  <td style={zelleStil}>{typBadge(n.typ)}</td>
                  <td style={{ ...zelleStil, textAlign: "right" }}>{noteZelle(n)}</td>
                  <td style={{ ...zelleStil, textAlign: "right", opacity: 0.7 }}>×{n.gewichtung}</td>
                  <td style={{ ...zelleStil, opacity: 0.7 }}>{n.datum ? fmtDate(n.datum) : "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
