import type { DB } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import type { EventVorlage } from "../services/VorlagenService";
import type { Routine } from "../services/RoutineService";
import type { EventVorlage as EventTemplateVorlage } from "../services/EventTemplateService";
import type { VerknuepfterTermin } from "../services/EventContextService";
import type { OrtHaeufigkeit } from "../services/HaeufigeOrteService";
import { TemplatePicker } from "./TemplatePicker";
import { RoutinePicker } from "./RoutinePicker";
import { TemplatePickerBar } from "./TemplatePickerBar";
import { EventForm } from "./EventForm";
import { EventChecklist } from "./EventChecklist";
import { EventColorPicker } from "./EventColorPicker";
import { PinButton } from "./PinButton";
import { ShareEventButton } from "./ShareEventButton";
import { EventContextPanel } from "./EventContextPanel";
import { ReminderPicker } from "./ReminderPicker";
import { PostponeButtons } from "./PostponeButtons";
import { EventStatusToggle } from "./EventStatusToggle";
import { LocationMapLinkButton } from "./LocationMapLinkButton";
import { EventUrlField } from "./EventUrlField";
import { DurationEstimatorHint } from "./DurationEstimatorHint";
import { SingleEventIcsButton } from "./SingleEventIcsButton";
import { DuplicateToNextWeekButton } from "./DuplicateToNextWeekButton";
import { LocationAutocompleteInput } from "./LocationAutocompleteInput";
import { schaetzeDauer } from "../services/DurationEstimatorService";

interface KalenderEventFormBlockProps {
  db: DB;
  form: NeuesEvent;
  editId: string | null;
  today: string;
  gepinnt: boolean;
  ortListe: OrtHaeufigkeit[];
  verknuepfungen: VerknuepfterTermin[];
  onChange: (next: NeuesEvent) => void;
  onSave: () => void;
  onCancel: () => void;
  onDuplicate: () => void;
  onApplyTemplate: (vorlage: EventVorlage) => void;
  onApplyRoutine: (routine: Routine) => void;
  onApplyEventVorlage: (vorlage: EventTemplateVorlage) => void;
  onTogglePin: () => void;
  onShared: () => void;
  onEventClick: (id: string) => void;
  onDuplicateToNextWeek: (neuesEvent: NeuesEvent) => void;
}

/** Bündelt das Event-Formular + Runde-7/8-Zusätze (Checkliste/Farbe/Pin/Erinnerung/
 * Status/Verschieben), damit KalenderView.tsx nicht direkt wächst. */
export function KalenderEventFormBlock({
  db,
  form,
  editId,
  today,
  gepinnt,
  ortListe,
  verknuepfungen,
  onChange,
  onSave,
  onCancel,
  onDuplicate,
  onApplyTemplate,
  onApplyRoutine,
  onApplyEventVorlage,
  onTogglePin,
  onShared,
  onEventClick,
  onDuplicateToNextWeek,
}: KalenderEventFormBlockProps) {
  return (
    <>
      {!editId && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <TemplatePickerBar onPick={onApplyEventVorlage} />
          <TemplatePicker onSelect={onApplyTemplate} />
          <RoutinePicker onSelect={onApplyRoutine} />
        </div>
      )}
      <EventForm db={db} form={form} editId={editId} onChange={onChange} onSave={onSave} onCancel={onCancel} onDuplicate={onDuplicate} />
      <DurationEstimatorHint geschaetzteDauer={schaetzeDauer(db.kalender, form.title)} />
      <EventChecklist notiz={form.note} onChange={(neueNotiz) => onChange({ ...form, note: neueNotiz })} />
      <EventColorPicker value={form.farbe} onChange={(farbe) => onChange({ ...form, farbe })} />
      <EventUrlField value={form.url} onChange={(url) => onChange({ ...form, url })} />
      <LocationAutocompleteInput value={form.ort} alleOrte={ortListe} onChange={(ort) => onChange({ ...form, ort })} />
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <ReminderPicker value={form.erinnerungMin} onChange={(erinnerungMin) => onChange({ ...form, erinnerungMin })} />
        <PostponeButtons datum={form.date} onPostpone={(neuesDatum) => onChange({ ...form, date: neuesDatum })} />
        <LocationMapLinkButton ort={form.ort} />
      </div>
      {editId && (
        <>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <PinButton gepinnt={gepinnt} onToggle={onTogglePin} />
            <ShareEventButton event={form} onShared={onShared} />
            {(() => {
              const original = db.kalender.find((e) => e.id === editId);
              return original ? (
                <>
                  <SingleEventIcsButton event={original} />
                  <DuplicateToNextWeekButton event={original} onDuplicate={onDuplicateToNextWeek} />
                </>
              ) : null;
            })()}
          </div>
          {form.date < today && (
            <EventStatusToggle status={form.status} onChange={(status) => onChange({ ...form, status })} />
          )}
          <EventContextPanel verknuepfungen={verknuepfungen} onEventClick={onEventClick} />
        </>
      )}
    </>
  );
}
