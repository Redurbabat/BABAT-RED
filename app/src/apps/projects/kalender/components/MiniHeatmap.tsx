interface HeatmapTag {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface MiniHeatmapProps {
  tage: HeatmapTag[];
  onDayClick?: (date: string) => void;
}

function groupWeeks(days: HeatmapTag[]): (HeatmapTag | null)[][] {
  if (days.length === 0) return [];
  const weeks: (HeatmapTag | null)[][] = [];
  let week: (HeatmapTag | null)[] = [];
  const firstDay = new Date(`${days[0].date}T12:00:00`);
  const mondayIndex = (firstDay.getDay() + 6) % 7;
  for (let index = 0; index < mondayIndex; index++) week.push(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

export function MiniHeatmap({ tage, onDayClick }: MiniHeatmapProps) {
  const weeks = groupWeeks(tage);
  return (
    <div className="calendar-heatmap-scroll">
      <div className="calendar-heatmap" role="grid" aria-label="Kalenderaktivität im Jahr">
        {weeks.map((week, weekIndex) => week.map((day, dayIndex) => day ? (
          <button
            key={day.date}
            className={`level-${day.level}`}
            onClick={() => onDayClick?.(day.date)}
            title={`${day.date}: ${day.count} Termine`}
            aria-label={`${day.date}: ${day.count} Termine`}
          />
        ) : <span key={`${weekIndex}-${dayIndex}`} />))}
      </div>
    </div>
  );
}
