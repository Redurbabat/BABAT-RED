import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export interface NeuesZiel {
  txt: string;
  kat: string;
  frist: string;
  pct: number;
  milestonesText: string;
  warum?: string; // 500er #357
}

export function addZiel(input: NeuesZiel) {
  return (db: DB) => {
    const milestones = input.milestonesText
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((txt) => ({ txt, done: false }));
    db.ziele.push({
      id: uid(),
      txt: input.txt,
      kat: input.kat,
      frist: input.frist || null,
      pct: input.pct || 0,
      milestones,
      done: false,
      date: iso(new Date()),
      ...(input.warum?.trim() ? { warum: input.warum.trim() } : {}),
    });
  };
}

export function deleteZiel(id: string) {
  return (db: DB) => {
    db.ziele = db.ziele.filter((x) => x.id !== id);
  };
}

export function markZielDone(id: string) {
  return (db: DB) => {
    const z = db.ziele.find((x) => x.id === id);
    if (z) {
      z.done = true;
      z.pct = 100;
    }
  };
}

export function updateZielPct(id: string, pct: number) {
  return (db: DB) => {
    const z = db.ziele.find((x) => x.id === id);
    if (z) {
      z.pct = pct;
      if (z.pct >= 100) z.done = true;
    }
  };
}

export function toggleMilestone(zielId: string, idx: number) {
  return (db: DB) => {
    const z = db.ziele.find((x) => x.id === zielId);
    if (!z || !z.milestones[idx]) return;
    z.milestones[idx].done = !z.milestones[idx].done;
    // 500er #356: Erreicht-Datum stempeln (für Wochenfilm), beim Zurücknehmen löschen
    if (z.milestones[idx].done) z.milestones[idx].doneAm = iso(new Date());
    else delete z.milestones[idx].doneAm;
    z.pct = Math.round((z.milestones.filter((m) => m.done).length / z.milestones.length) * 100);
  };
}

/** Ziel archivieren mit Abschluss-Notiz/Learnings (500er #375) — nichts wird
 * gelöscht, das Ziel wandert nur in den Archiv-Bereich. */
export function archiviereZiel(id: string, learnings: string) {
  return (db: DB) => {
    const z = db.ziele.find((x) => x.id === id);
    if (!z) return;
    z.archiviert = true;
    if (learnings.trim()) z.learnings = learnings.trim();
  };
}

export function reaktiviereZiel(id: string) {
  return (db: DB) => {
    const z = db.ziele.find((x) => x.id === id);
    if (z) z.archiviert = false;
  };
}
