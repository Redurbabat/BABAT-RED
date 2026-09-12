import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { addKartenAusVorschlaegen } from "../lernen/services/KartenVorschlagService";
import { autoKarten } from "./AutoKartenService";
import { filterNotizKarten, autoKartenUebersicht, doppelteFronts } from "./AutoKartenFilterService";
import type { TabId } from "../../../app/redOsSpaces";

/* 🎴 Auto-Karteikarten: RED zieht aus deinen Notizen Lernkarten und legt
 * sie auf Klick in dein SM-2-System (Karteikarten/Lernen). */
export function RedAutoKarten({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db, update] = useDB();
  const [suche, setSuche] = useState("");
  const [minLaenge, setMinLaenge] = useState(0);

  const alleGruppen = autoKarten(db);
  const gruppen = filterNotizKarten(alleGruppen, { suche, minLaenge });
  const gesamtRoh = alleGruppen.reduce((s, g) => s + g.karten.length, 0);
  const uebersicht = autoKartenUebersicht(gruppen);
  const kollisionen = doppelteFronts(gruppen);
  const [offen, setOffen] = useState<string | null>(alleGruppen[0]?.notizId ?? null);
  const gefiltert = suche.trim().length > 0 || minLaenge > 0;

  const erstelle = (notizId: string) => {
    const g = gruppen.find((x) => x.notizId === notizId);
    if (!g) return;
    update(addKartenAusVorschlaegen("", g.karten));
    showToast(`🎴 ${g.karten.length} Karten aus „${g.notizTitel}" erstellt.`);
  };
  const alle = () => {
    const flach = gruppen.flatMap((g) => g.karten);
    if (!flach.length) return;
    update(addKartenAusVorschlaegen("", flach));
    showToast(`🎴 ${flach.length} Karten erstellt.`);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#3fb950" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#3fb950" }}>🎴 AUTO-KARTEIKARTEN</p>
          <h1>Aus Notizen werden Lernkarten</h1>
          <p>
            RED zieht aus deinen Notizen automatisch Frage/Antwort-Karten — aus Zeilen wie
            „- Begriff: Erklärung" und aus Überschriften. Sie landen in deinem SM-2-Lernsystem.
          </p>
          {uebersicht.karten > 0 && (
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              <span className="wow-chip" style={{ cursor: "default", borderColor: "#f08b95", color: "var(--red-ink-rose)" }}>
                {uebersicht.notizen} Notiz(en)
              </span>
              <span className="wow-chip" style={{ cursor: "default", borderColor: "#f2a7ab", color: "var(--red-ink-marke)" }}>
                {uebersicht.karten} Karte(n){gefiltert ? ` / ${gesamtRoh}` : ""}
              </span>
              <span className="wow-chip" style={{ cursor: "default", borderColor: "#8fa5ae", color: "#8fa5ae" }}>
                Ø {uebersicht.oAntwortLaenge} Zeichen
              </span>
              {uebersicht.ergiebigste && (
                <span className="wow-chip" style={{ cursor: "default", borderColor: "#8fa5ae", color: "#8fa5ae" }}>
                  ergiebigste: {uebersicht.ergiebigste}
                </span>
              )}
            </div>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            {uebersicht.karten > 0 && (
              <button className="wow-btn primary" onClick={alle}>
                🎴 {gefiltert ? `${uebersicht.karten} sichtbare` : `Alle ${uebersicht.karten}`} Karten erstellen
              </button>
            )}
            <button className="wow-btn" onClick={() => onNavigate("lernen")}>Zum Lernen →</button>
          </div>
        </div>
      </section>

      {gesamtRoh > 0 && (
        <section
          aria-label="Vorschläge filtern"
          style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 18 }}
        >
          <input
            type="search"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="🔎 Karten durchsuchen …"
            aria-label="Kartenvorschläge nach Text durchsuchen"
            style={{
              flex: "1 1 220px", minWidth: 180, padding: "9px 12px", borderRadius: 10,
              border: "1px solid var(--wow-border, #3a3a3a)", background: "transparent",
              color: "inherit", fontSize: 13.5,
            }}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--wow-muted)" }}>
            Antwort ≥ {minLaenge} Zeichen
            <input
              type="range"
              min={0}
              max={80}
              step={10}
              value={minLaenge}
              onChange={(e) => setMinLaenge(Number(e.target.value))}
              aria-label="Mindestlänge der Antwort in Zeichen"
              style={{ accentColor: "#e0404d", width: 120 }}
            />
          </label>
          {gefiltert && (
            <button
              className="wow-btn"
              onClick={() => { setSuche(""); setMinLaenge(0); }}
              aria-label="Filter zurücksetzen"
            >
              Filter löschen
            </button>
          )}
        </section>
      )}

      {kollisionen.length > 0 && (
        <p
          role="status"
          style={{ marginTop: 14, color: "var(--red-ink-schlecht)", fontSize: 13 }}
        >
          ⚠️ {kollisionen.length} Frage(n) kommen in mehreren Notizen vor — bei gleicher Antwort
          wird jede Karte trotzdem nur einmal angelegt.
        </p>
      )}

      <h2 className="wow-section-title" style={{ marginTop: 24 }}>📝 Notizen mit Lernstoff · {gruppen.length}</h2>
      {!gruppen.length && (
        <p style={{ color: "var(--wow-muted)" }}>
          {gesamtRoh > 0 && gefiltert
            ? `Kein Vorschlag passt zu deinem Filter. Setz den Filter zurück, um wieder alle zu sehen.`
            : `Noch nichts gefunden. Schreib in deinen Notizen Zeilen wie „- Begriff: Erklärung" oder nutze Überschriften (## Thema) mit Erklärtext — dann macht RED daraus Karten.`}
        </p>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {gruppen.map((g) => {
          const auf = offen === g.notizId;
          return (
            <TiltCard key={g.notizId} intensity={5} glow={false} style={{ ["--wow-card-accent" as string]: "#3fb950" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 24 }}>🗂</span>
                <button onClick={() => setOffen(auf ? null : g.notizId)}
                  aria-expanded={auf}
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
                      <strong style={{ color: "var(--red-ink-marke)", fontSize: 13.5 }}>{k.front}</strong>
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
