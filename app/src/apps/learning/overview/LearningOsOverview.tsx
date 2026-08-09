import { GraduationCap, RefreshCw, Route, Target, Trophy, Zap } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { computeHome } from "../../home/home/services/HomeService";
import { LernHeatmap } from "../lernen/components/LernHeatmap";
import { WowOverview } from "../../../components/wow/WowOverview";
import { HelpTerm } from "../../../shared/ui";
import { iso } from "../../../utils/date";

export function LearningOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const averageGrade = computeHome(db).avgNote;
  const today = iso(new Date());
  const dueCards = (db.flashcards || []).filter((card) => !card.fsrsFaellig || card.fsrsFaellig <= today).length;
  const learnedElectricalTopics = Object.keys(db.elektriker?.fortschritt ?? {}).length;

  return (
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
  );
}
