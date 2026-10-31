import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { GRAMM } from "../data/grammatik";
import type { GrammThema } from "../data/grammatik";
import { lexisBonusXp } from "../services/LexisService";
import { addNode, refKnoten, hebeMastery } from "../../lexisgraph/services/LexisGraphService";
import { sanitizeHtml } from "../../../../utils/sanitize";

/* 📐 Grammatik-Studio (Migration aus dem alten Bereich „Sprachen").
 * WIEDERVERWENDET die kuratierten GRAMM-Daten (eine Quelle!) und bringt
 * sie in den LEXIS-Look: Niveau-Chips → Themen-Karten → Erklärung,
 * Beispiele und Übungen mit sofortigem Feedback + XP über die
 * LEXIS-Gamification. Erste Sprache mit Grammatik-Daten: Deutsch. */

export function GrammatikStudio({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();
  const niveaus = Object.keys(GRAMM);
  const [niveau, setNiveau] = useState(niveaus[0] ?? "A1");
  const [themaId, setThemaId] = useState<string | null>(null);
  const [antworten, setAntworten] = useState<Record<number, number>>({});

  const themen = GRAMM[niveau] ?? [];
  const thema: GrammThema | undefined = themen.find((t) => t.id === themaId);

  const antworte = (frageIdx: number, antwortIdx: number) => {
    if (!thema || antworten[frageIdx] !== undefined) return;
    const richtig = antwortIdx === thema.übung[frageIdx].r;
    const neu = { ...antworten, [frageIdx]: antwortIdx };
    setAntworten(neu);
    if (Object.keys(neu).length === thema.übung.length) {
      const punkte = thema.übung.filter((u, i) => neu[i] === u.r).length;
      update(lexisBonusXp(punkte, "de"));
      const knoten = refKnoten(db, thema.id);
      if (knoten && thema.übung.length > 0) update(hebeMastery(knoten.id, punkte / thema.übung.length * 100));
      showToast(`📐 ${punkte}/${thema.übung.length} richtig — +${punkte} XP`);
    } else if (!richtig) {
      showToast(`Richtig wäre: ${thema.übung[frageIdx].a[thema.übung[frageIdx].r]}`);
    }
  };

  if (thema) {
    const fertig = Object.keys(antworten).length === thema.übung.length;
    const imNetz = !!refKnoten(db, thema.id); // LX-011: Thema schon im Lern-Graph?
    return (
      <div className="wow-card" style={{ padding: 18, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <h2 style={{ margin: 0 }}>{thema.ico} {thema.name}</h2>
          <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "rgba(245,158,11,0.16)", color: "var(--red-ink-warn)" }}>{niveau}</span>
          <button disabled={imNetz} data-e2e="gramm-ins-netz" style={{ fontSize: 13, ...(imNetz ? { opacity: 0.55 } : {}) }}
            title={imNetz ? "Bereits im Lern-Graph" : "Als Grammatik-Knoten in den Lern-Graph aufnehmen"}
            onClick={() => {
              if (imNetz) return;
              update(addNode({
                type: "grammatik", title: thema.name,
                description: thema.erkl.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160),
                language: "de", level: niveau, tags: ["grammatik"], mastery: 0,
                ref: { art: "grammatik", refId: thema.id },
              }));
              showToast("🕸 Ins Lern-Netz aufgenommen");
            }}>
            🕸 {imNetz ? "Im Netz" : "Ins Lern-Netz"}
          </button>
          <button onClick={() => { setThemaId(null); setAntworten({}); }} style={{ marginLeft: "auto", fontSize: 13 }}>← Themen</button>
        </div>
        {/* Kuratierte Daten, trotzdem durch den EINEN Sanitizer (Scout TOP 5 #1) */}
        <div style={{ padding: 12, borderRadius: 12, background: "var(--panel-2)", lineHeight: 1.6 }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(thema.erkl) }} />
        <div style={{ display: "grid", gap: 4 }}>
          {thema.bsp.map((b, i) => (
            <div key={i} style={{ fontSize: 14, fontStyle: "italic" }} dangerouslySetInnerHTML={{ __html: sanitizeHtml("„" + b + "“") }} />
          ))}
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          <strong style={{ fontSize: 14 }}>✏️ Übung ({Object.keys(antworten).length}/{thema.übung.length})</strong>
          {thema.übung.map((u, i) => {
            const gewaehlt = antworten[i];
            return (
              <div key={i} className="wow-card" style={{ padding: 12 }}>
                <div style={{ marginBottom: 8 }}>{u.f}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {u.a.map((a, j) => {
                    const stil = gewaehlt === undefined ? {}
                      : j === u.r ? { borderColor: "#34d399", color: "var(--red-ink-gut)" }
                        : j === gewaehlt ? { borderColor: "#f87171", color: "var(--red-ink-schlecht)" } : { opacity: 0.5 };
                    return (
                      <button key={j} disabled={gewaehlt !== undefined}
                        onClick={() => antworte(i, j)} style={{ fontSize: 13, ...stil }}>
                        {a}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {fertig && (
            <button style={{ fontWeight: 600, justifySelf: "start" }}
              onClick={() => setAntworten({})}>
              🔁 Übung wiederholen
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 13, opacity: 0.75 }}>📐 Deutsche Grammatik ·</span>
        {niveaus.map((n) => (
          <button key={n} aria-pressed={niveau === n} onClick={() => setNiveau(n)}
            style={{ fontSize: 13, ...(niveau === n ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
            {n}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
        {themen.map((t) => (
          <button key={t.id} className="wow-card"
            onClick={() => { setThemaId(t.id); setAntworten({}); }}
            style={{ padding: 14, textAlign: "left", cursor: "pointer", display: "grid", gap: 4 }}>
            <strong>{t.ico} {t.name}</strong>
            <span style={{ fontSize: 12, opacity: 0.65 }}>{t.übung.length} Übungsfragen</span>
          </button>
        ))}
      </div>
      <p style={{ fontSize: 11, opacity: 0.5, margin: 0 }}>
        Kuratierte Grammatik-Themen (aus dem RED-Sprachen-Fundus) · richtige
        Antworten geben XP · Kurmancî-Grammatik folgt mit echter Quelle.
      </p>
    </div>
  );
}
