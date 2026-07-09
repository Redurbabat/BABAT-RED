import type { StreakErgebnis } from "../services/EventStreakService";

interface EventStreakWidgetProps {
  streak: StreakErgebnis;
}

export function EventStreakWidget({ streak }: EventStreakWidgetProps) {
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
      🔥 Aktuelle Serie: {streak.aktuelleStreak}{" "}
      {streak.aktuelleStreak === 1 ? "Tag" : "Tage"} in Folge mit Terminen (Rekord:{" "}
      {streak.laengsteStreak})
    </div>
  );
}
