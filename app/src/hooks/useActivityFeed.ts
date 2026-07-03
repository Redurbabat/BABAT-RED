import { useDB } from "./useDB";

export interface Activity {
  id: string;
  type: 'transaction' | 'note' | 'agent' | 'achievement' | 'alert';
  title: string;
  description: string;
  timestamp: string;
  iconType: 'dollar' | 'file' | 'brain' | 'check' | 'alert';
  color: string;
}

function formatTimeAgo(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diff = now.getTime() - past.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return past.toLocaleDateString();
}

export function useActivityFeed(): Activity[] {
  const [db] = useDB();
  const activities: Activity[] = [];

  const eintraege = db.finanzen?.eintraege || [];
  const sortedEintraege = [...eintraege].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  ).slice(0, 3);

  sortedEintraege.forEach(() => {
    const eintrag = sortedEintraege[0];
    activities.push({
      id: `fin-${eintrag.id}`,
      type: 'transaction',
      title: eintrag.typ === 'ein' ? 'Income Recorded' : 'Expense Recorded',
      description: `${eintrag.kat || 'Other'} • €${eintrag.betrag.toFixed(2)}`,
      timestamp: formatTimeAgo(eintrag.date),
      iconType: 'dollar',
      color: eintrag.typ === 'ein' 
        ? 'bg-green-500/20 text-green-600 dark:text-green-400'
        : 'bg-red-500/20 text-red-600 dark:text-red-400',
    });
  });

  const flashcards = db.flashcards || [];
  if (flashcards.length > 0) {
    const recent = flashcards.slice(-1)[0];
    activities.push({
      id: `card-${recent.id}`,
      type: 'note',
      title: 'Flashcard Added',
      description: `${recent.front.slice(0, 40)}...`,
      timestamp: formatTimeAgo(new Date().toISOString()),
      iconType: 'file',
      color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
    });
  }

  const quizResults = db.redOs?.quizVerlauf || [];
  if (quizResults.length > 0) {
    const lastQuiz = quizResults[0];
    const percentage = Math.round((lastQuiz.richtig / lastQuiz.gesamt) * 100);
    activities.push({
      id: `quiz-${lastQuiz.id}`,
      type: 'agent',
      title: 'Quiz Completed',
      description: `Score: ${lastQuiz.richtig}/${lastQuiz.gesamt} (${percentage}%)`,
      timestamp: formatTimeAgo(lastQuiz.datum),
      iconType: 'brain',
      color: 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
    });
  }

  const learnedCards = (db.flashcards || []).filter(k => (k.srsWdh ?? 0) > 0).length;
  
  if (learnedCards >= 10 && learnedCards % 5 === 0) {
    activities.push({
      id: `achievement-${learnedCards}`,
      type: 'achievement',
      title: 'Achievement Unlocked',
      description: `Learned ${learnedCards} cards - Keep it up!`,
      timestamp: 'Today',
      iconType: 'check',
      color: 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400',
    });
  }

  const totals = eintraege.reduce((acc, e) => {
    if (e.typ === 'aus') acc.expenses += e.betrag;
    return acc;
  }, { expenses: 0 });

  const budget = db.finanzen?.budget || 1000;
  const percentage = (totals.expenses / budget) * 100;
  
  if (percentage > 80) {
    activities.push({
      id: 'budget-alert',
      type: 'alert',
      title: 'Budget Alert',
      description: `You've spent ${Math.round(percentage)}% of monthly budget`,
      timestamp: 'Today',
      iconType: 'alert',
      color: 'bg-red-500/20 text-red-600 dark:text-red-400',
    });
  }

  return activities.slice(0, 5);
}
