interface WochenendeVergleich {
  werktageAnzahl: number;
  wochenendeAnzahl: number;
  werktageDurchschnitt: number;
  wochenendeDurchschnitt: number;
}

interface WeekendVsWeekdayWidgetProps {
  vergleich: WochenendeVergleich;
}

const tileStyle: React.CSSProperties = {
  border: "1px solid #e5e4e7",
  borderRadius: 16,
  padding: 16,
  flex: 1,
};

export function WeekendVsWeekdayWidget({ vergleich }: WeekendVsWeekdayWidgetProps) {
  const { werktageAnzahl, wochenendeAnzahl, werktageDurchschnitt, wochenendeDurchschnitt } =
    vergleich;

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>📆 Werktage vs. Wochenende</h3>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={tileStyle}>
          <div style={{ fontSize: 13, opacity: 0.7 }}>Werktage</div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{werktageAnzahl} Termine</div>
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            Ø {werktageDurchschnitt}/Tag
          </div>
        </div>
        <div style={tileStyle}>
          <div style={{ fontSize: 13, opacity: 0.7 }}>Wochenende</div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{wochenendeAnzahl} Termine</div>
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            Ø {wochenendeDurchschnitt}/Tag
          </div>
        </div>
      </div>
    </div>
  );
}
