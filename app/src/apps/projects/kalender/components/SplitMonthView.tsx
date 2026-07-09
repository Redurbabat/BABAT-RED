import type { DB, KalenderEvent } from "../../../../database/schema";
import type { Feiertag } from "../services/KalenderService";
import { MonthView } from "./views/MonthView";

interface SplitMonthViewProps {
  db: DB;
  year: number;
  month: number;
  events: KalenderEvent[];
  holidays: Feiertag[];
  onDayClick: (dateIso: string) => void;
  onEventClick: (event: KalenderEvent) => void;
}

function monatLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" });
}

export function SplitMonthView({ db, year, month, events, holidays, onDayClick, onEventClick }: SplitMonthViewProps) {
  const rightYear = month === 11 ? year + 1 : year;
  const rightMonth = month === 11 ? 0 : month + 1;

  return (
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>{monatLabel(year, month)}</div>
        <MonthView
          db={db}
          year={year}
          month={month}
          events={events}
          holidays={holidays}
          onDayClick={onDayClick}
          onEventClick={onEventClick}
        />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>{monatLabel(rightYear, rightMonth)}</div>
        <MonthView
          db={db}
          year={rightYear}
          month={rightMonth}
          events={events}
          holidays={holidays}
          onDayClick={onDayClick}
          onEventClick={onEventClick}
        />
      </div>
    </div>
  );
}
