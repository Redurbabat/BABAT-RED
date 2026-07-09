import type { LaengstesEventRekord } from "../services/LongestEventService";

function formatDauer(dauerMin: number): string {
  const stunden = Math.floor(dauerMin / 60);
  const minuten = dauerMin % 60;
  if (stunden <= 0) return `${minuten}min`;
  if (minuten === 0) return `${stunden}h`;
  return `${stunden}h ${minuten}min`;
}

export function LongestEventWidget({
  rekord,
}: {
  rekord: LaengstesEventRekord | null;
}) {
  if (!rekord) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 14px",
        borderRadius: 12,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        fontSize: 13,
      }}
    >
      <span aria-hidden="true">⏱️</span>
      <span>
        Längster Termin: „{rekord.event.title}" ({formatDauer(rekord.dauerMin)})
      </span>
    </div>
  );
}
