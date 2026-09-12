import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { berechneGami } from "../lernen/services/GamificationService";
import { baueTagesplan, pathStatus, type PathSchritt } from "./services/PathService";
import { schaetzeDauerMin, formatiereDauer, pathMotivation } from "./services/PathZusammenfassung";

/* ============================================================
 * RED Path — deine geführte Tages-Session.
 *
 * Eine priorisierte „Heute"-Liste aus fälligen Karten, nahen Prüfungen,
 * schwachen Fächern und dem LEXIS-Tagesziel — jede Zeile mit Begründung
 * und Sprung in den passenden Bereich. Reine Ableitung (PathService),
 * kein neuer Speicher.
 * ============================================================ */

function SchrittKarte({ s, onNavigate }: { s: PathSchritt; onNavigate: (t: TabId) => void }) {
  return (
    <div className="wow-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ fontSize: 26, lineHeight: 1 }}>{s.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 15.5 }}>{s.titel}</div>
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>🔎 {s.grund}</div>
      </div>
      <button onClick={() => onNavigate(s.zielTab as TabId)} style={{ fontWeight: 600, whiteSpace: "nowrap" }}
        aria-label={`${s.titel} öffnen`} title={`${s.titel} öffnen`}>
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
  const dauerMin = useMemo(() => schaetzeDauerMin(plan), [plan]);
  const motivation = useMemo(() => pathMotivation(plan), [plan]);
  const gami = useMemo(() => berechneGami(db), [db]);

  const heute = new Date().toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#8fa5ae" />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <GlowRing value={Math.min(100, status.schritte * 25)} size={54} color="#8fa5ae" />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🧭 RED Path</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Deine geführte Session für {heute} · Level {gami.level} · {gami.streak}🔥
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
            <div
              role="status"
              className="wow-card"
              style={{
                marginTop: 14,
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderColor: "rgba(143,165,174,0.35)",
              }}
            >
              <div style={{ fontSize: 13.5, flex: 1, minWidth: 0 }}>{motivation}</div>
              {dauerMin > 0 && (
                <div
                  style={{ fontSize: 12.5, fontWeight: 700, color: "var(--red-ink-marke)", whiteSpace: "nowrap" }}
                  title="Grobe Zeitschätzung für die ganze Session"
                >
                  ⏱ ca. {formatiereDauer(dauerMin)}
                </div>
              )}
            </div>
            <p style={{ fontSize: 13, opacity: 0.7, margin: "12px 0 12px" }}>
              {status.schritte} Schritt{status.schritte === 1 ? "" : "e"} für heute
              {status.faelligGesamt > 0 && <> · ca. <strong>{status.faelligGesamt}</strong> fällige Aufgaben</>} — von oben nach unten,
              das Dringendste zuerst.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {plan.map((s, i) => (
                <SchrittKarte key={`${s.typ}-${i}`} s={s} onNavigate={onNavigate} />
              ))}
            </div>
            <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
              RED Path leitet ab, was heute am meisten bringt — es speichert nichts Eigenes.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
