import type { KalenderEvent } from "../../../../database/schema";
import type { KnapperUebergang } from "../services/KnapperUebergangService";
import { TravelBufferWarning } from "./TravelBufferWarning";
import { RecentEventsWidget } from "./RecentEventsWidget";
import { DayMarkdownExportButton } from "./DayMarkdownExportButton";

interface KalenderExtras5Props {
  dateIso: string;
  events: KalenderEvent[];
  knappeUebergaenge: KnapperUebergang[];
  zuletztGeoeffnetIds: string[];
  alleEvents: KalenderEvent[];
  onSelectRecent: (event: KalenderEvent) => void;
}

/** Bündelt Runde-8-Tagesansicht-Widgets: knappe Übergänge, zuletzt geöffnet, Markdown-Export. */
export function KalenderExtras5({ dateIso, events, knappeUebergaenge, zuletztGeoeffnetIds, alleEvents, onSelectRecent }: KalenderExtras5Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <TravelBufferWarning uebergaenge={knappeUebergaenge} />
      <RecentEventsWidget ids={zuletztGeoeffnetIds} events={alleEvents} onSelect={onSelectRecent} />
      <DayMarkdownExportButton events={events} dateIso={dateIso} />
    </div>
  );
}
