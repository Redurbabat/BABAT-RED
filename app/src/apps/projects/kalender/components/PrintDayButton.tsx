import type { KalenderEvent } from "../../../../database/schema";
import { baueTagesAgendaHtml } from "../services/DailyPrintService";

interface Props {
  events: KalenderEvent[];
  dateIso: string;
  dayLabel: string;
}

/** Kleiner Druck-Button für die Tagesagenda (Muster: PrintWeekButton). */
export function PrintDayButton({ events, dateIso, dayLabel }: Props) {
  function handleClick() {
    const html = baueTagesAgendaHtml(events, dateIso, dayLabel);
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <button type="button" onClick={handleClick}>
      🖨️ Tag drucken
    </button>
  );
}
