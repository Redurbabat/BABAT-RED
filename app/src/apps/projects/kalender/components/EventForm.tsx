import type { DB, KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import { previewNextOccurrences } from "../services/RecurrencePreviewService";
import { fmtDate } from "../../../../utils/date";

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "Keine",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich 🎂",
};

interface EventFormProps {
  db: DB;
  form: NeuesEvent;
  editId: string | null;
  onChange: (form: NeuesEvent) => void;
  onSave: () => void;
  onCancel: () => void;
  onDuplicate?: () => void;
  /** 500er #323: Titel der verknüpften Notiz (falls vorhanden) + Anlegen-Handler. */
  notizTitel?: string | null;
  onNotizAnlegen?: () => void;
}

export function EventForm({ db, form, editId, onChange, onSave, onCancel, onDuplicate, notizTitel, onNotizAnlegen }: EventFormProps) {
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>{editId ? "✏️ Eintrag bearbeiten" : "＋ Neuer Eintrag"}</h3>
      <input
        placeholder="Titel (Was)"
        value={form.title}
        onChange={(e) => onChange({ ...form, title: e.target.value })}
        style={{ width: "100%", marginBottom: 8 }}
        autoFocus
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input type="date" value={form.date} onChange={(e) => onChange({ ...form, date: e.target.value })} />
        <input type="date" value={form.endDate} onChange={(e) => onChange({ ...form, endDate: e.target.value })} placeholder="Bis (optional)" />
        <input type="time" value={form.time} onChange={(e) => onChange({ ...form, time: e.target.value })} />
        <input type="time" value={form.endTime} onChange={(e) => onChange({ ...form, endTime: e.target.value })} />
        {/* 500er #310: Termin schnell um 1 h verschieben */}
        {form.time && (
          <button type="button" data-e2e="plus-1h" title="Start (und Ende) um 1 Stunde verschieben"
            onClick={() => {
              const plus1 = (t: string) => {
                const [h, m] = t.split(":").map(Number);
                return `${String((h + 1) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
              };
              onChange({ ...form, time: plus1(form.time), ...(form.endTime ? { endTime: plus1(form.endTime) } : {}) });
            }}>+1 h</button>
        )}
      </div>
      <input
        placeholder="Ort"
        value={form.ort}
        onChange={(e) => onChange({ ...form, ort: e.target.value })}
        style={{ width: "100%", marginBottom: 8 }}
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <select value={form.catId} onChange={(e) => onChange({ ...form, catId: e.target.value })}>
          {db.kategorien.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </select>
        <select value={form.recur} onChange={(e) => onChange({ ...form, recur: e.target.value as KalenderEvent["recur"] })}>
          {Object.entries(RECUR_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        {form.recur !== "none" && (
          <input type="date" value={form.recurUntil} onChange={(e) => onChange({ ...form, recurUntil: e.target.value })} placeholder="Wiederholen bis" />
        )}
        {/* 500er #314: Erinnerung X Minuten vorher (nur mit Startzeit sinnvoll) */}
        {form.time && !editId && (
          <select
            value={form.erinnerungMin ?? 0}
            onChange={(e) => onChange({ ...form, erinnerungMin: parseInt(e.target.value, 10) || undefined })}
            title="Erinnerung vor dem Termin (landet im Erinnerungen-Modul)"
            aria-label="Erinnerung vor dem Termin"
          >
            <option value={0}>🔕 Keine Erinnerung</option>
            {[5, 15, 30, 60, 120].map((m) => (
              <option key={m} value={m}>🔔 {m >= 60 ? `${m / 60} h` : `${m} min`} vorher</option>
            ))}
          </select>
        )}
      </div>
      {form.recur !== "none" && form.date && (
        <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>
          Nächste Termine: {previewNextOccurrences({ date: form.date, recur: form.recur, recurUntil: form.recurUntil }, 4).map(fmtDate).join(" · ")}
        </div>
      )}
      <textarea
        placeholder="Notiz"
        value={form.note}
        onChange={(e) => onChange({ ...form, note: e.target.value })}
        style={{ width: "100%", marginBottom: 8 }}
      />
      {/* 500er #323: Termin ↔ Brain-Notiz (Vorbereitung/Protokoll) */}
      {editId && onNotizAnlegen && (
        <div style={{ fontSize: 12.5, marginBottom: 8 }}>
          {notizTitel ? (
            <span>📝 Verknüpfte Notiz: <strong>{notizTitel}</strong> (Brain → Notizen)</span>
          ) : (
            <button type="button" onClick={onNotizAnlegen} title="Notiz für Vorbereitung/Protokoll im Brain anlegen und verknüpfen">
              📝 Notiz erstellen &amp; verknüpfen
            </button>
          )}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button onClick={onSave}>💾 Speichern</button>
        {editId && onDuplicate && <button onClick={onDuplicate}>⧉ Duplizieren</button>}
        {editId && <button onClick={onCancel}>Abbrechen</button>}
      </div>
    </div>
  );
}

export { RECUR_LABELS };
