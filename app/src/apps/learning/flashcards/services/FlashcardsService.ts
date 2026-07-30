import type { DB, Flashcard } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { KartenPaket } from "../data/kartenBibliothek";
import { ankiFeld, istAnkiTxt } from "../../lexisstats/services/LexisCsvService";

export function addFlashcard(front: string, back: string, emoji = "", tags: string[] = []) {
  return (db: DB) => {
    db.flashcards.push({
      id: uid(), fachId: "", front, back,
      ...(emoji ? { emoji } : {}),
      ...(tags.length ? { tags: tags.map((t) => t.trim().toLowerCase()).filter(Boolean) } : {}),
    });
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

/** 500er #177: Bild-Emoji als Gedächtnisanker setzen/entfernen. */
export function setzeKartenEmoji(id: string, emoji: string) {
  return (db: DB) => {
    const k = db.flashcards.find((c) => c.id === id);
    if (k) k.emoji = emoji;
  };
}

/** 500er #193: freie Tags (quer zu Fächern) setzen — dedupliziert, kleingeschrieben. */
export function setzeKartenTags(id: string, tags: string[]) {
  return (db: DB) => {
    const k = db.flashcards.find((c) => c.id === id);
    if (k) k.tags = [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))];
  };
}

/** 500er #192: gemeistert = FSRS-Stabilität ODER SM-2-Intervall ≥ 60 Tage. */
export const GEMEISTERT_TAGE = 60;
export function istGemeistert(k: Flashcard): boolean {
  return (k.fsrsS ?? 0) >= GEMEISTERT_TAGE || (k.srsIntervall ?? 0) >= GEMEISTERT_TAGE;
}

/* ---------- 📋 Abgeleitete Reife-/Fälligkeits-Felder (Tabellen-Ansicht) ----------
 * REIN LESEND aus den vorhandenen SR-Feldern (SM-2 + FSRS). Die SR-Engines
 * bleiben unverändert — hier werden ihre Felder nur interpretiert. */

/** Reife in Tagen — Maximum aus FSRS-Stabilität und SM-2-Intervall. */
export function reifeTage(k: Flashcard): number {
  return Math.max(k.fsrsS ?? 0, k.srsIntervall ?? 0);
}

/** Nächste Fälligkeit als ISO-Datum (die frühere aus SM-2/FSRS), "" wenn nie geplant. */
export function kartenFaellig(k: Flashcard): string {
  const termine = [k.srsFaellig, k.fsrsFaellig].filter((d): d is string => !!d);
  if (!termine.length) return "";
  return termine.reduce((a, b) => (a < b ? a : b));
}

/** Wurde die Karte je wiederholt? (irgendein SR-Feld gesetzt) */
export function jeGelernt(k: Flashcard): boolean {
  return !!(k.srsFaellig || k.fsrsFaellig || k.srsWdh || k.fsrsWdh || k.srsIntervall || k.fsrsS);
}

export type KartenReifeStatus = "neu" | "lernen" | "reif" | "gemeistert";
/** Reife-Kategorie rein aus den SR-Feldern (neu → lernen → reif → gemeistert).
 * „reif" ab 21 Tagen (Anki-Konvention), „gemeistert" ab GEMEISTERT_TAGE. */
export function kartenStatus(k: Flashcard): KartenReifeStatus {
  if (istGemeistert(k)) return "gemeistert";
  if (!jeGelernt(k)) return "neu";
  return reifeTage(k) >= 21 ? "reif" : "lernen";
}

/** Anzeige-Meta je Reife-Status (Label + Palette-Farbe): EINE Quelle für
 * Tabelle/Galerie/Board — Gold-Graphit (Stahl · Gold · Brass · Grün),
 * kein Neon. Rein Darstellung, keine Logik. */
export const KARTEN_STATUS_META: Record<KartenReifeStatus, { label: string; farbe: string }> = {
  neu: { label: "Neu", farbe: "#8fa5ae" },
  lernen: { label: "Am Lernen", farbe: "#e0404d" },
  reif: { label: "Reif", farbe: "#8f2d38" },
  gemeistert: { label: "Gemeistert", farbe: "#3fb950" },
};

/* ---------- 🃏 Anki-TXT-Import (500er #189) ----------
 * Gleicher Weg wie der Lexis-Import (LX-075): Anki → Exportieren →
 * „Notizen im Klartext (.txt)". Duplikatsicher über die Vorderseite. */
export { istAnkiTxt };
export function importiereAnkiKarten(text: string, fachId: string): { mutator: (db: DB) => void; gelesen: number } {
  const zeilen = text.split(/\r?\n/)
    .filter((z) => z.trim() && !z.startsWith("#"))
    .map((z) => z.split("\t").map(ankiFeld))
    .filter((f) => f[0] && f[1])
    .slice(0, 500);
  if (!zeilen.length) throw new Error("Keine Anki-Zeilen gefunden (erwartet: Tab-getrennt, Feld 1 = Frage, Feld 2 = Antwort)");
  const mutator = (db: DB) => {
    const fronts = new Set(db.flashcards.map((c) => c.front.trim().toLowerCase()));
    for (const f of zeilen) {
      if (fronts.has(f[0].trim().toLowerCase())) continue;
      db.flashcards.push({ id: uid(), fachId, front: f[0], back: f[1] });
      fronts.add(f[0].trim().toLowerCase());
    }
  };
  return { mutator, gelesen: zeilen.length };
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
