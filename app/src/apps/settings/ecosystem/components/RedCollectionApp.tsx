import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { spaceById } from "../EcosystemService";
import { addRecord, removeRecord, updateRecord, useRecords } from "../RecordsService";
import type { FieldValue } from "../RecordsService";
import type { CollectionConfig } from "../customApps";

/* 📚 RED Collection — konfigurierbare Bibliothek/Sammlung je Space.
 * Felder kommen aus customApps.ts (Titel, Text, Zahl, Bewertung, Status).
 * Music, Movies, Inventory, History … nutzen alle diese eine App. */
export function RedCollectionApp({
  spaceId, config, onBack,
}: {
  spaceId: string;
  config: CollectionConfig;
  onBack: () => void;
}) {
  const space = spaceById(spaceId);
  const records = useRecords(spaceId);
  const farbe = space?.colorHint ?? "#a78bfa";
  const [draft, setDraft] = useState<Record<string, string>>({});

  const titleKey = config.fields[0].key;

  const add = () => {
    const title = (draft[titleKey] ?? "").trim();
    if (!title) return;
    const fields: Record<string, FieldValue> = {};
    for (const f of config.fields) {
      if (f.type === "rating") { fields[f.key] = 0; continue; }
      const raw = draft[f.key] ?? "";
      if (f.type === "number") fields[f.key] = raw === "" ? 0 : Number(raw) || 0;
      else if (f.type === "status") fields[f.key] = raw || (f.options?.[0] ?? "");
      else fields[f.key] = raw.trim();
    }
    addRecord(spaceId, fields);
    setDraft({});
  };

  const cycleStatus = (id: string, key: string, options: string[], current: string) => {
    const idx = options.indexOf(current);
    updateRecord(spaceId, id, { [key]: options[(idx + 1) % options.length] });
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={farbe} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Space-Detail</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: farbe }}>{space?.icon} {space?.redName} · BIBLIOTHEK</p>
          <h1>{space?.displayName}</h1>
          <p>{space?.shortDescription}</p>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        {/* Hinzufügen */}
        <section className="wow-section">
          <h3 className="wow-section-title">{config.addLabel}</h3>
          <div className="wow-section-body">
            <form
              onSubmit={(e) => { e.preventDefault(); add(); }}
              style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}
            >
              {config.fields.filter((f) => f.type !== "rating").map((f) => (
                f.type === "status" ? (
                  <select
                    key={f.key}
                    className="wow-field"
                    value={draft[f.key] ?? f.options?.[0] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                    aria-label={f.label}
                    style={{ minWidth: 130 }}
                  >
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    key={f.key}
                    className="wow-field"
                    type={f.type === "number" ? "number" : "text"}
                    placeholder={f.label}
                    value={draft[f.key] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                    aria-label={f.label}
                    style={{ flex: f.key === titleKey ? "1 1 200px" : "0 1 130px" }}
                  />
                )
              ))}
              <button className="wow-btn primary" type="submit">Hinzufügen</button>
            </form>
          </div>
        </section>

        {/* Liste */}
        <section className="wow-section">
          <h3 className="wow-section-title">
            Einträge {records.length > 0 && <span style={{ opacity: 0.6, fontWeight: 400 }}>· {records.length}</span>}
          </h3>
          <div className="wow-section-body">
            {records.length === 0 ? (
              <p style={{ opacity: 0.55, margin: 0, fontSize: 14 }}>Noch leer. Füg deinen ersten Eintrag hinzu. ✨</p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {records.map((r) => (
                  <div key={r.id} className="wow-card" style={{ padding: 12, display: "grid", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
                      <strong style={{ fontSize: 15 }}>{String(r.fields[titleKey] ?? "—")}</strong>
                      <button
                        onClick={() => removeRecord(spaceId, r.id)}
                        aria-label="Löschen"
                        title="Löschen"
                        style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer", fontSize: 16, flexShrink: 0 }}
                      >✕</button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                      {config.fields.slice(1).map((f) => {
                        if (f.type === "rating") {
                          const val = Number(r.fields[f.key] ?? 0);
                          return (
                            <span key={f.key} aria-label={f.label} style={{ letterSpacing: 1 }}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  onClick={() => updateRecord(spaceId, r.id, { [f.key]: val === n ? 0 : n })}
                                  aria-label={`${n} Sterne`}
                                  title={`${n} Sterne`}
                                  style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: 15, color: n <= val ? farbe : "#4b5563" }}
                                >★</button>
                              ))}
                            </span>
                          );
                        }
                        if (f.type === "status") {
                          const cur = String(r.fields[f.key] ?? f.options?.[0] ?? "");
                          return (
                            <button
                              key={f.key}
                              className="wow-chip"
                              onClick={() => cycleStatus(r.id, f.key, f.options ?? [], cur)}
                              style={{ fontSize: 12, borderColor: farbe }}
                              title="Klicken zum Wechseln"
                            >{cur}</button>
                          );
                        }
                        const v = r.fields[f.key];
                        if (v === undefined || v === "" || v === 0) return null;
                        return (
                          <span key={f.key} style={{ fontSize: 13, opacity: 0.7 }}>
                            {f.label}: {String(v)}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
