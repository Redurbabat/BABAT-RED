import { useDB } from "./useDB";
import { computeTotals, kategorienAnalyse, monatsTrend } from "../features/finanzen/services/FinanzenService";
import { lernStatistik, anstehendePruefungen } from "../features/lernen/services/LernenService";
import { computeStatistik } from "../features/statistik/services/StatistikService";
import { AGENTS } from "../features/agenten/data/agents";

export interface FinancesData {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  topCategories: Array<{ kat: string; summe: number; anteil: number }>;
  trend: Array<{ monat: string; einnahmen: number; ausgaben: number; bilanz: number }>;
}

export interface LearningData {
  totalCards: number;
  learnedCards: number;
  dueToday: number;
  quizAverage: number;
  upcomingExams: Array<{ fachName: string; date: string; inTagen: number; kartenImFach: number }>;
}

export interface AgentData {
  activeAgents: number;
  totalAgents: number;
  agents: Array<{ id: string; name: string; emoji: string }>;
}

export interface DashboardData {
  finances: FinancesData;
  learning: LearningData;
  agents: AgentData;
  statistics: any;
  lastUpdated: Date;
}

export function useFinances(): FinancesData {
  const [db] = useDB();
  const eintraege = db.finanzen?.eintraege || [];
  const totals = computeTotals(eintraege);
  const categories = kategorienAnalyse(eintraege).slice(0, 5);
  const trend = monatsTrend(eintraege, 6);

  return {
    totalIncome: totals.einnahmen,
    totalExpenses: totals.ausgaben,
    balance: totals.bilanz,
    topCategories: categories,
    trend,
  };
}

export function useLearning(): LearningData {
  const [db] = useDB();
  const stats = lernStatistik(db);
  const exams = anstehendePruefungen(db).slice(0, 3);

  return {
    totalCards: stats.kartenGesamt,
    learnedCards: stats.kartenGelernt,
    dueToday: stats.heuteFaellig,
    quizAverage: stats.quizSchnitt,
    upcomingExams: exams.map(e => ({
      fachName: e.fachName,
      date: e.date,
      inTagen: e.inTagen,
      kartenImFach: e.kartenImFach,
    })),
  };
}

export function useAgents(): AgentData {
  const activeAgents = AGENTS.length;

  return {
    activeAgents,
    totalAgents: AGENTS.length,
    agents: AGENTS.slice(0, 6).map(a => ({
      id: a.id,
      name: a.name,
      emoji: a.emoji,
    })),
  };
}

export function useStatistics() {
  const [db] = useDB();
  return computeStatistik(db);
}

export function useDashboardData(): DashboardData {
  const finances = useFinances();
  const learning = useLearning();
  const agents = useAgents();
  const statistics = useStatistics();

  return {
    finances,
    learning,
    agents,
    statistics,
    lastUpdated: new Date(),
  };
}
