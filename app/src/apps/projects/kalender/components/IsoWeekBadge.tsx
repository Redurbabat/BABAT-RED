import { berechneIsoWoche } from "../services/IsoWeekService";

interface IsoWeekBadgeProps {
  dateIso: string; // "YYYY-MM-DD"
}

export function IsoWeekBadge({ dateIso }: IsoWeekBadgeProps) {
  const woche = berechneIsoWoche(dateIso);

  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 12,
        opacity: 0.7,
        padding: "2px 8px",
        borderRadius: 999,
        border: "1px solid currentColor",
        borderColor: "rgba(128,128,128,0.35)",
        background: "rgba(128,128,128,0.08)",
      }}
    >
      KW {woche}
    </span>
  );
}
