import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { addRegel, deleteRegel, toggleRegel, getRegeln, type FinRegel } from "../services/KategorieEngine";

interface KategorieRegelnProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

/**
 * Verwaltung eigener Kategorisierungs-Regeln (vorher: Schema-Feld existierte,
 * aber keine UI konnte es befüllen — tote Daten). Regeln laufen NACH gelernten
 * Kategorien, VOR der eingebauten Händlererkennung (siehe KategorieEngine.ts).
 */
export function KategorieRegeln({ showToast }: KategorieRegelnProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [wert, setWert] = useState("");
  const [operator, setOperator] = useState<FinRegel["operator"]>("enthaelt");
  const [kategorie, setKategorie] = useState(db.finanzen.kategorien[0] ?? "Sonstiges");

  const regeln = getRegeln(db.finanzenExtra);

  function handleAdd() {
    if (!wert.trim()) {
      showToast("Bitte einen Text zum Erkennen eingeben (z. B. Migros).");
      return;
    }
    update(addRegel({ wert: wert.trim(), operator, kategorie, aktiv: true }));
    setWert("");
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          🏷 Eigene Kategorie-Regeln
        </div>
        <button onClick={() => setOffen(!offen)} aria-expanded={offen}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 8 }}>
            Eigene Regeln haben Vorrang vor der eingebauten Händlererkennung — z. B.
            "enthält 'Coop City' → Kleidung" statt der Standard-Zuordnung Lebensmittel.
            Gelten für manuelle Erfassung UND CSV-Import.
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
            <select value={operator} onChange={(e) => setOperator(e.target.value as FinRegel["operator"])} style={{ width: "auto" }} aria-label="Operator">
              <option value="enthaelt">enthält</option>
              <option value="beginnt">beginnt mit</option>
            </select>
            <input
              placeholder="Text (z. B. Migros)"
              aria-label="Text"
              value={wert}
              onChange={(e) => setWert(e.target.value)}
              style={{ maxWidth: 180 }}
            />
            <span style={{ fontSize: 12, color: "var(--muted-c)" }}>→</span>
            <select value={kategorie} onChange={(e) => setKategorie(e.target.value)} style={{ width: "auto" }} aria-label="Zielkategorie">
              {(db.finanzen.kategorien || []).map((k) => <option key={k}>{k}</option>)}
            </select>
            <button onClick={handleAdd}>＋ Regel</button>
          </div>

          {regeln.length === 0 ? (
            <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Noch keine eigenen Regeln.</div>
          ) : (
            <div>
              {regeln.map((r) => (
                <div key={r.id} style={{ display: "flex", gap: 10, padding: "6px 0", alignItems: "center", opacity: r.aktiv ? 1 : 0.5 }}>
                  <div style={{ flex: 1, fontSize: 13 }}>
                    {r.operator === "enthaelt" ? "enthält" : "beginnt mit"} <strong>„{r.wert}"</strong> → {r.kategorie}
                  </div>
                  <button onClick={() => update(toggleRegel(r.id))} aria-label={r.aktiv ? "Pausieren" : "Aktivieren"} title={r.aktiv ? "Pausieren" : "Aktivieren"}>{r.aktiv ? "⏸" : "▶"}</button>
                  <button onClick={() => update(deleteRegel(r.id))} aria-label="Löschen" title="Löschen">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
