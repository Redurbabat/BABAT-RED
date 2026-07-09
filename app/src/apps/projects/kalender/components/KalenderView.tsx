import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import { ladeIcsHerunter } from "../../../../utils/portabel";
import {
  addEvent,
  deleteEvent,
  updateEvent,
  duplicateEvent,
  expandEvents,
  holidaysInRange,
  type NeuesEvent,
} from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths, addWeeksToDate, addDaysToDate } from "../services/KalenderGridService";
import { findConflicts } from "../services/ConflictService";
import { findDuplicateEvents } from "../services/DuplicateFinderService";
import { birthdaysAsEvents } from "../services/GeburtstagsBridgeService";
import { goalDeadlinesAsEvents } from "../services/ZieleBridgeService";
import { remindersAsEvents } from "../services/ErinnerungenBridgeService";
import { paymentDueEventsAsEvents } from "../services/FinanzenBridgeService";
import { healthEventsAsEvents } from "../services/GesundheitBridgeService";
import { anwenden, type EventVorlage } from "../services/VorlagenService";
import { berechneJahreszeit, mondphase } from "../services/SeasonService";
import { anwendenRoutine, type Routine } from "../services/RoutineService";
import { suggestCategory } from "../services/AutoCategorizeService";
import { tagHaeufigkeiten, filterByTag } from "../services/TagExtractionService";
import { filterFuerFeiertagsmodus } from "../services/FeiertagsModusService";
import { dichteEinstellungen, type Anzeigedichte } from "../services/DisplayDensityService";
import { parseSmartQuery, filterBySmartQuery } from "../services/SmartSearchService";
import { useKalenderExportImport } from "../hooks/useKalenderExportImport";
import { MonthView } from "./views/MonthView";
import { WeekView } from "./views/WeekView";
import { DayView } from "./views/DayView";
import { YearView } from "./views/YearView";
import { AgendaView } from "./views/AgendaView";
import { StatsView } from "./StatsView";
import { EventForm } from "./EventForm";
import { InsightsPanel } from "./InsightsPanel";
import { QuickAddBar } from "./QuickAddBar";
import { KalenderToolbar } from "./KalenderToolbar";
import { TemplatePicker } from "./TemplatePicker";
import { RoutinePicker } from "./RoutinePicker";
import { DayInsights } from "./DayInsights";
import { KalenderExtras } from "./KalenderExtras";
import { DayExtras2 } from "./DayExtras2";
import { StatsExtras2 } from "./StatsExtras2";
import { UpcomingHolidaysWidget } from "./UpcomingHolidaysWidget";
import { TagFilterBar } from "./TagFilterBar";
import { FeiertagsModusToggle } from "./FeiertagsModusToggle";
import { DisplayDensityToggle } from "./DisplayDensityToggle";
import { VoiceQuickAddButton } from "./VoiceQuickAddButton";
import { SmartSearchBar } from "./SmartSearchBar";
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

const SYNTH_PREFIXES = ["geb_", "ziel_", "erin_"];
function istVerbunden(id: string): boolean {
  return SYNTH_PREFIXES.some((p) => id.startsWith(p));
}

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
  const [feiertagsModus, setFeiertagsModus] = useState(false);
  const [dichte, setDichte] = useState<Anzeigedichte>("komfortabel");

  const anchorDate = new Date(anchor);
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();
  const today = iso(new Date());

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
  const catVisible = (catId: string) => !catId || !aktiveCatIds || aktiveCatIds.has(catId);

  const expandedAll = expandEvents(db.kalender, from, to);
  const verbunden = zeigeVerbunden
    ? [
        ...birthdaysAsEvents(db, year),
        ...goalDeadlinesAsEvents(db),
        ...remindersAsEvents(db),
        ...paymentDueEventsAsEvents(db),
        ...healthEventsAsEvents(db),
      ].filter((e) => e.date >= from && e.date <= to)
    : [];
  const expandedBase = [...expandedAll.filter((e) => catVisible(e.catId)), ...verbunden];
  const expandedTagFiltered = aktiverTag ? filterByTag(expandedBase, aktiverTag) : expandedBase;
  const holidays = db.settings.feiertage ? holidaysInRange(from, to) : [];
  const expanded = feiertagsModus ? filterFuerFeiertagsmodus(expandedTagFiltered, holidays) : expandedTagFiltered;
  const tagListe = tagHaeufigkeiten(db.kalender);
  const dichteEinst = dichteEinstellungen(dichte);

  function openNew(date?: string, time?: string) {
    setEditId(null);
    setForm({ ...EMPTY, date: date || anchor, time: time || "" });
    setShowForm(true);
  }

  function openEditGuarded(e: KalenderEvent) {
    if (istVerbunden(e.id)) {
      showToast("Verbundener Termin – bearbeite das Original im jeweiligen Bereich.");
      return;
    }
    setEditId(e.id);
    setForm({
      title: e.title,
      date: e.date,
      endDate: e.endDate,
      time: e.time,
      endTime: e.endTime,
      ort: e.ort,
      catId: e.catId,
      recur: e.recur,
      recurUntil: e.recurUntil,
      note: e.note,
    });
    setShowForm(true);
  }

  function handleSave() {
    if (!form.title) {
      showToast("Bitte einen Titel eingeben.");
      return;
    }
    if (editId) update(updateEvent(editId, form));
    else update(addEvent(form));
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
    showToast(editId ? "Eintrag aktualisiert!" : "Eintrag gespeichert!");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag löschen?")) return;
    update(deleteEvent(id));
    if (editId === id) {
      setEditId(null);
      setShowForm(false);
      setForm(EMPTY);
    }
  }

  function handleDuplicate() {
    if (!editId) return;
    update(duplicateEvent(editId));
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
    showToast("Eintrag dupliziert!");
  }

  function handleQuickAdd(title: string, dateIso: string) {
    update(addEvent({ ...EMPTY, title, date: dateIso }));
    showToast(`Schnelltermin „${title}" am ${dateIso} gespeichert!`);
  }

  function handleApplyTemplate(vorlage: EventVorlage) {
    setForm((f) => ({ ...f, ...anwenden(vorlage, f.date, f.time) }));
  }

  function handleApplyRoutine(routine: Routine) {
    const schritte = anwendenRoutine(routine, form.date || anchor);
    update((db) => {
      schritte.forEach((schritt) => addEvent({ ...EMPTY, ...schritt })(db));
    });
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
    showToast(`${routine.label}: ${schritte.length} Termine angelegt!`);
  }

  function handleFormChange(next: NeuesEvent) {
    if (!editId && next.title !== form.title && form.catId === "k1") {
      const vorschlag = suggestCategory(next.title, db.kategorien);
      if (vorschlag) {
        setForm({ ...next, catId: vorschlag });
        return;
      }
    }
    setForm(next);
  }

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

  const smartAnfrage = parseSmartQuery(query, new Date(today));
  const pastBase = [...db.kalender].filter((e) => (e.endDate || e.date) < today && catVisible(e.catId));
  const past = filterBySmartQuery(aktiverTag ? filterByTag(pastBase, aktiverTag) : pastBase, smartAnfrage).sort(
    (a, b) => b.date.localeCompare(a.date),
  );
  const upcomingAgenda = filterBySmartQuery(expanded, smartAnfrage).sort((a, b) =>
    (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")),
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

  function handleVoiceErgebnis(ergebnis: { titel: string; datum: string | null }) {
    if (!ergebnis.titel) {
      showToast("Kein Titel erkannt.");
      return;
    }
    handleQuickAdd(ergebnis.titel, ergebnis.datum || today);
  }

  const jahreszeit = berechneJahreszeit(anchor);
  const mond = mondphase(anchor);

  const headerLabel =
    view === "jahr" || view === "statistik"
      ? String(year)
      : view === "monat"
        ? anchorDate.toLocaleDateString("de-DE", { month: "long", year: "numeric" })
        : view === "agenda"
          ? "Nächste 365 Tage"
          : anchorDate.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });

  const { handleExportIcs, handleExportCsv, handleImportFile, handlePrint, handleExportMarkdown } = useKalenderExportImport({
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
      <AuroraBackground accent="#38bdf8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>📅 Kalender</h1>
          <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 0" }}>
            {jahreszeit === "Frühling" ? "🌸" : jahreszeit === "Sommer" ? "☀️" : jahreszeit === "Herbst" ? "🍂" : "❄️"} {jahreszeit} · {mond.emoji} {mond.label}
          </p>
          <button aria-label="Als .ics exportieren" onClick={() => {
            if (!db.kalender.length) { showToast("Keine Termine zum Exportieren."); return; }
            ladeIcsHerunter("babat-red-kalender.ics", db.kalender);
            showToast(`${db.kalender.length} Termine als .ics exportiert 📅`);
          }} style={{ fontSize: 12 }}>⬇️ .ics</button>
        </div>
      </section>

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
        kategorien={db.kategorien}
        aktiveCatIds={aktiveCatIds ?? new Set(db.kategorien.map((k) => k.id))}
        onToggleCat={toggleCat}
        onAlleCat={() => setAktiveCatIds(null)}
        onKeineCat={() => setAktiveCatIds(new Set())}
      />

      <TagFilterBar tags={tagListe} aktiverTag={aktiverTag} onSelect={setAktiverTag} />

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <FeiertagsModusToggle aktiv={feiertagsModus} onToggle={() => setFeiertagsModus((v) => !v)} />
        <DisplayDensityToggle dichte={dichte} onChange={setDichte} />
      </div>

      {showForm && (
        <>
          {!editId && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <TemplatePicker onSelect={handleApplyTemplate} />
              <RoutinePicker onSelect={handleApplyRoutine} />
            </div>
          )}
          <EventForm
            db={db}
            form={form}
            editId={editId}
            onChange={handleFormChange}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditId(null);
              setForm(EMPTY);
            }}
            onDuplicate={handleDuplicate}
          />
        </>
      )}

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

      {view === "agenda" && <SmartSearchBar onQueryChange={setQuery} />}

      {view === "monat" && (
        <MonthView db={db} year={year} month={month} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
      )}
      {view === "woche" && (
        <WeekView db={db} dateIso={anchor} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
      )}
      {view === "tag" && (
        <>
          <DayView db={db} dateIso={anchor} events={expanded} onHourClick={(h) => openNew(anchor, String(h).padStart(2, "0") + ":00")} onEventClick={openEditGuarded} />
          <DayInsights dateIso={anchor} events={expanded} />
          <KalenderExtras db={db} dateIso={anchor} events={expanded} onSelectOrt={handleSelectOrt} />
          <DayExtras2 dateIso={anchor} events={expanded} />
        </>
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
        <>
          <StatsView
            year={year}
            events={expanded}
            vorjahrEvents={vorjahrEvents}
            kategorien={db.kategorien}
            onDayClick={(d) => {
              setAnchor(d);
              setView("tag");
            }}
          />
          <StatsExtras2
            year={year}
            today={today}
            alleRohenEvents={db.kalender}
            jahresEvents={expanded}
            aktuellerMonatEvents={aktuellerMonatEvents}
            vorherigerMonatEvents={vorherigerMonatEvents}
            kategorien={db.kategorien}
            onJahrClick={(j) => {
              setAnchor(iso(new Date(j, 0, 1)));
              setView("jahr");
            }}
          />
        </>
      )}
    </div>
  );
}
