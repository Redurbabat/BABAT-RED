import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { addKartenAusVorschlaegen } from "../lernen/services/KartenVorschlagService";
import { autoKarten } from "./AutoKartenService";
import type { TabId } from "../../../app/redOsSpaces";

const AKZENT = "#34d399"; // Audit: Akzent als benannte Konstante

/* 🎴 Auto-Karteikarten: RED zieht aus deinen Notizen Lernkarten und legt
 * sie auf Klick in dein SM-2-System (Karteikarten/Lernen). */
export function RedAutoKarten({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db, update] = useDB();
  const gruppen = autoKarten(db);
  const gesamt = gruppen.reduce((s, g) => s + g.karten.length, 0);
  // Audit-Fix: offen-State selbstheilend gegen Neuberechnung der Gruppen
  const [offen, setOffen] = useState<string | null>(null);
  const offenGueltig = offen && gruppen.some((g) => g.notizId === offen) ? offen : null;
  // Audit-Fix: Ziel-Fach wählbar — sonst leerer fachId = „verwaiste Karten" in RED Puzzle
  const [fachId, setFachId] = useState<string>("");

  const erstelle = (notizId: string) => {
    const g = gruppen.find((x) => x.notizId === notizId);
    if (!g) return;
    update(addKartenAusVorschlaegen(fachId, g.karten));
    showToast(`🎴 ${g.karten.length} Karten aus „${g.notizTitel}" erstellt.`);
  };
  const alle = () => {
    const flach = gruppen.flatMap((g) => g.karten);
    if (!flach.length) return;
    update(addKartenAusVorschlaegen(fachId, flach));
    showToast(`🎴 ${flach.length} Karten aus allen Notizen erstellt.`);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={AKZENT} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: AKZENT }}>🎴 AUTO-KARTEIKARTEN</p>
          <h1>Aus Notizen werden Lernkarten</h1>
          <p>
            RED zieht aus deinen Notizen automatisch Frage/Antwort-Karten — aus Zeilen wie
            „- Begriff: Erklärung" und aus Überschriften. Sie landen in deinem SM-2-Lernsystem.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
            {/* Audit-Fix: Ziel-Fach wählen (kein Fach = allgemeine Karten) */}
            {gesamt > 0 && (
              <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Ziel-Fach der Karten"
                style={{ fontSize: 13 }}>
                <option value="">Kein Fach</option>
                {db.faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            )}
            {gesamt > 0 && <button className="wow-btn primary" onClick={alle}>🎴 Alle {gesamt} Karten erstellen</button>}
            <button className="wow-btn" onClick={() => onNavigate("lernen")}>Zum Lernen →</button>
          </div>
        </div>
      </section>

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>📝 Notizen mit Lernstoff · {gruppen.length}</h3>
      {!gruppen.length && (
        <div style={{ color: "var(--wow-muted)" }}>
          <p>
            Noch nichts gefunden. Schreib in deinen Notizen Zeilen wie „- Begriff: Erklärung" oder nutze
            Überschriften (## Thema) mit Erklärtext — dann macht RED daraus Karten.
          </p>
          {/* Audit-Fix: Leerzustand mit klarer Aktion */}
          <button className="wow-btn" onClick={() => onNavigate("wissen")}>🧠 Zu den Notizen</button>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {gruppen.map((g) => {
          const auf = offenGueltig === g.notizId;
          return (
            <TiltCard key={g.notizId} intensity={5} glow={false} style={{ ["--wow-card-accent" as string]: "#34d399" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 24 }}>🗂</span>
                <button onClick={() => setOffen(auf ? null : g.notizId)} aria-expanded={auf}
                  style={{ flex: 1, textAlign: "left", background: "transparent", border: "none", color: "inherit", cursor: "pointer" }}>
                  <strong style={{ fontSize: 15 }}>{g.notizTitel}</strong>
                  <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{g.karten.length} mögliche Karte(n) · {auf ? "einklappen" : "Vorschau"}</p>
                </button>
                <button className="wow-btn primary" onClick={() => erstelle(g.notizId)}>🎴 {g.karten.length} erstellen</button>
              </div>
              {auf && (
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {g.karten.map((k, i) => (
                    <div key={i} className="atlas-ceo-zeile" style={{ padding: "10px 12px", borderRadius: 10, flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
                      <strong style={{ color: "#6ee7a8", fontSize: 13.5 }}>{k.front}</strong>
                      <span style={{ color: "var(--wow-muted)", fontSize: 13 }}>{k.back}</span>
                    </div>
                  ))}
                </div>
              )}
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}
