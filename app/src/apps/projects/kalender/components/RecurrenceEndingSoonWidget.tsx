import type { EndendeSerie } from "../services/RecurrenceEndingSoonService";

/**
 * RED Kalender: Widget für "Serie endet bald" — zeigt wiederkehrende
 * Termine, deren Enddatum (recurUntil) demnächst erreicht ist.
 */
export function RecurrenceEndingSoonWidget({
  serien,
}: {
  serien: EndendeSerie[];
}) {
  if (serien.length === 0) return null;

  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 10,
        padding: "10px 14px",
        margin: "8px 0",
        background: "rgba(255,180,60,0.07)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 13 }}>
        ⏳ Serien enden bald
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
        {serien.map(({ event, tageVerbleibend }) => (
          <li
            key={event.id}
            style={{ fontSize: 13, padding: "3px 0", opacity: 0.9 }}
          >
            ⏳ „{event.title}" endet in {tageVerbleibend} Tag
            {tageVerbleibend === 1 ? "" : "en"}
          </li>
        ))}
      </ul>
    </div>
  );
}
