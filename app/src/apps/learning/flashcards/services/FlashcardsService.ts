import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { KartenPaket } from "../data/kartenBibliothek";

export function addFlashcard(front: string, back: string, extras?: { emoji?: string; tags?: string[]; fachId?: string }) {
  return (db: DB) => {
    db.flashcards.push({
      id: uid(), fachId: extras?.fachId ?? "", front, back,
      ...(extras?.emoji ? { emoji: extras.emoji } : {}),
      ...(extras?.tags?.length ? { tags: extras.tags } : {}),
    });
  };
}

/** 500er #189: Anki-TXT-Export einlesen (#-Kopfzeilen, Tab-getrennt, HTML/
 * [sound:]-Reste entfernen) — duplikatsicher über die Vorderseite. */
export function importiereAnkiTxtKarten(text: string, fachId: string) {
  const strip = (s: string) => s
    .replace(/\[sound:[^\]]*\]/g, "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{c\d+::([^}:]+)(::[^}]*)?\}\}/g, "{{$1}}") // Anki-Cloze → RED-Cloze
    .trim();
  const paare = text.split("\n")
    .filter((z) => z.trim() && !z.startsWith("#"))
    .map((z) => z.split("\t"))
    .filter((sp) => sp.length >= 2)
    .map(([f, b]) => ({ front: strip(f), back: strip(b) }))
    .filter((p) => p.front && p.back);
  return {
    anzahl: paare.length,
    mutator: (db: DB) => {
      const fronts = new Set(db.flashcards.map((c) => c.front.trim().toLowerCase()));
      for (const p of paare) {
        if (fronts.has(p.front.trim().toLowerCase())) continue;
        db.flashcards.push({ id: uid(), fachId, front: p.front, back: p.back });
        fronts.add(p.front.trim().toLowerCase());
      }
    },
  };
}

/** 500er #197: Karten-Set als JSON einlesen ({karten:[{front,back,emoji?,tags?}]}),
 * duplikatsicher über die Vorderseite. */
export function importiereKartenJson(text: string, fachId: string) {
  const roh = JSON.parse(text) as { karten?: { front?: string; back?: string; emoji?: string; tags?: string[] }[] };
  const karten = (Array.isArray(roh.karten) ? roh.karten : [])
    .filter((k) => k && typeof k.front === "string" && typeof k.back === "string" && k.front.trim() && k.back.trim())
    .slice(0, 2000);
  return {
    anzahl: karten.length,
    mutator: (db: DB) => {
      const fronts = new Set(db.flashcards.map((c) => c.front.trim().toLowerCase()));
      for (const k of karten) {
        if (fronts.has(k.front!.trim().toLowerCase())) continue;
        db.flashcards.push({
          id: uid(), fachId, front: k.front!, back: k.back!,
          ...(k.emoji ? { emoji: k.emoji } : {}),
          ...(Array.isArray(k.tags) && k.tags.length ? { tags: k.tags.filter((t) => typeof t === "string") } : {}),
        });
        fronts.add(k.front!.trim().toLowerCase());
      }
    },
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
