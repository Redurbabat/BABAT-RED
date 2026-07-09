import { useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import { useToast } from "../../../../hooks/useToast";
import type { KalenderEvent } from "../../../../database/schema";
import {
  addEvent,
  deleteEvent,
  updateEvent,
  duplicateEvent,
  expandEvents,
  holidaysInRange,
  filterEvents,
  type NeuesEvent,
} from "../services/KalenderService";
import { monthMatrix, weekDays, addMonths, addWeeksToDate, addDaysToDate } from "../services/KalenderGridService";
import { MonthView } from "./views/MonthView";
import { WeekView } from "./views/WeekView";
import { DayView } from "./views/DayView";
import { YearView } from "./views/YearView";
import { AgendaView } from "./views/AgendaView";
import { EventForm } from "./EventForm";
import { iso } from "../../../../utils/date";

interface KalenderViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

type ViewMode = "tag" | "woche" | "monat" | "jahr" | "agenda";

const VIEW_LABELS: Record<ViewMode, string> = {
  tag: "Tag",
  woche: "Woche",
  monat: "Monat",
  jahr: "Jahr",
  agenda: "Agenda",
};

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

  const anchorDate = new Date(anchor);
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();

  function rangeForView(): { from: string; to: string } {
    if (view === "tag") return { from: anchor, to: anchor };
    if (view === "woche") {
      const days = weekDays(anchor, [], []);
      return { from: days[0].date, to: days[6].date };
    }
    if (view === "jahr") return { from: `${year}-01-01`, to: `${year}-12-31` };
    if (view === "agenda") return { from: iso(new Date()), to: iso(new Date(Date.now() + 365 * 86400000)) };
    // monat: volle Griff-Matrix inkl. Rand aus Vor-/Folgemonat
    const grid = monthMatrix(year, month, [], []);
    return { from: grid[0][0].date, to: grid[5][6].date };
  }

  const { from, to } = rangeForView();
  const expanded = expandEvents(db.kalender, from, to);
  const holidays = db.settings.feiertage ? holidaysInRange(from, to) : [];

  function openNew(date?: string, time?: string) {
    setEditId(null);
    setForm({ ...EMPTY, date: date || anchor, time: time || "" });
    setShowForm(true);
  }

  function openEdit(e: KalenderEvent) {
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

  function navigate(delta: number) {
    if (view === "tag") setAnchor(addDaysToDate(anchor, delta));
    else if (view === "woche") setAnchor(addWeeksToDate(anchor, delta));
    else if (view === "jahr") setAnchor(iso(new Date(year + delta, month, 1)));
    else {
      const m = addMonths(year, month, delta);
      setAnchor(iso(new Date(m.year, m.month, 1)));
    }
  }

  const today = iso(new Date());
  const past = filterEvents(
    [...db.kalender].filter((e) => (e.endDate || e.date) < today),
    query,
  ).sort((a, b) => b.date.localeCompare(a.date));
  const upcomingAgenda = filterEvents(expanded, query).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));

  const headerLabel =
    view === "jahr"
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

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {view !== "agenda" && (
            <>
              <button onClick={() => navigate(-1)}>◀</button>
              <button onClick={() => setAnchor(today)}>Heute</button>
              <button onClick={() => navigate(1)}>▶</button>
            </>
          )}
        </div>
        <strong style={{ flex: 1 }}>{headerLabel}</strong>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {(Object.keys(VIEW_LABELS) as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{ fontWeight: view === v ? 800 : 400, opacity: view === v ? 1 : 0.7 }}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>
        <button onClick={() => openNew()}>＋ Neuer Termin</button>
      </div>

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
        />
      )}

      {view === "agenda" && (
        <input
          placeholder="🔍 Suchen..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: "100%" }}
        />
      )}

      {view === "monat" && (
        <MonthView db={db} year={year} month={month} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEdit} />
      )}
      {view === "woche" && (
        <WeekView db={db} dateIso={anchor} events={expanded} holidays={holidays} onDayClick={(d) => openNew(d)} onEventClick={openEdit} />
      )}
      {view === "tag" && (
        <DayView db={db} dateIso={anchor} events={expanded} onHourClick={(h) => openNew(anchor, String(h).padStart(2, "0") + ":00")} onEventClick={openEdit} />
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
        <AgendaView db={db} upcoming={upcomingAgenda} past={past} holidays={holidays} onEdit={openEdit} onDelete={handleDelete} />
      )}
    </div>
  );
}
