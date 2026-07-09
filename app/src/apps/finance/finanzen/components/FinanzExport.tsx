import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { iso } from "../../../../utils/date";
import { ladeCsvHerunter, ladeJsonHerunter } from "../../../../utils/portabel";
import { konten } from "../services/KontenService";

interface FinanzExportProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/** ⬇️ Finanz-Export: Buchungen als CSV (Vorzeichen-Konvention wie der
 * Vanilla-Export: Ausgaben negativ) oder kompletter Finanz-Stand als JSON.
 * Nutzt die EINE Download-Quelle utils/portabel. Keine Keys/Tresor-Daten. */
export function FinanzExport({ showToast }: FinanzExportProps) {
  const [db] = useDB();

  function csvExport() {
    const kontoName = new Map(konten(db).map((k) => [k.id, k.name]));
    const zeilen = [...db.finanzen.eintraege]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => [
        e.date,
        e.typ === "aus" ? -e.betrag : e.betrag,
        e.kat,
        e.note,
        e.kontoId ? kontoName.get(e.kontoId) ?? "" : "",
        e.quelle,
      ]);
    ladeCsvHerunter(`red-finanzen-${iso(new Date())}.csv`, ["Datum", "Betrag", "Kategorie", "Notiz", "Konto", "Quelle"], zeilen);
    showToast(`⬇️ ${zeilen.length} Buchungen als CSV exportiert.`);
  }

  function jsonExport() {
    ladeJsonHerunter(`red-finanzen-${iso(new Date())}.json`, {
      exportiert: iso(new Date()),
      finanzen: db.finanzen,
      finanzenExtra: db.finanzenExtra,
    });
    showToast("⬇️ Finanz-Stand als JSON exportiert.");
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          ⬇️ Export
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={csvExport} disabled={!db.finanzen.eintraege.length}>CSV (Buchungen)</button>
          <button onClick={jsonExport}>JSON (alles)</button>
        </div>
      </div>
    </div>
  );
}
