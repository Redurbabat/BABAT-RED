import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import { formatCHF } from "../../../../utils/format";
import { addSparziel, addToSparziel, deleteSparziel, setzeSparplan, sparplanFaellig, monateBisZiel, prognoseLabel } from "../services/SparzielService";

interface SparzielTrackerProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

export function SparzielTracker({ showToast }: SparzielTrackerProps) {
  const [db, update] = useDB();
  const [name, setName] = useState("");
  const [ziel, setZiel] = useState("");
  const [monatlich, setMonatlich] = useState("");
  const [emoji, setEmoji] = useState("");

  const sparZiele = db.finanzenExtra.sparZiele || [];

  function handleAdd() {
    const z = parseFloat(ziel);
    if (!name || !z) {
      showToast("Bitte Name und Ziel eingeben.");
      return;
    }
    update(addSparziel(name, z, parseFloat(monatlich) || undefined, emoji));
    setName("");
    setZiel("");
    setMonatlich("");
    setEmoji("");
  }

  function handleAddBetrag(id: string, current: number, vorschlag: number) {
    const input = window.prompt(
      `Wie viel CHF einzahlen? (aktuell: ${formatCHF(current)})`,
      String(vorschlag),
    );
    const add = parseFloat(input || "0");
    if (!add) return;
    update(addToSparziel(id, add));
  }

  function handleSparplan(id: string, aktuell?: number) {
    const input = window.prompt(
      "Monatlicher Sparplan-Betrag in CHF (0 = Plan entfernen):",
      String(aktuell ?? 50),
    );
    if (input === null) return;
    update(setzeSparplan(id, parseFloat(input) || 0));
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
        const faellig = sparplanFaellig(z);
        const restMonate = monateBisZiel(z);
        return (
          <div key={z.id} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 4 }}>
              <strong>{z.emoji ? `${z.emoji} ` : ""}{z.name}</strong>
              <span>
                {formatCHF(z.aktuell)} / {formatCHF(z.ziel)}
                {geschafft && <span style={{ marginLeft: 6, color: "#22c55e" }}>🎉 Ziel erreicht</span>}
              </span>
            </div>
            {z.monatlich && !geschafft && (
              <div style={{ fontSize: 12, color: "var(--muted-c)", margin: "2px 0 4px" }}>
                Sparplan {formatCHF(z.monatlich)}/Monat
                {restMonate !== null && <> · noch ~{restMonate} Monat{restMonate === 1 ? "" : "e"} (fertig ≈ {prognoseLabel(z)})</>}
                {faellig && <strong style={{ color: "#e8b339", marginLeft: 6 }}>⏰ Rate für diesen Monat offen</strong>}
              </div>
            )}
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
            <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
              {!geschafft && (
                <>
                  {z.monatlich ? (
                    <button onClick={() => handleAddBetrag(z.id, z.aktuell, z.monatlich!)} style={faellig ? { fontWeight: 700 } : undefined}>
                      ＋ Rate ({formatCHF(z.monatlich)})
                    </button>
                  ) : (
                    <>
                      <button onClick={() => handleAddBetrag(z.id, z.aktuell, 10)}>+10</button>
                      <button onClick={() => handleAddBetrag(z.id, z.aktuell, 50)}>+50</button>
                    </>
                  )}
                  <button onClick={() => handleSparplan(z.id, z.monatlich)} title="Sparplan festlegen/ändern">
                    {z.monatlich ? "🗓 Plan ändern" : "🗓 Sparplan"}
                  </button>
                </>
              )}
              <button onClick={() => handleDelete(z.id, geschafft)}>{geschafft ? "✓ abschließen" : "✕"}</button>
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          placeholder="🏝"
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          maxLength={4}
          title="Emoji fürs Ziel (optional)"
          aria-label="Emoji fürs Sparziel"
          style={{ width: 52 }}
        />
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
        <input
          type="number"
          placeholder="CHF/Monat (optional)"
          value={monatlich}
          onChange={(e) => setMonatlich(e.target.value)}
          style={{ width: 150 }}
        />
        <button onClick={handleAdd}>＋</button>
      </div>
    </div>
  );
}
