import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseRedOs, notizTyp } from "../wissen/services/WissenService";
import {
  schreibeMorningBrief, schreibeWeeklyReview, neueDecision, meetingCleanup, vaultDiagnose,
} from "./services/ReasoningService";

/* ============================================================
 * 🔁 RED Reasoning — die Rückkopplungsschleife aus dem PDF: RED liest deine
 * Notizen/Daten und schreibt STRUKTURIERTE Notizen zurück. Lokal, deterministisch;
 * die KI (Agenten) kann die Ergebnisse zusätzlich veredeln.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedReasoning({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [decTitel, setDecTitel] = useState("");
  const diag = useMemo(() => vaultDiagnose(db), [db]);
  const meetings = useMemo(() => leseRedOs(db).notizen.filter((n) => !n.vorlage && notizTyp(n) === "meeting"), [db]);

  const total = diag.duplikate.length + diag.waisen.length + diag.veraltet.length + diag.ghosts.length;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔁 RED Reasoning</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Aus Notizen werden wiederholbare Arbeitszyklen: RED schreibt strukturierte Notizen zurück (lokal, KI optional).
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 12 }}>
          <Karte icon="🌅" titel="Morning Brief" text="Was war gestern zentral, was ist heute fällig, wo ist der höchste Hebel — geschrieben in die heutige Daily-Notiz.">
            <button className="wow-btn" style={{ fontWeight: 600 }}
              onClick={() => { update(schreibeMorningBrief()); showToast("🌅 Morning Brief in die Daily-Notiz geschrieben."); onNavigate("wissen"); }}>
              Brief erzeugen →
            </button>
          </Karte>

          <Karte icon="📊" titel="Weekly Review" text="Wochenbilanz aus deinen Daten (Finanzen, Gewohnheiten, Karten, Notizen) — in die Weekly-Notiz.">
            <button className="wow-btn" style={{ fontWeight: 600 }}
              onClick={() => { update(schreibeWeeklyReview()); showToast("📊 Weekly Review in die Weekly-Notiz geschrieben."); onNavigate("wissen"); }}>
              Review erzeugen →
            </button>
          </Karte>

          <Karte icon="🤝" titel="Meeting Cleanup" text={`Bringt Struktur (Zusammenfassung · Entscheidungen · Action Items · Offene Fragen) in deine Meeting-Notizen. ${meetings.length} Meeting-Notiz${meetings.length === 1 ? "" : "en"}.`}>
            <button className="wow-btn" style={{ fontWeight: 600 }} disabled={!meetings.length}
              onClick={() => { update(meetingCleanup(meetings[0].id)); showToast(`🤝 „${meetings[0].titel}" strukturiert.`); onNavigate("wissen"); }}>
              {meetings.length ? "Neueste strukturieren →" : "Keine Meeting-Notiz"}
            </button>
          </Karte>

          <Karte icon="⚖️" titel="Decision Journal" text="Eine Entscheidung dokumentieren: Situation · Optionen · Annahmen · Risiken · Outcome. Wird über die Zeit dein bestes System.">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <input value={decTitel} onChange={(e) => setDecTitel(e.target.value)} placeholder="Worum geht es?"
                aria-label="Titel der Entscheidung" style={{ flex: "1 1 140px", minWidth: 120 }}
                onKeyDown={(e) => { if (e.key === "Enter" && decTitel.trim()) { update(neueDecision(decTitel).mutator); showToast("⚖️ Entscheidungs-Notiz angelegt."); setDecTitel(""); onNavigate("wissen"); } }} />
              <button className="wow-btn" style={{ fontWeight: 600 }} disabled={!decTitel.trim()}
                onClick={() => { update(neueDecision(decTitel).mutator); showToast("⚖️ Entscheidungs-Notiz angelegt."); setDecTitel(""); onNavigate("wissen"); }}>
                Anlegen
              </button>
            </div>
          </Karte>
        </div>

        {/* Vault Cleanup — Diagnose */}
        <div className="wow-card" style={{ padding: 16, marginTop: 14, borderLeft: `3px solid ${AKZENT}` }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>🧹 Vault Cleanup — {total === 0 ? "alles sauber ✨" : `${total} Fundstellen`}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Zahl label="Duplikate" wert={diag.duplikate.length} />
            <Zahl label="Waisen (ohne Links)" wert={diag.waisen.length} />
            <Zahl label="Veraltet (>90 T.)" wert={diag.veraltet.length} />
            <Zahl label="Kaputte [[Links]]" wert={diag.ghosts.length} />
          </div>
          {diag.ghosts.length > 0 && (
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
              z. B. „{diag.ghosts[0].von}" → [[{diag.ghosts[0].ziel}]] (Ziel fehlt).
            </div>
          )}
          <button className="wow-chip" style={{ fontSize: 12.5, marginTop: 10 }} onClick={() => onNavigate("wissen")}>
            Im Wissens-Bereich beheben →
          </button>
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          Alles lokal. Privat: Reasoning liest/schreibt nur deine Wissens-Notizen — Tagebuch, Tresor und Intima bleiben unberührt.
        </div>
      </div>
    </div>
  );
}

function Karte({ icon, titel, text, children }: { icon: string; titel: string; text: string; children: React.ReactNode }) {
  return (
    <div className="wow-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontWeight: 700 }}>{titel}</div>
      <div style={{ fontSize: 13, opacity: 0.8, flex: 1 }}>{text}</div>
      {children}
    </div>
  );
}

function Zahl({ label, wert }: { label: string; wert: number }) {
  return (
    <div className="wow-chip" style={{ fontSize: 12.5 }}>
      {label}: <b style={{ color: wert ? "#e0404d" : "#4ade80" }}>{wert}</b>
    </div>
  );
}
