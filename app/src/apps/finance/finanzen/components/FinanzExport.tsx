import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { iso } from "../../../../utils/date";
import { ladeCsvHerunter, ladeJsonHerunter } from "../../../../utils/portabel";
import { konten } from "../services/KontenService";
import { verfuegbareJahre } from "../services/FinanzStatistikService";

interface FinanzExportProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/** ⬇️ Finanz-Export: Buchungen als CSV (Vorzeichen-Konvention wie der
 * Vanilla-Export: Ausgaben negativ) oder kompletter Finanz-Stand als JSON.
 * Nutzt die EINE Download-Quelle utils/portabel. Keine Keys/Tresor-Daten. */
export function FinanzExport({ showToast }: FinanzExportProps) {
  const [db] = useDB();
  const jahre = verfuegbareJahre(db.finanzen.eintraege);
  const [steuerJahr, setSteuerJahr] = useState(jahre[0] ?? new Date().getFullYear());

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

  /** Steuer-Export (500er #265): Jahres-CSV, nach Kategorie gruppiert —
   * je Kategorie Typ, Summe und Anzahl, Umbuchungen ausgenommen. */
  function steuerExport() {
    const proKat = new Map<string, { typ: "ein" | "aus"; summe: number; anzahl: number }>();
    for (const e of db.finanzen.eintraege) {
      if (!e.date?.startsWith(String(steuerJahr)) || e.quelle === "umbuchung") continue;
      const key = `${e.typ}~${e.kat || "Sonstiges"}`;
      const g = proKat.get(key) ?? { typ: e.typ, summe: 0, anzahl: 0 };
      g.summe += e.betrag;
      g.anzahl++;
      proKat.set(key, g);
    }
    const zeilen = [...proKat.entries()]
      .map(([key, g]) => ({ kat: key.split("~")[1], ...g }))
      .sort((a, b) => (a.typ === b.typ ? b.summe - a.summe : a.typ === "ein" ? -1 : 1))
      .map((z) => [String(steuerJahr), z.typ === "ein" ? "Einnahme" : "Ausgabe", z.kat, z.summe.toFixed(2), z.anzahl]);
    if (!zeilen.length) { showToast(`Keine Buchungen im Jahr ${steuerJahr}.`); return; }
    ladeCsvHerunter(`red-steuer-${steuerJahr}.csv`, ["Jahr", "Typ", "Kategorie", "Summe CHF", "Anzahl Buchungen"], zeilen);
    showToast(`⬇️ Steuer-CSV ${steuerJahr}: ${zeilen.length} Kategorien exportiert.`);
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
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={csvExport} disabled={!db.finanzen.eintraege.length}>CSV (Buchungen)</button>
          <button onClick={jsonExport}>JSON (alles)</button>
          {jahre.length > 0 && (
            <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
              <button onClick={steuerExport} title="Jahres-Summen je Kategorie — als Beilage für die Steuererklärung">🧾 Steuer-CSV</button>
              <select value={steuerJahr} onChange={(e) => setSteuerJahr(parseInt(e.target.value, 10))} style={{ width: "auto" }} aria-label="Steuer-Jahr">
                {jahre.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
