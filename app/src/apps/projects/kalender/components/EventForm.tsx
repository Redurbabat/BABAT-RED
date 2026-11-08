import { useRef, useState } from "react";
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
import { Button, useModal } from "../../../../touch";
import { terminFehler, terminStatus } from "../services/KalenderEventDetails";
import { EventAdditionalFields } from "./EventAdditionalFields";
import "./CalendarDialog.css";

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
  onTogglePin?: () => void;
  pinned?: boolean;
}

export function EventForm({ db, form, editId, onChange, onSave, onCancel, onDuplicate, onTogglePin, pinned }: EventFormProps) {
  const reduceMotion = useReducedMotion();
  const [, update] = useDB();
  const [reminderMinutes, setReminderMinutes] = useState(0);
  const [neuItem, setNeuItem] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  useModal({ open: true, onClose: onCancel, containerRef: formRef, layerRef, initialFocusRef: titleRef });

  const checklist = form.checklist ?? [];
  const setChecklist = (next: NonNullable<NeuesEvent["checklist"]>) => onChange({ ...form, checklist: next });
  const addChecklistItem = () => {
    if (!neuItem.trim()) return;
    setChecklist([...checklist, { id: Math.random().toString(36).slice(2), text: neuItem.trim(), done: false }]);
    setNeuItem("");
  };

  const save = () => {
    const problem = terminFehler(form);
    setFehler(problem);
    if (problem) return;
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
      ref={layerRef}
      className="calendar-modal-backdrop red-themed-portal"
      data-red-design="morph"
      data-theme-mode={db.theme.mode || "dunkel"}
      data-ui-theme={db.theme.mode === "hell" ? "light" : db.theme.mode === "auto" ? "system" : "dark"}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <motion.form
        ref={formRef}
        tabIndex={-1}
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
          <div className="calendar-dialog-header-actions red-touch-scope ui-touch-root">
            {editId && onTogglePin && <Button variant="plain" aria-pressed={Boolean(pinned)} onClick={onTogglePin} aria-label={pinned ? "Termin lösen" : "Termin anheften"}>{pinned ? "Lösen" : "Anheften"}</Button>}
            <button type="button" className="calendar-icon-action" onClick={onCancel} aria-label="Dialog schließen" title="Schließen"><X size={17} /></button>
          </div>
        </header>

        <div className="calendar-dialog-body">
          <label className="calendar-field calendar-field-wide">
            <span>Titel</span>
            <input ref={titleRef} value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} placeholder="Was ist geplant?" />
          </label>

          <div className="calendar-form-grid">
            <label className="calendar-field">
              <span><CalendarPlus size={13} /> Startdatum</span>
              <input type="date" required value={form.date} onChange={(event) => onChange({ ...form, date: event.target.value })} />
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
                <p>Nächste Termine: {previewNextOccurrences(form, 4).map(fmtDate).join(" · ")}</p>
              )}
            </div>
          )}

          <div className="calendar-form-grid">
            <label className="calendar-field">
              <span>Priorität</span>
              <select aria-label="Priorität" value={form.prio ?? ""} onChange={(event) => onChange({ ...form, prio: event.target.value as KalenderEvent["prio"] })}>
                {EVENT_PRIOS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label className="calendar-field">
              <span>Status</span>
              <select aria-label="Status" value={terminStatus(form)} onChange={event => {
                const status = event.target.value;
                onChange({ ...form, erledigt: status === "erledigt", status: status === "offen" ? undefined : status as "erledigt" | "verpasst" });
              }}>
                <option value="offen">Offen</option><option value="erledigt">Erledigt</option><option value="verpasst">Verpasst</option>
              </select>
            </label>
          </div>

          <EventAdditionalFields form={form} onChange={onChange} />
          <label className="calendar-field calendar-field-wide">
            <span><FileText size={13} /> Notiz</span>
            <textarea value={form.note} onChange={(event) => onChange({ ...form, note: event.target.value })} placeholder="Vorbereitung, Kontext oder Ergebnis" rows={4} />
          </label>

          <div className="calendar-field calendar-field-wide">
            <span>✓ Checkliste{checklist.length > 0 ? ` (${checklist.filter((c) => c.done).length}/${checklist.length})` : ""}</span>
            {checklist.map((item) => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <label className="calendar-check-target"><input type="checkbox" checked={item.done} aria-label="Erledigt"
                  onChange={() => setChecklist(checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)))} /></label>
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
          {fehler && <p className="calendar-form-error" role="alert">{fehler}</p>}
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
