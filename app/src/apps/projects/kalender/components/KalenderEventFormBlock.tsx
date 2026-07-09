import type { DB } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import type { EventVorlage } from "../services/VorlagenService";
import type { Routine } from "../services/RoutineService";
import type { EventVorlage as EventTemplateVorlage } from "../services/EventTemplateService";
import type { VerknuepfterTermin } from "../services/EventContextService";
import { TemplatePicker } from "./TemplatePicker";
import { RoutinePicker } from "./RoutinePicker";
import { TemplatePickerBar } from "./TemplatePickerBar";
import { EventForm } from "./EventForm";
import { EventChecklist } from "./EventChecklist";
import { EventColorPicker } from "./EventColorPicker";
import { PinButton } from "./PinButton";
import { ShareEventButton } from "./ShareEventButton";
import { EventContextPanel } from "./EventContextPanel";

interface KalenderEventFormBlockProps {
  db: DB;
  form: NeuesEvent;
  editId: string | null;
  gepinnt: boolean;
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
}

/** Bündelt das Event-Formular + Runde-7-Zusätze (Checkliste/Farbe/Pin), damit
 * KalenderView.tsx nicht direkt wächst. */
export function KalenderEventFormBlock({
  db,
  form,
  editId,
  gepinnt,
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
      <EventChecklist notiz={form.note} onChange={(neueNotiz) => onChange({ ...form, note: neueNotiz })} />
      <EventColorPicker value={form.farbe} onChange={(farbe) => onChange({ ...form, farbe })} />
      {editId && (
        <>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <PinButton gepinnt={gepinnt} onToggle={onTogglePin} />
            <ShareEventButton event={form} onShared={onShared} />
          </div>
          <EventContextPanel verknuepfungen={verknuepfungen} onEventClick={onEventClick} />
        </>
      )}
    </>
  );
}
