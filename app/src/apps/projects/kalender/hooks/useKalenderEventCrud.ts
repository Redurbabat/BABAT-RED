import type { DB, KalenderEvent } from "../../../../database/schema";
import { addEvent, deleteEvent, updateEvent, duplicateEvent, type NeuesEvent } from "../services/KalenderService";
import { vermerkeGeoeffnet } from "../services/RecentEventsService";
import { fuegeMeilensteinHinzu } from "../services/CustomMilestoneService";

const SYNTH_PREFIXES = ["geb_", "ziel_", "erin_"];
function istVerbunden(id: string): boolean {
  return SYNTH_PREFIXES.some((p) => id.startsWith(p));
}

interface Params {
  db: DB;
  anchor: string;
  editId: string | null;
  form: NeuesEvent;
  leeresEvent: NeuesEvent;
  setEditId: (id: string | null) => void;
  setForm: (f: NeuesEvent) => void;
  setShowForm: (v: boolean) => void;
  update: (mutator: (db: DB) => void) => void;
  showToast: (msg: string) => void;
}

/** Bündelt die Anlegen/Bearbeiten/Löschen/Duplizieren-Handler für ein Kalender-Event. */
export function useKalenderEventCrud(p: Params) {
  function openNew(date?: string, time?: string) {
    p.setEditId(null);
    p.setForm({ ...p.leeresEvent, date: date || p.anchor, time: time || "" });
    p.setShowForm(true);
  }

  function openEditGuarded(e: KalenderEvent) {
    if (istVerbunden(e.id)) {
      p.showToast("Verbundener Termin – bearbeite das Original im jeweiligen Bereich.");
      return;
    }
    p.setEditId(e.id);
    p.update(vermerkeGeoeffnet(e.id));
    p.setForm({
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
      farbe: e.farbe,
    });
    p.setShowForm(true);
  }

  function handleSave() {
    if (!p.form.title) {
      p.showToast("Bitte einen Titel eingeben.");
      return;
    }
    if (p.editId) p.update(updateEvent(p.editId, p.form));
    else p.update(addEvent(p.form));
    p.setShowForm(false);
    p.setEditId(null);
    p.setForm(p.leeresEvent);
    p.showToast(p.editId ? "Eintrag aktualisiert!" : "Eintrag gespeichert!");
  }

  function handleDelete(id: string) {
    if (!window.confirm("Eintrag löschen?")) return;
    p.update(deleteEvent(id));
    if (p.editId === id) {
      p.setEditId(null);
      p.setShowForm(false);
      p.setForm(p.leeresEvent);
    }
  }

  function handleDuplicate() {
    if (!p.editId) return;
    p.update(duplicateEvent(p.editId));
    p.setShowForm(false);
    p.setEditId(null);
    p.setForm(p.leeresEvent);
    p.showToast("Eintrag dupliziert!");
  }

  function handleQuickAdd(title: string, dateIso: string) {
    p.update(addEvent({ ...p.leeresEvent, title, date: dateIso }));
    p.showToast(`Schnelltermin „${title}" am ${dateIso} gespeichert!`);
  }

  function handleVoiceErgebnis(ergebnis: { titel: string; datum: string | null }, heute: string) {
    if (!ergebnis.titel) {
      p.showToast("Kein Titel erkannt.");
      return;
    }
    handleQuickAdd(ergebnis.titel, ergebnis.datum || heute);
  }

  function handleAddMeilenstein(name: string, datum: string) {
    p.update(fuegeMeilensteinHinzu(name, datum, crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)));
  }

  return { openNew, openEditGuarded, handleSave, handleDelete, handleDuplicate, handleQuickAdd, handleVoiceErgebnis, handleAddMeilenstein };
}
