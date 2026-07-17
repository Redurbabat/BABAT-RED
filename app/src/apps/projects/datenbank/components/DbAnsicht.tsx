import { useMemo, useState } from "react";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import { csvKopf, csvZeilen, datumSpalten, gruppiere, statusSpalten, wendeAn } from "../services/dbEngine";
import { useAnsicht } from "../services/useAnsicht";
import type { DbAnsichtTyp, DbSpalte } from "../services/dbTypes";
import { DbWerkzeugleiste } from "./DbWerkzeugleiste";
import { DbTabelle } from "./DbTabelle";
import { DbBoard } from "./DbBoard";
import { DbGalerie } from "./DbGalerie";
import { DbKalender } from "./DbKalender";
import { DbEditModal } from "./DbEditModal";

/* ============================================================
 * 🗃 DbAnsicht — DIE Notion-Datenbank über beliebige Zeilen. Verbindet
 * persistierten Zustand (useAnsicht), reine Engine (Filter/Sort/Group) und
 * die vier Ansichten + Schnell-Editor. Modul-agnostisch: erhält Zeilen +
 * Spalten + Callbacks, ruft NIE selbst die DB (jedes Modul reicht seine
 * Mutatoren durch). Leer-/Ergebnis-Zustände sind Pflicht-Design (REGEL 36).
 * ============================================================ */

export function DbAnsicht<T>({
  sammlungId, rows, spalten, idOf, titelKey, statusKey, datumKey, csvName,
  onNeu, onPatch, onLoeschen, onModul, modulLabel, leerHinweis,
}: {
  sammlungId: string;
  rows: T[];
  spalten: DbSpalte<T>[];
  idOf: (row: T) => string;
  titelKey: string;
  statusKey?: string;
  datumKey?: string;
  csvName?: string;
  onNeu?: (titel: string) => void;
  onPatch?: (id: string, patch: Record<string, unknown>) => void;
  onLoeschen?: (id: string) => void;
  onModul?: () => void;
  modulLabel?: string;
  leerHinweis?: string;
}) {
  const hatStatus = statusSpalten(spalten).length > 0;
  const hatDatum = datumSpalten(spalten).length > 0;
  const ansichten = useMemo<DbAnsichtTyp[]>(() => {
    const list: DbAnsichtTyp[] = ["tabelle"];
    if (hatStatus) list.push("board");
    list.push("galerie");
    if (hatDatum) list.push("kalender");
    return list;
  }, [hatStatus, hatDatum]);

  const [state, setzen, zuruecksetzen] = useAnsicht(sammlungId, {
    boardSpalte: statusKey ?? statusSpalten(spalten)[0]?.key ?? "",
    datumSpalte: datumKey ?? datumSpalten(spalten)[0]?.key ?? "",
  });
  const [editRow, setEditRow] = useState<T | null>(null);

  // Ansichtstyp gegen verfügbare Ansichten absichern (Persistenz kann veralten).
  const typ: DbAnsichtTyp = ansichten.includes(state.typ) ? state.typ : "tabelle";
  const boardSpalte = statusSpalten(spalten).find((s) => s.key === state.boardSpalte) ?? statusSpalten(spalten)[0];
  const datumSpalte = datumSpalten(spalten).find((s) => s.key === state.datumSpalte) ?? datumSpalten(spalten)[0];

  const gefiltert = useMemo(() => wendeAn(rows, spalten, state), [rows, spalten, state]);
  const gruppen = useMemo(
    () => (typ === "tabelle" && state.gruppe ? gruppiere(gefiltert, spalten.find((s) => s.key === state.gruppe)) : null),
    [typ, state.gruppe, gefiltert, spalten],
  );

  const exportCsv = () => ladeCsvHerunter(csvName ?? `${sammlungId}.csv`, csvKopf(spalten), csvZeilen(gefiltert, spalten));

  const oeffnen = onPatch || onModul ? (row: T) => setEditRow(row) : undefined;
  const toggeln = onPatch
    ? (row: T, sp: DbSpalte<T>) => { if (sp.editKey) onPatch(idOf(row), { [sp.editKey]: !(row as Record<string, unknown>)[sp.editKey] }); }
    : undefined;
  const bewegen = onPatch && boardSpalte?.editKey
    ? (row: T, wert: string) => onPatch(idOf(row), { [boardSpalte.editKey!]: wert })
    : undefined;

  // Leerzustand: gar keine Daten vorhanden (nicht nur Filter leer).
  if (rows.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {onNeu && (
          <DbWerkzeugleiste alleRows={rows} spalten={spalten} state={state} setzen={setzen} zuruecksetzen={zuruecksetzen}
            anzahl={0} ansichten={ansichten} onCsv={exportCsv} onNeu={onNeu} />
        )}
        <div className="wow-card" style={{ padding: 24, textAlign: "center", color: "var(--muted-c)" }} role="status">
          {leerHinweis ?? "Noch keine Einträge — leg oben den ersten an."}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-e2e="db-ansicht">
      <DbWerkzeugleiste alleRows={rows} spalten={spalten} state={state} setzen={setzen} zuruecksetzen={zuruecksetzen}
        anzahl={gefiltert.length} ansichten={ansichten} onCsv={exportCsv} onNeu={onNeu} />

      {typ === "tabelle" && (
        <DbTabelle zeilen={gefiltert} gruppen={gruppen} spalten={spalten} state={state} setzen={setzen}
          idOf={idOf} onOeffnen={oeffnen} onToggle={toggeln} />
      )}
      {typ === "board" && boardSpalte && (
        <>
          {statusSpalten(spalten).length > 1 && (
            <label style={{ fontSize: 12, color: "var(--muted-c)", display: "inline-flex", gap: 6, alignItems: "center" }}>
              Board nach
              <select value={boardSpalte.key} onChange={(e) => setzen({ boardSpalte: e.target.value })} style={{ width: "auto" }} aria-label="Board-Achse wählen">
                {statusSpalten(spalten).map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
          )}
          <DbBoard zeilen={gefiltert} spalten={spalten} boardSpalte={boardSpalte} titelKey={titelKey}
            idOf={idOf} onOeffnen={oeffnen} onMove={bewegen} />
        </>
      )}
      {typ === "galerie" && (
        <DbGalerie zeilen={gefiltert} spalten={spalten} titelKey={titelKey} idOf={idOf} onOeffnen={oeffnen} />
      )}
      {typ === "kalender" && datumSpalte && (
        <>
          {datumSpalten(spalten).length > 1 && (
            <label style={{ fontSize: 12, color: "var(--muted-c)", display: "inline-flex", gap: 6, alignItems: "center" }}>
              Kalender nach
              <select value={datumSpalte.key} onChange={(e) => setzen({ datumSpalte: e.target.value })} style={{ width: "auto" }} aria-label="Kalender-Achse wählen">
                {datumSpalten(spalten).map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
          )}
          <DbKalender zeilen={gefiltert} spalten={spalten} datumSpalte={datumSpalte} titelKey={titelKey} idOf={idOf} onOeffnen={oeffnen} />
        </>
      )}

      {editRow && (
        <DbEditModal row={editRow} spalten={spalten} titelKey={titelKey}
          onSpeichern={(patch) => onPatch?.(idOf(editRow), patch)}
          onLoeschen={onLoeschen ? () => onLoeschen(idOf(editRow)) : undefined}
          onModul={onModul} modulLabel={modulLabel}
          onSchliessen={() => setEditRow(null)} />
      )}
    </div>
  );
}
