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
  importEvents,
  expandEvents,
  holidaysInRange,
  filterEvents,
  type NeuesEvent,
} from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths, addWeeksToDate, addDaysToDate, type TagZelle } from "../services/KalenderGridService";
import { exportIcs, parseIcs } from "../services/IcsService";
import { exportCsv, parseCsv } from "../services/CsvService";
import { buildPrintHtml } from "../services/PrintService";
import { findConflicts } from "../services/ConflictService";
import { findDuplicateEvents } from "../services/DuplicateFinderService";
import { birthdaysAsEvents } from "../services/GeburtstagsBridgeService";
import { goalDeadlinesAsEvents } from "../services/ZieleBridgeService";
import { remindersAsEvents } from "../services/ErinnerungenBridgeService";
import { anwenden, type EventVorlage } from "../services/VorlagenService";
import { buildMarkdown } from "../services/ExportMarkdownService";
import { berechneJahreszeit, mondphase } from "../services/SeasonService";
import { anwendenRoutine, type Routine } from "../services/RoutineService";
import { suggestCategory } from "../services/AutoCategorizeService";
import { tagHaeufigkeiten, filterByTag } from "../services/TagExtractionService";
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
import { UpcomingHolidaysWidget } from "./UpcomingHolidaysWidget";
import { TagFilterBar } from "./TagFilterBar";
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

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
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
    ? [...birthdaysAsEvents(db, year), ...goalDeadlinesAsEvents(db), ...remindersAsEvents(db)].filter(
        (e) => e.date >= from && e.date <= to,
      )
    : [];
  const expandedBase = [...expandedAll.filter((e) => catVisible(e.catId)), ...verbunden];
  const expanded = aktiverTag ? filterByTag(expandedBase, aktiverTag) : expandedBase;
  const holidays = db.settings.feiertage ? holidaysInRange(from, to) : [];
  const tagListe = tagHaeufigkeiten(db.kalender);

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

  async function handleExportMarkdown() {
    const tage = tagZellenFuerAktuelleAnsicht();
    if (!tage) {
      showToast("Markdown-Export funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const markdown = buildMarkdown(headerLabel, tage, catName);
    try {
      await navigator.clipboard.writeText(markdown);
      showToast("Markdown in Zwischenablage kopiert!");
    } catch {
      downloadBlob("kalender.md", markdown, "text/markdown");
      showToast("Markdown-Datei heruntergeladen!");
    }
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

  function handleExportIcs() {
    downloadBlob("kalender.ics", exportIcs(db.kalender), "text/calendar");
    showToast("ICS-Export gespeichert!");
  }

  function handleExportCsv() {
    downloadBlob("kalender.csv", exportCsv(db.kalender), "text/csv");
    showToast("CSV-Export gespeichert!");
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const isIcs = file.name.toLowerCase().endsWith(".ics") || text.includes("BEGIN:VCALENDAR");
      const parsed = isIcs ? parseIcs(text) : parseCsv(text);
      if (parsed.length === 0) {
        showToast("Keine Termine gefunden.");
        return;
      }
      update(importEvents(parsed));
      showToast(`${parsed.length} Termine importiert!`);
    };
    reader.readAsText(file);
  }

  function tagZellenFuerAktuelleAnsicht(): TagZelle[] | null {
    if (view === "monat") return monthMatrix(year, month, expandedAll, holidays).flat();
    if (view === "woche") return weekDays(anchor, expandedAll, holidays);
    if (view === "tag") {
      return [
        {
          date: anchor,
          inMonth: true,
          isToday: anchor === today,
          isWeekend: false,
          events: expandedAll.filter((e) => e.date <= anchor && (e.endDate || e.date) >= anchor),
          holidays: holidays.filter((h) => h.date === anchor),
        },
      ];
    }
    return null;
  }

  function handlePrint() {
    const tage = tagZellenFuerAktuelleAnsicht();
    if (!tage) {
      showToast("Drucken funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const html = buildPrintHtml(headerLabel, tage, catName);
    const win = window.open("", "_blank");
    if (!win) {
      showToast("Popup wurde blockiert – bitte Popups erlauben.");
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  }

  function catName(catId: string): string {
    return db.kategorien.find((k) => k.id === catId)?.name || "–";
  }

  const pastBase = [...db.kalender].filter((e) => (e.endDate || e.date) < today && catVisible(e.catId));
  const past = filterEvents(aktiverTag ? filterByTag(pastBase, aktiverTag) : pastBase, query).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const upcomingAgenda = filterEvents(expanded, query).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));

  const conflicts = findConflicts(expandedAll);
  const duplicates = findDuplicateEvents(db.kalender);

  const upcomingHolidays = (db.settings.feiertage ? holidaysInRange(today, iso(new Date(Date.now() + 365 * 86400000))) : [])
    .filter((h) => h.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const vorjahrEvents = view === "statistik" ? expandEvents(db.kalender, `${year - 1}-01-01`, `${year - 1}-12-31`) : [];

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

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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

      <QuickAddBar today={today} onAdd={handleQuickAdd} />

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

      {view === "agenda" && (
        <input
          placeholder="🔍 Suchen..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: "100%" }}
        />
      )}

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
      )}
    </div>
  );
}
