import type { Trainingsplan } from "../data/trainingsplaene";

export function GymDashboard({ plans, stats, onStartPlan, onOpenPlans }: { plans: Trainingsplan[]; stats: { einheiten: number; saetze: number; volumen: number }; onStartPlan: (plan: Trainingsplan) => void; onOpenPlans: () => void }) {
  const recommendedPlan = plans[stats.einheiten % plans.length];

  return (
    <section className="gym-dashboard" aria-label="Gym Übersicht">
      <div className="gym-dashboard-hero wow-card">
        <div><p className="red-kicker">DEIN NÄCHSTES TRAINING</p><h2>{recommendedPlan.name}</h2><strong>{recommendedPlan.fokus}</strong><p>{recommendedPlan.beschreibung}</p></div>
        <div className="gym-dashboard-actions"><button className="wow-btn primary" onClick={() => onStartPlan(recommendedPlan)}>Jetzt starten</button><button className="wow-btn" onClick={onOpenPlans}>Alle Pläne</button></div>
      </div>
      <div className="gym-dashboard-grid">
        <div className="wow-card"><span>Wochenziel</span><strong>{stats.einheiten}/3</strong><small>Trainingseinheiten</small></div>
        <div className="wow-card"><span>Arbeitsvolumen</span><strong>{stats.volumen.toLocaleString("de-CH")} kg</strong><small>letzte 7 Tage</small></div>
        <div className="wow-card"><span>Trainingsfokus</span><strong>{recommendedPlan.name}</strong><small>{recommendedPlan.dauer}</small></div>
      </div>
      <div className="gym-dashboard-plan-list">
        {plans.map((plan) => <button key={plan.id} onClick={() => onStartPlan(plan)}><span>{plan.name}</span><small>{plan.fokus}</small><b>Start</b></button>)}
      </div>
    </section>
  );
}
