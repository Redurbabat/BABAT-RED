import { GraduationCap, RefreshCw, Route, Target, Trophy, Zap } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { computeHome } from "../../home/home/services/HomeService";
import { LernHeatmap } from "../lernen/components/LernHeatmap";
import { WowOverview } from "../../../components/wow/WowOverview";
import { HelpTerm } from "../../../shared/ui";
import { iso } from "../../../utils/date";
import { useState } from "react";
import { RedPage, RedPageGrid, RedPageMetric } from "../../../components/standard/RedPage";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import "./LearningOsOverview.css";

export function LearningOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const averageGrade = computeHome(db).avgNote;
  const today = iso(new Date());
  const dueCards = (db.flashcards || []).filter((card) => !card.fsrsFaellig || card.fsrsFaellig <= today).length;
  const learnedElectricalTopics = Object.keys(db.elektriker?.fortschritt ?? {}).length;
  const [spatial, setSpatial] = useState(false);

  if (!spatial) return <div className="red-learning-calm">
    <RedPage variant="overview" appearance="premium" kicker="Lernen & Fortschritt" title="Heute lernen" lead="Ein Schritt nach dem anderen.">
      <section className="red-learning-next" aria-label="Nächste Lerneinheit">
        <GraduationCap size={24} aria-hidden="true" />
        <div><h2>{dueCards ? `${dueCards} Karten warten auf dich` : "Bereit für deine nächste Lerneinheit"}</h2>
          <p>{dueCards ? "Starte mit den fälligen Wiederholungen." : "Wähle deine Karten oder vertiefe ein Thema."}</p></div>
        <button type="button" className="red-learning-start" onClick={() => onNavigate("recall")}>Jetzt üben</button>
      </section>
      <nav className="red-learning-choices" aria-label="Lernbereiche">
        <button type="button" onClick={() => onNavigate("schule")}><GraduationCap size={20} aria-hidden="true" /><span><strong>Schule</strong><small>Fächer, Noten und Prüfungen</small></span></button>
        <button type="button" onClick={() => onNavigate("elektriker")}><Zap size={20} aria-hidden="true" /><span><strong>Elektrotechnik</strong><small>Formeln, Grundlagen und Simulation</small></span></button>
      </nav>
      <RedDisclosure title="Weitere Lernwege" hint="Tagesplan, Wiederholen, Lernpfad und Tutor">
        <nav className="red-learning-choices" aria-label="Weitere Lernwege">
          <button type="button" onClick={() => onNavigate("lernheute")}>Heute fällig</button>
          <button type="button" onClick={() => onNavigate("recall")}>RED Recall</button>
          <button type="button" onClick={() => onNavigate("path")}>Lernpfad</button>
          <button type="button" onClick={() => onNavigate("tutor")}>KI-Tutor</button>
          <button type="button" onClick={() => setSpatial(true)}>Raumansicht</button>
        </nav>
        <p>RED Recall nutzt <HelpTerm term="FSRS" explanation="Ein Lernalgorithmus, der Wiederholungen zum passenden Zeitpunkt plant." /> für Wiederholungen.</p>
      </RedDisclosure>
      <RedDisclosure title="Dein Lernfortschritt" hint="Noten, gelernte Themen und Aktivität">
        <RedPageGrid min="180px">
          <RedPageMetric label="Notenziel 6" value={averageGrade ? `${averageGrade.toFixed(2)} / 6` : "Noch keine Noten"} onClick={() => onNavigate("schule")} />
          <RedPageMetric label="Elektrotechnik" value={String(learnedElectricalTopics)} hint="Themen gelernt" onClick={() => onNavigate("elektriker")} />
          <RedPageMetric label="Lernserie" value={`${db.elektriker?.xp ?? 0} XP`} hint={`${db.elektriker?.streak ?? 0} Tage Streak`} onClick={() => onNavigate("lernen")} />
        </RedPageGrid>
        <LernHeatmap db={db} />
      </RedDisclosure>
    </RedPage>
  </div>;

  return (
    <div className="red-learning-spatial">
    <button type="button" className="red-learning-back" onClick={() => setSpatial(false)}>Zur Lernübersicht</button>
    <WowOverview
      eyebrow="LERNBEREICH"
      title="Heute lernen"
      subtitle="Alle Fächer Richtung Note 6 — Schule, Elektrotechnik und dein Lernplan an einem Ort."
      accent="#62b6cb"
      domainId="learning"
      statusText={`${dueCards} Karten heute fällig`}
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: dueCards > 0 ? `Jetzt üben · ${dueCards} fällig` : "Jetzt üben", tab: "recall", primary: true, icon: RefreshCw },
        { label: "Fächer öffnen", tab: "schule" },
        { label: "Elektrotechnik", tab: "elektriker", icon: Zap },
      ]}
      stats={[
        { label: "Notenziel 6", value: averageGrade ? `${averageGrade.toFixed(2)} / 6` : "Start", detail: "Alle Fächer Richtung 6", accent: "#f59f00", icon: GraduationCap, tab: "schule" },
        { label: "Elektrotechnik", value: `${learnedElectricalTopics}`, detail: "Themen gelernt", accent: "#3fb950", icon: Zap, tab: "elektriker" },
        { label: "XP / Streak", value: `${db.elektriker?.xp ?? 0} XP`, detail: `${db.elektriker?.streak ?? 0} Tage Streak`, accent: "#8fa5ae", icon: Trophy, tab: "lernen" },
      ]}
      modules={[
        { label: "Heute", detail: "Fällige Karten und Tagesplan", tab: "lernheute", accent: "#8fa5ae", icon: Target },
        { label: "Schule", detail: "Fächer, Noten und Prüfungen", tab: "schule", accent: "#f59f00", icon: GraduationCap },
        { label: "Elektrotechnik", detail: "Formeln, Normen und Simulation", tab: "elektriker", accent: "#3fb950", icon: Zap },
        { label: "RED Recall", detail: <>Wiederholen mit <HelpTerm term="FSRS" explanation="Ein Lernalgorithmus, der Wiederholungen zum passenden Zeitpunkt plant." /></>, tab: "recall", accent: "#e0404d", icon: RefreshCw },
        { label: "Lernpfad", detail: "Nächster sinnvoller Schritt", tab: "path", accent: "#f2a7ab", icon: Route },
        { label: "KI-Tutor", detail: "Erklären, prüfen, verbessern", tab: "tutor", accent: "#8fa5ae", icon: GraduationCap },
      ]}
    >
      <LernHeatmap db={db} />
    </WowOverview>
    </div>
  );
}
