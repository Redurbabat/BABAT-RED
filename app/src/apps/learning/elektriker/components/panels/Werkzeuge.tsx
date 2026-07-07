import { EL_WERKZEUGE } from "../../data/elektrikerData";

export function Werkzeuge({ onZurueck }: { onZurueck: () => void }) {
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🔧 Werkzeuge</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {EL_WERKZEUGE.map((w) => (
          <div key={w.id} style={{ border: "1px solid var(--border-c)", borderRadius: 8, padding: 12 }}>
            <strong>{w.ico} {w.name}</strong> <span style={{ fontSize: 12, color: "var(--muted-c)" }}>({w.typ})</span>
            <p>{w.beschr}</p>
            <div><strong>Anwendung:</strong> {w.anwendung}</div>
            <div style={{ marginTop: 6 }}>
              <strong>⚠️ Sicherheitshinweise:</strong>
              <ul>{w.sicherheit.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
