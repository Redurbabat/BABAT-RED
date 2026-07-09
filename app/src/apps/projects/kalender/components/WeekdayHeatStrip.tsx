interface WeekdayHeatStripProps {
  proWochentag: Record<string, number>; // German weekday name (e.g. "Montag") -> event count
}

const WOCHENTAGE: { name: string; kurz: string }[] = [
  { name: "Montag", kurz: "Mo" },
  { name: "Dienstag", kurz: "Di" },
  { name: "Mittwoch", kurz: "Mi" },
  { name: "Donnerstag", kurz: "Do" },
  { name: "Freitag", kurz: "Fr" },
  { name: "Samstag", kurz: "Sa" },
  { name: "Sonntag", kurz: "So" },
];

const MAX_HOEHE = 60;

export function WeekdayHeatStrip({ proWochentag }: WeekdayHeatStripProps) {
  const maxWert = Math.max(1, ...WOCHENTAGE.map((t) => proWochentag[t.name] ?? 0));

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
      {WOCHENTAGE.map((tag) => {
        const wert = proWochentag[tag.name] ?? 0;
        const anteil = wert / maxWert;
        const hoehe = Math.max(4, Math.round(anteil * MAX_HOEHE));
        const solide = wert === 0 ? 0.12 : 0.35 + anteil * 0.65;

        return (
          <div
            key={tag.name}
            title={`${tag.name}: ${wert}`}
            style={{ flex: 1, textAlign: "center", display: "flex", flexDirection: "column", gap: 4 }}
          >
            <div
              style={{
                height: MAX_HOEHE,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: 22,
                  height: hoehe,
                  borderRadius: 4,
                  background: wert === 0 ? "var(--panel-2)" : "#38bdf8",
                  opacity: solide,
                  transition: "height 0.2s ease, opacity 0.2s ease",
                }}
              />
            </div>
            <span style={{ fontSize: 11, opacity: 0.7 }}>{tag.kurz}</span>
          </div>
        );
      })}
    </div>
  );
}
