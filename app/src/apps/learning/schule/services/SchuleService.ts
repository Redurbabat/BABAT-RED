import type { DB, Fach, NoteEintrag } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";

export function addSemester(name: string, klasse: string) {
  return (db: DB) => {
    db.semester.push({ id: uid(), name, klasse });
  };
}

export function deleteSemester(id: string) {
  return (db: DB) => {
    db.semester = db.semester.filter((s) => s.id !== id);
  };
}

export function addFach(name: string, color: string, semesterId: string, icon?: string) {
  return (db: DB) => {
    db.faecher.push({
      id: uid(),
      name,
      color,
      semesterId,
      noten: [],
      summary: "",
      wunschnote: "",
      zeugnisziel: "",
      zeugnisAnzahl: 3,
      ...(icon ? { icon } : {}),
    });
  };
}

export function deleteFach(id: string) {
  return (db: DB) => {
    db.faecher = db.faecher.filter((f) => f.id !== id);
  };
}

export function saveSummary(fachId: string, summary: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (f) f.summary = summary;
  };
}

export function updateWunsch(fachId: string, wunschnote: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (f) f.wunschnote = wunschnote;
  };
}

export function updateZeugnis(fachId: string, zeugnisziel: string, zeugnisAnzahl: number) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (f) {
      f.zeugnisziel = zeugnisziel;
      f.zeugnisAnzahl = zeugnisAnzahl;
    }
  };
}

export function addNote(fachId: string, wert: number, gewichtung: number, titel: string, datum: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (!f) return;
    f.noten.push({ id: uid(), wert, gewichtung, titel, datum });
  };
}

export function deleteNote(fachId: string, noteId: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (!f) return;
    f.noten = f.noten.filter((n) => n.id !== noteId);
  };
}

/** 500er #167: Fach archivieren statt löschen — Noten bleiben erhalten. */
export function toggleFachArchiv(id: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === id);
    if (f) f.archiviert = !f.archiviert;
  };
}

/** 500er #170: Fach-Emoji setzen. */
export function setFachIcon(id: string, icon: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === id);
    if (f) f.icon = icon || undefined;
  };
}

/** 500er #159: Absenz (verpasste Lektion) erfassen/entfernen. */
export function addAbsenz(fachId: string, datum: string, grund: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (!f) return;
    if (!Array.isArray(f.absenzen)) f.absenzen = [];
    f.absenzen.push({ id: uid(), datum, grund: grund.trim() || undefined });
  };
}
export function deleteAbsenz(fachId: string, absenzId: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (f?.absenzen) f.absenzen = f.absenzen.filter((a) => a.id !== absenzId);
  };
}

export function fachSchnitt(f: { noten: NoteEintrag[] }): number {
  let sw = 0;
  let w = 0;
  for (const n of f.noten) {
    if (n.dispensiert) continue;
    sw += n.wert * n.gewichtung;
    w += n.gewichtung;
  }
  return w ? sw / w : 0;
}

export function neededGrade(f: Fach, wunsch: number, nextWeight: number): number | null {
  const sw = f.noten.filter((n) => !n.dispensiert).reduce((s, n) => s + n.wert * n.gewichtung, 0);
  const w = f.noten.filter((n) => !n.dispensiert).reduce((s, n) => s + n.gewichtung, 0);
  if (!nextWeight) return null;
  return (wunsch * (w + nextWeight) - sw) / nextWeight;
}

export function wunschText(f: Fach, wunsch: number, nextWeight: number): string {
  const n = neededGrade(f, wunsch, nextWeight);
  if (n === null) return "";
  if (n > 6) return `Ziel mit dieser Gewichtung nicht mehr erreichbar.`;
  if (n < 1) return `Ziel ist bereits erreicht.`;
  return `Du brauchst eine ${n.toFixed(2)} in der nächsten Prüfung.`;
}

export function zeugnisText(f: Fach): string {
  const aktuell = fachSchnitt(f);
  const ziel = parseFloat(f.zeugnisziel);
  if (!ziel || !f.zeugnisAnzahl) return "";
  const w = f.noten.filter((n) => !n.dispensiert).reduce((s, n) => s + n.gewichtung, 0);
  const sw = f.noten.filter((n) => !n.dispensiert).reduce((s, n) => s + n.wert * n.gewichtung, 0);
  const needed = (ziel * (w + f.zeugnisAnzahl) - sw) / f.zeugnisAnzahl;
  if (needed > 6) return `Ziel ${ziel} mit ${f.zeugnisAnzahl} weiteren Noten nicht mehr erreichbar (aktuell ${aktuell.toFixed(2)}).`;
  if (needed < 1) return `Ziel ${ziel} ist bereits erreicht (aktuell ${aktuell.toFixed(2)}).`;
  return `Du brauchst im Schnitt eine ${needed.toFixed(2)} in den nächsten ${f.zeugnisAnzahl} Noten.`;
}

export function gradeColor(g: number): string {
  if (g < 2) return "#ef4444";
  if (g < 3) return "#ec4899";
  if (g < 4) return "#a855f7";
  if (g < 5) return "#6366f1";
  if (g < 6) return "#3b82f6";
  return "#1d4ed8";
}

export function addStundenplanEintrag(tag: number, stunde: number, name: string, raum: string, lehrer: string, color: string) {
  return (db: DB) => {
    db.stundenplan = db.stundenplan.filter((s) => !(s.tag === tag && s.stunde === stunde));
    db.stundenplan.push({ id: uid(), tag, stunde, name, raum, lehrer, color });
  };
}

export function deleteStundenplanEintrag(tag: number, stunde: number) {
  return (db: DB) => {
    db.stundenplan = db.stundenplan.filter((s) => !(s.tag === tag && s.stunde === stunde));
  };
}

export function addHausaufgabe(titel: string, fachId: string, faellig: string) {
  return (db: DB) => {
    db.hausaufgaben.push({ id: uid(), titel, fachId, faellig, done: false });
  };
}

export function toggleHausaufgabe(id: string) {
  return (db: DB) => {
    const h = db.hausaufgaben.find((x) => x.id === id);
    if (h) h.done = !h.done;
  };
}

export function deleteHausaufgabe(id: string) {
  return (db: DB) => {
    db.hausaufgaben = db.hausaufgaben.filter((h) => h.id !== id);
  };
}

export function addTodo(text: string, prio: "hoch" | "mittel" | "niedrig") {
  return (db: DB) => {
    db.todos.push({ id: uid(), text, done: false, prio });
    emit("aufgabe.neu", text);
  };
}

export function cyclePrio(id: string) {
  return (db: DB) => {
    const t = db.todos.find((x) => x.id === id);
    if (!t) return;
    const order: Array<"hoch" | "mittel" | "niedrig"> = ["niedrig", "mittel", "hoch"];
    t.prio = order[(order.indexOf(t.prio) + 1) % order.length];
  };
}

export function toggleTodo(id: string) {
  return (db: DB) => {
    const t = db.todos.find((x) => x.id === id);
    if (t) t.done = !t.done;
  };
}

export function deleteTodo(id: string) {
  return (db: DB) => {
    db.todos = db.todos.filter((t) => t.id !== id);
  };
}

export function addPruefung(fachId: string, titel: string, date: string, gew: number) {
  return (db: DB) => {
    db.pruefungen.push({ id: uid(), fachId, titel, date, gew });
  };
}

export function deletePruefung(id: string) {
  return (db: DB) => {
    db.pruefungen = db.pruefungen.filter((p) => p.id !== id);
  };
}
