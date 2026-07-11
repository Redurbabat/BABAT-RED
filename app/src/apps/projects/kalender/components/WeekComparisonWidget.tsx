import type { WochenVergleich } from "../services/WeekComparisonService";

/**
 * RED Kalender — Widget "Diese Woche vs. letzte Woche".
 * Rein faktische Anzeige ohne Werturteil (weniger/mehr Termine ist nicht per
 * se gut oder schlecht) — deshalb bewusst neutrale Farbgebung statt Ampel.
 */
export function WeekComparisonWidget({ vergleich }: { vergleich: WochenVergleich }) {
  const { dieseWoche, letzteWoche, differenz } = vergleich;
  const vorzeichen = differenz > 0 ? "+" : differenz < 0 ? "" : "±";
  const diffText = `${vorzeichen}${differenz}`;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 14px",
        borderRadius: 10,
        border: "1px solid rgba(255,255,255,0.12)",
        background: "rgba(255,255,255,0.04)",
        fontSize: 14,
        lineHeight: 1.4,
      }}
    >
      <span aria-hidden="true">📊</span>
      <span>
        Diese Woche: <strong>{dieseWoche} Termine</strong>{" "}
        <span style={{ opacity: 0.75 }}>
          ({diffText} ggü. letzter Woche, {letzteWoche})
        </span>
      </span>
    </div>
  );
}
