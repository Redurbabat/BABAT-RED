import { useDB } from "./useDB";
import { lernStatistik } from "../features/lernen/services/LernenService";

export interface Widget {
  id: string;
  title: string;
  value: string | number;
  subtitle: string;
  iconType: 'trending' | 'book' | 'fire' | 'zap' | 'award' | 'clock';
  gradient: string;
  action?: string;
}

export function useAIWidgets(): Widget[] {
  const [db] = useDB();
  
  const stats = lernStatistik(db);
  const eintraege = db.finanzen?.eintraege || [];
  
  const lastMonthExpenses = eintraege
    .filter(e => e.typ === 'aus')
    .reduce((sum, e) => sum + e.betrag, 0);
  
  const avgDailyTask = eintraege.length > 0 ? Math.round(eintraege.length / 7) : 0;
  
  const allNoten = (db.faecher || []).flatMap(f => f.noten);
  const avgGrade = allNoten.length > 0 
    ? (allNoten.reduce((s, n) => s + n.wert, 0) / allNoten.length).toFixed(2)
    : 0;

  const widgets: Widget[] = [
    {
      id: '1',
      title: 'Productivity Score',
      value: `${Math.min(100, Math.round(Number(avgGrade) * 10 + 30))}%`,
      subtitle: 'Based on activity',
      iconType: 'trending',
      gradient: 'from-green-500/20 to-emerald-500/20 dark:from-green-600/30 dark:to-emerald-600/30',
      action: 'View Details',
    },
    {
      id: '2',
      title: 'Learning Progress',
      value: stats.kartenGelernt,
      subtitle: `${stats.kartenGesamt} cards total`,
      iconType: 'book',
      gradient: 'from-blue-500/20 to-cyan-500/20 dark:from-blue-600/30 dark:to-cyan-600/30',
      action: 'Continue',
    },
    {
      id: '3',
      title: 'Daily Streak',
      value: avgDailyTask,
      subtitle: 'Average tasks per day',
      iconType: 'fire',
      gradient: 'from-orange-500/20 to-red-500/20 dark:from-orange-600/30 dark:to-red-600/30',
      action: 'Keep Going',
    },
    {
      id: '4',
      title: 'Quiz Average',
      value: `${stats.quizSchnitt}%`,
      subtitle: 'Last 10 quizzes',
      iconType: 'zap',
      gradient: 'from-purple-500/20 to-pink-500/20 dark:from-purple-600/30 dark:to-pink-600/30',
      action: 'Review',
    },
    {
      id: '5',
      title: 'Subjects Tracked',
      value: db.faecher?.length || 0,
      subtitle: 'Active subjects',
      iconType: 'award',
      gradient: 'from-yellow-500/20 to-amber-500/20 dark:from-yellow-600/30 dark:to-amber-600/30',
      action: 'View All',
    },
    {
      id: '6',
      title: 'This Month',
      value: `€${lastMonthExpenses.toFixed(0)}`,
      subtitle: 'Total spending',
      iconType: 'clock',
      gradient: 'from-indigo-500/20 to-blue-500/20 dark:from-indigo-600/30 dark:to-blue-600/30',
      action: 'Learn More',
    },
  ];

  return widgets;
}
