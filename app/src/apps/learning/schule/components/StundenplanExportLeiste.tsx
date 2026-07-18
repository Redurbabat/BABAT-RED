import { useDB } from "../../../../hooks/useDB";
import { ladeCsvHerunter, ladeIcsHerunter } from "../../../../utils/portabel";
import { WOCHENTAGE } from "../services/StundenplanHelfer";
import { montagIso, stundenplanCsvDaten, stundenplanWochenTermine } from "../services/StundenplanExport";

/* ============================================================
 * 📤 Stundenplan-Export-Leiste — schließt die Export-Lücke des
 * Stundenplans (Hausaufgaben/To-Do/Prüfungen konnten das schon).
 * CSV der Woche + Kalenderdatei (.ics) dieser Woche. Reine Logik
 * liegt in StundenplanExport.ts (getestet). Gold-Graphit-Palette.
 * ============================================================ */
export function StundenplanExportLeiste() {
  const [db] = useDB();
  const plan = db.stundenplan;
  if (plan.length === 0) return null; // Leerzustand: ohne Lektionen kein Export

  const exportCsv = () => {
    const { kopf, zeilen } = stundenplanCsvDaten(plan, WOCHENTAGE);
    ladeCsvHerunter("red-stundenplan.csv", kopf, zeilen);
  };

  const exportIcs = () =>
    ladeIcsHerunter("stundenplan.ics", stundenplanWochenTermine(plan, montagIso(new Date())));

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <span style={{ fontSize: 12, color: "var(--muted-c)" }}>Export:</span>
      <button className="ghost" onClick={exportCsv} title="Ganzen Stundenplan als CSV exportieren" aria-label="Stundenplan als CSV exportieren">
        ⬇️ CSV
      </button>
      <button className="ghost" onClick={exportIcs} title="Diese Woche als Kalenderdatei (.ics) exportieren" aria-label="Stundenplan dieser Woche als ICS-Kalender exportieren">
        📅 .ics
      </button>
    </div>
  );
}
