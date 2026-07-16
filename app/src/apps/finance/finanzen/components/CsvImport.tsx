import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { fmtDate } from "../../../../utils/date";
import { parseCsv, bewerteVorschau, importCsvZeilen, type CsvVorschauZeile } from "../services/FinanzenService";
import { parseBankCsv, type BankFormat } from "../services/BankFormate";

export function CsvImport({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [vorschau, setVorschau] = useState<CsvVorschauZeile[]>([]);
  const [kat, setKat] = useState(db.finanzen.kategorien[0] ?? "Sonstiges");
  const [duplikateUebernehmen, setDuplikateUebernehmen] = useState(false);
  const [erkanntesFormat, setErkanntesFormat] = useState<BankFormat | null>(null);

  const duplikate = vorschau.filter((z) => z.duplikat).length;
  const werdenImportiert = duplikateUebernehmen ? vorschau.length : vorschau.length - duplikate;

  const verarbeite = (text: string) => {
    const bank = parseBankCsv(text);
    const rows = bank ? bank.zeilen : parseCsv(text);
    setErkanntesFormat(bank?.format ?? null);
    if (!rows.length) {
      showToast("Keine gültigen Zeilen gefunden (erwartet: Datum + Betrag pro Zeile).");
      return;
    }
    setVorschau(bewerteVorschau(rows, db));
  };

  const dateiWaehlen = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => verarbeite(String(reader.result || ""));
    reader.readAsText(file);
  };

  const importieren = () => {
    update(importCsvZeilen(vorschau, kat, duplikateUebernehmen));
    showToast(
      duplikate && !duplikateUebernehmen
        ? `✅ ${werdenImportiert} Einträge importiert, ${duplikate} Duplikate übersprungen.`
        : `✅ ${werdenImportiert} Einträge importiert.`
    );
    setVorschau([]);
    setDuplikateUebernehmen(false);
    setOffen(false);
  };

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          📥 CSV-Import
        </div>
        <button onClick={() => { setOffen(!offen); setVorschau([]); }} aria-expanded={offen}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            CSV-Datei mit Kontobewegungen wählen (eine Zeile = eine Buchung, mit Datum und Betrag;
            Trennzeichen ; oder , — negative Beträge werden als Ausgaben importiert). Jede Zeile
            wird automatisch kategorisiert (gelernte Kategorien → eigene Regeln → Schweizer
            Händler-Erkennung); erkennt RED nichts, greift die Kategorie unten als Fallback.
            Schon vorhandene Buchungen (gleiches Datum/Betrag/Notiz-Anfang) werden als
            Duplikat markiert und beim Import standardmäßig übersprungen.
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={(e) => dateiWaehlen(e.target.files?.[0])}
              style={{ maxWidth: 260 }}
            />
            <label style={{ fontSize: 12, color: "var(--muted-c)" }}>Fallback-Kategorie:</label>
            <select value={kat} onChange={(e) => setKat(e.target.value)} style={{ width: "auto" }} aria-label="Fallback-Kategorie">
              {(db.finanzen.kategorien || []).map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>

          {vorschau.length > 0 && (
            <div>
              <div style={{ fontSize: 12, color: "var(--muted-c)", margin: "8px 0", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <span>
                  Vorschau — {vorschau.length} Zeilen erkannt
                  {erkanntesFormat && <> · <span style={{ color: "var(--accent-c)" }}>🏦 {erkanntesFormat}-Format</span></>}
                  {duplikate > 0 && <> · <span style={{ color: "#e5534b" }}>{duplikate} Duplikat{duplikate === 1 ? "" : "e"}</span></>}
                </span>
                {duplikate > 0 && (
                  <label style={{ display: "flex", gap: 4, alignItems: "center", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={duplikateUebernehmen}
                      onChange={(e) => setDuplikateUebernehmen(e.target.checked)}
                    />
                    Duplikate trotzdem importieren
                  </label>
                )}
              </div>
              <div style={{ maxHeight: 260, overflowY: "auto", border: "1px solid var(--border-c)", borderRadius: 8 }}>
                <table>
                  <thead>
                    <tr><th scope="col">Datum</th><th scope="col">Typ</th><th scope="col">Betrag</th><th scope="col">Notiz</th><th scope="col">Kategorie</th></tr>
                  </thead>
                  <tbody>
                    {vorschau.slice(0, 200).map((z, i) => (
                      <tr key={i} style={{ opacity: z.duplikat && !duplikateUebernehmen ? 0.45 : 1 }}>
                        <td>{fmtDate(z.date)}</td>
                        <td>{z.typ === "ein" ? "💰" : "💸"}</td>
                        <td style={{ color: z.typ === "ein" ? "#3fb950" : "#e5534b" }}>
                          {z.typ === "ein" ? "+" : "−"}{formatCHF(z.betrag)}
                        </td>
                        <td style={{ color: "var(--muted-c)", fontSize: 12 }}>
                          {z.note}
                          {z.duplikat && <span style={{ marginLeft: 6, fontSize: 11, color: "#e5534b" }}>⚠ Duplikat</span>}
                        </td>
                        <td style={{ fontSize: 12 }}>{z.vorschlagKat || <em style={{ color: "var(--muted-c)" }}>{kat} (Fallback)</em>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={importieren} style={{ marginTop: 10, background: "var(--accent-c)", borderColor: "transparent", color: "#fff" }}>
                ＋ {werdenImportiert} Einträge importieren
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
