interface HeatmapTag {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface MiniHeatmapProps {
  tage: HeatmapTag[]; // one entry per day of a year, in chronological order
  onDayClick?: (date: string) => void;
}

const FARBEN: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "var(--panel-2)",
  1: "rgba(56,189,248,0.3)",
  2: "rgba(56,189,248,0.5)",
  3: "rgba(56,189,248,0.75)",
  4: "rgba(56,189,248,1)",
};

function gruppiereWochen(tage: HeatmapTag[]): (HeatmapTag | null)[][] {
  if (tage.length === 0) return [];
  const wochen: (HeatmapTag | null)[][] = [];
  let woche: (HeatmapTag | null)[] = [];

  // Montag-first: JS getDay() gibt 0=So..6=Sa, wir wollen 0=Mo..6=So
  const ersterTag = new Date(tage[0].date);
  const jsWochentag = ersterTag.getDay();
  const montagIndex = (jsWochentag + 6) % 7;
  for (let i = 0; i < montagIndex; i++) {
    woche.push(null);
  }

  for (const tag of tage) {
    woche.push(tag);
    if (woche.length === 7) {
      wochen.push(woche);
      woche = [];
    }
  }
  if (woche.length > 0) {
    while (woche.length < 7) woche.push(null);
    wochen.push(woche);
  }
  return wochen;
}

export function MiniHeatmap({ tage, onDayClick }: MiniHeatmapProps) {
  const wochen = gruppiereWochen(tage);

  return (
    <div style={{ overflowX: "auto", padding: "4px 0" }}>
      <div
        style={{
          display: "grid",
          gridAutoFlow: "column",
          gridTemplateRows: "repeat(7, 1fr)",
          gap: 2,
          width: "max-content",
        }}
      >
        {wochen.map((woche, wi) =>
          woche.map((tag, ti) => {
            if (!tag) {
              return <span key={`${wi}-${ti}`} style={{ width: 10, height: 10 }} />;
            }
            return (
              <button
                key={tag.date}
                onClick={() => onDayClick?.(tag.date)}
                title={`${tag.date}: ${tag.count}`}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  border: "none",
                  padding: 0,
                  background: FARBEN[tag.level],
                  cursor: onDayClick ? "pointer" : "default",
                }}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}
