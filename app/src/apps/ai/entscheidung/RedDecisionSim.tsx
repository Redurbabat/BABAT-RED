import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { neueDecision } from "../../brain/reasoning/services/ReasoningService";
import { simuliereEntscheidung, type Simulation } from "./services/DecisionSimService";

/* ============================================================
 * ⚖️ RED Decision Simulator — Optionen gegen deine Ziele & Themen abwägen,
 * dann optional in den AI Council. Ehrlicher Daten-Abgleich, keine Vorhersage.
 * ============================================================ */

const AKZENT = "#8fa5ae";

export function RedDecisionSim({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [frage, setFrage] = useState("");
  const [optionen, setOptionen] = useState(["", ""]);
  const [sim, setSim] = useState<Simulation | null>(null);

  const setOpt = (i: number, v: string) => setOptionen((o) => o.map((x, k) => (k === i ? v : x)));
  const addOpt = () => setOptionen((o) => (o.length >= 4 ? o : [...o, ""]));
  const simulieren = () => {
    // Guard an den Service angleichen: der filtert Optionen < 2 Zeichen heraus — ein
    // 1-Zeichen-„Optionen" ergäbe sonst eine leere Simulation trotz bestandenem UI-Check.
    const gefuellt = optionen.filter((o) => o.trim().length >= 2);
    if (!frage.trim() || gefuellt.length < 2) { showToast("Frage + mindestens 2 Optionen (je ≥ 2 Zeichen) eingeben."); return; }
    setSim(simuliereEntscheidung(db, frage, optionen));
  };

  const festhalten = () => {
    const titel = frage.trim() || "Entscheidung";
    update(neueDecision(titel).mutator);
    showToast("⚖️ Als Entscheidungs-Notiz festgehalten.");
    onNavigate("wissen");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⚖️ Decision Simulator</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wäge Optionen gegen deine offenen Ziele und Kernthemen ab — ehrlicher Daten-Abgleich, keine Vorhersage.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <input value={frage} onChange={(e) => setFrage(e.target.value)} placeholder="Worüber entscheidest du? z. B. Jobwechsel vs. bleiben"
            aria-label="Entscheidungsfrage" style={{ width: "100%", marginBottom: 10, fontSize: 14 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {optionen.map((o, i) => (
              <input key={i} value={o} onChange={(e) => setOpt(i, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + i)}`}
                aria-label={`Option ${i + 1}`} style={{ width: "100%" }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            {optionen.length < 4 && <button className="wow-chip" onClick={addOpt}>+ Option</button>}
            <button className="wow-btn" style={{ fontWeight: 600, marginLeft: "auto" }} onClick={simulieren}>Simulieren →</button>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>
            Basis: {db.ziele?.filter((z) => !z.done).length || 0} offene Ziele · deine Top-Themen aus Knowledge DNA.
          </div>
        </div>

        {sim && (
          <>
            {sim.empfehlung && (
              <div className="wow-card" style={{ padding: 14, marginBottom: 12, borderLeft: `3px solid ${AKZENT}` }}>
                <span style={{ fontSize: 11, letterSpacing: 1, opacity: 0.6 }}>DATEN-EMPFEHLUNG</span>
                <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>→ {sim.empfehlung}</div>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sim.optionen.map((a, i) => (
                <div key={i} className="wow-card" style={{ padding: 14, opacity: i === 0 ? 1 : 0.9 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div style={{ fontWeight: 700 }}>{i === 0 ? "🏆 " : ""}{a.option}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: AKZENT }}>{a.score}</div>
                  </div>
                  <div role="progressbar" aria-valuenow={Math.round(a.score)} aria-valuemin={0} aria-valuemax={100} aria-label="Options-Bewertung" style={{ height: 5, borderRadius: 3, margin: "8px 0", background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${a.score}%`, background: `linear-gradient(90deg, ${AKZENT}, #e0404d)` }} />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {a.dafuer.map((d, k) => <span key={"d" + k} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 7, background: "rgba(74,222,128,0.12)", color: "var(--red-ink-gut)" }}>✓ {d}</span>)}
                    {a.pruefen.map((d, k) => <span key={"p" + k} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 7, background: "rgba(244,114,182,0.12)", color: "#f7a8cf" }}>? {d}</span>)}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <button className="wow-btn" style={{ fontWeight: 600 }} onClick={() => { showToast("Öffne AI Council — stell dort deine Frage zur Debatte."); onNavigate("rat"); }}>
                🤝 Im AI Council vertiefen →
              </button>
              <button className="wow-chip" onClick={festhalten}>⚖️ Als Entscheidung festhalten</button>
            </div>
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Der Simulator wägt gegen deine eigenen Ziele & Themen ab — lokal, ohne Vorhersage-Magie. Die Wahl bleibt deine.
        </div>
      </div>
    </div>
  );
}
