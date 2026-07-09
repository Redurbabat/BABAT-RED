import type { KalenderEvent } from "../../../../database/schema";
import { findFreeSlots } from "../services/FreeTimeService";
import { findFocusBlocks } from "../services/FocusBlockService";
import { energieUmUhrzeit } from "../services/EnergyPlanningService";
import { splitTagesUebersicht } from "../services/MorningEveningService";
import { EnergyLegendWidget } from "./EnergyLegendWidget";
import { FocusBlockWidget } from "./FocusBlockWidget";

interface DayInsightsProps {
  dateIso: string;
  events: KalenderEvent[];
}

export function DayInsights({ dateIso, events }: DayInsightsProps) {
  const freieSlots = findFreeSlots(events, dateIso);
  const fokusbloecke = findFocusBlocks(freieSlots);
  const energieProStunde = Array.from({ length: 24 }, (_, h) => energieUmUhrzeit(h));
  const uebersicht = splitTagesUebersicht(events, dateIso);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, fontSize: 12, opacity: 0.75, flexWrap: "wrap" }}>
        <span>🌅 Morgen: {uebersicht.morgen.length}</span>
        <span>☀️ Nachmittag: {uebersicht.nachmittag.length}</span>
        <span>🌙 Abend: {uebersicht.abend.length}</span>
        {uebersicht.ganztags.length > 0 && <span>📌 Ganztags: {uebersicht.ganztags.length}</span>}
      </div>
      <EnergyLegendWidget energieProStunde={energieProStunde} />
      <FocusBlockWidget bloecke={fokusbloecke} />
    </div>
  );
}
