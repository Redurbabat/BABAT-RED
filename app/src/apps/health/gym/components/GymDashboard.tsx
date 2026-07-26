import { ArrowRight, BedDouble, BookOpen, ChartNoAxesCombined, Dumbbell, Play, TimerReset } from "lucide-react";
import { useDB } from "../../../../hooks/useDB";
import type { Trainingsplan } from "../data/trainingsplaene";
import { heutigesTraining, naechstesTraining, ruhetagEmpfohlen, tageSeitLetztemTraining, wochenZiel } from "../services/GymRotationService";
import { GymKineticCore } from "./GymKineticCore";

interface GymDashboardProps {
  plans: Trainingsplan[];
  stats: { einheiten: number; saetze: number; volumen: number };
  exerciseCount: number;
  routineCount: number;
  onStartPlan: (plan: Trainingsplan) => void;
  onOpenPlans: () => void;
  onOpenLibrary: () => void;
  onOpenRoutine: () => void;
}

export function GymDashboard({ plans, stats, exerciseCount, routineCount, onStartPlan, onOpenPlans, onOpenLibrary, onOpenRoutine }: GymDashboardProps) {
  const [db] = useDB();
  // G9.1: Die Empfehlung kommt aus der datumsfreien Rotation — nicht mehr
  // aus plans[einheiten % länge] (das sprang wöchentlich zurück).
  const heute = heutigesTraining(db);
  const morgen = naechstesTraining(db);
  const ziel = wochenZiel(db);
  const weeklyProgress = Math.min(100, Math.round((stats.einheiten / ziel) * 100));
  const pause = tageSeitLetztemTraining(db);
  const ruhetag = ruhetagEmpfohlen(db);

  return (
    <section className="gym-dashboard" aria-label="Gym Übersicht">
      <div className="gym-command-hero">
        <GymKineticCore />
        <div className="gym-command-copy">
          <p className="red-kicker">RED HEALTH · KINETIC SYSTEM</p>
          <h2>Trainiere mit Struktur.<br /><span>Bewege dich mit Absicht.</span></h2>
          <p>{exerciseCount} Übungen, präzise Bewegungsmuster und dein vollständiger Trainingsverlauf in einem verbundenen System.</p>
          <div className="gym-command-actions">
            <button className="wow-btn primary" onClick={() => onStartPlan(heute)}><Play size={16} /> {heute.name} starten</button>
            <button className="wow-btn" onClick={onOpenLibrary}><BookOpen size={16} /> Katalog öffnen</button>
          </div>
        </div>
        <div className="gym-command-mission">
          <span>HEUTIGE MISSION</span>
          <strong>{heute.name}</strong>
          <p>{heute.fokus}</p>
          <small>{heute.dauer} · rückt erst nach dem Abschluss vor</small>
        </div>
      </div>

      {/* G9.4: Nach einer Pause nur die Information — kein Schuldgefühl-Ton. */}
      {pause !== null && pause >= 2 && (
        <p className="gym-dashboard-hinweis" data-e2e="gym-pause-hinweis">
          {pause} Tage Pause — heute steht <strong>{heute.name}</strong> an. Die Reihe hat auf dich gewartet.
        </p>
      )}
      {/* G9.5: Ruhetag-Hinweis — reiner Hinweis, Starten bleibt möglich. */}
      {ruhetag && (
        <p className="gym-dashboard-hinweis" data-e2e="gym-ruhetag-hinweis">
          <BedDouble size={14} /> Drei Trainingstage in Folge — heute wäre ein guter Ruhetag. Dein nächstes Training wartet, bis du bereit bist.
        </p>
      )}

      <div className="gym-dashboard-grid">
        <div className="gym-metric"><Dumbbell size={16} /><span>Wochenziel</span><strong>{stats.einheiten}<small>/{ziel}</small></strong><i><b style={{ width: `${weeklyProgress}%` }} /></i></div>
        <div className="gym-metric"><ChartNoAxesCombined size={16} /><span>Arbeitsvolumen</span><strong>{stats.volumen.toLocaleString("de-CH")}<small> kg</small></strong><p>{stats.saetze} Sätze · letzte sieben Tage</p></div>
        <button className="gym-metric is-action" onClick={onOpenRoutine}><TimerReset size={16} /><span>Mein Zirkel</span><strong>{routineCount}<small> Übungen</small></strong><p>Reihenfolge bearbeiten <ArrowRight size={13} /></p></button>
      </div>

      {/* G9.3: Was die Rotation als Nächstes vorsieht. */}
      <div className="gym-plan-system" data-e2e="gym-als-naechstes">
        <header><div><p className="red-kicker">ROTATION</p><h3>Als Nächstes</h3></div></header>
        <div className="gym-dashboard-plan-list">
          <button onClick={() => onStartPlan(heute)}>
            <span>JETZT</span><strong>{heute.name}</strong><small>{heute.fokus}</small><Play size={15} />
          </button>
          <button onClick={() => onStartPlan(morgen)}>
            <span>DANN</span><strong>{morgen.name}</strong><small>{morgen.fokus}</small><Play size={15} />
          </button>
        </div>
      </div>

      <div className="gym-plan-system">
        <header><div><p className="red-kicker">PROGRAMME</p><h3>Trainingsblöcke</h3></div><button onClick={onOpenPlans}>Alle Pläne <ArrowRight size={14} /></button></header>
        <div className="gym-dashboard-plan-list">
          {plans.map((plan, index) => (
            <button key={plan.id} onClick={() => onStartPlan(plan)}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{plan.name}</strong>
              <small>{plan.fokus}</small>
              <Play size={15} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
