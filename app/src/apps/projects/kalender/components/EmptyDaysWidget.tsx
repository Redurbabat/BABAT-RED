import type { LeereZeitspanne } from "../services/EmptyDaysFinderService";

/** Formatiert YYYY-MM-DD als DD.MM. (deutsches Kurzformat, ohne Jahr). */
function formatKurz(datum: string): string {
  const teile = /^(\d{4})-(\d{2})-(\d{2})/.exec(datum);
  if (!teile) return datum;
  return `${teile[3]}.${teile[2]}.`;
}

/**
 * Zeigt gefundene termin-freie Zeitspannen als neutrale/positive Beobachtung
 * an — bewusst NICHT als Warnung formuliert ("ruhige Phase" statt "Lücke!").
 */
export function EmptyDaysWidget({ zeitspannen }: { zeitspannen: LeereZeitspanne[] }) {
  if (!zeitspannen || zeitspannen.length === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: "12px 14px",
        borderRadius: 12,
        background: "rgba(120, 170, 150, 0.08)",
        border: "1px solid rgba(120, 170, 150, 0.25)",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
        🌤️ Ruhige Phasen im Kalender
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
        {zeitspannen.map((z) => (
          <li key={`${z.von}-${z.bis}`} style={{ fontSize: 13, opacity: 0.9 }}>
            🌤️ {formatKurz(z.von)} – {formatKurz(z.bis)} ({z.anzahlTage} Tage ohne Termine)
          </li>
        ))}
      </ul>
    </div>
  );
}
