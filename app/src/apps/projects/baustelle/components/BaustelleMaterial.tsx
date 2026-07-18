import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { material, addMaterial, toggleMaterial, deleteMaterial } from "../services/BaustelleService";

/** 🧱 Material-Liste je Baustelle (500er #343): Menge/erledigt abhakbar —
 * was noch auf die Baustelle muss, immer dabei. */
export function BaustelleMaterial({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [baustelleId, setBaustelleId] = useState(db.baustellen[0]?.id || "");
  const [name, setName] = useState("");
  const [menge, setMenge] = useState("");

  const liste = material(db, baustelleId).sort((a, b) => Number(a.erledigt) - Number(b.erledigt));
  const offen = liste.filter((m) => !m.erledigt).length;

  function handleAdd() {
    if (!name.trim()) { showToast("Material-Name fehlt."); return; }
    update(addMaterial(baustelleId, name, menge));
    setName(""); setMenge("");
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="material-liste">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h3 style={{ margin: 0 }}>🧱 Material{offen > 0 ? ` (${offen} offen)` : ""}</h3>
        <select value={baustelleId} onChange={(e) => setBaustelleId(e.target.value)} style={{ width: "auto" }} aria-label="Baustelle wählen">
          {db.baustellen.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>
      {liste.length === 0 && (
        <p style={{ fontSize: 13 }}>Noch kein Material erfasst — unten den ersten Posten anlegen (z. B. „Kabel NYM 3×1.5 · 50 m").</p>
      )}
      {liste.map((m) => (
        <div key={m.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0", opacity: m.erledigt ? 0.5 : 1 }}>
          <input type="checkbox" checked={m.erledigt} onChange={() => update(toggleMaterial(m.id))} aria-label={`${m.name} erledigt`} />
          <span style={{ flex: 1, textDecoration: m.erledigt ? "line-through" : "none" }}>
            {m.name}{m.menge ? ` · ${m.menge}` : ""}
          </span>
          <button onClick={() => update(deleteMaterial(m.id))} aria-label="Material löschen" title="Material löschen">✕</button>
        </div>
      ))}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
        <input placeholder="Material (z. B. Kabel NYM)" aria-label="Material" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1, minWidth: 140 }}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
        <input placeholder="Menge (z. B. 50 m)" aria-label="Menge" value={menge} onChange={(e) => setMenge(e.target.value)} style={{ width: 110 }} />
        <button onClick={handleAdd} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
      </div>
    </div>
  );
}
