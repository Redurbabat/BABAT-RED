import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { addSchuld, deleteSchuld, computeSchuldenTotals } from "../services/SchuldenService";

interface SchuldenTrackerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function SchuldenTracker({ showToast }: SchuldenTrackerProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [betrag, setBetrag] = useState("");
  const [typ, setTyp] = useState<"ich" | "mir">("ich");

  const schulden = db.finanzenExtra.schulden || [];
  const { ichSchulde, mirGeschuldet } = computeSchuldenTotals(schulden);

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

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag wirklich löschen?")) return;
    update(deleteSchuld(id));
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>💸 Schulden-Tracker</h2>
      <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 800, color: "#ef4444" }}>-{formatCHF(ichSchulde)}</div>
          <div>Ich schulde</div>
        </div>
        <div>
          <div style={{ fontWeight: 800, color: "#22c55e" }}>+{formatCHF(mirGeschuldet)}</div>
          <div>Mir geschuldet</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input
          placeholder="Person"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Betrag CHF"
          value={betrag}
          onChange={(e) => setBetrag(e.target.value)}
        />
        <select value={typ} onChange={(e) => setTyp(e.target.value as "ich" | "mir")}>
          <option value="ich">Ich schulde</option>
          <option value="mir">Mir geschuldet</option>
        </select>
        <button onClick={handleAdd}>＋</button>
      </div>
      {schulden.map((x) => (
        <div
          key={x.id}
          style={{ display: "flex", gap: 10, padding: 8, alignItems: "center" }}
        >
          <div style={{ flex: 1 }}>
            <strong>{x.name}</strong>{" "}
            <span style={{ color: x.typ === "mir" ? "#22c55e" : "#ef4444" }}>
              {x.typ === "mir" ? "+" : "-"}
              {formatCHF(x.betrag)}
            </span>
          </div>
          <button onClick={() => handleDelete(x.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}
