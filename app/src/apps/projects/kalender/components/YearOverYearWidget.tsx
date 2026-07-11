import type { JahresVergleich } from "../services/YearOverYearService";

/** Zeigt den einfachen Jahres-Gesamtvergleich (dieses Jahr vs. letztes Jahr) an. */
export function YearOverYearWidget({ vergleich }: { vergleich: JahresVergleich }) {
  const { diesesJahr, letztesJahr, differenzProzent } = vergleich;
  const vorzeichen = differenzProzent > 0 ? "+" : "";

  return (
    <div
      style={{
        padding: "12px 14px",
        borderRadius: 10,
        border: "1px solid var(--border, #2a2a2a)",
        background: "var(--card-bg, rgba(255,255,255,0.03))",
        fontSize: 14,
        lineHeight: 1.5,
      }}
    >
      📆 {diesesJahr} Termine dieses Jahr ({vorzeichen}
      {differenzProzent}% ggü. Vorjahr mit {letztesJahr})
    </div>
  );
}
