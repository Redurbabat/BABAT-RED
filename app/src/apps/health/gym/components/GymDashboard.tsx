import { ArrowRight, BookOpen, ChartNoAxesCombined, Dumbbell, Play, TimerReset } from "lucide-react";
import type { Trainingsplan } from "../data/trainingsplaene";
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
  const recommendedPlan = plans[stats.einheiten % plans.length];
  const weeklyProgress = Math.min(100, Math.round((stats.einheiten / 3) * 100));

  return (
    <section className="gym-dashboard" aria-label="Gym Übersicht">
      <div className="gym-command-hero">
        <GymKineticCore />
        <div className="gym-command-copy">
          <p className="red-kicker">RED HEALTH · KINETIC SYSTEM</p>
          <h2>Trainiere mit Struktur.<br /><span>Bewege dich mit Absicht.</span></h2>
          <p>{exerciseCount} Übungen, präzise Bewegungsmuster und dein vollständiger Trainingsverlauf in einem verbundenen System.</p>
          <div className="gym-command-actions">
            <button className="wow-btn primary" onClick={() => onStartPlan(recommendedPlan)}><Play size={16} /> {recommendedPlan.name} starten</button>
            <button className="wow-btn" onClick={onOpenLibrary}><BookOpen size={16} /> Katalog öffnen</button>
          </div>
        </div>
        <div className="gym-command-mission">
          <span>HEUTIGE MISSION</span>
          <strong>{recommendedPlan.name}</strong>
          <p>{recommendedPlan.fokus}</p>
          <small>{recommendedPlan.dauer} · kontrollierter Aufbau</small>
        </div>
      </div>

      <div className="gym-dashboard-grid">
        <div className="gym-metric"><Dumbbell size={16} /><span>Wochenziel</span><strong>{stats.einheiten}<small>/3</small></strong><i><b style={{ width: `${weeklyProgress}%` }} /></i></div>
        <div className="gym-metric"><ChartNoAxesCombined size={16} /><span>Arbeitsvolumen</span><strong>{stats.volumen.toLocaleString("de-CH")}<small> kg</small></strong><p>{stats.saetze} Sätze · letzte sieben Tage</p></div>
        <button className="gym-metric is-action" onClick={onOpenRoutine}><TimerReset size={16} /><span>Mein Zirkel</span><strong>{routineCount}<small> Übungen</small></strong><p>Reihenfolge bearbeiten <ArrowRight size={13} /></p></button>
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
