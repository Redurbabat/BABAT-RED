import { useState } from "react";
import type { DB, KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import { previewNextOccurrences } from "../services/RecurrencePreviewService";
import { addErinnerung } from "../../erinnerungen/services/ErinnerungenService";
import { neueNotiz, findeNotiz, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate, iso } from "../../../../utils/date";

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
}

export function EventForm({ db, form, editId, onChange, onSave, onCancel, onDuplicate }: EventFormProps) {
  const [, update] = useDB();
  // 500er #314: Erinnerung X Minuten vor dem Termin (0 = keine)
  const [erinnerungMin, setErinnerungMin] = useState(0);

  const speichern = () => {
    if (erinnerungMin > 0 && form.title.trim() && form.date) {
      const start = new Date(`${form.date}T${form.time || "09:00"}`);
      start.setMinutes(start.getMinutes() - erinnerungMin);
      const zeit = `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;
      update(addErinnerung(`📅 ${form.title.trim()}${form.time ? ` um ${form.time}` : ""}`, iso(start), zeit, "einmal"));
    }
    setErinnerungMin(0);
    onSave();
  };

  // 500er #323: Termin ↔ Notiz (Vorbereitung/Protokoll) — duplikatsicher über den Titel
  const notizTitel = `Termin: ${form.title.trim()}${form.date ? ` (${fmtDate(form.date)})` : ""}`;
  const notizDa = !!findeNotiz(leseRedOs(db).notizen, notizTitel);
  const notizErstellen = () => {
    if (!form.title.trim() || notizDa) return;
    const { mutator } = neueNotiz(notizTitel, "projects",
      `#termin\n\n## Vorbereitung\n- [ ] \n\n## Protokoll\n\n${form.ort ? `Ort: ${form.ort}\n` : ""}`);
    update(mutator);
  };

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
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {/* 500er #314: Erinnerung vor dem Termin (nutzt das Erinnerungs-System) */}
        <select value={erinnerungMin} onChange={(e) => setErinnerungMin(parseInt(e.target.value, 10))} aria-label="Erinnerung vor dem Termin" data-e2e="erinnerung-vorher">
          <option value={0}>⏰ keine Erinnerung</option>
          <option value={15}>⏰ 15 min vorher</option>
          <option value={30}>⏰ 30 min vorher</option>
          <option value={60}>⏰ 1 h vorher</option>
          <option value={1440}>⏰ 1 Tag vorher</option>
        </select>
        <button onClick={speichern}>💾 Speichern</button>
        {/* 500er #323: Vorbereitungs-/Protokoll-Notiz zum Termin */}
        {form.title.trim() && (
          <button type="button" onClick={notizErstellen} disabled={notizDa} data-e2e="termin-notiz"
            title={notizDa ? "Notiz zu diesem Termin existiert schon (Wissen-Bereich)" : "Vorbereitungs-/Protokoll-Notiz im Wissen-Bereich anlegen"}>
            🧠 {notizDa ? "Notiz vorhanden" : "Notiz anlegen"}
          </button>
        )}
        {editId && onDuplicate && <button onClick={onDuplicate}>⧉ Duplizieren</button>}
        {editId && <button onClick={onCancel}>Abbrechen</button>}
      </div>
    </div>
  );
}

export { RECUR_LABELS };
