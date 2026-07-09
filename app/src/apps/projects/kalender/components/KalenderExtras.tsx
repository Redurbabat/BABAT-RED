import type { DB } from "../../../../database/schema";
import { buildDailySummary } from "../services/DailySummaryService";
import { findEventsOnThisDay } from "../services/OnThisDayService";
import { berechneSonnenzeiten } from "../services/SunTimesService";
import { WELTSTAEDTE, zeitInStadt } from "../services/WorldClockService";
import { haeufigeOrte } from "../services/HaeufigeOrteService";
import { DailySummaryWidget } from "./DailySummaryWidget";
import { OnThisDayWidget } from "./OnThisDayWidget";
import { SunTimesWidget } from "./SunTimesWidget";
import { WorldClockWidget } from "./WorldClockWidget";
import { FrequentLocationsWidget } from "./FrequentLocationsWidget";

interface KalenderExtrasProps {
  db: DB;
  dateIso: string;
  events: import("../../../../database/schema").KalenderEvent[];
  onSelectOrt?: (ort: string) => void;
}

export function KalenderExtras({ db, dateIso, events, onSelectOrt }: KalenderExtrasProps) {
  const summary = buildDailySummary(events, dateIso);
  const rueckblicke = findEventsOnThisDay(db.kalender, dateIso);
  const sonnenzeiten = berechneSonnenzeiten(dateIso);
  const weltzeiten: { stadt: string; zeit: string; datum?: string }[] = [];
  for (const stadt of WELTSTAEDTE) {
    const ergebnis = zeitInStadt(dateIso, "12:00", stadt);
    if (!ergebnis) continue;
    weltzeiten.push({ stadt: stadt.stadt, zeit: ergebnis.zeit, datum: ergebnis.datum !== dateIso ? ergebnis.datum : undefined });
  }
  const orte = haeufigeOrte(db.kalender);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <DailySummaryWidget summary={summary} />
      <OnThisDayWidget rueckblicke={rueckblicke} />
      <SunTimesWidget aufgang={sonnenzeiten.aufgang} untergang={sonnenzeiten.untergang} />
      <WorldClockWidget zeiten={weltzeiten} />
      <FrequentLocationsWidget orte={orte} onSelect={onSelectOrt} />
    </div>
  );
}
