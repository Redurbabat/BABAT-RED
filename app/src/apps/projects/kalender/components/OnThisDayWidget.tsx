import type { KalenderEvent } from "../../../../database/schema";

interface JahresRueckblick {
  jahr: number;
  events: KalenderEvent[];
}

interface OnThisDayWidgetProps {
  rueckblicke: JahresRueckblick[]; // already computed/sorted by caller, may be empty
}

export function OnThisDayWidget({ rueckblicke }: OnThisDayWidgetProps) {
  if (rueckblicke.length === 0) return null;

  const titel = rueckblicke.length === 1 ? "📸 Vor einem Jahr..." : "📸 An diesem Tag...";

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>{titel}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rueckblicke.map((gruppe) => (
          <div key={gruppe.jahr}>
            <div style={{ fontSize: 11, color: "var(--muted-c)", marginBottom: 4 }}>
              Jahr {gruppe.jahr}
            </div>
            {gruppe.events.length === 0 ? (
              <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Keine Einträge</div>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18, listStyle: "disc" }}>
                {gruppe.events.map((event) => (
                  <li
                    key={event.id}
                    style={{
                      fontSize: 13,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {event.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
