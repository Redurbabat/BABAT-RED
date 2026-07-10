import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { EL_SIM_COMPS } from "../../data/elektrikerData";
import { simValidate, SIM_EXAMPLE, bumpSchaltung } from "../../services/ElektrikerService";

const GRID_SPALTEN = 8;
const GRID_ZELLEN = 48;

export function Simulator({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [cells, setCells] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof simValidate> | null>(null);

  const place = (i: number) => {
    setCells((prev) => {
      const next = { ...prev };
      if (!selected) {
        if (next[i]) delete next[i];
      } else if (next[i] === selected) {
        delete next[i];
      } else {
        next[i] = selected;
      }
      return next;
    });
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🔌 Schaltungssimulator</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {Object.entries(EL_SIM_COMPS).map(([k, v]) => (
          <button key={k} aria-pressed={selected === k} onClick={() => setSelected((s) => (s === k ? null : k))} style={{ fontWeight: selected === k ? 800 : 400 }}>
            {v.ico} {v.lbl}
          </button>
        ))}
        <button onClick={() => { setCells({}); setResult(null); }}>🗑️ Leeren</button>
      </div>
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>
        Bauteil wählen, dann auf Zelle tippen (gleiche Zelle = entfernen).
      </div>
      <div role="grid" aria-label="Schaltungsraster" style={{ display: "grid", gridTemplateColumns: `repeat(${GRID_SPALTEN}, 1fr)`, gap: 2, maxWidth: 360, marginBottom: 12 }}>
        {Array.from({ length: GRID_ZELLEN }, (_, i) => {
          const comp = cells[i];
          const c = comp ? EL_SIM_COMPS[comp] : null;
          return (
            <button
              key={i}
              onClick={() => place(i)}
              aria-label={`Zelle ${i + 1}${c ? `, ${c.lbl}` : ", leer"}`}
              style={{
                aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", padding: 0,
                border: `1px solid ${c ? c.color : "var(--border-c)"}`, background: c ? c.color + "33" : undefined,
                borderRadius: 4, cursor: "pointer", fontSize: 14,
              }}
            >
              {c ? c.ico : ""}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button onClick={() => { setResult(simValidate(cells)); update(bumpSchaltung()); }}>✅ Schaltung prüfen</button>
        <button onClick={() => { setCells({ ...SIM_EXAMPLE }); setResult(null); }}>📖 Beispiel laden</button>
      </div>
      {result && (
        <div style={{ padding: 12, borderRadius: 8, background: result.leer ? "rgba(229,83,75,.18)" : result.ok ? "rgba(63,185,80,.18)" : "rgba(245,158,11,.16)" }}>
          {result.leer ? (
            "❌ Keine Bauteile platziert."
          ) : (
            <>
              <strong>{result.ok ? "✅ Schaltung sieht gut aus!" : "⚠️ Hinweise zur Schaltung"}</strong>
              {result.tipps.map((t, i) => <div key={i}>▸ {t}</div>)}
              <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 6 }}>{result.count} Bauteile: {result.bauteile}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
