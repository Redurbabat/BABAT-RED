import type { StundenVorschlag } from "../services/SchedulingSuggestionService";

interface Props {
  vorschlag: StundenVorschlag | null;
}

/** Leiser Hinweis auf die historisch freieste Stunde-des-Tages. Rendert nichts bei null. */
export function SchedulingSuggestionWidget({ vorschlag }: Props) {
  if (!vorschlag) return null;

  return (
    <div
      style={{
        fontSize: "0.85rem",
        opacity: 0.75,
        padding: "6px 10px",
        borderRadius: 8,
        background: "rgba(127,127,127,0.08)",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      💡 Freieste Stunde der letzten 14 Tage: ca. {vorschlag.stunde}:00 Uhr
    </div>
  );
}
