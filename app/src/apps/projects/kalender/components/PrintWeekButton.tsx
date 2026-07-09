import type { KalenderEvent } from "../../../../database/schema";
import { baueWochenAgendaHtml } from "../services/WeeklyPrintService";

interface Props {
  events: KalenderEvent[];
  weekStartIso: string;
  weekLabel: string;
}

/** Kleiner Druck-Button für die Wochenagenda (Muster: handlePrint in useKalenderExportImport). */
export function PrintWeekButton({ events, weekStartIso, weekLabel }: Props) {
  function handleClick() {
    const html = baueWochenAgendaHtml(events, weekStartIso, weekLabel);
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  }

  return (
    <button type="button" onClick={handleClick}>
      🖨️ Woche drucken
    </button>
  );
}
