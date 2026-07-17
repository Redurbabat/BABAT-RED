import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import { DbAnsicht } from "./components/DbAnsicht";
import type { DbSammlung } from "./services/dbTypes";

/* ============================================================
 * 🗃 SammlungAnsicht — verdrahtet EINE Sammlung mit dem Store und rendert
 * die volle Notion-Datenbank. Von RED Datenbank (Hub) UND den Modul-
 * Renovierungen (Business, Gewohnheiten …) geteilt — eine Verdrahtung,
 * keine Duplikate. .slice() erzwingt neue Zeilen-Referenzen je db-Änderung
 * (Store mutiert Arrays in-place — RED-500-Lehre).
 * ============================================================ */

export function SammlungAnsicht({ sammlung, showToast, onModul }: {
  sammlung: DbSammlung<Record<string, unknown>>;
  showToast: (m: string) => void;
  onModul?: () => void;
}) {
  const [db, update] = useDB();
  const rows = useMemo(() => sammlung.rows(db).slice(), [db, sammlung]);

  return (
    <DbAnsicht
      sammlungId={sammlung.id}
      rows={rows}
      spalten={sammlung.spalten}
      idOf={(row) => String(row[sammlung.idKey])}
      titelKey={sammlung.titelKey}
      statusKey={sammlung.statusKey}
      datumKey={sammlung.datumKey}
      csvName={`red-${sammlung.id}.csv`}
      leerHinweis={sammlung.hinweis}
      onNeu={sammlung.neu ? (t) => { update(sammlung.neu!(t)); showToast(`${sammlung.label}: angelegt`); } : undefined}
      onPatch={sammlung.patch ? (id, patch) => update(sammlung.patch!(id, patch)) : undefined}
      onLoeschen={sammlung.loeschen ? (id) => { update(sammlung.loeschen!(id)); showToast("Gelöscht"); } : undefined}
      onModul={onModul}
      modulLabel={`${sammlung.label} im Modul`}
    />
  );
}
