import { istGanztaegig } from "../services/AllDayEventService";

interface AllDayEventBadgeProps {
  event: { time: string };
}

export function AllDayEventBadge({ event }: AllDayEventBadgeProps) {
  if (!istGanztaegig(event)) return null;

  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 12,
        opacity: 0.7,
        padding: "2px 8px",
        borderRadius: 999,
        border: "1px solid currentColor",
        borderColor: "rgba(255,180,60,0.4)",
        background: "rgba(255,180,60,0.1)",
      }}
    >
      🌞 Ganztägig
    </span>
  );
}
