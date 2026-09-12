import { useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { iso } from "../../../../utils/date";
import type { SrsBewertung } from "../../lernen/services/LernenService";
import { leseLexis, wortAntwort } from "../services/LexisService";
import { haertefallListe, haertefallUebersicht, toggleDrill } from "../services/HaertefallService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";

/* 🔥 RED LEXIS — Härtefälle: die am schwersten sitzenden Wörter
 * fächerübergreifend, plus ein kompakter Drill (SM-2 über wortAntwort).
 * Rein aus den vorhandenen SM-2-Feldern abgeleitet — kein neuer Speicher. */

const BEWERTUNGEN: { b: SrsBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "Nochmal", farbe: "#f87171" },
  { b: 1, label: "Schwer", farbe: "#fbbf24" },
  { b: 2, label: "Gut", farbe: "#4ade80" },
  { b: 3, label: "Einfach", farbe: "#34d399" },
];

/** Ziegel für sehr harte, Gold für knifflige Wörter (Gold-Graphit-Palette). */
const scoreFarbe = (s: number) => (s >= 75 ? "#b5675f" : "#e0404d");

export function LexisHaertefaelle() {
  const [db, update] = useDB();
  const [drill, setDrill] = useState<string[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [offen, setOffen] = useState(false);

  const lexis = leseLexis(db);
  const sprache = lexis.sprachen[lexis.aktiv];
  const woerter: LexisWort[] = sprache?.woerter ?? [];
  const heute = iso(new Date());
  const liste = haertefallListe(woerter, heute, { max: 20 });
  const info = haertefallUebersicht(woerter, heute);

  // ---------- Drill-Modus ----------
  if (drill) {
    const aktuelles = woerter.find((w) => w.id === drill[idx]);
    if (idx >= drill.length || !aktuelles) {
      return (
        <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
          <h4 style={{ margin: 0 }}>✅ Härtefall-Drill fertig!</h4>
          <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.75 }}>
            {drill.length} schwere{drill.length === 1 ? "s Wort" : " Wörter"} geübt — gut festgehalten.
          </p>
          <button style={{ marginTop: 12, fontWeight: 600 }} onClick={() => setDrill(null)}>
            Zurück zur Liste
          </button>
        </div>
      );
    }
    const antworten = (b: SrsBewertung) => {
      update(wortAntwort(aktuelles.id, b));
      setOffen(false);
      setIdx((i) => i + 1);
    };
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ fontSize: 12, opacity: 0.65 }}>🔥 Härtefall {idx + 1} / {drill.length}</div>
        <button className="wow-card" onClick={() => setOffen((v) => !v)}
          aria-label={offen ? "Wort zudecken" : "Übersetzung aufdecken"}
          style={{ padding: 26, textAlign: "center", cursor: "pointer", minHeight: 140 }}>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{aktuelles.emoji ? aktuelles.emoji + " " : ""}{aktuelles.wort}</div>
          {offen ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 20, color: "var(--wow-accent, #f59e0b)" }}>{aktuelles.uebers}</div>
              {aktuelles.bsp && (
                <div style={{ fontSize: 13, opacity: 0.7, marginTop: 8, fontStyle: "italic" }}>
                  „{aktuelles.bsp}“ — {aktuelles.bspUebers}
                </div>
              )}
            </div>
          ) : (
            <div style={{ fontSize: 12, opacity: 0.5, marginTop: 10 }}>Tippen zum Aufdecken</div>
          )}
        </button>
        {offen && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {BEWERTUNGEN.map((x) => (
              <button key={x.b} onClick={() => antworten(x.b)}
                style={{ padding: "10px 0", fontWeight: 600, borderColor: x.farbe, color: x.farbe }}>
                {x.label}
              </button>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center" }}>
          <SpeakButton text={aktuelles.wort + (offen && aktuelles.bsp ? ". " + aktuelles.bsp : "")} label="Anhören" className="wow-chip" />
          <button onClick={() => setDrill(null)} style={{ fontSize: 12, opacity: 0.6 }}>Drill beenden</button>
        </div>
      </div>
    );
  }

  // ---------- Listen-Modus ----------
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <strong style={{ fontSize: 14 }}>🔥 Härtefälle — schwer sitzende Wörter</strong>
        {info.gesamt > 0 && (
          <span style={{ fontSize: 11.5, opacity: 0.7 }}>
            {info.gesamt} knifflig · {info.sehrHart} sehr hart · Ø {info.schnitt}
          </span>
        )}
      </div>

      {liste.length === 0 ? (
        <p style={{ margin: "10px 0 0", fontSize: 12.5, opacity: 0.7 }}>
          🎉 Keine Härtefälle — dein geübter Wortschatz sitzt locker. Übe weiter,
          dann tauchen hier automatisch die kniffligen Wörter auf.
        </p>
      ) : (
        <>
          <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
            {liste.map(({ wort, score }) => (
              <div key={wort.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span title={`Schwierigkeit ${score} von 100`}
                  style={{ width: 34, textAlign: "center", fontSize: 12, fontWeight: 700,
                    color: scoreFarbe(score), borderRadius: 6, padding: "2px 0",
                    background: "rgba(148,163,184,0.12)" }}>
                  {score}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {wort.emoji ? wort.emoji + " " : ""}{wort.wort} <span style={{ opacity: 0.6, fontWeight: 400 }}>— {wort.uebers}</span>
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.55, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {wort.thema} · {wort.niveau}
                  </div>
                </div>
                <button className="wow-chip" style={{ fontSize: 11, cursor: "pointer", flexShrink: 0,
                    borderColor: wort.drill ? "#b5675f" : undefined, color: wort.drill ? "var(--red-ink-schlecht)" : undefined }}
                  aria-pressed={!!wort.drill}
                  aria-label={wort.drill ? `${wort.wort} nicht mehr als Härtefall markieren` : `${wort.wort} als Härtefall markieren`}
                  title={wort.drill ? "Aus dem Extra-Drill nehmen" : "Für Extra-Drill markieren"}
                  onClick={() => update(toggleDrill(wort.id))}>
                  {wort.drill ? "🔥 markiert" : "＋ markieren"}
                </button>
              </div>
            ))}
          </div>
          <button style={{ marginTop: 12, fontWeight: 600, color: "var(--wow-accent, #f59e0b)", borderColor: "var(--wow-accent, #f59e0b)" }}
            aria-label={`Die ${liste.length} schwersten Wörter jetzt üben`}
            onClick={() => { setDrill(liste.map((x) => x.wort.id)); setIdx(0); setOffen(false); }}>
            ▶ Diese {liste.length} Wörter üben
          </button>
        </>
      )}
    </div>
  );
}
