import type { KalenderEvent } from "../../../../database/schema";
import type { TagWolkenEintrag } from "../services/TagCloudService";
import type { StundenDichte } from "../services/EventDensityPerHourService";
import type { WortHaeufigkeit } from "../services/TitleWordFrequencyService";
import type { SerienEintrag } from "../services/RecurringSeriesOverviewService";
import { TagCloudWidget } from "./TagCloudWidget";
import { EventDensityPerHourWidget } from "./EventDensityPerHourWidget";
import { TitleWordFrequencyWidget } from "./TitleWordFrequencyWidget";
import { RecurringSeriesOverviewWidget } from "./RecurringSeriesOverviewWidget";

interface StatsExtras7Props {
  tagWolke: TagWolkenEintrag[];
  stundenDichte: StundenDichte[];
  wortHaeufigkeiten: WortHaeufigkeit[];
  serien: SerienEintrag[];
  onTagSelect: (tag: string) => void;
  onSerieSelect: (event: KalenderEvent) => void;
}

/** Bündelt Runde-9-Statistik-Widgets: Tag-Wolke, Stunden-Dichte, Wort-Häufigkeit, Wiederholungsserien. */
export function StatsExtras7({ tagWolke, stundenDichte, wortHaeufigkeiten, serien, onTagSelect, onSerieSelect }: StatsExtras7Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <TagCloudWidget wolke={tagWolke} onSelect={onTagSelect} />
      <EventDensityPerHourWidget dichte={stundenDichte} />
      <TitleWordFrequencyWidget haeufigkeiten={wortHaeufigkeiten} />
      <RecurringSeriesOverviewWidget serien={serien} onSelect={onSerieSelect} />
    </div>
  );
}
