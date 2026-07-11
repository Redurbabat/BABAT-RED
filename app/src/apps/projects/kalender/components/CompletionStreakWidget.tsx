import type { AbschlussStreak } from "../services/CompletionStreakService";

interface CompletionStreakWidgetProps {
  streak: AbschlussStreak;
}

export function CompletionStreakWidget({ streak }: CompletionStreakWidgetProps) {
  if (streak.aktuelleStreak === 0 && streak.laengsteStreak === 0) return null;

  return (
    <div
      style={{
        background: "var(--card-bg, #1a1a1a)",
        border: "1px solid var(--border, #2a2a2a)",
        borderRadius: 12,
        padding: "12px 16px",
        fontSize: 14,
      }}
    >
      🏅 Abschluss-Serie: {streak.aktuelleStreak}{" "}
      {streak.aktuelleStreak === 1 ? "Tag" : "Tage"} in Folge alles erledigt (Rekord:{" "}
      {streak.laengsteStreak})
    </div>
  );
}
