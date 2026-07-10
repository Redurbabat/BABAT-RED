import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { KartenPaket } from "../data/kartenBibliothek";

export function addFlashcard(front: string, back: string) {
  return (db: DB) => {
    db.flashcards.push({ id: uid(), fachId: "", front, back });
  };
}

export function deleteFlashcard(id: string) {
  return (db: DB) => {
    db.flashcards = db.flashcards.filter((c) => c.id !== id);
  };
}

/** ⇄ Vorder- und Rückseite tauschen (500er #176) — SRS-Felder bleiben. */
export function tauscheFlashcard(id: string) {
  return (db: DB) => {
    const k = db.flashcards.find((c) => c.id === id);
    if (!k) return;
    const front = k.front;
    k.front = k.back;
    k.back = front;
  };
}

/** Duplikat-Check für die Anlage (500er #180): gleiche Vorderseite (normalisiert). */
export function istKartenDuplikat(db: DB, front: string): boolean {
  const norm = front.trim().toLowerCase();
  return !!norm && db.flashcards.some((c) => c.front.trim().toLowerCase() === norm);
}

/* ---------- 📚 Karten-Bibliothek importieren ----------
 * Additiv & duplikatsicher: legt (falls nötig) das Fach an und fügt
 * nur Karten hinzu, deren Vorderseite im Fach noch nicht existiert.
 * Löscht oder überschreibt NIE bestehende Nutzerkarten. */

function findeOderErzeugeFach(db: DB, paket: KartenPaket): string {
  const vorhanden = db.faecher.find(
    (f) => f.name.trim().toLowerCase() === paket.fach.trim().toLowerCase(),
  );
  if (vorhanden) return vorhanden.id;
  // Semester sicherstellen (Bibliotheks-Fächer brauchen einen Anker)
  let semesterId = db.semester[0]?.id;
  if (!semesterId) {
    semesterId = uid();
    db.semester.push({ id: semesterId, name: "Aktuelles Semester", klasse: "" });
  }
  const fachId = uid();
  db.faecher.push({
    id: fachId, name: paket.fach, color: paket.farbe, semesterId,
    noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0,
  });
  return fachId;
}

/** Wie viele Karten des Pakets sind (im passenden Fach) schon vorhanden? */
export function zaehlePaketStatus(db: DB, paket: KartenPaket): { vorhanden: number; neu: number } {
  const fach = db.faecher.find(
    (f) => f.name.trim().toLowerCase() === paket.fach.trim().toLowerCase(),
  );
  if (!fach) return { vorhanden: 0, neu: paket.karten.length };
  const fronts = new Set(
    db.flashcards.filter((c) => c.fachId === fach.id).map((c) => c.front.trim().toLowerCase()),
  );
  const vorhanden = paket.karten.filter((k) => fronts.has(k.f.trim().toLowerCase())).length;
  return { vorhanden, neu: paket.karten.length - vorhanden };
}

/** Importiert ein Bibliothekspaket (nur fehlende Karten). */
export function importiereKartenPaket(paket: KartenPaket) {
  return (db: DB) => {
    const fachId = findeOderErzeugeFach(db, paket);
    const fronts = new Set(
      db.flashcards.filter((c) => c.fachId === fachId).map((c) => c.front.trim().toLowerCase()),
    );
    for (const k of paket.karten) {
      if (fronts.has(k.f.trim().toLowerCase())) continue;
      db.flashcards.push({ id: uid(), fachId, front: k.f, back: k.b });
      fronts.add(k.f.trim().toLowerCase());
    }
  };
}
