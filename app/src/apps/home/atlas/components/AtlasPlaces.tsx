import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../../components/red-os/RedOsUi";
import { addOrt, entferneOrt, leseAtlas, setOrtNotiz } from "../services/AtlasService";

/* RED Atlas — Orte: Zuhause/Schule/Arbeit/Fitness als Standard,
 * eigene Orte + Notiz pro Ort. Persistiert in DB.atlas (E2E-Backup). */
export function AtlasPlaces({ showToast, onRoute }: { showToast: (m: string) => void; onRoute: (ziel: string) => void }) {
  const [db, update] = useDB();
  const orte = leseAtlas(db).orte;
  const [name, setName] = useState("");
  const [adresse, setAdresse] = useState("");
  const [notizFuer, setNotizFuer] = useState<string | null>(null);
  const [notizText, setNotizText] = useState("");

  const anlegen = () => {
    if (!name.trim()) return;
    update(addOrt(name.trim(), adresse.trim() || "Basel", "📍"));
    showToast(`📍 Ort „${name.trim()}" gespeichert.`);
    setName("");
    setAdresse("");
  };

  return (
    <div className="atlas-stack">
      <RedPanel eyebrow="Places" title="Deine Orte">
        <div className="atlas-stationen-raster">
          {orte.map((o) => (
            <div key={o.id} className="atlas-station-karte" style={{ cursor: "default" }}>
              <strong>{o.ico} {o.name}</strong>
              <small className="red-muted">{o.adresse}</small>
              {o.notiz && <small>📝 {o.notiz}</small>}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                <button className="atlas-layer-chip" onClick={() => onRoute(o.name)}>🧭 Route</button>
                <button
                  className="atlas-layer-chip"
                  onClick={() => { setNotizFuer(o.id); setNotizText(o.notiz); }}
                >
                  📝 Notiz
                </button>
                {o.typ === "eigener" && (
                  <button
                    className="atlas-layer-chip"
                    aria-label={`Ort löschen: ${o.name}`}
                    onClick={() => { update(entferneOrt(o.id)); showToast("Ort entfernt."); }}
                  >
                    ✕
                  </button>
                )}
              </div>
              {notizFuer === o.id && (
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <input
                    value={notizText}
                    onChange={(e) => setNotizText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        update(setOrtNotiz(o.id, notizText.trim()));
                        setNotizFuer(null);
                        showToast("📝 Notiz gespeichert.");
                      }
                    }}
                    placeholder="Notiz zu diesem Ort…" aria-label="Notiz zu diesem Ort"
                    style={{ flex: 1 }}
                  />
                  <RedButton onClick={() => { update(setOrtNotiz(o.id, notizText.trim())); setNotizFuer(null); showToast("📝 Notiz gespeichert."); }}>Notiz speichern</RedButton>
                </div>
              )}
            </div>
          ))}
        </div>
      </RedPanel>

      <RedPanel eyebrow="Neu" title="Eigenen Ort hinzufügen">
        <div className="atlas-route-form">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (z. B. Grosseltern)" aria-label="Ortsname" />
          <input value={adresse} onChange={(e) => setAdresse(e.target.value)} onKeyDown={(e) => e.key === "Enter" && anlegen()} placeholder="Adresse / Stadt" aria-label="Adresse" />
          <RedButton tone="primary" onClick={anlegen}>+ Speichern</RedButton>
        </div>
      </RedPanel>
    </div>
  );
}
