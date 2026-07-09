import type { FreierBlock } from "../services/FreeBlockFinderService";
import type { StreakErgebnis } from "../services/EventStreakService";
import { FocusBlockWidget } from "./FreeBlockFinderWidget";
import { EventStreakWidget } from "./EventStreakWidget";
import { IsoWeekBadge } from "./IsoWeekBadge";
import { ShortcutsHelpPanel } from "./ShortcutsHelpPanel";
import { TimezoneConverterWidget } from "./TimezoneConverterWidget";

interface KalenderExtras4Props {
  dateIso: string;
  freierBlock: FreierBlock | null;
  streak: StreakErgebnis;
}

/** Bündelt Runde-7-Tagesansicht-Widgets: KW-Badge, freier Block, Serie, Kürzel-Hilfe, Zeitzonen. */
export function KalenderExtras4({ dateIso, freierBlock, streak }: KalenderExtras4Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <IsoWeekBadge dateIso={dateIso} />
        <EventStreakWidget streak={streak} />
      </div>
      <FocusBlockWidget block={freierBlock} />
      <TimezoneConverterWidget />
      <ShortcutsHelpPanel />
    </div>
  );
}
