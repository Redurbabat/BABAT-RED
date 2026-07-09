import type { DB } from "../../../../database/schema";
import { addEvent, type NeuesEvent } from "../services/KalenderService";
import { anwenden, type EventVorlage } from "../services/VorlagenService";
import { anwendenRoutine, type Routine } from "../services/RoutineService";
import { wendeVorlageAn, type EventVorlage as EventTemplateVorlage } from "../services/EventTemplateService";
import { pinToggle } from "../services/EventPinService";
import { suggestCategory } from "../services/AutoCategorizeService";

interface Params {
  db: DB;
  form: NeuesEvent;
  setForm: (updater: NeuesEvent | ((f: NeuesEvent) => NeuesEvent)) => void;
  editId: string | null;
  anchor: string;
  leeresEvent: NeuesEvent;
  update: (mutator: (db: DB) => void) => void;
  showToast: (msg: string) => void;
  onFormularSchliessen: () => void;
}

/** Bündelt Formular-bezogene Handler (Vorlagen/Routinen/Pin/Auto-Kategorie), damit KalenderView.tsx schlank bleibt. */
export function useKalenderFormActions(p: Params) {
  function handleApplyTemplate(vorlage: EventVorlage) {
    p.setForm((f) => ({ ...f, ...anwenden(vorlage, f.date, f.time) }));
  }

  function handleApplyEventVorlage(vorlage: EventTemplateVorlage) {
    const { titel, dauerMin, catId } = wendeVorlageAn(vorlage);
    p.setForm((f) => {
      const next = { ...f, title: titel, ...(catId ? { catId } : {}) };
      if (f.time && dauerMin > 0) {
        const [hh, mm] = f.time.split(":").map(Number);
        const gesamtMin = (hh * 60 + mm + dauerMin) % 1440;
        next.endTime = `${String(Math.floor(gesamtMin / 60)).padStart(2, "0")}:${String(gesamtMin % 60).padStart(2, "0")}`;
      }
      return next;
    });
  }

  function handleApplyRoutine(routine: Routine) {
    const schritte = anwendenRoutine(routine, p.form.date || p.anchor);
    p.update((db) => {
      schritte.forEach((schritt) => addEvent({ ...p.leeresEvent, ...schritt })(db));
    });
    p.onFormularSchliessen();
    p.showToast(`${routine.label}: ${schritte.length} Termine angelegt!`);
  }

  function handleTogglePin() {
    if (!p.editId) return;
    p.update(pinToggle(p.editId));
  }

  function handleFormChange(next: NeuesEvent) {
    if (!p.editId && next.title !== p.form.title && p.form.catId === "k1") {
      const vorschlag = suggestCategory(next.title, p.db.kategorien);
      if (vorschlag) {
        p.setForm({ ...next, catId: vorschlag });
        return;
      }
    }
    p.setForm(next);
  }

  return { handleApplyTemplate, handleApplyEventVorlage, handleApplyRoutine, handleTogglePin, handleFormChange };
}
