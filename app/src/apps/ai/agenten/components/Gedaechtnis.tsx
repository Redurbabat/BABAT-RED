import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { ollamaEinzelAnfrage } from "../services/OllamaService";
import { addFakt, delFakt, baueWochenZusammenfassung, speichereWochenZusammenfassung } from "../services/MemoryService";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { panel, panelTitle } from "./agentPanelStyles";
export function Gedaechtnis({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const m = leseRedOs(db).memory;
  const [neu, setNeu] = useState("");
  const [verdichtet, setVerdichtet] = useState(false);

  const verdichten = async () => {
    setVerdichtet(true);
    try {
      const basis = baueWochenZusammenfassung(dbStore.getSnapshot());
      const ereignisse = leseRedOs(dbStore.getSnapshot()).memory.kurzzeit.slice(0, 15).map((e) => e.text).join("; ");
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        "Du bist das Gedächtnis von BABAT RED. Verdichte die Wochendaten zu 2-3 deutschen Sätzen: das Wichtigste zuerst, keine Aufzählung, keine Floskeln.",
        `Kennzahlen: ${basis}\nEreignisse: ${ereignisse}`
      );
      update(speichereWochenZusammenfassung(text.trim()));
      showToast("✨ Woche mit KI verdichtet.");
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht erreichbar."}`);
    } finally {
      setVerdichtet(false);
    }
  };
  return (
    <div style={panel}>
      <div style={panelTitle}>🧬 Langzeit-Gedächtnis (Fakten)</div>
      {m.langzeit.length ? m.langzeit.map((f) => (
        <div key={f.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 12.5 }}>
          <span style={{ flex: 1 }}>{f.text}</span>
          <button onClick={() => update(delFakt(f.id))} style={{ fontSize: 11, padding: "2px 7px" }} aria-label="Fakt löschen" title="Fakt löschen">✕</button>
        </div>
      )) : (
        <div style={{ fontSize: 13, color: "var(--muted-c)", marginBottom: 8 }}>Dauerhafte Wahrheiten, die jeder Agent kennt (z.B. „Zahltag am 25.").</div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input placeholder="Neuen Fakt merken…" aria-label="Neuen Fakt merken" value={neu} onChange={(e) => setNeu(e.target.value)} style={{ flex: 1 }} onKeyDown={(e) => { if (e.key === "Enter" && neu.trim()) { update(addFakt(neu)); setNeu(""); } }} />
        <button onClick={() => { if (neu.trim()) { update(addFakt(neu)); setNeu(""); } }} aria-label="Hinzufügen" title="Hinzufügen">＋</button>
      </div>
      {m.mittelfristig[0] && (
        <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 10, borderTop: "1px solid var(--border-c)", paddingTop: 8 }}>
          <b>Woche {m.mittelfristig[0].woche}:</b> {m.mittelfristig[0].zusammenfassung}
        </div>
      )}
      <button onClick={verdichten} disabled={verdichtet} style={{ fontSize: 12, marginTop: 8 }}>
        {verdichtet ? "⏳ verdichtet…" : "✨ Woche mit KI verdichten"}
      </button>
    </div>
  );
}
