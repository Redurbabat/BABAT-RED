import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { fmtDate } from "../../../utils/date";
import { GYM_UEBUNGEN, epley1RM, type GymUebung } from "./data/uebungen";
import { TRAININGSPLAENE, type Trainingsplan } from "./data/trainingsplaene";
import { addGymLog, bestwert, gymWochenStatistik, leseGymLogs, loescheGymLog, verlaufFuer } from "./services/GymService";
import { GymVerlaufChart } from "./components/GymVerlaufChart";
import { GymExerciseScene } from "./components/GymExerciseScene";
import { GymActiveTraining } from "./components/GymActiveTraining";
import { GymDashboard } from "./components/GymDashboard";
import { loadSession } from "../../settings/cloud/services/CloudService";
import { holeCloudSchluessel } from "../../settings/cloud/services/cloudSchluessel";

/* ============================================================
 * 🏋️ RED Gym (Nachtschicht Block 5) — Health bekommt Muskeln:
 * 14 Übungen mit Technik/Fehlern/Tipp, 1RM-Rechner (Epley),
 * Pausen-Timer (60/90/120/180 s) und lokales Trainings-Log mit
 * Verlauf. Bewusst OHNE 3D und OHNE Supabase (Nacht-Regeln) —
 * Inhalte vor Show. Health-Akzent #FF5C7A (A3).
 * ============================================================ */

const AKZENT = "#FF5C7A";
type GymTab = "dashboard" | "uebungen" | "plaene" | "training" | "log" | "rechner";
const GERAET_FILTER = ["Alle", "Langhantel", "Kurzhantel", "Maschine/Kabel", "Körpergewicht"] as const;
const LEVEL_FILTER = ["Alle", "Anfänger", "Mittel", "Fortgeschritten"] as const;

function schwierigkeitsstufe(uebung: GymUebung): (typeof LEVEL_FILTER)[number] {
  if (["kniebeuge", "kreuzheben", "schulterdruecken", "klimmzug", "dips", "ab_rollout"].includes(uebung.id)) return "Fortgeschritten";
  if (["bankdruecken", "rudern_lh", "rdl", "ausfallschritt", "beinpresse", "kabelrudern"].includes(uebung.id)) return "Mittel";
  return "Anfänger";
}
const MUSKEL_FILTER = ["Alle", "Brust", "Rücken", "Schultern", "Bizeps", "Trizeps", "Beine", "Gesäß", "Core"] as const;

export function RedGym({ showToast }: { showToast: (m: string) => void }) {
  const [db] = useDB();
  const [tab, setTab] = useState<GymTab>("dashboard");
  const [offen, setOffen] = useState<GymUebung | null>(null);
  const [filter, setFilter] = useState<(typeof MUSKEL_FILTER)[number]>("Alle");
  const [geraetFilter, setGeraetFilter] = useState<(typeof GERAET_FILTER)[number]>("Alle");
  const [levelFilter, setLevelFilter] = useState<(typeof LEVEL_FILTER)[number]>("Alle");
  const [suche, setSuche] = useState("");
  const [activePlan, setActivePlan] = useState<Trainingsplan | null>(null);
  const wochenStats = gymWochenStatistik(db);
  const sichtbareUebungen = GYM_UEBUNGEN.filter((u) => {
    const passtMuskel = filter === "Alle" || u.muskeln.some((m) => m.toLowerCase().includes(filter.toLowerCase()));
    const passtGeraet = geraetFilter === "Alle" || u.equipment === geraetFilter;
    const passtLevel = levelFilter === "Alle" || schwierigkeitsstufe(u) === levelFilter;
    const passtSuche = !suche.trim() || `${u.name} ${u.muskeln.join(" ")} ${u.equipment}`.toLowerCase().includes(suche.toLowerCase());
    return passtMuskel && passtGeraet && passtLevel && passtSuche;
  });
  const startPlan = (plan: Trainingsplan) => {
    setActivePlan(plan);
    setTab("training");
    setOffen(null);
    showToast(`${plan.name} gestartet. Deine erste Übung ist bereit.`);
  };

  return (
    <div className="red-gym-app" style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 860, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div className="gym-app-header">
          <div>
            <p className="red-kicker">RED HEALTH OS · TRAINING</p>
            <h1 style={{ margin: 0, fontSize: 30 }}>🏋️ RED Gym</h1>
          </div>
          <div className="gym-app-status"><span /> Lokal gespeichert · RED Motion aktiv</div>
        </div>
        <div style={{ fontSize: 12.5, opacity: 0.65, marginBottom: 12 }}>
          {GYM_UEBUNGEN.length} Übungen · Training loggen · alles bleibt lokal auf deinem Gerät.
        </div>
        <div className="gym-stat-row" aria-label="Trainingsstatistik dieser Woche">
          <div><strong>{wochenStats.einheiten}</strong><span>Einheiten diese Woche</span></div>
          <div><strong>{wochenStats.saetze}</strong><span>geloggte Sätze</span></div>
          <div><strong>{wochenStats.volumen.toLocaleString("de-CH")} kg</strong><span>Trainingsvolumen</span></div>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
          <button className="wow-chip" aria-pressed={tab === "dashboard"}
            onClick={() => { setTab("dashboard"); setOffen(null); }}
            style={{ cursor: "pointer", ...(tab === "dashboard" ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : {}) }}>
            Übersicht
          </button>
          {([["uebungen", "📖 Übungen"], ["log", "📓 Trainings-Log"], ["rechner", "🧮 1RM & Timer"]] as [GymTab, string][]).map(([t, l]) => (
            <button key={t} className="wow-chip" aria-pressed={tab === t}
              onClick={() => { setTab(t); setOffen(null); }}
              style={{ cursor: "pointer", ...(tab === t ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : {}) }}>
              {l}
            </button>
          ))}
          <button className="wow-chip" aria-pressed={tab === "plaene"}
            onClick={() => { setTab("plaene"); setOffen(null); }}
            style={{ cursor: "pointer", ...(tab === "plaene" ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : {}) }}>
            Trainingspläne
          </button>
        </div>

        {tab === "dashboard" && <GymDashboard plans={TRAININGSPLAENE} stats={wochenStats} onStartPlan={startPlan} onOpenPlans={() => setTab("plaene")} />}

        {tab === "uebungen" && (offen
          ? <UebungDetail u={offen} onZurueck={() => setOffen(null)} />
          : (
            <div className="gym-library">
              <div className="gym-library-tools">
                <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Übungen oder Muskel suchen …" aria-label="Übungssuche" />
                <div className="gym-filter-row" role="group" aria-label="Muskelgruppe">
                  {MUSKEL_FILTER.map((m) => <button key={m} className={`gym-filter ${filter === m ? "active" : ""}`} onClick={() => setFilter(m)} aria-pressed={filter === m}>{m}</button>)}
                </div>
                <div className="gym-filter-row" role="group" aria-label="Equipment">
                  {GERAET_FILTER.map((g) => <button key={g} className={`gym-filter ${geraetFilter === g ? "active" : ""}`} onClick={() => setGeraetFilter(g)} aria-pressed={geraetFilter === g}>{g}</button>)}
                </div>
                <div className="gym-filter-row" role="group" aria-label="Schwierigkeit">
                  {LEVEL_FILTER.map((level) => <button key={level} className={`gym-filter ${levelFilter === level ? "active" : ""}`} onClick={() => setLevelFilter(level)} aria-pressed={levelFilter === level}>{level}</button>)}
                </div>
              </div>
              <div className="gym-exercise-grid">
              {sichtbareUebungen.map((u) => {
                const best = bestwert(db, u.id);
                return (
                  <button key={u.id} className="wow-card gym-exercise-card" onClick={() => setOffen(u)}>
                    <span className="gym-exercise-icon">{u.emoji}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <strong>{u.name}</strong>
                      <span className="gym-exercise-meta">{u.muskeln.join(" · ")}</span>
                    </span>
                    {best && <span style={{ fontSize: 11, color: AKZENT, fontWeight: 700 }}>Best: {best.gewicht} kg × {best.wdh}</span>}
                  </button>
                );
              })}
              </div>
              {!sichtbareUebungen.length && <p className="red-muted">Keine passende Übung gefunden.</p>}
            </div>
          ))}

        {tab === "plaene" && (
          <Trainingsplaene
            onStart={startPlan}
            onOpenExercise={(id) => {
              const uebung = GYM_UEBUNGEN.find((item) => item.id === id);
              if (uebung) { setOffen(uebung); setTab("uebungen"); }
            }}
          />
        )}

        {tab === "training" && activePlan && <GymActiveTraining plan={activePlan} showToast={showToast} onFinish={() => { setActivePlan(null); setTab("dashboard"); showToast("Training beendet. Deine Sätze sind lokal gespeichert."); }} />}

        {tab === "log" && <TrainingsLog showToast={showToast} initialExerciseId={GYM_UEBUNGEN[0].id} />}

        {tab === "rechner" && (
          <div style={{ display: "grid", gap: 12 }}>
            <EinRmRechner />
            <PausenTimer />
          </div>
        )}
      </div>
    </div>
  );
}

function Trainingsplaene({ onStart, onOpenExercise }: { onStart: (plan: Trainingsplan) => void; onOpenExercise: (id: string) => void }) {
  return (
    <section className="gym-plan-grid" aria-label="Trainingspläne">
      {TRAININGSPLAENE.map((plan) => (
        <article key={plan.id} className="wow-card gym-plan-card">
          <p className="red-kicker">{plan.dauer}</p>
          <h2>{plan.name}</h2>
          <strong>{plan.fokus}</strong>
          <p>{plan.beschreibung}</p>
          <div className="gym-plan-exercises">
            {plan.uebungIds.map((id, index) => {
              const exercise = GYM_UEBUNGEN.find((item) => item.id === id);
              return exercise ? <button key={id} onClick={() => onOpenExercise(id)}>{String(index + 1).padStart(2, "0")} {exercise.name}</button> : null;
            })}
          </div>
          <button className="wow-btn primary" onClick={() => onStart(plan)}>Training starten</button>
        </article>
      ))}
    </section>
  );
}

function UebungDetail({ u, onZurueck }: { u: GymUebung; onZurueck: () => void }) {
  const [db] = useDB();
  const verlauf = verlaufFuer(db, u.id).slice(0, 5);
  return (
    <div className="wow-card" style={{ padding: 18 }}>
      <GymExerciseScene exercise={u} />
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 30 }}>{u.emoji}</span>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{u.name}</h2>
          <div style={{ fontSize: 12, opacity: 0.65 }}>{u.muskeln.join(" · ")} · {u.equipment}</div>
        </div>
        <button onClick={onZurueck} style={{ fontSize: 13 }}>← Liste</button>
      </div>
      <h4 style={{ margin: "12px 0 6px" }}>✅ So geht's</h4>
      <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7 }}>
        {u.schritte.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <h4 style={{ margin: "12px 0 6px" }}>⚠️ Typische Fehler</h4>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.7 }}>
        {u.fehler.map((f, i) => <li key={i}>{f}</li>)}
      </ul>
      <p style={{ margin: "12px 0 0", fontSize: 13.5 }}>💡 <strong>Tipp:</strong> {u.tipp}</p>
      <GymVerlaufChart db={db} uebungId={u.id} />
      {verlauf.length > 0 && (
        <>
          <h4 style={{ margin: "14px 0 6px" }}>📈 Deine letzten Einheiten</h4>
          <div style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
            {verlauf.map((l) => (
              <div key={l.id} style={{ display: "flex", gap: 8 }}>
                <span style={{ opacity: 0.6 }}>{fmtDate(l.datum)}</span>
                <span>{l.gewicht > 0 ? `${l.gewicht} kg` : "Körpergewicht"} × {l.wdh} Wdh × {l.saetze} Sätze</span>
                <span style={{ opacity: 0.55 }}>≈ 1RM {epley1RM(l.gewicht, l.wdh)} kg</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TrainingsLog({ showToast, initialExerciseId }: { showToast: (m: string) => void; initialExerciseId: string }) {
  const [db, update] = useDB();
  const [uebungId, setUebungId] = useState(GYM_UEBUNGEN[0].id);
  const [gewicht, setGewicht] = useState("");
  const [wdh, setWdh] = useState("8");
  const [saetze, setSaetze] = useState("3");
  const logs = leseGymLogs(db).slice().sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 30);
  const name = (id: string) => GYM_UEBUNGEN.find((u) => u.id === id)?.name ?? id;

  useEffect(() => setUebungId(initialExerciseId), [initialExerciseId]);

  const speichern = () => {
    const g = parseFloat(gewicht.replace(",", ".")) || 0;
    const w = parseInt(wdh) || 0;
    const s = parseInt(saetze) || 0;
    if (w < 1 || s < 1) { showToast("Wiederholungen und Sätze angeben."); return; }
    update(addGymLog(uebungId, g, w, s));
    showToast(`💪 ${name(uebungId)}: ${g > 0 ? g + " kg × " : ""}${w} Wdh × ${s} Sätze geloggt.`);
    setGewicht("");
  };

  // ☁️ Ehrlicher Cloud-Status (Betreiber-Freigabe 2026-07-10): der app-weite
  // E2E-Auto-Sync sichert auch Gym-Logs — sofern angemeldet + entsperrt + Auto an.
  const cloudAktiv = !!loadSession() && !!holeCloudSchluessel() && !!db.settings.cloud?.auto;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ fontSize: 11.5, opacity: 0.7 }} data-e2e="gym-cloud-status">
        {cloudAktiv
          ? "☁️ Cloud-Sync aktiv — jede Einheit wird verschlüsselt auf Supabase gesichert."
          : "☁️ Cloud-Sync inaktiv — in Einstellungen → Cloud anmelden, Backup entsperren und „Automatisch sichern“ anhaken."}
      </div>
      <div className="wow-card" style={{ padding: 14, display: "grid", gap: 8 }}>
        <strong>＋ Einheit loggen</strong>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={uebungId} onChange={(e) => setUebungId(e.target.value)} aria-label="Übung" style={{ flex: 1, minWidth: 160 }}>
            {GYM_UEBUNGEN.map((u) => <option key={u.id} value={u.id}>{u.emoji} {u.name}</option>)}
          </select>
          <input inputMode="decimal" placeholder="kg (leer = Körpergew.)" value={gewicht} onChange={(e) => setGewicht(e.target.value)} aria-label="Gewicht" style={{ width: 150 }} />
          <input inputMode="numeric" placeholder="Wdh" value={wdh} onChange={(e) => setWdh(e.target.value)} aria-label="Wiederholungen" style={{ width: 70 }} />
          <input inputMode="numeric" placeholder="Sätze" value={saetze} onChange={(e) => setSaetze(e.target.value)} aria-label="Sätze" style={{ width: 70 }} />
          <button className="wow-btn primary" onClick={speichern} data-e2e="gym-log-speichern">💾 Loggen</button>
        </div>
      </div>
      {logs.length === 0 ? (
        <div className="wow-card" style={{ padding: 20, textAlign: "center", display: "grid", gap: 8, justifyItems: "center" }}>
          <span style={{ fontSize: 30 }} aria-hidden="true">📓</span>
          <strong>Noch kein Training geloggt</strong>
          <span style={{ fontSize: 13, opacity: 0.7 }}>Wähle oben eine Übung und logge deinen ersten Satz — der Verlauf wächst mit.</span>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 6 }}>
          {logs.map((l) => (
            <div key={l.id} className="wow-card" style={{ padding: "8px 12px", display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
              <span style={{ opacity: 0.6, minWidth: 78 }}>{fmtDate(l.datum)}</span>
              <span style={{ flex: 1 }}>
                <strong>{name(l.uebungId)}</strong> · {l.gewicht > 0 ? `${l.gewicht} kg × ` : ""}{l.wdh} Wdh × {l.saetze} Sätze
                <span style={{ opacity: 0.55 }}> · ≈1RM {epley1RM(l.gewicht, l.wdh)} kg</span>
              </span>
              <button aria-label="Eintrag löschen" title="Eintrag löschen" style={{ fontSize: 12 }}
                onClick={() => { if (confirm("Diesen Log-Eintrag löschen?")) update(loescheGymLog(l.id)); }}>🗑</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EinRmRechner() {
  const [gewicht, setGewicht] = useState("80");
  const [wdh, setWdh] = useState("5");
  const g = parseFloat(gewicht.replace(",", ".")) || 0;
  const w = parseInt(wdh) || 0;
  const rm = epley1RM(g, w);
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <strong>🧮 1RM-Rechner (Epley)</strong>
      <div style={{ fontSize: 12, opacity: 0.6, margin: "2px 0 10px" }}>Wie viel könntest du 1× bewegen? 1RM ≈ Gewicht × (1 + Wdh/30). Richtwert, kein Test-Befehl!</div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input inputMode="decimal" value={gewicht} onChange={(e) => setGewicht(e.target.value)} aria-label="Gewicht kg" style={{ width: 90 }} /> kg ×
        <input inputMode="numeric" value={wdh} onChange={(e) => setWdh(e.target.value)} aria-label="Wiederholungen" style={{ width: 70 }} /> Wdh
        <span style={{ fontSize: 18, fontWeight: 800, color: AKZENT }} data-e2e="einrm">→ ≈ {rm} kg</span>
      </div>
      {rm > 0 && (
        <div style={{ fontSize: 12, opacity: 0.65, marginTop: 8 }}>
          Trainingsgewichte: 90 % ≈ {Math.round(rm * 0.9)} kg · 80 % ≈ {Math.round(rm * 0.8)} kg · 70 % ≈ {Math.round(rm * 0.7)} kg
        </div>
      )}
    </div>
  );
}

function PausenTimer() {
  const [rest, setRest] = useState<number | null>(null);
  const intRef = useRef<number>(0);
  useEffect(() => () => window.clearInterval(intRef.current), []);
  const starte = (s: number) => {
    window.clearInterval(intRef.current);
    setRest(s);
    intRef.current = window.setInterval(() => {
      setRest((r) => {
        if (r === null || r <= 1) { window.clearInterval(intRef.current); return r !== null && r <= 1 ? 0 : r; }
        return r - 1;
      });
    }, 1000);
  };
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <strong>⏱ Pausen-Timer</strong>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
        {[60, 90, 120, 180].map((s) => (
          <button key={s} className="wow-chip" style={{ cursor: "pointer" }} onClick={() => starte(s)} data-e2e={`timer-${s}`}>{s} s</button>
        ))}
        {rest !== null && (
          <span style={{ fontSize: 24, fontWeight: 800, color: rest === 0 ? "#4ade80" : AKZENT, marginLeft: "auto" }} data-e2e="timer-anzeige" role="timer">
            {rest === 0 ? "✅ Weiter geht's!" : `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`}
          </span>
        )}
      </div>
    </div>
  );
}
