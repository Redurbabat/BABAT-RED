import type { MultiTagBalken } from "../services/MultiDayBarService";

/**
 * Ein einzelner Mehrtages-Balken (à la Google-Calendar-Monatsansicht).
 *
 * Integrations-Annahme (noch nicht an die tatsächliche Grid-Zeile
 * angebunden): der Elternteil rendert je Kalenderwoche einen CSS-Grid-
 * Container mit `grid-template-columns: repeat(7, 1fr)` und legt diese
 * Balken-Komponente ALS OVERLAY über die 7 Tageszellen dieser Woche —
 * z. B. per `position: absolute` auf einer Extra-Zeile, die dasselbe
 * 7-Spalten-Grid nutzt. `gridColumn` spannt dann exakt von `startCol` bis
 * `endCol` (inklusiv), 1-basiert wie bei CSS Grid üblich.
 */
export function MultiDayBar({ balken, farbe }: { balken: MultiTagBalken; farbe: string }) {
  const { event, startCol, endCol } = balken;

  return (
    <div
      title={event.title}
      style={{
        gridColumn: `${startCol + 1} / ${endCol + 2}`,
        background: farbe,
        color: "#fff",
        borderRadius: 4,
        padding: "1px 6px",
        fontSize: 12,
        lineHeight: "18px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        marginBottom: 2,
      }}
    >
      {event.title}
    </div>
  );
}
