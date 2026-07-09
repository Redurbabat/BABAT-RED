import type { ZielFortschritt } from "../services/WeeklyGoalService";

/**
 * RED Calendar — kleines Fortschritts-Widget für ein Wochenziel einer Kategorie.
 * Rein prop-getrieben: bekommt fertig berechneten Fortschritt + Kategorie-Namen.
 */
export function WeeklyGoalWidget({
  fortschritt,
  kategorieName,
}: {
  fortschritt: ZielFortschritt;
  kategorieName: string;
}) {
  const { erreicht, ziel, prozent, geschafft } = fortschritt;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "10px 12px",
        borderRadius: 10,
        border: `1px solid ${geschafft ? "#2f9e5b" : "rgba(255,255,255,0.12)"}`,
        background: geschafft ? "rgba(47,158,91,0.12)" : "rgba(255,255,255,0.04)",
        minWidth: 180,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          fontWeight: 600,
          color: geschafft ? "#2f9e5b" : "inherit",
        }}
      >
        <span>
          🎯 {kategorieName}: {erreicht}/{ziel} diese Woche
        </span>
        {geschafft && <span aria-hidden="true">✅</span>}
      </div>
      <div
        style={{
          width: "100%",
          height: 6,
          borderRadius: 999,
          background: "rgba(255,255,255,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${prozent}%`,
            height: "100%",
            borderRadius: 999,
            background: geschafft
              ? "linear-gradient(90deg,#2f9e5b,#57c785)"
              : "linear-gradient(90deg,#5b8def,#7aa7f5)",
            transition: "width 0.3s ease",
          }}
        />
      </div>
      {geschafft && (
        <div style={{ fontSize: 11, color: "#2f9e5b" }}>Ziel diese Woche geschafft! 🎉</div>
      )}
    </div>
  );
}
