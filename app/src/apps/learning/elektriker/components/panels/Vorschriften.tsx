import { useState } from "react";
import { EL_VORSCHRIFTEN } from "../../data/elektrikerData";

export function Vorschriften({ onZurueck }: { onZurueck: () => void }) {
  const [suche, setSuche] = useState("");
  const such = suche.toLowerCase();
  const gefiltert = EL_VORSCHRIFTEN.filter((v) => !such || v.titel.toLowerCase().includes(such) || v.inhalt.toLowerCase().includes(such));
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📋 Vorschriften & NIN</h2>
      <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔍 Vorschriften durchsuchen..." aria-label="Vorschriften durchsuchen" style={{ width: "100%", marginBottom: 12 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {gefiltert.length ? gefiltert.map((v) => (
          <div key={v.id} style={{ border: "1px solid var(--border-c)", borderRadius: 8, padding: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted-c)" }}>{v.kat}</span>
            <div><strong>{v.titel}</strong></div>
            <div>{v.inhalt}</div>
          </div>
        )) : <div style={{ color: "var(--muted-c)" }}>Keine Vorschriften gefunden.</div>}
      </div>
    </div>
  );
}
