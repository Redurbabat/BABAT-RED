import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { archivProJahr } from "../services/ArchivStatsService";
import { vergleicheWochenendeMitWerktagen } from "../services/WeekendVsWeekdayService";
import { laengsteStreakMitTerminen, aktuelleStreakMitTerminen } from "../services/LongestStreakService";
import { berechneKategorieTrend } from "../services/CategoryTrendService";
import { findeRuhigePhasen } from "../services/QuietHoursService";
import { berechneJahresfortschritt } from "../services/YearProgressService";
import { ArchivWidget } from "./ArchivWidget";
import { WeekendVsWeekdayWidget } from "./WeekendVsWeekdayWidget";
import { StreakWidget } from "./StreakWidget";
import { CategoryTrendWidget } from "./CategoryTrendWidget";
import { QuietHoursWidget } from "./QuietHoursWidget";
import { YearProgressWidget } from "./YearProgressWidget";

interface StatsExtras2Props {
  year: number;
  today: string;
  alleRohenEvents: KalenderEvent[];
  jahresEvents: KalenderEvent[];
  aktuellerMonatEvents: KalenderEvent[];
  vorherigerMonatEvents: KalenderEvent[];
  kategorien: Kategorie[];
  onJahrClick?: (jahr: number) => void;
}

function zaehleWerktageUndWochenende(year: number): { werktage: number; wochenende: number } {
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const tageProMonat = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let werktage = 0;
  let wochenende = 0;
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= tageProMonat[m]; d++) {
      const wd = new Date(year, m, d).getDay();
      if (wd === 0 || wd === 6) wochenende++;
      else werktage++;
    }
  }
  return { werktage, wochenende };
}

export function StatsExtras2({
  year,
  today,
  alleRohenEvents,
  jahresEvents,
  aktuellerMonatEvents,
  vorherigerMonatEvents,
  kategorien,
  onJahrClick,
}: StatsExtras2Props) {
  const archiv = archivProJahr(alleRohenEvents);
  const { werktage, wochenende } = zaehleWerktageUndWochenende(year);
  const wochenendeVergleich = vergleicheWochenendeMitWerktagen(jahresEvents, werktage, wochenende);
  const laengsteStreak = laengsteStreakMitTerminen(jahresEvents, `${year}-01-01`, `${year}-12-31`);
  const aktuelleStreak = String(year) === today.slice(0, 4) ? aktuelleStreakMitTerminen(jahresEvents, today) : 0;
  const trends = berechneKategorieTrend(aktuellerMonatEvents, vorherigerMonatEvents, kategorien);
  const ruhigePhasen = findeRuhigePhasen(jahresEvents, `${year}-01-01`, `${year}-12-31`);
  const zeigeJahresfortschritt = String(year) === today.slice(0, 4);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {zeigeJahresfortschritt && <YearProgressWidget fortschritt={berechneJahresfortschritt(today)} jahr={year} />}
      <ArchivWidget eintraege={archiv} onJahrClick={onJahrClick} />
      <WeekendVsWeekdayWidget vergleich={wochenendeVergleich} />
      <StreakWidget aktuelleStreak={aktuelleStreak} laengsteStreak={laengsteStreak} />
      <CategoryTrendWidget trends={trends} />
      <QuietHoursWidget phasen={ruhigePhasen} />
    </div>
  );
}
