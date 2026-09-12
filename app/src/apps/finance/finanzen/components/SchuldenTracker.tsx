import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { fmtDate } from "../../../../utils/date";
import { addSchuld, deleteSchuld, markiereBezahlt, computeSchuldenTotals } from "../services/SchuldenService";

interface SchuldenTrackerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function SchuldenTracker({ showToast }: SchuldenTrackerProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [betrag, setBetrag] = useState("");
  const [typ, setTyp] = useState<"ich" | "mir">("ich");
  const [zeigeBezahlt, setZeigeBezahlt] = useState(false);

  const alle = db.finanzenExtra.schulden || [];
  const offen = alle.filter((x) => !x.bezahlt);
  const bezahlt = alle.filter((x) => x.bezahlt);
  const { ichSchulde, mirGeschuldet } = computeSchuldenTotals(alle);

  function handleAdd() {
    const b = parseFloat(betrag);
    if (!name || !b) {
      showToast("Bitte Name und Betrag eingeben.");
      return;
    }
    update(addSchuld(name, b, typ));
    setName("");
    setBetrag("");
  }

  function handleBezahlt(id: string) {
    if (!window.confirm("Als bezahlt markieren? Bleibt in der Historie sichtbar.")) return;
    update(markiereBezahlt(id));
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag endgültig löschen?")) return;
    update(deleteSchuld(id));
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>💸 Schulden-Tracker</h2>
      <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 800, color: "var(--red-ink-schlecht)" }}>-{formatCHF(ichSchulde)}</div>
          <div>Ich schulde</div>
        </div>
        <div>
          <div style={{ fontWeight: 800, color: "var(--red-ink-gut)" }}>+{formatCHF(mirGeschuldet)}</div>
          <div>Mir geschuldet</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input
          placeholder="Person"
          aria-label="Person"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Betrag CHF"
          aria-label="Betrag"
          value={betrag}
          onChange={(e) => setBetrag(e.target.value)}
        />
        <select value={typ} onChange={(e) => setTyp(e.target.value as "ich" | "mir")} aria-label="Schuldrichtung">
          <option value="ich">Ich schulde</option>
          <option value="mir">Mir geschuldet</option>
        </select>
        <button onClick={handleAdd} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
      </div>
      {offen.length === 0 && bezahlt.length === 0 && (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>📭 Keine Einträge.</div>
      )}
      {offen.map((x) => (
        <div
          key={x.id}
          style={{ display: "flex", gap: 10, padding: 8, alignItems: "center" }}
        >
          <div style={{ flex: 1 }}>
            <strong>{x.name}</strong>{" "}
            <span style={{ color: x.typ === "mir" ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
              {x.typ === "mir" ? "+" : "-"}
              {formatCHF(x.betrag)}
            </span>
          </div>
          <button onClick={() => handleBezahlt(x.id)} title="Als bezahlt markieren">✓ bezahlt</button>
          <button onClick={() => handleDelete(x.id)} title="Endgültig löschen" aria-label="Endgültig löschen">✕</button>
        </div>
      ))}

      {bezahlt.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <button onClick={() => setZeigeBezahlt(!zeigeBezahlt)} aria-expanded={zeigeBezahlt} style={{ fontSize: 12, color: "var(--muted-c)" }}>
            {zeigeBezahlt ? "▾" : "▸"} {bezahlt.length} bezahlt
          </button>
          {zeigeBezahlt && bezahlt.map((x) => (
            <div
              key={x.id}
              style={{ display: "flex", gap: 10, padding: 8, alignItems: "center", opacity: 0.55 }}
            >
              <div style={{ flex: 1, textDecoration: "line-through" }}>
                <strong>{x.name}</strong>{" "}
                <span>{formatCHF(x.betrag)}</span>
                {x.bezahltAm && <span style={{ fontSize: 11, marginLeft: 6 }}>· bezahlt am {fmtDate(x.bezahltAm)}</span>}
              </div>
              <button onClick={() => handleDelete(x.id)} title="Endgültig löschen" aria-label="Endgültig löschen">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
