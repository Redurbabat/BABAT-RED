import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { spaceById } from "../EcosystemService";
import {
  addItem, addTracker, removeItem, removeTracker, setNotes, stepTracker, toggleItem, useSpaceApp,
} from "../SpaceAppService";

/* 🧩 RED Space Workspace — echte, benutzbare Mini-App für jeden Space.
 * Aufgaben/Einträge, Notizen, Zähler/Tracker (alles persistent) + die
 * KI-Funktionen des Space als Ein-Klick-Buttons in die RED-AI. */
export function RedSpaceApp({
  spaceId, onBack, onAi,
}: {
  spaceId: string;
  onBack: () => void;
  onAi?: () => void;
}) {
  const space = spaceById(spaceId);
  const data = useSpaceApp(spaceId);
  const [neu, setNeu] = useState("");
  const [trackLabel, setTrackLabel] = useState("");
  const farbe = space?.colorHint ?? "#a78bfa";

  if (!space) {
    return (
      <div className="wow-view">
        <button className="wow-btn" onClick={onBack}>← Zurück</button>
        <p style={{ marginTop: 16 }}>Space nicht gefunden.</p>
      </div>
    );
  }

  const offen = data.items.filter((i) => !i.done).length;

  return (
    <div className="wow-view">
      <AuroraBackground accent={farbe} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Space-Detail</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: farbe }}>{space.icon} {space.redName} · WORKSPACE</p>
          <h1>{space.displayName}</h1>
          <p>{space.shortDescription}</p>
        </div>
      </section>

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        {/* Aufgaben / Einträge */}
        <section className="wow-section">
          <h3 className="wow-section-title">Einträge & Aufgaben {offen > 0 && <span style={{ opacity: 0.6, fontWeight: 400 }}>· {offen} offen</span>}</h3>
          <div className="wow-section-body" style={{ display: "grid", gap: 10 }}>
            <form
              style={{ display: "flex", gap: 8 }}
              onSubmit={(e) => { e.preventDefault(); addItem(spaceId, neu); setNeu(""); }}
            >
              <input
                className="wow-field"
                placeholder={`Neuer Eintrag für ${space.displayName} …`}
                value={neu}
                onChange={(e) => setNeu(e.target.value)}
                style={{ flex: 1 }}
                aria-label="Neuer Eintrag"
              />
              <button className="wow-btn primary" type="submit">Hinzufügen</button>
            </form>
            {data.items.length === 0 ? (
              <p style={{ opacity: 0.55, margin: 0, fontSize: 14 }}>Noch nichts. Leg deinen ersten Eintrag an. ✨</p>
            ) : (
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
                {data.items.map((i) => (
                  <li key={i.id} className="wow-row" style={{ borderRadius: 12 }}>
                    <button
                      onClick={() => toggleItem(spaceId, i.id)}
                      aria-label={i.done ? "Als offen markieren" : "Als erledigt markieren"}
                      title={i.done ? "Als offen markieren" : "Als erledigt markieren"}
                      style={{
                        width: 22, height: 22, borderRadius: 6, flexShrink: 0, cursor: "pointer",
                        border: `1.5px solid ${farbe}`, background: i.done ? farbe : "transparent",
                        color: "#05060a", fontWeight: 700,
                      }}
                    >
                      {i.done ? "✓" : ""}
                    </button>
                    <span className="wow-row-text" style={{ flex: 1 }}>
                      <strong style={{ textDecoration: i.done ? "line-through" : "none", opacity: i.done ? 0.5 : 1 }}>
                        {i.text}
                      </strong>
                    </span>
                    <button
                      onClick={() => removeItem(spaceId, i.id)}
                      aria-label="Löschen"
                      title="Löschen"
                      style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer", fontSize: 16 }}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Tracker / Zähler */}
        <section className="wow-section">
          <h3 className="wow-section-title">Zähler & Tracker</h3>
          <div className="wow-section-body" style={{ display: "grid", gap: 10 }}>
            <form
              style={{ display: "flex", gap: 8 }}
              onSubmit={(e) => { e.preventDefault(); addTracker(spaceId, trackLabel); setTrackLabel(""); }}
            >
              <input
                className="wow-field"
                placeholder="Neuer Zähler (z. B. Wasser, Seiten, Sätze, CHF) …"
                value={trackLabel}
                onChange={(e) => setTrackLabel(e.target.value)}
                style={{ flex: 1 }}
                aria-label="Neuer Zähler"
              />
              <button className="wow-btn" type="submit">Zähler +</button>
            </form>
            {data.trackers.length === 0 ? (
              <p style={{ opacity: 0.55, margin: 0, fontSize: 14 }}>Kein Zähler. Zähl, was dir wichtig ist.</p>
            ) : (
              <div className="wow-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
                {data.trackers.map((t) => (
                  <div key={t.id} className="wow-card" style={{ padding: 12, display: "grid", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: 14 }}>{t.label}</strong>
                      <button
                        onClick={() => removeTracker(spaceId, t.id)}
                        aria-label="Zähler löschen"
                        title="Zähler löschen"
                        style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer" }}
                      >✕</button>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <button className="wow-btn" onClick={() => stepTracker(spaceId, t.id, -1)} aria-label="minus" title="minus">−</button>
                      <span style={{ fontSize: 26, fontWeight: 700, color: farbe, minWidth: 40, textAlign: "center" }}>{t.value}</span>
                      <button className="wow-btn" onClick={() => stepTracker(spaceId, t.id, 1)} aria-label="plus" title="plus">+</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Notizen */}
        <section className="wow-section">
          <h3 className="wow-section-title">Notizen</h3>
          <div className="wow-section-body">
            <textarea
              className="wow-field"
              placeholder={`Gedanken, Pläne, alles zu ${space.displayName} …`}
              value={data.notes}
              onChange={(e) => setNotes(spaceId, e.target.value)}
              rows={6}
              style={{ width: "100%", resize: "vertical" }}
              aria-label="Notizen"
            />
            <p style={{ fontSize: 12, opacity: 0.5, margin: "6px 0 0" }}>Automatisch gespeichert (lokal).</p>
          </div>
        </section>

        {/* KI-Funktionen des Space */}
        {space.aiFunctions.length > 0 && (
          <section className="wow-section">
            <h3 className="wow-section-title">KI-Funktionen</h3>
            <div className="wow-section-body" style={{ display: "grid", gap: 8 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {space.aiFunctions.map((f, i) => (
                  <button key={i} className="wow-chip" onClick={onAi} title="Öffnet die RED-AI">
                    AI · {f}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: 12, opacity: 0.5, margin: 0 }}>Öffnet die RED-AI, um diese Funktion zu nutzen.</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
