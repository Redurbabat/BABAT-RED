import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import {
  addEvent,
  deleteEvent,
  updateEvent,
  duplicateEvent,
  expandEvents,
  importEvents,
  type NeuesEvent,
} from "../services/KalenderService";
import { addMonths, addWeeksToDate, addDaysToDate } from "../services/KalenderGridService";
import { anwenden, type EventVorlage } from "../services/VorlagenService";
import { anwendenRoutine, type Routine } from "../services/RoutineService";
import { suggestCategory } from "../services/AutoCategorizeService";
import { type Anzeigedichte } from "../services/DisplayDensityService";
import { remapKategorienFarben } from "../services/ColorblindPaletteService";
import { comparePeriods, type PeriodenVergleich } from "../services/PeriodComparisonService";
import { findeVerknuepfungen } from "../services/EventContextService";
import { useKalenderExportImport } from "../hooks/useKalenderExportImport";
import { useKalenderData } from "../hooks/useKalenderData";
import { MonthView } from "./views/MonthView";
import { WeekView } from "./views/WeekView";
import { DayView } from "./views/DayView";
import { YearView } from "./views/YearView";
import { AgendaView } from "./views/AgendaView";
import { KalenderHeader } from "./KalenderHeader";
import { KalenderStatistikPanel } from "./KalenderStatistikPanel";
import { EventForm } from "./EventForm";
import { InsightsPanel } from "./InsightsPanel";
import { QuickAddBar } from "./QuickAddBar";
import { KalenderToolbar } from "./KalenderToolbar";
import { TemplatePicker } from "./TemplatePicker";
import { RoutinePicker } from "./RoutinePicker";
import { DayInsights } from "./DayInsights";
import { KalenderExtras } from "./KalenderExtras";
import { DayExtras2 } from "./DayExtras2";
import { KalenderExtras3 } from "./KalenderExtras3";
import { UpcomingHolidaysWidget } from "./UpcomingHolidaysWidget";
import { TagFilterBar } from "./TagFilterBar";
import { PersonFilterBar } from "./PersonFilterBar";
import { OrtFilterBar } from "./OrtFilterBar";
import { DurationFilterSlider } from "./DurationFilterSlider";
import { FeiertagsModusToggle } from "./FeiertagsModusToggle";
import { DisplayDensityToggle } from "./DisplayDensityToggle";
import { ColorblindPaletteToggle } from "./ColorblindPaletteToggle";
import { VoiceQuickAddButton } from "./VoiceQuickAddButton";
import { SmartSearchBar } from "./SmartSearchBar";
import { SearchHistoryWidget } from "./SearchHistoryWidget";
import { SplitMonthView } from "./SplitMonthView";
import { EventContextPanel } from "./EventContextPanel";
import { NextEventWidget } from "./NextEventWidget";
import { ShareEventButton } from "./ShareEventButton";
import { PasteImportBar } from "./PasteImportBar";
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
  const [aktivePerson, setAktivePerson] = useState<string | null>(null);
  const [aktiverOrt, setAktiverOrt] = useState<string | null>(null);
  const [minDauerMin, setMinDauerMin] = useState(0);
  const [feiertagsModus, setFeiertagsModus] = useState(false);
  const [dichte, setDichte] = useState<Anzeigedichte>("komfortabel");
  const [farbenblindModus, setFarbenblindModus] = useState(false);
  const [splitAnsicht, setSplitAnsicht] = useState(false);
  const [suchVerlauf, setSuchVerlauf] = useState<string[]>([]);
  const [vergleichsErgebnis, setVergleichsErgebnis] = useState<PeriodenVergleich | null>(null);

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
  });

  const farbenblindMap = farbenblindModus ? remapKategorienFarben(db.kategorien) : null;
  const kategorienAnzeige = farbenblindMap ? db.kategorien.map((k) => ({ ...k, color: farbenblindMap[k.id] })) : db.kategorien;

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

  function handleVoiceErgebnis(ergebnis: { titel: string; datum: string | null }) {
    if (!ergebnis.titel) {
      showToast("Kein Titel erkannt.");
      return;
    }
    handleQuickAdd(ergebnis.titel, ergebnis.datum || today);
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

      <TagFilterBar tags={tagListe} aktiverTag={aktiverTag} onSelect={setAktiverTag} />
      <PersonFilterBar personen={personListe} aktivePerson={aktivePerson} onSelect={setAktivePerson} />
      <OrtFilterBar orte={ortListe} aktiverOrt={aktiverOrt} onSelect={setAktiverOrt} />

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <FeiertagsModusToggle aktiv={feiertagsModus} onToggle={() => setFeiertagsModus((v) => !v)} />
        <DisplayDensityToggle dichte={dichte} onChange={setDichte} />
        <ColorblindPaletteToggle aktiv={farbenblindModus} onToggle={() => setFarbenblindModus((v) => !v)} />
        <DurationFilterSlider minuten={minDauerMin} onChange={setMinDauerMin} />
        <PasteImportBar onImport={handlePasteImport} />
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
          {editId && (
            <>
              <ShareEventButton event={form} onShared={() => showToast("In Zwischenablage kopiert!")} />
              <EventContextPanel
                verknuepfungen={(() => {
                  const bearbeitet = db.kalender.find((e) => e.id === editId);
                  return bearbeitet ? findeVerknuepfungen(bearbeitet, db.kalender) : [];
                })()}
                onEventClick={(id) => {
                  const ziel = db.kalender.find((e) => e.id === id);
                  if (ziel) openEditGuarded(ziel);
                }}
              />
            </>
          )}
        </>
      )}

      <NextEventWidget naechstesEvent={upcomingAgenda[0] ?? null} onClick={openEditGuarded} />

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
        <WeekView db={db} dateIso={anchor} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
      )}
      {view === "tag" && (
        <>
          <DayView db={db} dateIso={anchor} events={expanded} onHourClick={(h) => openNew(anchor, String(h).padStart(2, "0") + ":00")} onEventClick={openEditGuarded} />
          <DayInsights dateIso={anchor} events={expanded} />
          <KalenderExtras db={db} dateIso={anchor} events={expanded} onSelectOrt={handleSelectOrt} />
          <DayExtras2 dateIso={anchor} events={expanded} />
          <KalenderExtras3 dateIso={anchor} events={expanded} />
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
