import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Bell, CalendarPlus, Clock3, Copy, FileText, MapPin, Repeat2, Save, X } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import { EVENT_PRIOS } from "../services/KalenderService";
import { previewNextOccurrences } from "../services/RecurrencePreviewService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { neueNotiz, findeNotiz, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "Keine Wiederholung",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich",
};

interface EventFormProps {
  db: DB;
  form: NeuesEvent;
  editId: string | null;
  onChange: (form: NeuesEvent) => void;
  onSave: () => void;
  onCancel: () => void;
  onDuplicate?: () => void;
}

export function EventForm({ db, form, editId, onChange, onSave, onCancel, onDuplicate }: EventFormProps) {
  const reduceMotion = useReducedMotion();
  const [, update] = useDB();
  const [reminderMinutes, setReminderMinutes] = useState(0);
  const [neuItem, setNeuItem] = useState("");

  const checklist = form.checklist ?? [];
  const setChecklist = (next: NonNullable<NeuesEvent["checklist"]>) => onChange({ ...form, checklist: next });
  const addChecklistItem = () => {
    if (!neuItem.trim()) return;
    setChecklist([...checklist, { id: Math.random().toString(36).slice(2), text: neuItem.trim(), done: false }]);
    setNeuItem("");
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onCancel]);

  const save = () => {
    if (reminderMinutes > 0 && form.title.trim() && form.date) {
      const start = new Date(`${form.date}T${form.time || "09:00"}`);
      start.setMinutes(start.getMinutes() - reminderMinutes);
      const time = `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;
      update(addErinnerung(`${form.title.trim()}${form.time ? ` um ${form.time}` : ""}`, iso(start), time, "einmal"));
    }
    setReminderMinutes(0);
    onSave();
  };

  const noteTitle = `Termin: ${form.title.trim()}${form.date ? ` (${fmtDate(form.date)})` : ""}`;
  const noteExists = !!findeNotiz(leseRedOs(db).notizen, noteTitle);
  const createNote = () => {
    if (!form.title.trim() || noteExists) return;
    const { mutator } = neueNotiz(
      noteTitle,
      "projects",
      `#termin\n\n## Vorbereitung\n- [ ] \n\n## Protokoll\n\n${form.ort ? `Ort: ${form.ort}\n` : ""}`,
    );
    update(mutator);
  };

  const shiftOneHour = () => {
    const plusOne = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      return `${String((hours + 1) % 24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    };
    onChange({ ...form, time: plusOne(form.time), ...(form.endTime ? { endTime: plusOne(form.endTime) } : {}) });
  };

  return createPortal((
    <motion.div
      className="calendar-modal-backdrop"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <motion.form
        className="calendar-event-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-event-dialog-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.99 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <header className="calendar-dialog-header">
          <div>
            <span>{editId ? "Termin bearbeiten" : "Neuer Fixpunkt"}</span>
            <h2 id="calendar-event-dialog-title">{editId ? form.title || "Termin" : "Zeit reservieren"}</h2>
          </div>
          <button type="button" className="calendar-icon-action" onClick={onCancel} aria-label="Dialog schließen" title="Schließen"><X size={17} /></button>
        </header>

        <div className="calendar-dialog-body">
          <label className="calendar-field calendar-field-wide">
            <span>Titel</span>
            <input value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} placeholder="Was ist geplant?" autoFocus />
          </label>

          <div className="calendar-form-grid">
            <label className="calendar-field">
              <span><CalendarPlus size={13} /> Startdatum</span>
              <input type="date" value={form.date} onChange={(event) => onChange({ ...form, date: event.target.value })} />
            </label>
            <label className="calendar-field">
              <span><CalendarPlus size={13} /> Enddatum</span>
              <input type="date" value={form.endDate} onChange={(event) => onChange({ ...form, endDate: event.target.value })} />
            </label>
            <label className="calendar-field">
              <span><Clock3 size={13} /> Beginn</span>
              <input type="time" value={form.time} onChange={(event) => onChange({ ...form, time: event.target.value })} />
            </label>
            <label className="calendar-field">
              <span><Clock3 size={13} /> Ende</span>
              <div className="calendar-time-field">
                <input type="time" value={form.endTime} onChange={(event) => onChange({ ...form, endTime: event.target.value })} />
                {form.time && <button type="button" onClick={shiftOneHour} title="Start und Ende um eine Stunde verschieben">+1 h</button>}
              </div>
            </label>
          </div>

          <label className="calendar-field calendar-field-wide">
            <span><MapPin size={13} /> Ort</span>
            <input value={form.ort} onChange={(event) => onChange({ ...form, ort: event.target.value })} placeholder="Ort oder Raum" />
          </label>

          <div className="calendar-form-grid calendar-form-grid-three">
            <label className="calendar-field">
              <span>Kategorie</span>
              <select value={form.catId} onChange={(event) => onChange({ ...form, catId: event.target.value })}>
                {db.kategorien.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="calendar-field">
              <span><Repeat2 size={13} /> Rhythmus</span>
              <select value={form.recur} onChange={(event) => onChange({ ...form, recur: event.target.value as KalenderEvent["recur"] })}>
                {Object.entries(RECUR_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="calendar-field">
              <span><Bell size={13} /> Erinnerung</span>
              <select value={reminderMinutes} onChange={(event) => setReminderMinutes(Number(event.target.value))} aria-label="Erinnerung vor dem Termin">
                <option value={0}>Keine</option>
                <option value={15}>15 Minuten vorher</option>
                <option value={30}>30 Minuten vorher</option>
                <option value={60}>1 Stunde vorher</option>
                <option value={1440}>1 Tag vorher</option>
              </select>
            </label>
          </div>

          {form.recur !== "none" && (
            <div className="calendar-recurrence-row">
              <label className="calendar-field">
                <span>Wiederholen bis</span>
                <input type="date" value={form.recurUntil} onChange={(event) => onChange({ ...form, recurUntil: event.target.value })} />
              </label>
              {form.date && (
                <p>Nächste Termine: {previewNextOccurrences({ date: form.date, recur: form.recur, recurUntil: form.recurUntil }, 4).map(fmtDate).join(" · ")}</p>
              )}
            </div>
          )}

          <div className="calendar-form-grid">
            <label className="calendar-field">
              <span>Priorität</span>
              <select value={form.prio ?? ""} onChange={(event) => onChange({ ...form, prio: event.target.value as KalenderEvent["prio"] })}>
                {EVENT_PRIOS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label className="calendar-field" style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "end", paddingBottom: 6 }}>
              <input type="checkbox" checked={!!form.erledigt} onChange={(event) => onChange({ ...form, erledigt: event.target.checked })} />
              <span style={{ margin: 0 }}>Erledigt</span>
            </label>
          </div>

          <label className="calendar-field calendar-field-wide">
            <span><FileText size={13} /> Notiz</span>
            <textarea value={form.note} onChange={(event) => onChange({ ...form, note: event.target.value })} placeholder="Vorbereitung, Kontext oder Ergebnis" rows={4} />
          </label>

          <div className="calendar-field calendar-field-wide">
            <span>✓ Checkliste{checklist.length > 0 ? ` (${checklist.filter((c) => c.done).length}/${checklist.length})` : ""}</span>
            {checklist.map((item) => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <input type="checkbox" checked={item.done} aria-label="Erledigt"
                  onChange={() => setChecklist(checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)))} />
                <input value={item.text} aria-label="Punkt-Text"
                  onChange={(event) => setChecklist(checklist.map((c) => (c.id === item.id ? { ...c, text: event.target.value } : c)))}
                  style={{ flex: 1, textDecoration: item.done ? "line-through" : undefined, opacity: item.done ? 0.6 : 1 }} />
                <button type="button" className="calendar-icon-action" onClick={() => setChecklist(checklist.filter((c) => c.id !== item.id))} aria-label="Punkt löschen" title="Löschen"><X size={14} /></button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8 }}>
              <input value={neuItem} onChange={(event) => setNeuItem(event.target.value)} placeholder="Neuer Punkt…" aria-label="Neuer Checklisten-Punkt"
                onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addChecklistItem(); } }} style={{ flex: 1 }} />
              <button type="button" onClick={addChecklistItem} title="Punkt hinzufügen">＋</button>
            </div>
          </div>
        </div>

        <footer className="calendar-dialog-footer">
          <div>
            {form.title.trim() && (
              <button type="button" onClick={createNote} disabled={noteExists} title="Vorbereitungs- und Protokollnotiz im Brain anlegen">
                <FileText size={14} /> {noteExists ? "Notiz vorhanden" : "Brain-Notiz"}
              </button>
            )}
            {editId && onDuplicate && <button type="button" onClick={onDuplicate}><Copy size={14} /> Duplizieren</button>}
          </div>
          <div>
            <button type="button" onClick={onCancel}>Abbrechen</button>
            <button type="submit" className="calendar-primary-action"><Save size={14} /> Speichern</button>
          </div>
        </footer>
      </motion.form>
    </motion.div>
  ), document.body);
}

export { RECUR_LABELS };
