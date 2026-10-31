import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock3, Link2, ShieldCheck } from "lucide-react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import { ladeHerunter } from "../../../../utils/portabel";
import {
  addEvent,
  deleteEvent,
  updateEvent,
  duplicateEvent,
  importEvents,
  expandEvents,
  holidaysInRange,
  type NeuesEvent,
} from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths, addWeeksToDate, addDaysToDate, type TagZelle } from "../services/KalenderGridService";
import { ladeKategorieFilter, speichereKategorieFilter } from "../services/kategorieFilter";
import { exportIcs, parseIcs } from "../services/IcsService";
import { exportCsv, parseCsv } from "../services/CsvService";
import { buildPrintHtml } from "../services/PrintService";
import { findConflicts } from "../services/ConflictService";
import { findDuplicateEvents } from "../services/DuplicateFinderService";
import { birthdaysAsEvents } from "../services/GeburtstagsBridgeService";
import { goalDeadlinesAsEvents } from "../services/ZieleBridgeService";
import { remindersAsEvents } from "../services/ErinnerungenBridgeService";
import { kreditRatenAsEvents, aboZahlungenAsEvents, wiederkehrendAsEvents } from "../services/FinanzenBridgeService";
import { learningDatesAsEvents } from "../services/LearningBridgeService";
import { healthDatesAsEvents } from "../services/HealthBridgeService";
import { gymPlanAsEvents } from "../services/GymBridgeService";
import { MonthView } from "./views/MonthView";
import { WeekView } from "./views/WeekView";
import { DayView } from "./views/DayView";
import { YearView } from "./views/YearView";
import { AgendaView } from "./views/AgendaView";
import { BoardView } from "./views/BoardView";
import { TimelineView } from "./views/TimelineView";
import { StatsView } from "./StatsView";
import { EventForm } from "./EventForm";
import { InsightsPanel } from "./InsightsPanel";
import { QuickAddBar } from "./QuickAddBar";
import { KalenderToolbar } from "./KalenderToolbar";
import { CalendarOverview } from "./CalendarOverview";
import { VorlagenLeiste } from "./VorlagenLeiste";
import type { ViewMode } from "../services/ViewMode";
import { iso } from "../../../../utils/date";
import { normalisiereTerminUrl, terminEntwurf, terminFehler } from "../services/KalenderEventDetails";
import { LEERE_KALENDERSUCHE, sucheKalender } from "../services/KalenderSuche";
import { kalenderPins, pinToggle, vermerkeKalenderGeoeffnet } from "../services/KalenderSchnellzugriff";
import { KalenderSuchwerkzeuge } from "./KalenderSuchwerkzeuge";
import { KalenderSchnellzugriff } from "./KalenderSchnellzugriff";
import "./CalendarApp.css";
import "./CalendarPremium.css";

interface KalenderViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
  initialView?: ViewMode;
  onNavigate?: (tab: TabId) => void;
}

const CALENDAR_ANCHOR_KEY = "redOs.calendarAnchor";

// "board" und "timeline" sind reine In-View-Modi (keine eigene Route) — sie teilen
// die Agenda-TabId, changeView navigiert aber bewusst NICHT dorthin (siehe unten).
const VIEW_TAB: Record<ViewMode, TabId> = {
  cockpit: "kalender",
  tag: "kalenderheute",
  woche: "kalenderwoche",
  monat: "kalendermonat",
  agenda: "kalenderagenda",
  board: "kalenderagenda",
  timeline: "kalenderagenda",
  jahr: "kalenderjahr",
  statistik: "kalenderanalyse",
};

function initialAnchor(): string {
  try {
    return localStorage.getItem(CALENDAR_ANCHOR_KEY) || iso(new Date());
  } catch {
    return iso(new Date());
  }
}

function emptyEvent(date = iso(new Date())): NeuesEvent {
  return {
    title: "",
    date,
    endDate: "",
    time: "",
    endTime: "",
    ort: "",
    catId: "k1",
    recur: "none",
    recurUntil: "",
    note: "",
  };
}

const SYNTH_PREFIXES = [
  "geb_",
  "ziel_",
  "erin_",
  "kreditrate_",
  "abo_",
  "wdk_",
  "pruefung_",
  "hausaufgabe_",
  "arzt_",
];

function isConnectedEvent(id: string): boolean {
  return SYNTH_PREFIXES.some((prefix) => id.startsWith(prefix));
}

function yearsInRange(from: string, to: string): number[] {
  const start = Number(from.slice(0, 4));
  const end = Number(to.slice(0, 4));
  return Array.from({ length: Math.max(1, end - start + 1) }, (_, index) => start + index);
}

function nextHalfHour(): { date: string; start: string; end: string } {
  const start = new Date();
  start.setSeconds(0, 0);
  start.setMinutes(Math.ceil(start.getMinutes() / 30) * 30);
  const end = new Date(start.getTime() + 90 * 60_000);
  const hhmm = (date: Date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return { date: iso(start), start: hhmm(start), end: hhmm(end) };
}

export function KalenderView({ showToast, initialView = "cockpit", onNavigate }: KalenderViewProps) {
  const [db, update] = useDB();
  const reduceMotion = useReducedMotion();
  const [view, setView] = useState<ViewMode>(initialView);
  const [anchor, setAnchor] = useState(initialAnchor);
  const [form, setForm] = useState<NeuesEvent>(() => emptyEvent(initialAnchor()));
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [suchfilter, setSuchfilter] = useState({ ...LEERE_KALENDERSUCHE });
  const [, setWeekStartTick] = useState(0);
  const [catInit] = useState(() => {
    const stand = ladeKategorieFilter();
    // Alt-Format kannte keine bekannt-Liste: alle heutigen Kategorien übernehmen,
    // sonst würde der Auto-Sichtbarkeits-Effect den alten Teilfilter aufheben.
    if (stand.legacy) for (const k of db.kategorien) stand.bekannt.add(k.id);
    return stand;
  });
  const [activeCategoryIds, setActiveCategoryIds] = useState<Set<string> | null>(catInit.filter);
  const bekannteKategorien = useRef(catInit.bekannt);
  const [showConnected, setShowConnected] = useState(true);

  const anchorDate = new Date(`${anchor}T12:00:00`);
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();
  const today = iso(new Date());

  useEffect(() => setView(initialView), [initialView]);

  useEffect(() => {
    try { localStorage.setItem(CALENDAR_ANCHOR_KEY, anchor); } catch { /* local preference only */ }
  }, [anchor]);

  useEffect(() => {
    speichereKategorieFilter(activeCategoryIds, bekannteKategorien.current);
  }, [activeCategoryIds]);

  // Welle 12: frisch angelegte Kategorien (Brücken wie „🍽 Ernährung"/„🏋️ Training")
  // automatisch sichtbar schalten — ein gespeicherter Teilfilter würde sie sonst
  // still ausblenden, obwohl der Nutzer sie nie abgewählt hat.
  useEffect(() => {
    const neue = db.kategorien.map((k) => k.id).filter((id) => !bekannteKategorien.current.has(id));
    if (!neue.length) return;
    for (const id of neue) bekannteKategorien.current.add(id);
    if (activeCategoryIds !== null) {
      setActiveCategoryIds((current) => {
        if (current === null) return current;
        const next = new Set(current);
        for (const id of neue) next.add(id);
        return next.size === db.kategorien.length ? null : next;
      });
    }
  }, [db.kategorien.length, activeCategoryIds, db.kategorien]);

  function rangeForView(): { from: string; to: string } {
    if (view === "cockpit") return { from: today, to: addDaysToDate(today, 42) };
    if (view === "tag") return { from: anchor, to: anchor };
    if (view === "woche") {
      const days = weekDays(anchor, [], []);
      return { from: days[0].date, to: days[6].date };
    }
    if (view === "jahr" || view === "statistik") return { from: `${year}-01-01`, to: `${year}-12-31` };
    if (view === "agenda") return { from: today, to: addDaysToDate(today, 365) };
    if (view === "board") return { from: today, to: addDaysToDate(today, 90) };
    if (view === "timeline") return { from: today, to: addDaysToDate(today, 60) };
    const grid = monthMatrix(year, month, [], []);
    return { from: grid[0][0].date, to: grid[5][6].date };
  }

  const { from, to } = rangeForView();
  const visibleCategory = (catId: string) => !catId || !activeCategoryIds || activeCategoryIds.has(catId);

  const expandedOwnEvents = useMemo(() => expandEvents(db.kalender, from, to), [db, from, to]);
  const connectedEvents = useMemo(() => {
    if (!showConnected) return [];
    return [
      ...yearsInRange(from, to).flatMap((rangeYear) => birthdaysAsEvents(db, rangeYear)),
      ...goalDeadlinesAsEvents(db),
      ...remindersAsEvents(db),
      ...kreditRatenAsEvents(db, from, to),
      ...aboZahlungenAsEvents(db, from, to),
      ...wiederkehrendAsEvents(db, from, to),
      ...learningDatesAsEvents(db),
      ...healthDatesAsEvents(db),
      ...gymPlanAsEvents(db),
    ].filter((event) => event.date >= from && event.date <= to);
  }, [db, from, showConnected, to]);
  const expanded = useMemo(
    () => [...expandedOwnEvents.filter((event) => visibleCategory(event.catId)), ...connectedEvents],
    // activeCategoryIds is intentionally a Set identity updated on every toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeCategoryIds, connectedEvents, expandedOwnEvents],
  );
  const visibleEvents = useMemo(() => sucheKalender(expanded, query, suchfilter, new Date(`${today}T12:00:00`)), [expanded, query, suchfilter, today]);
  const holidays = useMemo(() => (db.settings.feiertage ? holidaysInRange(from, to) : []), [db.settings.feiertage, from, to]);

  function changeView(next: ViewMode, date?: string) {
    if (date) setAnchor(date);
    setView(next);
    // Board/Timeline haben keine eigene Route — nicht navigieren, sonst würde initialView zurückwechseln.
    if (next !== "board" && next !== "timeline") onNavigate?.(VIEW_TAB[next]);
  }

  function openNew(date?: string, time?: string, preset?: Partial<NeuesEvent>) {
    setEditId(null);
    setForm({ ...emptyEvent(date || anchor), time: time || "", ...preset });
    setShowForm(true);
  }

  function openFocusBlock() {
    const slot = nextHalfHour();
    openNew(slot.date, slot.start, { title: "Fokusblock", endTime: slot.end, note: "Geschützter Fokus ohne Unterbrechungen." });
  }

  function openEditGuarded(event: KalenderEvent) {
    if (isConnectedEvent(event.id)) {
      showToast("Verbundener Termin: Bearbeite das Original im jeweiligen RED-Bereich.");
      return;
    }
    const entwurf = terminEntwurf(db.kalender, event);
    if (!entwurf) { showToast("Dieser Termin wird im ursprünglichen Bereich verwaltet."); return; }
    setEditId(event.id);
    setForm(entwurf);
    setShowForm(true);
    update(vermerkeKalenderGeoeffnet(event.id));
  }

  function handleSave() {
    const title = form.title.trim();
    const problem = terminFehler(form);
    if (problem) {
      showToast(problem);
      return;
    }
    const next = { ...form, title, ...(form.url ? { url: normalisiereTerminUrl(form.url)! } : {}) };
    if (editId) update(updateEvent(editId, next));
    else update(addEvent(next));
    setShowForm(false);
    setEditId(null);
    setForm(emptyEvent(anchor));
    showToast(editId ? "Termin aktualisiert." : "Termin gespeichert.");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Diesen Termin löschen?")) return;
    update(deleteEvent(id));
    if (editId === id) {
      setEditId(null);
      setShowForm(false);
      setForm(emptyEvent(anchor));
    }
  }

  function handleDuplicate() {
    if (!editId) return;
    update(duplicateEvent(editId));
    setShowForm(false);
    setEditId(null);
    setForm(emptyEvent(anchor));
    showToast("Termin dupliziert.");
  }

  function handleQuickAdd(title: string, dateIso: string) {
    update(addEvent({ ...emptyEvent(dateIso), title }));
    showToast(`„${title}“ am ${dateIso} gespeichert.`);
  }

  function handleVorlageEvent(neu: NeuesEvent) {
    update(addEvent(neu));
    showToast(`„${neu.title}“ am ${neu.date} aus Vorlage angelegt.`);
  }

  function navigate(delta: number) {
    if (view === "tag") setAnchor(addDaysToDate(anchor, delta));
    else if (view === "woche") setAnchor(addWeeksToDate(anchor, delta));
    else if (view === "jahr" || view === "statistik") setAnchor(iso(new Date(year + delta, month, 1)));
    else {
      const next = addMonths(year, month, delta);
      setAnchor(iso(new Date(next.year, next.month, 1)));
    }
  }

  function toggleCategory(catId: string) {
    setActiveCategoryIds((current) => {
      const base = current ?? new Set(db.kategorien.map((category) => category.id));
      const next = new Set(base);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next.size === db.kategorien.length ? null : next;
    });
  }

  function handleExportIcs() {
    ladeHerunter("red-calendar.ics", exportIcs(db.kalender), "text/calendar");
    showToast("ICS-Export gespeichert.");
  }

  function handleExportCsv() {
    ladeHerunter("red-calendar.csv", exportCsv(db.kalender), "text/csv");
    showToast("CSV-Export gespeichert.");
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = file.name.toLowerCase().endsWith(".ics") || text.includes("BEGIN:VCALENDAR") ? parseIcs(text) : parseCsv(text);
      if (parsed.length === 0) {
        showToast("Keine Termine gefunden.");
        return;
      }
      update(importEvents(parsed));
      showToast(`${parsed.length} Termine importiert.`);
    };
    reader.readAsText(file);
  }

  function handlePrint() {
    let days: TagZelle[];
    if (view === "monat") days = monthMatrix(year, month, expandedOwnEvents, holidays).flat();
    else if (view === "woche") days = weekDays(anchor, expandedOwnEvents, holidays);
    else if (view === "tag") {
      days = [{
        date: anchor,
        inMonth: true,
        isToday: anchor === today,
        isWeekend: false,
        events: expandedOwnEvents.filter((event) => event.date <= anchor && (event.endDate || event.date) >= anchor),
        holidays: holidays.filter((holiday) => holiday.date === anchor),
      }];
    } else {
      showToast("Drucken ist in Tag, Woche oder Monat verfügbar.");
      return;
    }
    const printHtml = buildPrintHtml(headerLabel, days, categoryName);
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("Popup blockiert. Bitte Popups für den Druck erlauben.");
      return;
    }
    printWindow.document.write(printHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  function categoryName(catId: string): string {
    return db.kategorien.find((category) => category.id === catId)?.name || "Ohne Kategorie";
  }

  async function copyDayPlan() {
    const dayEvents = visibleEvents.filter((event) => event.date <= today && (event.endDate || event.date) >= today);
    const text = dayEvents.length
      ? [`RED Tagesplan · ${today}`, ...dayEvents.map((event) => `${event.time || "Ganztägig"} · ${event.title}${event.ort ? ` · ${event.ort}` : ""}`)].join("\n")
      : `RED Tagesplan · ${today}\nKeine Termine.`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Tagesplan kopiert.");
    } catch {
      showToast("Tagesplan konnte nicht kopiert werden.");
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        openNew(today);
      }
      if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        changeView("tag", today);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const past = sucheKalender(
    db.kalender.filter((event) => (event.endDate || event.date) < today && visibleCategory(event.catId)),
    query,
    suchfilter,
    new Date(`${today}T12:00:00`),
  ).sort((a, b) => b.date.localeCompare(a.date));
  const upcomingAgenda = [...visibleEvents].sort((a, b) => `${a.date}${a.time || ""}`.localeCompare(`${b.date}${b.time || ""}`));
  const conflicts = findConflicts(expandedOwnEvents);
  const duplicates = findDuplicateEvents(db.kalender);
  const todayCount = expanded.filter((event) => event.date <= today && (event.endDate || event.date) >= today).length;

  const headerLabel =
    view === "cockpit"
      ? "Planungszentrale"
      : view === "jahr" || view === "statistik"
        ? String(year)
        : view === "monat"
          ? anchorDate.toLocaleDateString("de-CH", { month: "long", year: "numeric" })
          : view === "agenda"
            ? "Nächste 365 Tage"
            : view === "board"
              ? "Board · nächste 90 Tage"
              : view === "timeline"
                ? "Timeline · nächste 60 Tage"
                : anchorDate.toLocaleDateString("de-CH", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div className="calendar-app redion-calendar">
      <header className="calendar-command-stage">
        <div className="calendar-command-copy">
          <span className="calendar-brand-line"><CalendarDays size={15} /> RED Calendar</span>
          <h1>Zeit in Form bringen.</h1>
          <p>Termine, Fokus und alle wichtigen Signale aus RED in einer ruhigen Planungsarchitektur.</p>
          <div className="calendar-command-signals">
            <span><Clock3 size={14} /><strong>{todayCount}</strong> heute</span>
            <span><Link2 size={14} /><strong>{connectedEvents.length}</strong> verbunden</span>
            <span><ShieldCheck size={14} /><strong>{conflicts.length}</strong> Konflikte</span>
          </div>
        </div>
        <div className="calendar-time-architecture" aria-hidden="true">
          <div className="calendar-time-axis" />
          {Array.from({ length: 7 }, (_, index) => <i key={index} style={{ "--layer": index } as React.CSSProperties} />)}
          <strong>{anchor.slice(8, 10)}</strong>
          <span>{anchorDate.toLocaleDateString("de-CH", { month: "short" })}</span>
        </div>
      </header>

      <section className="calendar-control-deck" aria-label="Kalendersteuerung">
        <QuickAddBar today={today} onAdd={handleQuickAdd} />
        <KalenderToolbar
          view={view}
          onViewChange={changeView}
          headerLabel={headerLabel}
          onNavigate={navigate}
          onWeekStart={() => setWeekStartTick((tick) => tick + 1)}
          onToday={() => {
            setAnchor(today);
            if (view === "cockpit") changeView("tag", today);
          }}
          onNew={() => openNew()}
          onExportIcs={handleExportIcs}
          onExportCsv={handleExportCsv}
          onImportFile={handleImportFile}
          onPrint={handlePrint}
          categories={db.kategorien}
          activeCategoryIds={activeCategoryIds ?? new Set(db.kategorien.map((category) => category.id))}
          onToggleCategory={toggleCategory}
          onAllCategories={() => setActiveCategoryIds(null)}
          onNoCategories={() => setActiveCategoryIds(new Set())}
          query={query}
          onQueryChange={setQuery}
          showConnected={showConnected}
          onToggleConnected={() => setShowConnected((value) => !value)}
        />
      </section>

      <KalenderSuchwerkzeuge events={expanded} query={query} today={today} filter={suchfilter} onChange={setSuchfilter} onShowDate={date => changeView("tag", date)} />
      <KalenderSchnellzugriff db={db} onOpen={openEditGuarded} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          className="calendar-view-transition"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {view === "cockpit" ? (
            <>
              <VorlagenLeiste
                categories={db.kategorien}
                today={today}
                onAdd={handleVorlageEvent}
                showToast={showToast}
              />
              <CalendarOverview
                db={db}
                today={today}
                events={visibleEvents}
                conflicts={conflicts}
                connectedCount={connectedEvents.length}
                onOpenView={changeView}
                onEventClick={openEditGuarded}
                onNew={() => openNew(today)}
                onFocusBlock={openFocusBlock}
                onCopyDay={copyDayPlan}
              />
            </>
          ) : view === "board" ? (
            <BoardView
              db={db}
              events={visibleEvents}
              today={today}
              onEventClick={openEditGuarded}
              onNewInCategory={(catId) => openNew(today, "", { catId })}
            />
          ) : view === "timeline" ? (
            <TimelineView
              db={db}
              events={visibleEvents}
              today={today}
              from={from}
              to={to}
              onEventClick={openEditGuarded}
            />
          ) : (
            <div className="calendar-workbench">
              <main className="calendar-view-surface">
                {view === "monat" && (
                  <MonthView db={db} year={year} month={month} events={visibleEvents} holidays={holidays} onDayClick={(date) => openNew(date)} onEventClick={openEditGuarded} />
                )}
                {view === "woche" && (
                  <WeekView db={db} dateIso={anchor} events={visibleEvents} holidays={holidays} onDayClick={(date) => openNew(date)} onEventClick={openEditGuarded} />
                )}
                {view === "tag" && (
                  <DayView db={db} dateIso={anchor} events={visibleEvents} onHourClick={(hour) => openNew(anchor, `${String(hour).padStart(2, "0")}:00`)} onEventClick={openEditGuarded} />
                )}
                {view === "jahr" && (
                  <YearView
                    year={year}
                    events={visibleEvents}
                    holidays={holidays}
                    onMonthClick={(nextMonth) => changeView("monat", iso(new Date(year, nextMonth, 1)))}
                    onDayClick={(date) => changeView("tag", date)}
                  />
                )}
                {view === "agenda" && (
                  <AgendaView db={db} upcoming={upcomingAgenda} past={past} holidays={holidays} onEdit={openEditGuarded} onDelete={handleDelete} />
                )}
                {view === "statistik" && (
                  <StatsView year={year} events={visibleEvents} kategorien={db.kategorien} onDayClick={(date) => changeView("tag", date)} />
                )}
              </main>
              <aside className="calendar-intelligence-rail" aria-label="Kalenderanalyse">
                <InsightsPanel
                  today={today}
                  countdownEvents={upcomingAgenda}
                  onEventClick={openEditGuarded}
                  conflicts={conflicts}
                  duplicates={duplicates}
                  onDeleteDuplicate={handleDelete}
                  showConnected={showConnected}
                  onToggleConnected={() => setShowConnected((value) => !value)}
                />
              </aside>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <EventForm
            db={db}
            form={form}
            editId={editId}
            onChange={setForm}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditId(null);
              setForm(emptyEvent(anchor));
            }}
            onDuplicate={handleDuplicate}
            pinned={Boolean(editId && kalenderPins(db).includes(editId))}
            onTogglePin={editId ? () => update(pinToggle(editId)) : undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
