/* ============================================================
 * 🩺 Deck-Analyse — Gesundheits-Kennzahlen über einem Kartenstapel.
 * „Leeches" (oft geübt, aber Stabilität bleibt niedrig) + Tag-Abdeckung.
 * Reine Ableitung über der bestehenden SR-Schicht (effektiveStabilitaet),
 * kein neuer Speicher, kein Duplikat.
 * ============================================================ */
import type { Flashcard } from "../../../../database/schema";
import { effektiveStabilitaet } from "../../recall/services/FsrsService";

export interface LeechKarte { karte: Flashcard; wiederholungen: number; stabilitaet: number }

/** Anzahl erfolgreicher Wiederholungen (FSRS oder SM-2, das Maximum). */
export function wiederholungen(k: Flashcard): number {
  return Math.max(k.fsrsWdh ?? 0, k.srsWdh ?? 0);
}

/** „Leeches": mindestens `minWdh` Wiederholungen, aber Stabilität unter
 * `maxStabilitaet` Tagen — Karten, die sich hartnäckig nicht festigen.
 * Dringlichste (niedrigste Stabilität) zuerst. */
export function leechKarten(karten: Flashcard[], minWdh = 4, maxStabilitaet = 7): LeechKarte[] {
  return karten
    .filter((k) => {
      const s = effektiveStabilitaet(k);
      return wiederholungen(k) >= minWdh && s > 0 && s < maxStabilitaet;
    })
    .map((karte) => ({ karte, wiederholungen: wiederholungen(karte), stabilitaet: effektiveStabilitaet(karte) }))
    .sort((a, b) => a.stabilitaet - b.stabilitaet);
}

/** Tag-Abdeckung: Karten je Tag (absteigend) + Anzahl ohne Tag. */
export function tagAbdeckung(karten: Flashcard[]): { tags: { tag: string; anzahl: number }[]; ohneTag: number } {
  const map = new Map<string, number>();
  let ohneTag = 0;
  for (const k of karten) {
    const t = k.tags ?? [];
    if (!t.length) { ohneTag++; continue; }
    for (const tag of t) map.set(tag, (map.get(tag) ?? 0) + 1);
  }
  return {
    tags: [...map.entries()].map(([tag, anzahl]) => ({ tag, anzahl })).sort((a, b) => b.anzahl - a.anzahl || a.tag.localeCompare(b.tag)),
    ohneTag,
  };
}

/** Kompakte Deck-Kennzahlen für einen Gesundheits-Blick. */
export function deckKennzahlen(karten: Flashcard[]): {
  gesamt: number; mitTags: number; ohneTags: number; ohneFach: number; leeches: number;
} {
  const gesamt = karten.length;
  const mitTags = karten.filter((k) => (k.tags?.length ?? 0) > 0).length;
  const ohneFach = karten.filter((k) => !k.fachId).length;
  return { gesamt, mitTags, ohneTags: gesamt - mitTags, ohneFach, leeches: leechKarten(karten).length };
}
