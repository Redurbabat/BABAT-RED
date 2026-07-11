import type { LueckenAnalyse } from "../services/EventGapAnalysisService";

interface EventGapAnalysisWidgetProps {
  analyse: LueckenAnalyse | null;
}

export function EventGapAnalysisWidget({ analyse }: EventGapAnalysisWidgetProps) {
  if (!analyse) return null;

  return (
    <div
      style={{
        border: "1px solid rgba(99,102,241,0.3)",
        borderRadius: 16,
        padding: "10px 14px",
        background: "rgba(99,102,241,0.08)",
        fontSize: 13,
        color: "#4338ca",
        fontWeight: 500,
      }}
    >
      ⏱️ Ø Pause zwischen Terminen heute: {analyse.durchschnittLueckeMin} Min. (
      {analyse.anzahlLuecken} Lücken)
    </div>
  );
}
