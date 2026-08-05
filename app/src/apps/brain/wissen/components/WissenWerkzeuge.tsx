import { useState } from "react";
import type { DB, WissenNotiz } from "../../../../database/schema";
import { exportiereAlleJson, exportiereAlleMd, mocKandidaten, baueMoc } from "../services/WissenExportService";

/* 📤 Werkzeuge-Leiste unter der Notizliste: Export (BRN-013) + Auto-MOC (BRN-011).
 * Eigene kleine Komponente, damit WissenView unter 500 Zeilen bleibt. */
export function WissenWerkzeuge({ notizen, update, showToast }: {
  notizen: WissenNotiz[];
  update: (m: (db: DB) => void) => void;
  showToast: (m: string) => void;
}) {
  const [offen, setOffen] = useState(false);
  const kandidaten = mocKandidaten(notizen);

  return (
    <div style={{ marginTop: 8 }}>
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} style={{ fontSize: 12 }} aria-label="Werkzeuge">
        🧰 Werkzeuge {offen ? "▴" : "▾"}
        {/* 500er #224: Auto-MOC-Kandidaten als Badge sichtbar machen */}
        {kandidaten.length > 0 && (
          <span data-e2e="moc-badge" title={`${kandidaten.length} Thema/Themen bereit für eine Map of Content`}
            style={{ marginLeft: 6, fontSize: 10, background: "var(--accent-c)", color: "#fff", borderRadius: 99, padding: "1px 6px" }}>
            🗺 {kandidaten.length}
          </span>
        )}
      </button>
      {offen && (
        <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button onClick={() => { exportiereAlleMd(notizen); showToast("Alle Notizen als Markdown exportiert 📤"); }}>⬇️ Alle als .md</button>
            <button onClick={() => { exportiereAlleJson(notizen); showToast("Alle Notizen als JSON exportiert 📤"); }}>⬇️ Alle als JSON</button>
          </div>
          {kandidaten.length > 0 && (
            <div>
              <div style={{ opacity: 0.6, margin: "4px 0" }}>🗺 MOC erstellen (Themen mit ≥3 Notizen):</div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {kandidaten.map((k) => (
                  <button key={k.tag} style={{ fontSize: 11 }}
                    onClick={() => {
                      const { mutator } = baueMoc(notizen, k.tag);
                      update(mutator);
                      showToast(`MOC ${k.tag} erstellt (${k.anzahl} Notizen verlinkt) 🗺`);
                    }}>
                    #{k.tag} ({k.anzahl})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
