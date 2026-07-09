import type { DB, KalenderEvent } from "../../../../database/schema";
import type { FreierBlock } from "../services/FreeBlockFinderService";
import type { StreakErgebnis } from "../services/EventStreakService";
import type { KnapperUebergang } from "../services/KnapperUebergangService";
import { DayView } from "./views/DayView";
import { DayInsights } from "./DayInsights";
import { KalenderExtras } from "./KalenderExtras";
import { DayExtras2 } from "./DayExtras2";
import { KalenderExtras3 } from "./KalenderExtras3";
import { KalenderExtras4 } from "./KalenderExtras4";
import { KalenderExtras5 } from "./KalenderExtras5";

interface KalenderDayViewBlockProps {
  db: DB;
  dateIso: string;
  events: KalenderEvent[];
  freierBlock: FreierBlock | null;
  streak: StreakErgebnis;
  knappeUebergaenge: KnapperUebergang[];
  zuletztGeoeffnetIds: string[];
  onHourClick: (stunde: number) => void;
  onEventClick: (event: KalenderEvent) => void;
  onSelectOrt: (ort: string) => void;
}

/** Bündelt die gesamte Tagesansicht (Kernansicht + Runde 2-8-Zusätze), damit KalenderView.tsx schlank bleibt. */
export function KalenderDayViewBlock({
  db,
  dateIso,
  events,
  freierBlock,
  streak,
  knappeUebergaenge,
  zuletztGeoeffnetIds,
  onHourClick,
  onEventClick,
  onSelectOrt,
}: KalenderDayViewBlockProps) {
  return (
    <>
      <DayView db={db} dateIso={dateIso} events={events} onHourClick={onHourClick} onEventClick={onEventClick} />
      <DayInsights dateIso={dateIso} events={events} />
      <KalenderExtras db={db} dateIso={dateIso} events={events} onSelectOrt={onSelectOrt} />
      <DayExtras2 dateIso={dateIso} events={events} />
      <KalenderExtras3 dateIso={dateIso} events={events} />
      <KalenderExtras4 dateIso={dateIso} freierBlock={freierBlock} streak={streak} />
      <KalenderExtras5
        dateIso={dateIso}
        events={events}
        knappeUebergaenge={knappeUebergaenge}
        zuletztGeoeffnetIds={zuletztGeoeffnetIds}
        alleEvents={db.kalender}
        onSelectRecent={onEventClick}
      />
    </>
  );
}
