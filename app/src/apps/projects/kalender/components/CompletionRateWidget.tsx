import type { AbschlussQuote } from "../services/CompletionRateService";

/**
 * Kleine Statistik-Anzeige zur Abschlussquote vergangener Termine.
 * Rendert nichts, solange noch kein Termin markiert wurde.
 */
export function CompletionRateWidget({ quote }: { quote: AbschlussQuote }) {
  if (quote.erledigtAnzahl + quote.verpasstAnzahl === 0) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 8,
        background: "rgba(34,197,94,0.08)",
        border: "1px solid rgba(34,197,94,0.25)",
        fontSize: 13,
        lineHeight: 1.4,
        color: "inherit",
      }}
    >
      <span style={{ fontSize: 15 }}>✅</span>
      <span>
        <strong>{quote.erledigtProzent}%</strong> Abschlussquote ({quote.erledigtAnzahl} erledigt,{" "}
        {quote.verpasstAnzahl} verpasst, {quote.unmarkiertAnzahl} unmarkiert)
      </span>
    </div>
  );
}
