import type { NaechsterFeiertag } from "../services/NearestHolidayService";

interface NearestHolidayWidgetProps {
  naechster: NaechsterFeiertag | null;
}

export function NearestHolidayWidget({ naechster }: NearestHolidayWidgetProps) {
  if (!naechster) return null;

  const { feiertag, tageEntfernt } = naechster;
  const tagLabel = tageEntfernt === 1 ? "Tag" : "Tagen";

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div style={{ fontSize: 22, lineHeight: 1 }}>🎌</div>
      <div style={{ fontSize: 14, fontWeight: 600 }}>
        Nächster Feiertag: {feiertag.title} in {tageEntfernt} {tagLabel}
      </div>
    </div>
  );
}
