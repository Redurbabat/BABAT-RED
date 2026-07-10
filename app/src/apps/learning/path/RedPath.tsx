import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { berechneGami } from "../lernen/services/GamificationService";
import { baueTagesplan, pathStatus, schrittMinuten, type PathSchritt } from "./services/PathService";

/* ============================================================
 * RED Path — deine geführte Tages-Session.
 *
 * Eine priorisierte „Heute"-Liste aus fälligen Karten, nahen Prüfungen,
 * schwachen Fächern und dem LEXIS-Tagesziel — jede Zeile mit Begründung
 * und Sprung in den passenden Bereich. Reine Ableitung (PathService),
 * kein neuer Speicher.
 * ============================================================ */

function SchrittKarte({ s, erledigt, onToggle, onNavigate }: {
  s: PathSchritt; erledigt: boolean; onToggle: () => void; onNavigate: (t: TabId) => void;
}) {
  return (
    <div className="wow-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", opacity: erledigt ? 0.55 : 1 }} data-e2e="path-schritt">
      {/* Bug-Fix Audit: echter Fortschritt — Schritt abhaken */}
      <button onClick={onToggle} aria-pressed={erledigt} aria-label={erledigt ? "Als offen markieren" : "Als erledigt markieren"}
        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, padding: 0 }} data-e2e="path-toggle">
        {erledigt ? "✅" : "⬜"}
      </button>
      <div style={{ fontSize: 26, lineHeight: 1 }}>{s.icon}</div>
      <div style={{ flex: 1, minWidth: 140 }}>
        <div style={{ fontWeight: 700, fontSize: 15.5, textDecoration: erledigt ? "line-through" : "none" }}>
          {s.titel}{s.anzahl ? <span className="wow-chip" style={{ fontSize: 10.5, marginLeft: 6 }}>{s.anzahl}</span> : null}
        </div>
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>🔎 {s.grund} · ⏱ ~{schrittMinuten(s)} min</div>
      </div>
      <button onClick={() => onNavigate(s.zielTab as TabId)} style={{ fontWeight: 600, whiteSpace: "nowrap" }}
        aria-label={`${s.titel} — jetzt starten`}>
        Los →
      </button>
    </div>
  );
}

export function RedPath({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const plan = useMemo(() => baueTagesplan(db), [db]);
  const status = useMemo(() => pathStatus(plan), [plan]);
  const gami = useMemo(() => berechneGami(db), [db]);
  // Bug-Fix Audit: echter Fortschritt statt „mehr Arbeit = höher" — Schritte lokal abhaken
  const [erledigt, setErledigt] = useState<Set<string>>(new Set());
  const key = (s: PathSchritt, i: number) => `${s.typ}-${i}`;
  const fertigAnz = plan.filter((s, i) => erledigt.has(key(s, i))).length;
  const proz = plan.length ? Math.round((fertigAnz / plan.length) * 100) : 100;

  const LOCALE = "de-CH";
  const heute = new Date().toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#67e8f9" />
      <div style={{ position: "relative", maxWidth: 720, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <GlowRing value={proz} size={54} color="#67e8f9" label={`${fertigAnz}/${plan.length}`} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🧭 RED Path</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }} role="status">
              Deine geführte Session für {heute} · Level {gami.level} · {gami.streak}🔥
              {plan.length > 0 && ` · ${fertigAnz}/${plan.length} erledigt`}
            </div>
          </div>
        </div>

        {plan.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 40 }}>✅</div>
            <h2 style={{ marginTop: 8 }}>Heute nichts Dringendes</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Keine fälligen Karten, keine nahe Prüfung. Freie Wiederholung gefällig?
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => onNavigate("recall")} style={{ fontWeight: 600 }}>🧠 RED Recall</button>
              <button onClick={() => onNavigate("flashcards")}>📇 Karteikarten</button>
            </div>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, opacity: 0.7, margin: "14px 0 12px" }}>
              {status.schritte} Schritt{status.schritte === 1 ? "" : "e"} für heute · ≈{status.faelligGesamt} Aufgaben · ⏱ ~{status.minuten} min gesamt —
              von oben nach unten, das Dringendste zuerst.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {plan.map((s, i) => (
                <SchrittKarte key={key(s, i)} s={s} erledigt={erledigt.has(key(s, i))}
                  onToggle={() => setErledigt((prev) => {
                    const n = new Set(prev);
                    if (n.has(key(s, i))) n.delete(key(s, i)); else n.add(key(s, i));
                    return n;
                  })}
                  onNavigate={onNavigate} />
              ))}
            </div>
            {fertigAnz === plan.length && plan.length > 0 && (
              <div className="wow-card" style={{ padding: 14, textAlign: "center", marginTop: 10 }} data-e2e="path-fertig">
                🎉 Alle {plan.length} Schritte erledigt — starker Tag!
              </div>
            )}
            <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
              RED Path leitet ab, was heute am meisten bringt — es speichert nichts Eigenes.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
