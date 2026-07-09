import type { WochenendCountdown } from "../services/TimeUntilWeekendService";

interface TimeUntilWeekendWidgetProps {
  countdown: WochenendCountdown;
}

/**
 * Kleines, launiges Widget: zeigt an, wie viele Tage bis zum Wochenende
 * verbleiben — oder feiert, dass gerade Wochenende ist.
 */
export function TimeUntilWeekendWidget({ countdown }: TimeUntilWeekendWidgetProps) {
  const { istWochenende, tageBisSamstag } = countdown;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        fontSize: 12.5,
        fontWeight: 500,
        background: istWochenende ? "rgba(34,197,94,0.12)" : "rgba(99,102,241,0.10)",
        color: istWochenende ? "#16a34a" : "#6366f1",
        border: `1px solid ${istWochenende ? "rgba(34,197,94,0.25)" : "rgba(99,102,241,0.2)"}`,
        whiteSpace: "nowrap",
      }}
    >
      {istWochenende ? (
        <span>🎉 Es ist Wochenende!</span>
      ) : (
        <span>
          📅 Noch {tageBisSamstag} {tageBisSamstag === 1 ? "Tag" : "Tage"} bis zum Wochenende
        </span>
      )}
    </div>
  );
}
