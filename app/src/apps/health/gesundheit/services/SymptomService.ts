import type { DB, SymptomEintrag } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🤒 Symptom-Tagebuch (500er #281) — Chips pro Tag, Wochen-Muster
 * rein abgeleitet. Beobachtungshilfe, KEINE Diagnose.
 * ============================================================ */

export const SYMPTOM_CHIPS = ["Kopfweh", "Müde", "Rücken", "Bauch", "Schwindel", "Verspannt", "Gestresst", "Erkältet"];

export function symptome(db: DB): SymptomEintrag[] {
  return db.gesundheit.symptome || [];
}

export function symptomeHeute(db: DB, heute = iso(new Date())): string[] {
  return symptome(db).find((s) => s.date === heute)?.tags || [];
}

/** Chip für heute an-/abwählen (Upsert, 1 Eintrag pro Tag). */
export function toggleSymptom(tag: string, heute = iso(new Date())) {
  return (db: DB) => {
    if (!db.gesundheit.symptome) db.gesundheit.symptome = [];
    let e = db.gesundheit.symptome.find((s) => s.date === heute);
    if (!e) {
      e = { date: heute, tags: [] };
      db.gesundheit.symptome.push(e);
    }
    if (e.tags.includes(tag)) e.tags = e.tags.filter((t) => t !== tag);
    else e.tags.push(tag);
  };
}

export interface SymptomMuster {
  tag: string;
  anzahl: number; // Tage mit diesem Symptom in den letzten 28 Tagen
}

/** Häufigste Symptome der letzten 28 Tage — das Wochen-/Monats-Muster. */
export function symptomMuster(db: DB, tage = 28, heute = new Date()): SymptomMuster[] {
  const von = iso(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - tage + 1));
  const zaehler = new Map<string, number>();
  for (const s of symptome(db)) {
    if (s.date < von) continue;
    for (const t of s.tags) zaehler.set(t, (zaehler.get(t) || 0) + 1);
  }
  return [...zaehler.entries()]
    .map(([tag, anzahl]) => ({ tag, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl);
}
