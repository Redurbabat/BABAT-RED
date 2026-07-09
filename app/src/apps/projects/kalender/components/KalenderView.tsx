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
  expandEvents,
  holidaysInRange,
  filterEvents,
  type NeuesEvent,
} from "../services/KalenderService";
import { iso, fmtDate } from "../../../../utils/date";

interface KalenderViewProps {
  showToast: ReturnType<typeof useToast>["showToast"];
}

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "Keine",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich 🎂",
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
  const [form, setForm] = useState<NeuesEvent>(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  function catColor(id: string) {
    return db.kategorien.find((k) => k.id === id)?.color || "var(--muted-c)";
  }
  function catName(id: string) {
    return db.kategorien.find((k) => k.id === id)?.name || "–";
  }

  function handleSave() {
    if (!form.title) {
      showToast("Bitte einen Titel eingeben.");
      return;
    }
    if (editId) update(updateEvent(editId, form));
    else update(addEvent(form));
    setForm(EMPTY);
    setEditId(null);
    showToast(editId ? "Eintrag aktualisiert!" : "Eintrag gespeichert!");
  }

  function handleEdit(e: KalenderEvent) {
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
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag löschen?")) return;
    update(deleteEvent(id));
    if (editId === id) {
      setEditId(null);
      setForm(EMPTY);
    }
  }

  const today = iso(new Date());
  const farFuture = iso(new Date(Date.now() + 365 * 86400000));
  const expanded = expandEvents(db.kalender, today, farFuture);
  const holidays = db.settings.feiertage ? holidaysInRange(today, farFuture) : [];
  const past = filterEvents(
    [...db.kalender].filter((e) => (e.endDate || e.date) < today),
    query,
  ).sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = filterEvents(expanded, query).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));

  return (
    <div className="wow-view" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuroraBackground accent="#38bdf8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Projects</p>
          <h1 style={{ margin: 0 }}>📅 Kalender</h1>
          <button aria-label="Als .ics exportieren" onClick={() => {
            if (!db.kalender.length) { showToast("Keine Termine zum Exportieren."); return; }
            ladeIcsHerunter("babat-red-kalender.ics", db.kalender);
            showToast(`${db.kalender.length} Termine als .ics exportiert 📅`);
          }} style={{ fontSize: 12 }}>⬇️ .ics</button>
        </div>
      </section>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>{editId ? "✏️ Eintrag bearbeiten" : "＋ Neuer Eintrag"}</h3>
        <input
          placeholder="Titel (Was)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          style={{ width: "100%", marginBottom: 8 }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} placeholder="Bis (optional)" />
          <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        </div>
        <input
          placeholder="Ort"
          value={form.ort}
          onChange={(e) => setForm({ ...form, ort: e.target.value })}
          style={{ width: "100%", marginBottom: 8 }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <select value={form.catId} onChange={(e) => setForm({ ...form, catId: e.target.value })}>
            {db.kategorien.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
          <select value={form.recur} onChange={(e) => setForm({ ...form, recur: e.target.value as KalenderEvent["recur"] })}>
            {Object.entries(RECUR_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {form.recur !== "none" && (
            <input type="date" value={form.recurUntil} onChange={(e) => setForm({ ...form, recurUntil: e.target.value })} placeholder="Wiederholen bis" />
          )}
        </div>
        <textarea
          placeholder="Notiz"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          style={{ width: "100%", marginBottom: 8 }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handleSave}>💾 Speichern</button>
          {editId && (
            <button
              onClick={() => {
                setEditId(null);
                setForm(EMPTY);
              }}
            >
              Abbrechen
            </button>
          )}
        </div>
      </div>

      <input
        placeholder="🔍 Suchen..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: "100%" }}
      />

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Anstehend ({upcoming.length})</h3>
        {upcoming.length === 0 && holidays.length === 0 && <p>Keine anstehenden Einträge.</p>}
        {upcoming.map((e) => (
          <div
            key={e.id + e.date}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 8 }}
          >
            <span style={{ width: 10, height: 34, borderRadius: 5, background: catColor(e.catId) }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{e.title}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {fmtDate(e.date)}
                {e.endDate && e.endDate !== e.date ? ` – ${fmtDate(e.endDate)}` : ""}
                {e.time ? ` · ${e.time}` : ""}
                {e.ort ? ` · ${e.ort}` : ""}
                {" · "}
                {catName(e.catId)}
                {e.recur !== "none" ? ` · 🔁 ${RECUR_LABELS[e.recur]}` : ""}
              </div>
            </div>
            <button onClick={() => handleEdit(e)}>✏️</button>
            <button onClick={() => handleDelete(e.id)}>✕</button>
          </div>
        ))}
        {holidays.map((h) => (
          <div
            key={h.id}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 12, background: "var(--panel-2)", marginBottom: 8, opacity: 0.7 }}
          >
            <span style={{ width: 10, height: 34, borderRadius: 5, background: "#ef4444" }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{h.title}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{fmtDate(h.date)} · Feiertag</div>
            </div>
          </div>
        ))}
      </div>

      {past.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, opacity: 0.7 }}>
          <h3 style={{ marginTop: 0 }}>Vergangen ({past.length})</h3>
          {past.slice(0, 10).map((e) => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 8, borderRadius: 10, background: "var(--panel-2)", marginBottom: 6 }}>
              <span style={{ width: 10, height: 24, borderRadius: 5, background: catColor(e.catId) }} />
              <div style={{ flex: 1 }}>{e.title}</div>
              <div style={{ fontSize: 12 }}>{fmtDate(e.date)}</div>
              <button onClick={() => handleDelete(e.id)}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
