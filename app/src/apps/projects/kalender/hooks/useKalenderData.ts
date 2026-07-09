import type { DB } from "../../../../database/schema";
import { expandEvents, holidaysInRange } from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths } from "../services/KalenderGridService";
import { findConflicts } from "../services/ConflictService";
import { findDuplicateEvents } from "../services/DuplicateFinderService";
import { birthdaysAsEvents } from "../services/GeburtstagsBridgeService";
import { goalDeadlinesAsEvents } from "../services/ZieleBridgeService";
import { remindersAsEvents } from "../services/ErinnerungenBridgeService";
import { paymentDueEventsAsEvents } from "../services/FinanzenBridgeService";
import { healthEventsAsEvents } from "../services/GesundheitBridgeService";
import { documentExpiryEventsAsEvents } from "../services/DokumenteBridgeService";
import { investmentEventsAsEvents } from "../services/InvestitionsBridgeService";
import { milestoneEventsAsEvents } from "../services/MeilensteinBridgeService";
import { examEventsAsEvents } from "../services/SchuleBridgeService";
import { berechneJahreszeit, mondphase } from "../services/SeasonService";
import { tagHaeufigkeiten, filterByTag } from "../services/TagExtractionService";
import { personHaeufigkeiten, filterByPerson } from "../services/PersonExtractionService";
import { haeufigeOrte } from "../services/HaeufigeOrteService";
import { filterByExactOrt } from "../services/OrtFilterService";
import { wendeFilterAn } from "../services/FilterKriterienService";
import { filterFuerFeiertagsmodus } from "../services/FeiertagsModusService";
import { dichteEinstellungen, type Anzeigedichte } from "../services/DisplayDensityService";
import { parseSmartQuery, filterBySmartQuery } from "../services/SmartSearchService";
import { berechneIsoWoche } from "../services/IsoWeekService";
import { berechneStreak } from "../services/EventStreakService";
import { findeLaengstenFreienBlock } from "../services/FreeBlockFinderService";
import { berechneBusiestWeekday } from "../services/BusiestWeekdayService";
import { berechneWochentagsVerteilung } from "../services/WeekdayDistributionService";
import { berechneJahresHeatmap } from "../services/YearHeatmapService";
import { baueLegende } from "../services/CategoryLegendService";
import { sortiereMitPinsZuerst } from "../services/EventPinService";
import { findeKnappeUebergaenge } from "../services/KnapperUebergangService";
import { berechneMonatsAufschluesselung } from "../services/CategoryMonthBreakdownService";
import { berechneBalance } from "../services/WorkLifeBalanceService";
import { findeLeereZeitspannen } from "../services/EmptyDaysFinderService";
import { leseZuletztGeoeffnet } from "../services/RecentEventsService";
import { filterNachDatumsBereich, type DatumsBereich } from "../services/DateRangeFilterService";
import { berechneTagWolke } from "../services/TagCloudService";
import { berechneWochenendCountdown } from "../services/TimeUntilWeekendService";
import { findeTagesRandTermine } from "../services/DayBoundaryEventsService";
import { findeFreiesteStunde } from "../services/SchedulingSuggestionService";
import { leseMeilensteine } from "../services/CustomMilestoneService";
import { listeWiederholungsserien } from "../services/RecurringSeriesOverviewService";
import { findeNaechstenFeiertag } from "../services/NearestHolidayService";
import { berechneStundenDichte } from "../services/EventDensityPerHourService";
import { berechneWortHaeufigkeiten } from "../services/TitleWordFrequencyService";
import { filterNachNotizModus, type NotizFilterModus } from "../services/NotesFilterService";
import { findeBusiestenTagEver } from "../services/BusiestDayEverService";
import { findeBusiestenMonatEver } from "../services/BusiestMonthEverService";
import { berechneZeitProOrt } from "../services/TimeByLocationService";
import { berechneKategorieWachstum } from "../services/CategoryGrowthService";
import { berechneAbschlussQuote } from "../services/CompletionRateService";
import { berechneEventTrend } from "../services/EventCountTrendService";
import { findeLaengstesEvent } from "../services/LongestEventService";
import type { ViewMode } from "../services/ViewMode";
import { iso } from "../../../../utils/date";

interface Params {
  db: DB;
  view: ViewMode;
  anchor: string;
  anchorDate: Date;
  year: number;
  month: number;
  today: string;
  aktiveCatIds: Set<string> | null;
  zeigeVerbunden: boolean;
  aktiverTag: string | null;
  aktivePerson: string | null;
  aktiverOrt: string | null;
  minDauerMin: number;
  feiertagsModus: boolean;
  dichte: Anzeigedichte;
  query: string;
  datumsBereich: DatumsBereich;
  notizModus: NotizFilterModus;
}

/** Bündelt sämtliche abgeleiteten Kalender-Daten (Refactor zur Größenreduktion von KalenderView). */
export function useKalenderData(p: Params) {
  const { db, view, anchor, anchorDate, year, month, today } = p;

  function rangeForView(): { from: string; to: string } {
    if (view === "tag") return { from: anchor, to: anchor };
    if (view === "woche") {
      const days = weekDays(anchor, [], []);
      return { from: days[0].date, to: days[6].date };
    }
    if (view === "jahr" || view === "statistik") return { from: `${year}-01-01`, to: `${year}-12-31` };
    if (view === "agenda") return { from: today, to: iso(new Date(Date.now() + 365 * 86400000)) };
    const grid = monthMatrix(year, month, [], []);
    return { from: grid[0][0].date, to: grid[5][6].date };
  }

  const { from, to } = rangeForView();
  const catVisible = (catId: string) => !catId || !p.aktiveCatIds || p.aktiveCatIds.has(catId);

  const expandedAll = expandEvents(db.kalender, from, to);
  const verbunden = p.zeigeVerbunden
    ? [
        ...birthdaysAsEvents(db, year),
        ...goalDeadlinesAsEvents(db),
        ...remindersAsEvents(db),
        ...paymentDueEventsAsEvents(db),
        ...healthEventsAsEvents(db),
        ...documentExpiryEventsAsEvents(db),
        ...investmentEventsAsEvents(db),
        ...milestoneEventsAsEvents(db),
        ...examEventsAsEvents(db),
      ].filter((e) => e.date >= from && e.date <= to)
    : [];
  const expandedBase = [...expandedAll.filter((e) => catVisible(e.catId)), ...verbunden];
  const expandedTagFiltered = p.aktiverTag ? filterByTag(expandedBase, p.aktiverTag) : expandedBase;
  const expandedPersonFiltered = p.aktivePerson ? filterByPerson(expandedTagFiltered, p.aktivePerson) : expandedTagFiltered;
  const expandedOrtFiltered = p.aktiverOrt ? filterByExactOrt(expandedPersonFiltered, p.aktiverOrt) : expandedPersonFiltered;
  const expandedDauerGefiltert = p.minDauerMin > 0 ? wendeFilterAn(expandedOrtFiltered, { minDauerMin: p.minDauerMin }) : expandedOrtFiltered;
  const expandedBereichGefiltert = filterNachDatumsBereich(expandedDauerGefiltert, p.datumsBereich);
  const expandedNotizGefiltert = filterNachNotizModus(expandedBereichGefiltert, p.notizModus);
  const holidays = db.settings.feiertage ? holidaysInRange(from, to) : [];
  const expanded = p.feiertagsModus ? filterFuerFeiertagsmodus(expandedNotizGefiltert, holidays) : expandedNotizGefiltert;
  const tagListe = tagHaeufigkeiten(db.kalender);
  const personListe = personHaeufigkeiten(db.kalender);
  const ortListe = haeufigeOrte(db.kalender);
  const dichteEinst = dichteEinstellungen(p.dichte);

  const smartAnfrage = parseSmartQuery(p.query, new Date(today));
  const pastBase = [...db.kalender].filter((e) => (e.endDate || e.date) < today && catVisible(e.catId));
  const pastTagFiltered = p.aktiverTag ? filterByTag(pastBase, p.aktiverTag) : pastBase;
  const pastPersonFiltered = p.aktivePerson ? filterByPerson(pastTagFiltered, p.aktivePerson) : pastTagFiltered;
  const pastFiltered = p.aktiverOrt ? filterByExactOrt(pastPersonFiltered, p.aktiverOrt) : pastPersonFiltered;
  const gepinnt: string[] = Array.isArray((db.settings as any).kalenderGepinnt) ? (db.settings as any).kalenderGepinnt : [];
  const past = sortiereMitPinsZuerst(
    filterBySmartQuery(pastFiltered, smartAnfrage).sort((a, b) => b.date.localeCompare(a.date)),
    gepinnt,
  );
  const upcomingAgenda = sortiereMitPinsZuerst(
    filterBySmartQuery(expanded, smartAnfrage).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))),
    gepinnt,
  );

  const conflicts = findConflicts(expandedAll);
  const duplicates = findDuplicateEvents(db.kalender);

  const upcomingHolidays = (db.settings.feiertage ? holidaysInRange(today, iso(new Date(Date.now() + 365 * 86400000))) : [])
    .filter((h) => h.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const vorjahrEvents = view === "statistik" ? expandEvents(db.kalender, `${year - 1}-01-01`, `${year - 1}-12-31`) : [];

  const heuteDatum = new Date(today);
  const aktuellerMonatVon = iso(new Date(heuteDatum.getFullYear(), heuteDatum.getMonth(), 1));
  const vorMonat = addMonths(heuteDatum.getFullYear(), heuteDatum.getMonth(), -1);
  const vorMonatVon = iso(new Date(vorMonat.year, vorMonat.month, 1));
  const vorMonatBis = iso(new Date(heuteDatum.getFullYear(), heuteDatum.getMonth(), 0));
  const aktuellerMonatEvents = view === "statistik" ? expandEvents(db.kalender, aktuellerMonatVon, today) : [];
  const vorherigerMonatEvents = view === "statistik" ? expandEvents(db.kalender, vorMonatVon, vorMonatBis) : [];

  const jahreszeit = berechneJahreszeit(anchor);
  const mond = mondphase(anchor);
  const isoWoche = berechneIsoWoche(anchor);
  const streak = berechneStreak(db.kalender, today);
  const freierBlock = view === "tag" ? findeLaengstenFreienBlock(expanded, anchor) : null;
  const busiestWeekday = view === "statistik" ? berechneBusiestWeekday(expanded) : [];
  const wochentagsVerteilung = view === "statistik" ? berechneWochentagsVerteilung(expanded) : [];
  const jahresHeatmap = view === "statistik" ? berechneJahresHeatmap(db.kalender, year) : [];
  const kategorienLegende = view === "statistik" ? baueLegende(db.kategorien, expanded) : [];
  const knappeUebergaenge = view === "tag" ? findeKnappeUebergaenge(expanded, anchor) : [];
  const monatsAufschluesselung = view === "statistik" ? berechneMonatsAufschluesselung(expanded, db.kategorien) : [];
  const balance = view === "statistik" ? berechneBalance(expanded, db.kategorien) : { arbeitAnzahl: 0, privatAnzahl: 0, arbeitAnteil: 50 };
  const leereZeitspannen = view === "statistik" ? findeLeereZeitspannen(db.kalender, `${year}-01-01`, `${year}-12-31`) : [];
  const zuletztGeoeffnet = leseZuletztGeoeffnet(db);
  const tagWolke = berechneTagWolke(tagListe);
  const wochenendCountdown = berechneWochenendCountdown(today);
  const tagesRandTermine = view === "tag" ? findeTagesRandTermine(expanded, anchor) : { erster: null, letzter: null };
  const vor14Tagen = iso(new Date(new Date(today).getTime() - 14 * 86400000));
  const freiesteStunde = view === "tag" ? findeFreiesteStunde(db.kalender, vor14Tagen, today) : null;
  const meilensteine = leseMeilensteine(db);
  const serien = view === "statistik" ? listeWiederholungsserien(db.kalender) : [];
  const naechsterFeiertag = findeNaechstenFeiertag(upcomingHolidays, today);
  const stundenDichte = view === "statistik" ? berechneStundenDichte(expanded) : [];
  const wortHaeufigkeiten = view === "statistik" ? berechneWortHaeufigkeiten(db.kalender) : [];
  const busiestDayEver = view === "statistik" ? findeBusiestenTagEver(db.kalender) : null;
  const busiestMonthEver = view === "statistik" ? findeBusiestenMonatEver(db.kalender) : null;
  const timeByLocation = view === "statistik" ? berechneZeitProOrt(expanded) : [];
  const categoryGrowth = view === "statistik" ? berechneKategorieWachstum(aktuellerMonatEvents, vorherigerMonatEvents, db.kategorien) : [];
  const completionRate = view === "statistik" ? berechneAbschlussQuote(past) : { erledigtAnzahl: 0, verpasstAnzahl: 0, unmarkiertAnzahl: 0, erledigtProzent: 0 };
  const eventCountTrend = view === "statistik" ? berechneEventTrend(db.kalender, year, month) : [];
  const longestEvent = view === "statistik" ? findeLaengstesEvent(expanded) : null;

  const headerLabel =
    view === "jahr" || view === "statistik"
      ? String(year)
      : view === "monat"
        ? anchorDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
        : view === "agenda"
          ? "Nächste 365 Tage"
          : anchorDate.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });

  return {
    expandedAll,
    expanded,
    holidays,
    tagListe,
    personListe,
    ortListe,
    dichteEinst,
    past,
    upcomingAgenda,
    conflicts,
    duplicates,
    upcomingHolidays,
    vorjahrEvents,
    aktuellerMonatEvents,
    vorherigerMonatEvents,
    jahreszeit,
    mond,
    headerLabel,
    isoWoche,
    streak,
    freierBlock,
    busiestWeekday,
    wochentagsVerteilung,
    jahresHeatmap,
    kategorienLegende,
    gepinnt,
    knappeUebergaenge,
    monatsAufschluesselung,
    balance,
    leereZeitspannen,
    zuletztGeoeffnet,
    tagWolke,
    wochenendCountdown,
    tagesRandTermine,
    freiesteStunde,
    meilensteine,
    serien,
    naechsterFeiertag,
    stundenDichte,
    wortHaeufigkeiten,
    busiestDayEver,
    busiestMonthEver,
    timeByLocation,
    categoryGrowth,
    completionRate,
    eventCountTrend,
    longestEvent,
  };
}
