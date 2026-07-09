import type { KalenderEvent } from "../../../../database/schema";
import { findeNaechstenFreienTag } from "../services/NextFreeDayService";
import { berechneSonnenzeiten } from "../services/SunTimesService";
import { berechneJahreszeit } from "../services/SeasonService";
import { berechneWocheDerSaison } from "../services/SeasonWeekService";
import { findeNaechstenVollmond, findeNaechstenNeumond } from "../services/NextMoonPhaseService";
import { berechneAuslastungsAmpel } from "../services/WorkloadTrafficLightService";
import { NextFreeDayWidget } from "./NextFreeDayWidget";
import { DayLengthWidget } from "./DayLengthWidget";
import { SeasonWeekWidget } from "./SeasonWeekWidget";
import { NextMoonPhaseWidget } from "./NextMoonPhaseWidget";
import { WorkloadTrafficLightWidget } from "./WorkloadTrafficLightWidget";

interface KalenderExtras3Props {
  dateIso: string;
  events: KalenderEvent[];
}

export function KalenderExtras3({ dateIso, events }: KalenderExtras3Props) {
  const freierTag = findeNaechstenFreienTag(events, dateIso);
  const sonnenzeiten = berechneSonnenzeiten(dateIso);
  const jahreszeit = berechneJahreszeit(dateIso);
  const saisonWoche = berechneWocheDerSaison(dateIso);
  const naechsterVollmond = findeNaechstenVollmond(dateIso);
  const naechsterNeumond = findeNaechstenNeumond(dateIso);
  const ampel = berechneAuslastungsAmpel(events, dateIso);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <WorkloadTrafficLightWidget ampel={ampel} />
        <SeasonWeekWidget jahreszeit={jahreszeit} woche={saisonWoche} />
        <DayLengthWidget aufgang={sonnenzeiten.aufgang} untergang={sonnenzeiten.untergang} />
      </div>
      <NextMoonPhaseWidget naechsterVollmond={naechsterVollmond} naechsterNeumond={naechsterNeumond} />
      <NextFreeDayWidget freierTag={freierTag} />
    </div>
  );
}
