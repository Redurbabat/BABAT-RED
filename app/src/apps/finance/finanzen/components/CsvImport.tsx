import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { fmtDate } from "../../../../utils/date";
import { parseCsv, importCsvZeilen, type CsvZeile } from "../services/FinanzenService";

export function CsvImport({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [vorschau, setVorschau] = useState<CsvZeile[]>([]);
  const [kat, setKat] = useState(db.finanzen.kategorien[0] ?? "Sonstiges");

  const verarbeite = (text: string) => {
    const rows = parseCsv(text);
    if (!rows.length) {
      showToast("Keine gültigen Zeilen gefunden (erwartet: Datum + Betrag pro Zeile).");
      return;
    }
    setVorschau(rows);
  };

  const dateiWaehlen = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => verarbeite(String(reader.result || ""));
    reader.readAsText(file);
  };

  const importieren = () => {
    update(importCsvZeilen(vorschau, kat));
    showToast(`✅ ${vorschau.length} Einträge importiert.`);
    setVorschau([]);
    setOffen(false);
  };

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          📥 CSV-Import
        </div>
        <button onClick={() => { setOffen(!offen); setVorschau([]); }}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            CSV-Datei mit Kontobewegungen wählen (eine Zeile = eine Buchung, mit Datum und Betrag;
            Trennzeichen ; oder , — negative Beträge werden als Ausgaben importiert).
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={(e) => dateiWaehlen(e.target.files?.[0])}
              style={{ maxWidth: 260 }}
            />
            <label style={{ fontSize: 12, color: "var(--muted-c)" }}>Kategorie:</label>
            <select value={kat} onChange={(e) => setKat(e.target.value)} style={{ width: "auto" }}>
              {(db.finanzen.kategorien || []).map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>

          {vorschau.length > 0 && (
            <div>
              <div style={{ fontSize: 12, color: "var(--muted-c)", margin: "8px 0" }}>
                Vorschau — {vorschau.length} Zeilen erkannt:
              </div>
              <div style={{ maxHeight: 220, overflowY: "auto", border: "1px solid var(--border-c)", borderRadius: 8 }}>
                <table>
                  <thead>
                    <tr><th>Datum</th><th>Typ</th><th>Betrag</th><th>Notiz</th></tr>
                  </thead>
                  <tbody>
                    {vorschau.slice(0, 50).map((z, i) => (
                      <tr key={i}>
                        <td>{fmtDate(z.date)}</td>
                        <td>{z.typ === "ein" ? "💰" : "💸"}</td>
                        <td style={{ color: z.typ === "ein" ? "#3fb950" : "#e5534b" }}>
                          {z.typ === "ein" ? "+" : "−"}{formatCHF(z.betrag)}
                        </td>
                        <td style={{ color: "var(--muted-c)", fontSize: 12 }}>{z.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={importieren} style={{ marginTop: 10, background: "var(--accent-c)", borderColor: "transparent", color: "#fff" }}>
                ＋ {vorschau.length} Einträge importieren
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
