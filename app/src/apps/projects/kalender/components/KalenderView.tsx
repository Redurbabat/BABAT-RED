import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import { addEvent, expandEvents, importEvents, type NeuesEvent } from "../services/KalenderService";
import { addMonths, addWeeksToDate, addDaysToDate, weekDays } from "../services/KalenderGridService";
import { type Anzeigedichte } from "../services/DisplayDensityService";
import { remapKategorienFarben } from "../services/ColorblindPaletteService";
import { comparePeriods, type PeriodenVergleich } from "../services/PeriodComparisonService";
import { findeVerknuepfungen } from "../services/EventContextService";
import type { DatumsBereich } from "../services/DateRangeFilterService";
import type { NotizFilterModus } from "../services/NotesFilterService";
import { entferneMeilenstein } from "../services/CustomMilestoneService";
import { useKalenderExportImport } from "../hooks/useKalenderExportImport";
import { useKalenderData } from "../hooks/useKalenderData";
import { useKalenderFormActions } from "../hooks/useKalenderFormActions";
import { useKalenderEventCrud } from "../hooks/useKalenderEventCrud";
import { MonthView } from "./views/MonthView";
import { WeekView } from "./views/WeekView";
import { YearView } from "./views/YearView";
import { AgendaView } from "./views/AgendaView";
import { KalenderHeader } from "./KalenderHeader";
import { KalenderStatistikPanel } from "./KalenderStatistikPanel";
import { InsightsPanel } from "./InsightsPanel";
import { QuickAddBar } from "./QuickAddBar";
import { KalenderToolbar } from "./KalenderToolbar";
import { KalenderDayViewBlock } from "./KalenderDayViewBlock";
import { UpcomingHolidaysWidget } from "./UpcomingHolidaysWidget";
import { KalenderFilterBars } from "./KalenderFilterBars";
import { KalenderEventFormBlock } from "./KalenderEventFormBlock";
import { VoiceQuickAddButton } from "./VoiceQuickAddButton";
import { SmartSearchBar } from "./SmartSearchBar";
import { SearchHistoryWidget } from "./SearchHistoryWidget";
import { SplitMonthView } from "./SplitMonthView";
import { UpcomingEventExtras } from "./UpcomingEventExtras";
import { KalenderGlobalExtras } from "./KalenderGlobalExtras";
import { KalenderQuickNav } from "./KalenderQuickNav";
import { PrintWeekButton } from "./PrintWeekButton";
import type { ViewMode } from "../services/ViewMode";
import { iso } from "../../../../utils/date";

interface KalenderViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const EMPTY: NeuesEvent = {
  title: "",
  date: iso(new Date()),
  endDate: "",
  time: "",
  endTime: "",
  ort: "",
  catId: "k1",
  recur: "none",
  recurUntil: "",
  note: "",
};

export function KalenderView({ showToast }: KalenderViewProps) {
  const [db, update] = useDB();
  const [view, setView] = useState<ViewMode>("monat");
  const [anchor, setAnchor] = useState(iso(new Date()));
  const [form, setForm] = useState<NeuesEvent>(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [aktiveCatIds, setAktiveCatIds] = useState<Set<string> | null>(null);
  const [zeigeVerbunden, setZeigeVerbunden] = useState(false);
  const [aktiverTag, setAktiverTag] = useState<string | null>(null);
  const [aktivePerson, setAktivePerson] = useState<string | null>(null);
  const [aktiverOrt, setAktiverOrt] = useState<string | null>(null);
  const [minDauerMin, setMinDauerMin] = useState(0);
  const [feiertagsModus, setFeiertagsModus] = useState(false);
  const [dichte, setDichte] = useState<Anzeigedichte>("komfortabel");
  const [farbenblindModus, setFarbenblindModus] = useState(false);
  const [splitAnsicht, setSplitAnsicht] = useState(false);
  const [suchVerlauf, setSuchVerlauf] = useState<string[]>([]);
  const [vergleichsErgebnis, setVergleichsErgebnis] = useState<PeriodenVergleich | null>(null);
  const [datumsBereich, setDatumsBereich] = useState<DatumsBereich>({ von: null, bis: null });
  const [notizModus, setNotizModus] = useState<NotizFilterModus>("alle");

  const anchorDate = new Date(anchor);
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();
  const today = iso(new Date());

  const {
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
  } = useKalenderData({
    db,
    view,
    anchor,
    anchorDate,
    year,
    month,
    today,
    aktiveCatIds,
    zeigeVerbunden,
    aktiverTag,
    aktivePerson,
    aktiverOrt,
    minDauerMin,
    feiertagsModus,
    dichte,
    query,
    datumsBereich,
    notizModus,
  });

  const farbenblindMap = farbenblindModus ? remapKategorienFarben(db.kategorien) : null;
  const kategorienAnzeige = farbenblindMap ? db.kategorien.map((k) => ({ ...k, color: farbenblindMap[k.id] })) : db.kategorien;

  const {
    openNew,
    openEditGuarded,
    handleSave,
    handleDelete,
    handleDuplicate,
    handleQuickAdd,
    handleVoiceErgebnis: handleVoiceErgebnisIntern,
    handleAddMeilenstein,
  } = useKalenderEventCrud({
    db,
    anchor,
    editId,
    form,
    leeresEvent: EMPTY,
    setEditId,
    setForm,
    setShowForm,
    update,
    showToast,
  });

  const { handleApplyTemplate, handleApplyEventVorlage, handleApplyRoutine, handleTogglePin, handleFormChange } = useKalenderFormActions({
    db,
    form,
    setForm,
    editId,
    anchor,
    leeresEvent: EMPTY,
    update,
    showToast,
    onFormularSchliessen: () => {
      setShowForm(false);
      setEditId(null);
      setForm(EMPTY);
    },
  });

  function handleSelectOrt(ort: string) {
    setForm((f) => ({ ...f, ort }));
    setShowForm(true);
  }

  function navigate(delta: number) {
    if (view === "tag") setAnchor(addDaysToDate(anchor, delta));
    else if (view === "woche") setAnchor(addWeeksToDate(anchor, delta));
    else if (view === "jahr") setAnchor(iso(new Date(year + delta, month, 1)));
    else {
      const m = addMonths(year, month, delta);
      setAnchor(iso(new Date(m.year, m.month, 1)));
    }
  }

  function toggleCat(catId: string) {
    setAktiveCatIds((cur) => {
      const base = cur ?? new Set(db.kategorien.map((k) => k.id));
      const next = new Set(base);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next.size === db.kategorien.length ? null : next;
    });
  }

  function catName(catId: string): string {
    return db.kategorien.find((k) => k.id === catId)?.name || "–";
  }

  function handleVoiceErgebnis(ergebnis: { titel: string; datum: string | null }) {
    handleVoiceErgebnisIntern(ergebnis, today);
  }

  function handleQueryChange(raw: string) {
    setQuery(raw);
    if (raw.trim().length >= 3) {
      setSuchVerlauf((v) => [raw, ...v.filter((x) => x !== raw)].slice(0, 5));
    }
  }

  function handleCompareRanges(a: { von: string; bis: string }, b: { von: string; bis: string }) {
    const eventsA = expandEvents(db.kalender, a.von, a.bis);
    const eventsB = expandEvents(db.kalender, b.von, b.bis);
    setVergleichsErgebnis(comparePeriods(eventsA, eventsB, `${a.von} – ${a.bis}`, `${b.von} – ${b.bis}`));
  }

  function handlePasteImport(events: KalenderEvent[]) {
    if (events.length === 0) {
      showToast("Keine Termine im eingefügten Text gefunden.");
      return;
    }
    update(importEvents(events));
    showToast(`${events.length} Termine importiert!`);
  }

  const { handleExportIcs, handleExportCsv, handleImportFile, handlePrint, handleExportMarkdown, handleExportHtml } = useKalenderExportImport({
    db,
    update,
    showToast,
    view,
    anchor,
    today,
    year,
    month,
    expandedAll,
    holidays,
    headerLabel,
    catName,
  });

  return (
    <div
      className="wow-view"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16 * dichteEinst.abstandFaktor,
        fontSize: `${dichteEinst.schriftgroesseFaktor * 100}%`,
      }}
    >
      <KalenderHeader jahreszeit={jahreszeit} mond={mond} kalender={db.kalender} showToast={showToast} />

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <QuickAddBar today={today} onAdd={handleQuickAdd} />
        </div>
        <VoiceQuickAddButton onErgebnis={handleVoiceErgebnis} onError={showToast} />
      </div>

      <KalenderToolbar
        view={view}
        onViewChange={setView}
        headerLabel={headerLabel}
        onNavigate={navigate}
        onToday={() => setAnchor(today)}
        onNew={() => openNew()}
        onExportIcs={handleExportIcs}
        onExportCsv={handleExportCsv}
        onImportFile={handleImportFile}
        onPrint={handlePrint}
        onExportMarkdown={handleExportMarkdown}
        onExportHtml={handleExportHtml}
        kategorien={kategorienAnzeige}
        aktiveCatIds={aktiveCatIds ?? new Set(db.kategorien.map((k) => k.id))}
        onToggleCat={toggleCat}
        onAlleCat={() => setAktiveCatIds(null)}
        onKeineCat={() => setAktiveCatIds(new Set())}
      />

      <KalenderFilterBars
        tagListe={tagListe}
        aktiverTag={aktiverTag}
        onSelectTag={setAktiverTag}
        personListe={personListe}
        aktivePerson={aktivePerson}
        onSelectPerson={setAktivePerson}
        ortListe={ortListe}
        aktiverOrt={aktiverOrt}
        onSelectOrt={setAktiverOrt}
        feiertagsModus={feiertagsModus}
        onToggleFeiertag={() => setFeiertagsModus((v) => !v)}
        dichte={dichte}
        onDichteChange={setDichte}
        farbenblindModus={farbenblindModus}
        onToggleFarbenblind={() => setFarbenblindModus((v) => !v)}
        minDauerMin={minDauerMin}
        onMinDauerChange={setMinDauerMin}
        onPasteImport={handlePasteImport}
        datumsBereich={datumsBereich}
        onDatumsBereichChange={setDatumsBereich}
        notizModus={notizModus}
        onNotizModusChange={setNotizModus}
      />

      <KalenderQuickNav
        alleEvents={db.kalender}
        jahr={year}
        onJumpToEvent={openEditGuarded}
        onJumpToWeek={(d) => {
          setAnchor(d);
          setView("woche");
        }}
      />

      {showForm && (
        <KalenderEventFormBlock
          db={db}
          form={form}
          editId={editId}
          today={today}
          gepinnt={editId ? gepinnt.includes(editId) : false}
          ortListe={ortListe}
          verknuepfungen={(() => {
            if (!editId) return [];
            const bearbeitet = db.kalender.find((e) => e.id === editId);
            return bearbeitet ? findeVerknuepfungen(bearbeitet, db.kalender) : [];
          })()}
          onChange={handleFormChange}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditId(null);
            setForm(EMPTY);
          }}
          onDuplicate={handleDuplicate}
          onApplyTemplate={handleApplyTemplate}
          onApplyRoutine={handleApplyRoutine}
          onApplyEventVorlage={handleApplyEventVorlage}
          onTogglePin={handleTogglePin}
          onShared={() => showToast("In Zwischenablage kopiert!")}
          onEventClick={(id) => {
            const ziel = db.kalender.find((e) => e.id === id);
            if (ziel) openEditGuarded(ziel);
          }}
          onDuplicateToNextWeek={(neuesEvent) => {
            update(addEvent(neuesEvent));
            showToast("Termin für nächste Woche dupliziert!");
          }}
        />
      )}

      <UpcomingEventExtras
        naechstesEvent={upcomingAgenda[0] ?? null}
        originalEvent={upcomingAgenda[0] ? (db.kalender.find((k) => k.id === upcomingAgenda[0].id) ?? null) : null}
        onClick={openEditGuarded}
      />

      <InsightsPanel
        today={today}
        countdownEvents={upcomingAgenda}
        onEventClick={openEditGuarded}
        conflicts={conflicts}
        duplicates={duplicates}
        onDeleteDuplicate={handleDelete}
        zeigeVerbunden={zeigeVerbunden}
        onToggleVerbunden={() => setZeigeVerbunden((v) => !v)}
      />

      {upcomingHolidays.length > 0 && <UpcomingHolidaysWidget holidays={upcomingHolidays} today={today} />}
      <KalenderGlobalExtras
        wochenendCountdown={wochenendCountdown}
        meilensteine={meilensteine}
        heute={today}
        naechsterFeiertag={naechsterFeiertag}
        onAddMeilenstein={handleAddMeilenstein}
        onRemoveMeilenstein={(id) => update(entferneMeilenstein(id))}
      />

      {view === "agenda" && (
        <>
          <SmartSearchBar onQueryChange={handleQueryChange} />
          <SearchHistoryWidget verlauf={suchVerlauf} onSelect={handleQueryChange} onClear={() => setSuchVerlauf([])} />
        </>
      )}

      {view === "monat" && (
        <>
          <button onClick={() => setSplitAnsicht((v) => !v)} style={{ alignSelf: "flex-start", fontSize: 12 }}>
            {splitAnsicht ? "◱ Einzelansicht" : "🔀 Split-Ansicht (2 Monate)"}
          </button>
          {splitAnsicht ? (
            <SplitMonthView db={db} year={year} month={month} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
          ) : (
            <MonthView db={db} year={year} month={month} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
          )}
        </>
      )}
      {view === "woche" && (
        <>
          <WeekView db={db} dateIso={anchor} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
          <PrintWeekButton events={expanded} weekStartIso={weekDays(anchor, [], [])[0].date} weekLabel={headerLabel} />
        </>
      )}
      {view === "tag" && (
        <KalenderDayViewBlock
          db={db}
          dateIso={anchor}
          dayLabel={headerLabel}
          events={expanded}
          freierBlock={freierBlock}
          streak={streak}
          knappeUebergaenge={knappeUebergaenge}
          zuletztGeoeffnetIds={zuletztGeoeffnet}
          tagesRandTermine={tagesRandTermine}
          freiesteStunde={freiesteStunde}
          onHourClick={(h) => openNew(anchor, String(h).padStart(2, "0") + ":00")}
          onEventClick={openEditGuarded}
          onSelectOrt={handleSelectOrt}
        />
      )}
      {view === "jahr" && (
        <YearView
          year={year}
          events={expanded}
          holidays={holidays}
          onMonthClick={(m) => {
            setAnchor(iso(new Date(year, m, 1)));
            setView("monat");
          }}
          onDayClick={(d) => {
            setAnchor(d);
            setView("tag");
          }}
        />
      )}
      {view === "agenda" && (
        <AgendaView db={db} upcoming={upcomingAgenda} past={past} holidays={holidays} onEdit={openEditGuarded} onDelete={handleDelete} />
      )}
      {view === "statistik" && (
        <KalenderStatistikPanel
          db={db}
          year={year}
          today={today}
          expanded={expanded}
          vorjahrEvents={vorjahrEvents}
          aktuellerMonatEvents={aktuellerMonatEvents}
          vorherigerMonatEvents={vorherigerMonatEvents}
          kategorien={kategorienAnzeige}
          vergleichsErgebnis={vergleichsErgebnis}
          busiestWeekday={busiestWeekday}
          wochentagsVerteilung={wochentagsVerteilung}
          jahresHeatmap={jahresHeatmap}
          kategorienLegende={kategorienLegende}
          monatsAufschluesselung={monatsAufschluesselung}
          balance={balance}
          leereZeitspannen={leereZeitspannen}
          tagWolke={tagWolke}
          stundenDichte={stundenDichte}
          wortHaeufigkeiten={wortHaeufigkeiten}
          serien={serien}
          busiestDayEver={busiestDayEver}
          busiestMonthEver={busiestMonthEver}
          timeByLocation={timeByLocation}
          categoryGrowth={categoryGrowth}
          completionRate={completionRate}
          eventCountTrend={eventCountTrend}
          longestEvent={longestEvent}
          onNavigate={(d, v) => {
            setAnchor(d);
            setView(v);
          }}
          onCompareRanges={handleCompareRanges}
        />
      )}
    </div>
  );
}
