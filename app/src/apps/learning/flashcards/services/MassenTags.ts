/* ============================================================
 * 🏷 Massen-Tag-Verwaltung — reine Transform-Funktionen, die die
 * Mutator-Aufrufe für ein GANZES Karten-Set vorbereiten.
 *
 * Ergänzt `setzeKartenTags` (Einzelkarte): Tag zu vielen Karten
 * hinzufügen/entfernen und einen Tag über eine Karten-Menge umbenennen.
 * Normalisierung 1:1 wie `setzeKartenTags`/`addFlashcard`
 * (trim + lowercase + dedupliziert), damit kein zweiter Tag-Standard
 * entsteht. Die SR-Engines (sm2/fsrs) bleiben unangetastet.
 * ============================================================ */
import type { DB, Flashcard } from "../../../../database/schema";

/** Ein einzelner Tag: getrimmt + kleingeschrieben. */
export function normalisiereTag(tag: string): string {
  return tag.trim().toLowerCase();
}

/** Tag-Liste normalisieren + deduplizieren (identisch zu setzeKartenTags). */
function normalisiereListe(tags: string[]): string[] {
  return [...new Set(tags.map(normalisiereTag).filter(Boolean))];
}

/** Element-weise Gleichheit zweier Tag-Listen (Reihenfolge zählt). */
function gleich(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((t, i) => t === b[i]);
}

/** Fügt einen Tag zu einer Tag-Liste hinzu. Leerer oder schon vorhandener
 * Tag lässt die (normalisierte) Liste unverändert. */
export function tagHinzufuegen(vorhandene: string[], tag: string): string[] {
  const norm = normalisiereTag(tag);
  const basis = normalisiereListe(vorhandene);
  if (!norm || basis.includes(norm)) return basis;
  return [...basis, norm];
}

/** Entfernt einen Tag aus einer Tag-Liste (normalisierter Vergleich). */
export function tagEntfernen(vorhandene: string[], tag: string): string[] {
  const norm = normalisiereTag(tag);
  const basis = normalisiereListe(vorhandene);
  if (!norm) return basis;
  return basis.filter((t) => t !== norm);
}

/** Benennt `alt` in `neu` um. Ist `alt` nicht vorhanden, bleibt die Liste
 * unverändert; ist `neu` leer, wird `alt` entfernt. Kollisionen (die Karte
 * trägt `neu` bereits) werden dedupliziert. */
export function tagUmbenennen(vorhandene: string[], alt: string, neu: string): string[] {
  const a = normalisiereTag(alt);
  const n = normalisiereTag(neu);
  const basis = normalisiereListe(vorhandene);
  if (!a || !basis.includes(a)) return basis;
  const ersetzt = basis.map((t) => (t === a ? n : t)).filter(Boolean);
  return [...new Set(ersetzt)];
}

/** Eine vorbereitete Tag-Änderung für genau eine Karte. */
export interface TagAenderung {
  id: string;
  tags: string[];
}

/** Plant „Tag hinzufügen"/„Tag entfernen" über eine Karten-Menge und liefert
 * NUR die Karten, deren Tags sich tatsächlich ändern (für Vorschau-Zähler +
 * minimalen DB-Schreibvorgang). */
export function planeMassenTag(
  karten: Flashcard[],
  aktion: "hinzufuegen" | "entfernen",
  tag: string,
): TagAenderung[] {
  const norm = normalisiereTag(tag);
  if (!norm) return [];
  const aenderungen: TagAenderung[] = [];
  for (const k of karten) {
    const alt = k.tags ?? [];
    const neu = aktion === "hinzufuegen" ? tagHinzufuegen(alt, norm) : tagEntfernen(alt, norm);
    if (!gleich(alt, neu)) aenderungen.push({ id: k.id, tags: neu });
  }
  return aenderungen;
}

/** Plant das Umbenennen eines Tags über eine Karten-Menge (nur betroffene). */
export function planeTagUmbenennen(karten: Flashcard[], alt: string, neu: string): TagAenderung[] {
  const a = normalisiereTag(alt);
  if (!a) return [];
  const aenderungen: TagAenderung[] = [];
  for (const k of karten) {
    const vorher = k.tags ?? [];
    const nachher = tagUmbenennen(vorher, a, neu);
    if (!gleich(vorher, nachher)) aenderungen.push({ id: k.id, tags: nachher });
  }
  return aenderungen;
}

/** Wendet vorbereitete Tag-Änderungen an (in place, wie setzeKartenTags).
 * Karten ohne Eintrag im Plan bleiben unberührt. */
export function wendeTagAenderungenAn(aenderungen: TagAenderung[]) {
  return (db: DB) => {
    if (!aenderungen.length) return;
    const map = new Map(aenderungen.map((a) => [a.id, a.tags]));
    for (const k of db.flashcards) {
      const neu = map.get(k.id);
      if (neu) k.tags = [...neu];
    }
  };
}
