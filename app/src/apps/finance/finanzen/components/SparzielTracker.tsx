import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { addSparziel, addToSparziel, deleteSparziel } from "../services/SparzielService";

interface SparzielTrackerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function SparzielTracker({ showToast }: SparzielTrackerProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ziel, setZiel] = useState("");

  const sparZiele = db.finanzenExtra.sparZiele || [];

  function handleAdd() {
    const z = parseFloat(ziel);
    if (!name || !z) {
      showToast("Bitte Name und Ziel eingeben.");
      return;
    }
    update(addSparziel(name, z));
    setName("");
    setZiel("");
  }

  function handleAddBetrag(id: string, current: number, vorschlag: number) {
    const input = window.prompt(
      `Wie viel CHF einzahlen? (aktuell: ${current.toFixed(2)} CHF)`,
      String(vorschlag),
    );
    const add = parseFloat(input || "0");
    if (!add) return;
    update(addToSparziel(id, add));
  }

  function handleDelete(id: string, geschafft: boolean) {
    if (!window.confirm(geschafft ? "Sparziel als abgeschlossen entfernen?" : "Sparziel löschen?")) return;
    update(deleteSparziel(id));
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>🎯 Sparziele</h2>
      {sparZiele.map((z) => {
        const pct = Math.min(100, Math.round((z.aktuell / z.ziel) * 100));
        const geschafft = z.aktuell >= z.ziel;
        return (
          <div key={z.id} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{z.name}</strong>
              <span>
                {formatCHF(z.aktuell)} / {formatCHF(z.ziel)}
                {geschafft && <span style={{ marginLeft: 6, color: "#22c55e" }}>🎉 Ziel erreicht</span>}
              </span>
            </div>
            <div style={{ background: "#e5e4e7", borderRadius: 99, height: 8 }}>
              <div
                style={{
                  background: pct >= 100 ? "#22c55e" : "#962fbf",
                  width: `${pct}%`,
                  height: 8,
                  borderRadius: 99,
                }}
              />
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {!geschafft && (
                <>
                  <button onClick={() => handleAddBetrag(z.id, z.aktuell, 10)}>+10</button>
                  <button onClick={() => handleAddBetrag(z.id, z.aktuell, 50)}>+50</button>
                </>
              )}
              <button onClick={() => handleDelete(z.id, geschafft)}>{geschafft ? "✓ abschließen" : "✕"}</button>
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          placeholder="z.B. Urlaub, iPhone…"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="number"
          placeholder="CHF Ziel"
          value={ziel}
          onChange={(e) => setZiel(e.target.value)}
        />
        <button onClick={handleAdd}>＋</button>
      </div>
    </div>
  );
}
