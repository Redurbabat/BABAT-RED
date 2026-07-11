import type { HaeufigsterTitel } from "../services/MostFrequentTitleService";

/**
 * Zeigt den am häufigsten EXAKT wiederkehrenden Termin-Titel an
 * (siehe MostFrequentTitleService). Rendert nichts, wenn kein Titel
 * mindestens 2× vorkommt.
 */
export function MostFrequentTitleWidget({
  haeufigster,
}: {
  haeufigster: HaeufigsterTitel | null;
}) {
  if (!haeufigster) return null;

  return (
    <div
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        fontSize: 14,
        lineHeight: 1.4,
      }}
    >
      🔁 Häufigster Termin-Titel: „{haeufigster.titel}" ({haeufigster.anzahl}x)
    </div>
  );
}
