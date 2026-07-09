import type { KalenderEvent } from "../../../../database/schema";
import { schlagePufferVor } from "../services/TravelBufferService";
import { schlageVorNachbereitungVor } from "../services/PrepFollowupService";
import { schlageErinnerungenVor } from "../services/ReminderLeadTimeService";
import { TravelBufferWidget } from "./TravelBufferWidget";
import { PrepFollowupWidget } from "./PrepFollowupWidget";
import { ReminderLeadTimeWidget } from "./ReminderLeadTimeWidget";

interface DayExtras2Props {
  dateIso: string;
  events: KalenderEvent[];
}

export function DayExtras2({ dateIso, events }: DayExtras2Props) {
  const pufferVorschlaege = schlagePufferVor(events, dateIso);
  const vorNachVorschlaege = schlageVorNachbereitungVor(events, dateIso);
  const naechstesTerminiertes = events
    .filter((e) => e.date === dateIso && !!e.time)
    .sort((a, b) => a.time.localeCompare(b.time))[0];
  const erinnerungsVorschlaege = naechstesTerminiertes ? schlageErinnerungenVor(naechstesTerminiertes) : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <TravelBufferWidget vorschlaege={pufferVorschlaege} />
      <PrepFollowupWidget vorschlaege={vorNachVorschlaege} />
      <ReminderLeadTimeWidget vorschlaege={erinnerungsVorschlaege} />
    </div>
  );
}
