import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import { ladeHerunter } from "../../../../utils/portabel";
import {
  addEvent,
  deleteEvent,
  updateEvent,
  duplicateEvent,
  importEvents,
  expandEvents,
  holidaysInRange,
  filterEvents,
  setzeEventNotiz,
  toggleEventErledigt,
  verschiebeEventDatum,
  wochenRueckblick,
  catName,
  type NeuesEvent,
} from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths, addWeeksToDate, addDaysToDate, kalenderWochenstart, setzeKalenderWochenstart, type TagZelle } from "../services/KalenderGridService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { neueNotiz, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { exportIcs, parseIcs } from "../services/IcsService";
import { exportCsv, parseCsv } from "../services/CsvService";
import { buildPrintHtml } from "../services/PrintService";
import { findConflicts } from "../services/ConflictService";
import { findDuplicateEvents } from "../services/DuplicateFinderService";
import { birthdaysAsEvents } from "../services/GeburtstagsBridgeService";
import { goalDeadlinesAsEvents } from "../services/ZieleBridgeService";
import { remindersAsEvents } from "../services/ErinnerungenBridgeService";
import { kreditRatenAsEvents, aboZahlungenAsEvents, wiederkehrendAsEvents } from "../services/FinanzenBridgeService";
import { reisenAsEvents } from "../services/ReisenBridgeService";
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
import type { ViewMode } from "../services/ViewMode";
import { iso, fmtDate, parseIso } from "../../../../utils/date";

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

const SYNTH_PREFIXES = ["geb_", "ziel_", "erin_", "kreditrate_", "abo_", "wdk_", "reise_"];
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
  // Wochenstart Mo/So (500er #322) — Wert lebt in localStorage, State erzwingt Re-Render
  const [wochenstart, setWochenstart] = useState<"mo" | "so">(kalenderWochenstart());

  const anchorDate = parseIso(anchor); // lokal parsen (500er #321)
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
        ...kreditRatenAsEvents(db, from, to),
        ...aboZahlungenAsEvents(db, from, to),
        ...wiederkehrendAsEvents(db, from, to),
        // Reise-Blocker (500er #312): mehrtägig — zählt, wenn der Zeitraum den View schneidet
        ...reisenAsEvents(db),
      ].filter((e) => (e.endDate || e.date) >= from && e.date <= to)
    : [];
  const expanded = [...expandedAll.filter((e) => catVisible(e.catId)), ...verbunden];
  const holidays = db.settings.feiertage ? holidaysInRange(from, to) : [];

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
    else {
      update(addEvent(form));
      // Erinnerung X min vorher (500er #314): einmalig beim Anlegen erzeugt.
      // Annahme: spätere Termin-Änderungen passen die Erinnerung nicht an
      // (sie lebt eigenständig im Erinnerungen-Modul).
      if (form.erinnerungMin && form.time) {
        const dt = new Date(`${form.date}T${form.time}`);
        dt.setMinutes(dt.getMinutes() - form.erinnerungMin);
        const zeit = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
        update(addErinnerung(`🔔 ${form.title}${form.ort ? ` (${form.ort})` : ""} um ${form.time}`, iso(dt), zeit, "einmal"));
      }
    }
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
    showToast(editId ? "Eintrag aktualisiert!" : form.erinnerungMin && form.time ? "Eintrag gespeichert + Erinnerung angelegt!" : "Eintrag gespeichert!");
  }

  // Termin ↔ Notiz (500er #323): Notiz im Brain anlegen und am Event verankern
  function handleNotizAnlegen() {
    if (!editId) return;
    const { notiz, mutator } = neueNotiz(
      `📅 ${form.title}`,
      "inbox",
      `#termin\n\nVorbereitung/Protokoll zu **${form.title}** am ${fmtDate(form.date)}${form.time ? ` um ${form.time}` : ""}${form.ort ? ` (${form.ort})` : ""}.\n\n- `,
    );
    update(mutator);
    update(setzeEventNotiz(editId, notiz.id));
    showToast("📝 Notiz erstellt und verknüpft (Brain → Inbox).");
  }

  const aktuellesEvent = editId ? db.kalender.find((e) => e.id === editId) : null;
  const notizTitel = aktuellesEvent?.notizId
    ? leseRedOs(db).notizen.find((n) => n.id === aktuellesEvent.notizId)?.titel ?? null
    : null;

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
    ladeHerunter("kalender.ics", exportIcs(db.kalender), "text/calendar");
    showToast("ICS-Export gespeichert!");
  }

  function handleExportCsv() {
    ladeHerunter("kalender.csv", exportCsv(db.kalender), "text/csv");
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

  function handlePrint() {
    let tage: TagZelle[];
    if (view === "monat") tage = monthMatrix(year, month, expandedAll, holidays).flat();
    else if (view === "woche") tage = weekDays(anchor, expandedAll, holidays);
    else if (view === "tag") {
      tage = [
        {
          date: anchor,
          inMonth: true,
          isToday: anchor === today,
          isWeekend: false,
          events: expandedAll.filter((e) => e.date <= anchor && (e.endDate || e.date) >= anchor),
          holidays: holidays.filter((h) => h.date === anchor),
        },
      ];
    } else {
      showToast("Drucken funktioniert in Tag-, Wochen- oder Monatsansicht.");
      return;
    }
    const html = buildPrintHtml(headerLabel, tage, catNameLokal);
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

  // Zentrale Quelle (REGEL 6) statt lokalem Duplikat
  const catNameLokal = (catId: string) => catName(db, catId);

  const past = filterEvents(
    [...db.kalender].filter((e) => (e.endDate || e.date) < today && catVisible(e.catId)),
    query,
  ).sort((a, b) => b.date.localeCompare(a.date));
  const upcomingAgenda = filterEvents(expanded, query).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));

  const conflicts = findConflicts(expandedAll);
  const duplicates = findDuplicateEvents(db.kalender);
  const rueckblick = wochenRueckblick(db.kalender, today);

  // Fokus-Block (500er #306): max. 1 h in die längste freie Lücke legen
  function handleFokusBlock(fromZeit: string, toZeit: string) {
    const [fh, fm] = fromZeit.split(":").map(Number);
    const endeMin = Math.min(fh * 60 + fm + 60, +toZeit.split(":")[0] * 60 + +toZeit.split(":")[1]);
    const endTime = `${String(Math.floor(endeMin / 60)).padStart(2, "0")}:${String(endeMin % 60).padStart(2, "0")}`;
    update(addEvent({ ...EMPTY, title: "🎯 Fokus-Block", date: anchor, time: fromZeit, endTime, note: "Geplante Fokus-Zeit — Timer im Fokus-Modul starten." }));
    showToast(`🎯 Fokus-Block ${fromZeit}–${endTime} eingeplant.`);
  }

  // Drag&Drop (500er #307) — nur Desktop; mobil bleibt das Formular der Weg
  function handleEventDrop(eventId: string, neuesDatum: string) {
    if (istVerbunden(eventId)) return;
    update(verschiebeEventDatum(eventId, neuesDatum));
    showToast(`Termin auf ${fmtDate(neuesDatum)} verschoben.`);
  }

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
        kategorien={db.kategorien}
        aktiveCatIds={aktiveCatIds ?? new Set(db.kategorien.map((k) => k.id))}
        onToggleCat={toggleCat}
        onAlleCat={() => setAktiveCatIds(null)}
        onKeineCat={() => setAktiveCatIds(new Set())}
      />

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
            setForm(EMPTY);
          }}
          onDuplicate={handleDuplicate}
          notizTitel={notizTitel}
          onNotizAnlegen={handleNotizAnlegen}
        />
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
        rueckblick={rueckblick}
      />

      {view === "agenda" && (
        <input
          placeholder="🔍 Suchen..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: "100%" }}
        />
      )}

      {/* Wochenstart Mo/So (500er #322) — wirkt auf Monats- und Wochenansicht */}
      {(view === "monat" || view === "woche") && (
        <div style={{ fontSize: 12, display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={() => {
              const neu = wochenstart === "mo" ? "so" : "mo";
              setzeKalenderWochenstart(neu);
              setWochenstart(neu);
            }}
            title="Ersten Tag der Woche umschalten"
            data-e2e="wochenstart-toggle"
          >
            📆 Wochenstart: {wochenstart === "mo" ? "Montag" : "Sonntag"}
          </button>
        </div>
      )}

      {view === "monat" && (
        <MonthView db={db} year={year} month={month} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} onEventDrop={handleEventDrop} />
      )}
      {view === "woche" && (
        <WeekView db={db} dateIso={anchor} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEditGuarded} />
      )}
      {view === "tag" && (
        <DayView db={db} dateIso={anchor} events={expanded} onHourClick={(h) => openNew(anchor, String(h).padStart(2, "0") + ":00")} onEventClick={openEditGuarded} onFokusBlock={handleFokusBlock} />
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
        <AgendaView db={db} upcoming={upcomingAgenda} past={past} holidays={holidays} onEdit={openEditGuarded} onDelete={handleDelete} onToggleErledigt={(id) => update(toggleEventErledigt(id))} />
      )}
      {view === "statistik" && (
        <StatsView
          year={year}
          events={expanded}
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
