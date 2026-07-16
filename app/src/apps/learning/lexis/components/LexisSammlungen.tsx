import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisWort } from "../../../../database/schema";
import { leseLexis } from "../services/LexisService";
import { alleSammlungen, woerterInSammlung, wortAusSammlung, wortZuSammlung } from "../services/SammlungenService";

/* 🗂 RED Lexis — Sammlungen: eigene Wortlisten quer zu `thema`, z. B.
 * "Reisewortschatz" oder "Für die Prüfung". Reines Tagging, kein neuer
 * Datenbestand — Zwei-Ansichten: Übersicht -> Sammlung -> Wortliste. */

interface LexisSammlungenProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
}

export function LexisSammlungen({ showToast, sprache }: LexisSammlungenProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState<string | null>(null);
  const [neuerName, setNeuerName] = useState("");
  const [suche, setSuche] = useState("");

  // Bewusst ohne useMemo: der Store mutiert Arrays in place.
  const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];
  const sammlungen = alleSammlungen(woerter);

  const anlegen = (name: string, wortId?: string) => {
    const n = name.trim();
    if (!n) return;
    if (wortId) update(wortZuSammlung(wortId, n, sprache));
    setOffen(n);
    setNeuerName("");
    showToast(`🗂 Sammlung „${n}" bereit.`);
  };

  if (!offen) {
    return (
      <div className="wow-card" style={{ padding: 14, display: "grid", gap: 10 }}>
        <strong>🗂 Sammlungen — eigene Wortlisten</strong>
        <p style={{ fontSize: 12.5, opacity: 0.65, margin: 0 }}>
          Gruppiere deine Wörter frei — quer zu Thema/Niveau, z. B. „Reisewortschatz" oder „Für die Prüfung".
        </p>
        <div style={{ display: "flex", gap: 6 }}>
          <input value={neuerName} onChange={(e) => setNeuerName(e.target.value)}
            placeholder="Neue Sammlung anlegen …" aria-label="Neue Sammlung anlegen"
            onKeyDown={(e) => { if (e.key === "Enter") anlegen(neuerName); }}
            style={{ flex: 1 }} />
          <button onClick={() => anlegen(neuerName)} disabled={!neuerName.trim()}>+ Anlegen</button>
        </div>
        {sammlungen.length === 0 ? (
          <p style={{ fontSize: 12.5, opacity: 0.6, margin: 0 }}>Noch keine Sammlung — leg oben deine erste an.</p>
        ) : (
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {sammlungen.map((name) => {
              const anzahl = woerterInSammlung(woerter, name).length;
              return (
                <button key={name} className="wow-card" onClick={() => setOffen(name)}
                  style={{ padding: 12, textAlign: "left", cursor: "pointer", display: "grid", gap: 4 }}>
                  <strong>{name}</strong>
                  <span style={{ fontSize: 12, opacity: 0.65 }}>{anzahl} Wort{anzahl === 1 ? "" : "e"}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const drin = woerterInSammlung(woerter, offen);
  const drinIds = new Set(drin.map((w) => w.id));
  const gefundeneZumHinzufuegen = suche.trim()
    ? woerter.filter((w) => !drinIds.has(w.id)
        && (w.wort.toLowerCase().includes(suche.trim().toLowerCase())
          || w.uebers.toLowerCase().includes(suche.trim().toLowerCase()))).slice(0, 8)
    : [];

  return (
    <div className="wow-card" style={{ padding: 14, display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <strong>🗂 {offen}</strong>
        <span style={{ fontSize: 12, opacity: 0.65 }}>{drin.length} Wort{drin.length === 1 ? "" : "e"}</span>
        <button onClick={() => { setOffen(null); setSuche(""); }} style={{ marginLeft: "auto", fontSize: 12.5 }}>
          ← Sammlungen
        </button>
      </div>

      {drin.length === 0 ? (
        <p style={{ fontSize: 12.5, opacity: 0.6, margin: 0 }}>Noch keine Wörter — füg unten welche hinzu.</p>
      ) : (
        <div style={{ display: "grid", gap: 6 }}>
          {drin.map((w: LexisWort) => (
            <div key={w.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 10px", borderRadius: 8, background: "var(--panel-2)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ fontSize: 13.5 }}>{w.wort}</strong>
                <span style={{ fontSize: 12, opacity: 0.65, marginLeft: 6 }}>{w.uebers}</span>
              </div>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
                {(w.sammlungen ?? []).filter((s) => s !== offen).map((s) => (
                  <span key={s} className="wow-chip" style={{ fontSize: 11 }}>{s}</span>
                ))}
              </div>
              <button style={{ fontSize: 12 }}
                onClick={() => { update(wortAusSammlung(w.id, offen, sprache)); showToast(`Aus „${offen}" entfernt.`); }}>
                ✕ entfernen
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gap: 6 }}>
        <input value={suche} onChange={(e) => setSuche(e.target.value)}
          placeholder="+ Wort hinzufügen — Wort oder Übersetzung suchen …" aria-label="Wort hinzufügen" />
        {gefundeneZumHinzufuegen.length > 0 && (
          <div style={{ display: "grid", gap: 4 }}>
            {gefundeneZumHinzufuegen.map((w) => (
              <button key={w.id} style={{ fontSize: 12.5, textAlign: "left", padding: "6px 10px" }}
                onClick={() => {
                  update(wortZuSammlung(w.id, offen, sprache));
                  showToast(`„${w.wort}" zu „${offen}" hinzugefügt.`);
                  setSuche("");
                }}>
                {w.wort} — {w.uebers}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
