import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Activity, ArrowLeft, Calculator, ChartNoAxesCombined, Check, CircleAlert, ClipboardList, Dumbbell, LayoutDashboard, Library, Lightbulb, ListPlus, Plus, Search, ShieldCheck } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import { fmtDate } from "../../../utils/date";
import { GYM_UEBUNGEN, epley1RM, type GymUebung } from "./data/uebungen";
import { planUebungIds, TRAININGSPLAENE, type Trainingsplan } from "./data/trainingsplaene";
import { spieleErfolg } from "../../../settings/redSound";
import { addGymLog, bestwert, gymWochenStatistik, leseGymLogs, loescheGymLog, verlaufFuer } from "./services/GymService";
import { beobachteGymLadeFehler, gymLadeFehler } from "./services/gymLogStart";
import { GymVerlaufChart } from "./components/GymVerlaufChart";
import { GymExerciseScene } from "./components/GymExerciseScene";
import { GymActiveTraining } from "./components/GymActiveTraining";
import { GymDashboard } from "./components/GymDashboard";
import { GymRoutineBuilder } from "./components/GymRoutineBuilder";
import { GymStatistik } from "./components/GymStatistik";
import { loadSession } from "../../settings/cloud/services/CloudService";
import { holeCloudSchluessel } from "../../settings/cloud/services/cloudSchluessel";
import { EmptyState } from "../../../shared/ui";
import "./gym.css";

/**
 * RED Gym combines the Aura exercise library with RED's stable local logs,
 * training plans, biomechanical motion system and optional WebGL core.
 */

const AKZENT = "#d6b36a";
const ROUTINE_STORAGE_KEY = "red-gym-routine-v1";
type GymTab = "dashboard" | "uebungen" | "routine" | "plaene" | "training" | "log" | "statistik" | "rechner";
const GYM_NAV: Array<{ id: Exclude<GymTab, "training">; label: string; icon: typeof Dumbbell }> = [
  { id: "dashboard", label: "Übersicht", icon: LayoutDashboard },
  { id: "uebungen", label: "Übungen", icon: Library },
  { id: "routine", label: "Mein Zirkel", icon: ListPlus },
  { id: "plaene", label: "Pläne", icon: ClipboardList },
  { id: "log", label: "Verlauf", icon: Activity },
  { id: "statistik", label: "Statistik", icon: ChartNoAxesCombined },
  { id: "rechner", label: "Tools", icon: Calculator },
];
const GERAET_FILTER = ["Alle", "Langhantel", "Kurzhantel", "Maschine/Kabel", "Körpergewicht", "Kettlebell", "Bänder"] as const;
const LEVEL_FILTER = ["Alle", "Anfänger", "Mittel", "Fortgeschritten"] as const;

function schwierigkeitsstufe(uebung: GymUebung): (typeof LEVEL_FILTER)[number] {
  if (uebung.level) return uebung.level;
  if (["kniebeuge", "kreuzheben", "schulterdruecken", "klimmzug", "dips", "ab_rollout"].includes(uebung.id)) return "Fortgeschritten";
  if (["bankdruecken", "rudern_lh", "rdl", "ausfallschritt", "beinpresse", "kabelrudern"].includes(uebung.id)) return "Mittel";
  return "Anfänger";
}
const MUSKEL_FILTER = ["Alle", "Brust", "Rücken", "Schultern", "Arme", "Bizeps", "Trizeps", "Beine", "Gesäß", "Core", "Ganzkörper"] as const;

function ladeRoutine(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(ROUTINE_STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function RedGym({ showToast }: { showToast: (m: string) => void }) {
  const [db] = useDB();
  const [tab, setTab] = useState<GymTab>("dashboard");
  const [offen, setOffen] = useState<GymUebung | null>(null);
  const [filter, setFilter] = useState<(typeof MUSKEL_FILTER)[number]>("Alle");
  const [geraetFilter, setGeraetFilter] = useState<(typeof GERAET_FILTER)[number]>("Alle");
  const [levelFilter, setLevelFilter] = useState<(typeof LEVEL_FILTER)[number]>("Alle");
  const [suche, setSuche] = useState("");
  const [activePlan, setActivePlan] = useState<Trainingsplan | null>(null);
  const [logVorwahl, setLogVorwahl] = useState(GYM_UEBUNGEN[0].id);
  const [routineIds, setRoutineIds] = useState<string[]>(ladeRoutine);
  const [visibleLimit, setVisibleLimit] = useState(24);
  const wochenStats = gymWochenStatistik(db);
  const sichtbareUebungen = GYM_UEBUNGEN.filter((u) => {
    const passtMuskel = filter === "Alle" || u.muskeln.some((m) => m.toLowerCase().includes(filter.toLowerCase()));
    const passtGeraet = geraetFilter === "Alle" || u.equipment === geraetFilter;
    const passtLevel = levelFilter === "Alle" || schwierigkeitsstufe(u) === levelFilter;
    const passtSuche = !suche.trim() || `${u.name} ${u.englischerName ?? ""} ${u.muskeln.join(" ")} ${u.equipment}`.toLowerCase().includes(suche.toLowerCase());
    return passtMuskel && passtGeraet && passtLevel && passtSuche;
  });
  const angezeigteUebungen = sichtbareUebungen.slice(0, visibleLimit);
  const routineExercises = routineIds.map((id) => GYM_UEBUNGEN.find((exercise) => exercise.id === id)).filter((exercise) => exercise !== undefined);

  useEffect(() => {
    localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(routineIds));
  }, [routineIds]);

  useEffect(() => setVisibleLimit(24), [filter, geraetFilter, levelFilter, suche]);

  const toggleRoutine = (id: string) => {
    setRoutineIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const moveRoutine = (id: string, direction: -1 | 1) => {
    setRoutineIds((current) => {
      const index = current.indexOf(id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const startPlan = (plan: Trainingsplan) => {
    setActivePlan(plan);
    setTab("training");
    setOffen(null);
    showToast(`${plan.name} gestartet. Deine erste Übung ist bereit.`);
  };

  const startRoutine = () => {
    if (!routineIds.length) return;
    startPlan({
      id: "custom-routine",
      name: "Mein Zirkel",
      fokus: "Persönliche Übungsauswahl",
      beschreibung: "Dein lokal zusammengestellter Trainingsblock.",
      dauer: `${routineIds.length * 8} Min.`,
      uebungIds: routineIds,
    });
  };

  return (
    <div className="red-gym-app">
      <div className="gym-app-shell">
        <header className="gym-app-header">
          <div className="gym-app-identity">
            <span className="gym-app-mark"><Dumbbell size={20} /></span>
            <div><p className="red-kicker">RED HEALTH OS · TRAINING</p><h1>RED Gym</h1></div>
          </div>
          <div className="gym-app-status"><ShieldCheck size={14} /><span /> Lokal gespeichert · verschlüsselbar</div>
        </header>
        <div className="gym-app-context">
          <span>{GYM_UEBUNGEN.length} Übungen</span><i />
          <span>{TRAININGSPLAENE.length} Pläne</span><i />
          <span>{routineIds.length} im Zirkel</span>
        </div>
        <nav className="gym-app-nav" aria-label="RED Gym Navigation">
          {GYM_NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => { setTab(id); setOffen(null); }}>
              <Icon size={16} /><span>{label}</span>{id === "routine" && routineIds.length > 0 && <b>{routineIds.length}</b>}
            </button>
          ))}
        </nav>
        {activePlan && tab !== "training" && (
          <button
            className="wow-btn primary"
            style={{ margin: "8px 0 0", width: "100%" }}
            onClick={() => setTab("training")}
          >
            ▶ Training läuft: {activePlan.name} — fortsetzen
          </button>
        )}

        {tab === "dashboard" && <GymDashboard plans={TRAININGSPLAENE} stats={wochenStats} exerciseCount={GYM_UEBUNGEN.length} routineCount={routineIds.length} onStartPlan={startPlan} onOpenPlans={() => setTab("plaene")} onOpenLibrary={() => setTab("uebungen")} onOpenRoutine={() => setTab("routine")} />}

        {tab === "uebungen" && (offen
          ? <UebungDetail u={offen} onZurueck={() => setOffen(null)} onLoggen={() => { setLogVorwahl(offen.id); setOffen(null); setTab("log"); }} />
          : (
            <div className="gym-library">
              <header className="gym-library-header">
                <div><p className="red-kicker">AURAGYM × RED MOTION</p><h2>Übungsbibliothek</h2><span>{sichtbareUebungen.length} von {GYM_UEBUNGEN.length} Übungen</span></div>
                <button className="wow-btn" onClick={() => setTab("routine")}><ListPlus size={15} /> Mein Zirkel <b>{routineIds.length}</b></button>
              </header>
              <div className="gym-library-tools">
                <label className="gym-search"><Search size={17} /><input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Übung, Muskel oder englischen Namen suchen …" aria-label="Übungssuche" /></label>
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
              {angezeigteUebungen.map((u) => {
                const best = bestwert(db, u.id);
                const selected = routineIds.includes(u.id);
                return (
                  <article key={u.id} className="gym-exercise-card">
                    <GymExerciseScene exercise={u} compact />
                    <div className="gym-exercise-copy">
                      <span className="gym-exercise-overline">{u.gruppe?.toUpperCase() ?? u.muskeln[0].toUpperCase()} · {schwierigkeitsstufe(u)}</span>
                      <h3>{u.name}</h3>
                      {u.englischerName && <small>{u.englischerName}</small>}
                      <p>{u.beschreibung ?? u.muskeln.join(" · ")}</p>
                      <div className="gym-exercise-tags"><span>{u.equipment}</span><span>{u.muskeln.slice(0, 2).join(" · ")}</span></div>
                      {best && <strong className="gym-exercise-best">Bestwert {best.gewicht > 0 ? `${best.gewicht} kg × ${best.wdh}` : `${best.wdh} Wdh (Körpergewicht)`}</strong>}
                    </div>
                    <footer>
                      <button className="gym-exercise-details" onClick={() => setOffen(u)}>Technik ansehen</button>
                      <button className={`gym-exercise-add ${selected ? "is-selected" : ""}`} onClick={() => toggleRoutine(u.id)} aria-label={selected ? `${u.name} aus Zirkel entfernen` : `${u.name} zum Zirkel hinzufügen`} title={selected ? "Aus Zirkel entfernen" : "Zum Zirkel hinzufügen"}>
                        {selected ? <Check size={16} /> : <Plus size={16} />}
                      </button>
                    </footer>
                  </article>
                );
              })}
              </div>
              {!sichtbareUebungen.length && <p className="red-muted">Keine passende Übung gefunden.</p>}
              {visibleLimit < sichtbareUebungen.length && <button className="gym-load-more" onClick={() => setVisibleLimit((current) => current + 24)}>Weitere 24 Übungen laden</button>}
            </div>
          ))}

        {tab === "routine" && <GymRoutineBuilder exercises={routineExercises} onClear={() => setRoutineIds([])} onMove={moveRoutine} onRemove={(id) => setRoutineIds((current) => current.filter((item) => item !== id))} onStart={startRoutine} onOpenLibrary={() => setTab("uebungen")} />}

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

        {tab === "log" && <TrainingsLog showToast={showToast} initialExerciseId={logVorwahl} />}

        {tab === "statistik" && <GymStatistik />}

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
            {planUebungIds(plan).map((id, index) => {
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

function UebungDetail({ u, onZurueck, onLoggen }: { u: GymUebung; onZurueck: () => void; onLoggen: () => void }) {
  const [db] = useDB();
  const verlauf = verlaufFuer(db, u.id).slice(0, 5);
  const coaching = u.fehler.length ? u.fehler : (u.hinweise ?? []);
  return (
    <article className="gym-exercise-detail">
      <button className="gym-detail-back" onClick={onZurueck}><ArrowLeft size={15} /> Zur Bibliothek</button>
      <button className="wow-btn" style={{ marginLeft: 8 }} onClick={onLoggen}>＋ Im Verlauf loggen</button>
      <GymExerciseScene exercise={u} />
      <header className="gym-detail-header">
        <div>
          <p className="red-kicker">{u.gruppe?.toUpperCase() ?? "BEWEGUNGSLEHRE"} · {schwierigkeitsstufe(u)}</p>
          <h2>{u.name}</h2>
          {u.englischerName && <span>{u.englischerName}</span>}
        </div>
        <div className="gym-detail-specs"><span>{u.equipment}</span><span>{u.muskeln.join(" · ")}</span>{u.kalorien10Min && <span>ca. {u.kalorien10Min} kcal / 10 Min.</span>}</div>
      </header>
      {u.beschreibung && <p className="gym-detail-description">{u.beschreibung}</p>}
      <div className="gym-detail-instructions">
        <section><h3>Bewegungsablauf</h3><ol>{u.schritte.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol></section>
        <section><h3><CircleAlert size={16} /> {u.fehler.length ? "Typische Fehler" : "Coaching-Hinweise"}</h3><ul>{coaching.map((item) => <li key={item}>{item}</li>)}</ul></section>
      </div>
      <p className="gym-detail-tip"><Lightbulb size={16} /><span><strong>Coach-Hinweis</strong>{u.tipp}</span></p>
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
    </article>
  );
}

function TrainingsLog({ showToast, initialExerciseId }: { showToast: (m: string) => void; initialExerciseId: string }) {
  const [db, update] = useDB();
  const [uebungId, setUebungId] = useState(GYM_UEBUNGEN[0].id);
  const [gewicht, setGewicht] = useState("");
  const [wdh, setWdh] = useState("8");
  const [saetze, setSaetze] = useState("3");
  const [verlaufFilter, setVerlaufFilter] = useState("alle");
  const [logLimit, setLogLimit] = useState(30);
  const alleLogs = leseGymLogs(db).slice().sort((a, b) => b.datum.localeCompare(a.datum));
  const gefiltert = verlaufFilter === "alle" ? alleLogs : alleLogs.filter((l) => l.uebungId === verlaufFilter);
  const logs = gefiltert.slice(0, logLimit);
  const geloggteUebungen = [...new Set(alleLogs.map((l) => l.uebungId))];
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
      <GymLadeWarnung />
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
      {geloggteUebungen.length > 0 && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={verlaufFilter}
            onChange={(e) => { setVerlaufFilter(e.target.value); setLogLimit(30); }}
            aria-label="Verlauf nach Übung filtern"
            style={{ minWidth: 180 }}
          >
            <option value="alle">Alle Übungen ({alleLogs.length})</option>
            {geloggteUebungen.map((id) => <option key={id} value={id}>{name(id)}</option>)}
          </select>
          <span style={{ fontSize: 12, opacity: 0.6 }}>{gefiltert.length} Einträge</span>
        </div>
      )}
      {verlaufFilter !== "alle" && <GymVerlaufChart db={db} uebungId={verlaufFilter} />}
      {logs.length === 0 ? (
        <EmptyState
          icon="📓"
          titel="Noch kein Training geloggt"
          text="Wähle oben eine Übung und logge deinen ersten Satz — ab der zweiten Einheit zeichnet RED deine Progression als Kurve."
        />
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
                onClick={() => { if (window.confirm("Diesen Log-Eintrag löschen?")) update(loescheGymLog(l.id)); }}>🗑</button>
            </div>
          ))}
          {gefiltert.length > logLimit && (
            <button className="wow-btn" onClick={() => setLogLimit((l) => l + 30)}>
              ⤵ Mehr laden ({gefiltert.length - logLimit} weitere)
            </button>
          )}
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
  // Date.now()-Anker statt Sekunden-Dekrement (Muster RedTimer): driftfrei,
  // mit Stopp-Knopf und Endsignal (Sound-Opt-in + Vibration).
  const [rest, setRest] = useState<number | null>(null);
  const intRef = useRef<number>(0);
  const endeRef = useRef<number>(0);
  useEffect(() => () => window.clearInterval(intRef.current), []);
  const stoppe = () => { window.clearInterval(intRef.current); setRest(null); };
  const starte = (s: number) => {
    window.clearInterval(intRef.current);
    endeRef.current = Date.now() + s * 1000;
    setRest(s);
    intRef.current = window.setInterval(() => {
      const verbleibend = Math.max(0, Math.ceil((endeRef.current - Date.now()) / 1000));
      setRest(verbleibend);
      if (verbleibend <= 0) {
        window.clearInterval(intRef.current);
        spieleErfolg();
        try { navigator.vibrate?.(200); } catch { /* nicht unterstützt */ }
      }
    }, 250);
  };
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <strong>⏱ Pausen-Timer</strong>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
        {[60, 90, 120, 180].map((s) => (
          <button key={s} className="wow-chip" style={{ cursor: "pointer" }} onClick={() => starte(s)} data-e2e={`timer-${s}`}>{s} s</button>
        ))}
        {rest !== null && rest > 0 && (
          <button className="wow-chip" style={{ cursor: "pointer" }} onClick={stoppe} aria-label="Pausen-Timer stoppen" data-e2e="timer-stopp">■ Stopp</button>
        )}
        {rest !== null && (
          <span style={{ fontSize: 24, fontWeight: 800, color: rest === 0 ? "#4ade80" : AKZENT, marginLeft: "auto" }} data-e2e="timer-anzeige" role="timer">
            {rest === 0 ? "✅ Weiter geht's!" : `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`}
          </span>
        )}
      </div>
    </div>
  );
}

/** Konnten die Sätze nicht aus IndexedDB geholt werden (Nr. 31), zeigt die
 * Liste den älteren, eingefrorenen Stand. Das darf nicht still passieren —
 * sonst sieht fehlende Historie wie „nie trainiert" aus. */
function GymLadeWarnung() {
  const fehler = useSyncExternalStore(beobachteGymLadeFehler, gymLadeFehler, () => null);
  if (!fehler) return null;
  return (
    <div className="wow-card" role="alert" data-e2e="gym-lade-warnung"
      style={{ padding: "10px 14px", borderLeft: "3px solid #c9a227" }}>
      ⚠️ Die Trainingssätze konnten nicht vollständig geladen werden — angezeigt wird ein
      älterer Stand. Nichts ist verloren; lade die Seite neu.
      <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>{fehler}</div>
    </div>
  );
}
