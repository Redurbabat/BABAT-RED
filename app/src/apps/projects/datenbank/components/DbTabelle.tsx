import { Fragment } from "react";
import { DbZelle } from "./DbZelle";
import { kopfStil, zelleStil } from "./dbStile";
import { DB_GOLD, type DbAnsichtState, type DbGruppe, type DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbTabelle — generische Notion-Datenbank-Tabelle: sortierbare
 * Spaltenköpfe, optionale Gruppierung, klickbare Zeilen zum Öffnen.
 * Generalisiert die 4× kopierte Tabellen-UI (ZieleTabelle als Vorlage).
 * ============================================================ */

export function DbTabelle<T>({
  zeilen, gruppen, spalten, state, setzen, idOf, onOeffnen, onToggle,
}: {
  zeilen: T[];
  gruppen: DbGruppe<T>[] | null;
  spalten: DbSpalte<T>[];
  state: DbAnsichtState;
  setzen: (patch: Partial<DbAnsichtState>) => void;
  idOf: (row: T) => string;
  onOeffnen?: (row: T) => void;
  onToggle?: (row: T, sp: DbSpalte<T>) => void;
}) {
  const cols = spalten.filter((s) => s.tabelle !== false);

  const sortieren = (key: string) => {
    if (state.sort?.spalte === key) {
      setzen({ sort: { spalte: key, richtung: state.sort.richtung === "asc" ? "desc" : "asc" } });
    } else {
      setzen({ sort: { spalte: key, richtung: "asc" } });
    }
  };
  const pfeil = (key: string) => (state.sort?.spalte === key ? (state.sort.richtung === "asc" ? " ▲" : " ▼") : "");

  const zelle = (row: T, sp: DbSpalte<T>) => (
    <td key={sp.key} style={{ ...zelleStil, textAlign: sp.align ?? "left" }}>
      <DbZelle row={row} sp={sp} onToggle={onToggle && sp.typ === "checkbox" ? () => onToggle(row, sp) : undefined} />
    </td>
  );

  const datenZeile = (row: T) => (
    <tr key={idOf(row)}
      onClick={onOeffnen ? () => onOeffnen(row) : undefined}
      role={onOeffnen ? "button" : undefined}
      tabIndex={onOeffnen ? 0 : undefined}
      onKeyDown={onOeffnen ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOeffnen(row); } } : undefined}
      style={{ borderBottom: "1px solid var(--border-c)", cursor: onOeffnen ? "pointer" : undefined }}>
      {cols.map((sp, i) => (i === 0 ? <td key={sp.key} style={{ ...zelleStil, fontWeight: 600, textAlign: sp.align ?? "left" }}><DbZelle row={row} sp={sp} /></td> : zelle(row, sp)))}
    </tr>
  );

  return (
    <div className="panel" style={{ padding: 0, overflowX: "auto" }} data-e2e="db-tabelle">
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: Math.max(480, cols.length * 120) }}>
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
            {cols.map((sp) => (
              <th key={sp.key} scope="col" style={{ ...kopfStil, textAlign: sp.align ?? "left" }} onClick={() => sortieren(sp.key)}
                aria-sort={state.sort?.spalte === sp.key ? (state.sort.richtung === "asc" ? "ascending" : "descending") : "none"}>
                {sp.label}{pfeil(sp.key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gruppen
            ? gruppen.map((g) => (
              <Fragment key={g.key}>
                <tr style={{ background: "rgba(201,167,106,0.06)" }}>
                  <td colSpan={cols.length} style={{ ...zelleStil, fontWeight: 700 }}>
                    <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: g.farbe ?? DB_GOLD, marginRight: 8 }} />
                    {g.label} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.zeilen.length}</span>
                  </td>
                </tr>
                {g.zeilen.map(datenZeile)}
              </Fragment>
            ))
            : zeilen.map(datenZeile)}
          {zeilen.length === 0 && (
            <tr>
              <td colSpan={cols.length} style={{ ...zelleStil, textAlign: "center", color: "var(--muted-c)", padding: "20px 0" }} role="status">
                Keine Einträge für diese Auswahl.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
