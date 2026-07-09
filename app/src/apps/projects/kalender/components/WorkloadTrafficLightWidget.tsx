type AuslastungsAmpel = "gruen" | "gelb" | "rot";

interface WorkloadTrafficLightWidgetProps {
  ampel: AuslastungsAmpel;
}

const AMPEL_INFO: Record<AuslastungsAmpel, { emoji: string; label: string; bg: string; fg: string }> = {
  gruen: { emoji: "🟢", label: "Entspannter Tag", bg: "rgba(34,197,94,0.15)", fg: "#22c55e" },
  gelb: { emoji: "🟡", label: "Normal ausgelastet", bg: "rgba(234,179,8,0.15)", fg: "#eab308" },
  rot: { emoji: "🔴", label: "Vollgepackter Tag", bg: "rgba(239,68,68,0.15)", fg: "#ef4444" },
};

/** Kleines Ampel-Badge für die Tages-Auslastung im Kalender. */
export function WorkloadTrafficLightWidget({ ampel }: WorkloadTrafficLightWidgetProps) {
  const info = AMPEL_INFO[ampel];
  return (
    <span
      style={{
        borderRadius: 999,
        padding: "4px 12px",
        fontSize: 12,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: info.bg,
        color: info.fg,
        fontWeight: 600,
      }}
    >
      <span aria-hidden="true">{info.emoji}</span>
      <span>{info.label}</span>
    </span>
  );
}
