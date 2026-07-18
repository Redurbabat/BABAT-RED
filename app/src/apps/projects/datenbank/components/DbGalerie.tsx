import { DbZelle } from "./DbZelle";
import { zellText } from "../services/dbEngine";
import { labelStil } from "./dbStile";
import type { DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbGalerie — Notion-Galerie: jede Zeile als Karte mit Titel +
 * Eigenschafts-Liste. Teilt Sortier-/Filter-Pipeline mit den anderen Views.
 * ============================================================ */

export function DbGalerie<T>({
  zeilen, spalten, titelKey, idOf, onOeffnen,
}: {
  zeilen: T[];
  spalten: DbSpalte<T>[];
  titelKey: string;
  idOf: (row: T) => string;
  onOeffnen?: (row: T) => void;
}) {
  const titelSp = spalten.find((s) => s.key === titelKey) ?? spalten[0];
  const feldSp = spalten.filter((s) => s.key !== titelKey && s.tabelle !== false).slice(0, 5);

  if (!zeilen.length) {
    return <div className="wow-card" style={{ padding: 20, textAlign: "center", color: "var(--muted-c)" }} role="status">Keine Einträge für diese Auswahl.</div>;
  }

  return (
    <div className="wow-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }} data-e2e="db-galerie">
      {zeilen.map((row) => {
        const oeffnen = onOeffnen ? () => onOeffnen(row) : undefined;
        return (
          <div key={idOf(row)} className="wow-card"
            role={oeffnen ? "button" : undefined} tabIndex={oeffnen ? 0 : undefined}
            onClick={oeffnen} onKeyDown={oeffnen ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); oeffnen(); } } : undefined}
            style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8, cursor: oeffnen ? "pointer" : "default" }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{zellText(row, titelSp) || "(ohne Titel)"}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {feldSp.map((sp) => {
                if (!zellText(row, sp)) return null;
                return (
                  <div key={sp.key} style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                    <span style={labelStil}>{sp.label}</span>
                    <span style={{ fontSize: 12.5, textAlign: "right" }}><DbZelle row={row} sp={sp} /></span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
