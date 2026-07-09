import type { WochenendCountdown } from "../services/TimeUntilWeekendService";
import type { Meilenstein } from "../services/CustomMilestoneService";
import type { NaechsterFeiertag } from "../services/NearestHolidayService";
import { TimeUntilWeekendWidget } from "./TimeUntilWeekendWidget";
import { CustomMilestoneWidget } from "./CustomMilestoneWidget";
import { NearestHolidayWidget } from "./NearestHolidayWidget";

interface KalenderGlobalExtrasProps {
  wochenendCountdown: WochenendCountdown;
  meilensteine: Meilenstein[];
  heute: string;
  naechsterFeiertag: NaechsterFeiertag | null;
  onAddMeilenstein: (name: string, datum: string) => void;
  onRemoveMeilenstein: (id: string) => void;
}

/** Bündelt Runde-9-Widgets, die unabhängig von der aktiven Ansicht immer sichtbar sind. */
export function KalenderGlobalExtras({
  wochenendCountdown,
  meilensteine,
  heute,
  naechsterFeiertag,
  onAddMeilenstein,
  onRemoveMeilenstein,
}: KalenderGlobalExtrasProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <TimeUntilWeekendWidget countdown={wochenendCountdown} />
        <NearestHolidayWidget naechster={naechsterFeiertag} />
      </div>
      <CustomMilestoneWidget meilensteine={meilensteine} heute={heute} onAdd={onAddMeilenstein} onRemove={onRemoveMeilenstein} />
    </div>
  );
}
