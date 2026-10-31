import type { DB, Flashcard } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { ersteGrapheme } from "../../../../utils/text";

export type KartenEntwurf = Pick<Flashcard, "front" | "back" | "emoji" | "tags">;
export const KARTEN_JSON_MAX_BYTES = 2 * 1024 * 1024;
const normal = (text: string) => text.trim().normalize("NFC").toLocaleLowerCase("de-CH");

export function leseKartenJson(text: string): { karten: KartenEntwurf[]; ungueltig: number } {
  if (text.length > KARTEN_JSON_MAX_BYTES) throw new Error("Die JSON-Datei darf höchstens 2 MiB gross sein.");
  let input: unknown;
  try { input = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { throw new Error("Die Datei enthält kein gültiges JSON."); }
  if (!input || typeof input !== "object" || Array.isArray(input) || !Array.isArray((input as Record<string, unknown>).karten)) throw new Error('Erwartet wird ein Objekt mit "karten": [{"front":"Frage","back":"Antwort"}].');
  const rows = (input as { karten: unknown[] }).karten;
  if (rows.length > 2000) throw new Error("Höchstens 2000 Karten pro Import; bitte die Datei aufteilen.");
  const karten: KartenEntwurf[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)) continue;
    const value = row as Record<string, unknown>;
    if (typeof value.front !== "string" || typeof value.back !== "string" || !value.front.trim() || !value.back.trim()) continue;
    const card: KartenEntwurf = { front: value.front, back: value.back };
    if (typeof value.emoji === "string" && value.emoji.trim()) {
      card.emoji = ersteGrapheme(value.emoji.trim(), 2);
    }
    if (Array.isArray(value.tags)) card.tags = [...new Set(value.tags.filter((tag): tag is string => typeof tag === "string").map(tag => tag.trim()).filter(Boolean))];
    karten.push(card);
  }
  return { karten, ungueltig: rows.length - karten.length };
}

export function kartenJsonVorschau(db: DB, karten: KartenEntwurf[]) {
  const vorhanden = new Map(db.flashcards.map(card => [normal(card.front), card.back]));
  let neu = 0, uebersprungen = 0, abweichend = 0;
  for (const card of karten) {
    const key = normal(card.front);
    if (vorhanden.has(key)) { uebersprungen++; if (vorhanden.get(key) !== card.back) abweichend++; }
    else { neu++; vorhanden.set(key, card.back); }
  }
  return { neu, uebersprungen, abweichend };
}

/** Legacy JSON shape, additive only. Recheck against the latest DB on apply. */
export function importiereKartenJson(text: string, fachId: string) {
  const gelesen = leseKartenJson(text);
  const ergebnis = { neu: 0, uebersprungen: 0, abweichend: 0 };
  return { anzahl: gelesen.karten.length, ungueltig: gelesen.ungueltig, ergebnis,
    mutator: (db: DB) => {
      if (fachId && !db.faecher.some(fach => fach.id === fachId)) throw new Error("Das gewählte Fach ist nicht mehr vorhanden.");
      Object.assign(ergebnis, kartenJsonVorschau(db, gelesen.karten));
      const fronts = new Set(db.flashcards.map(card => normal(card.front)));
      for (const card of gelesen.karten) {
        const key = normal(card.front);
        if (fronts.has(key)) continue;
        db.flashcards.push({ ...structuredClone(card), id: uid(), fachId });
        fronts.add(key);
      }
    },
  };
}
