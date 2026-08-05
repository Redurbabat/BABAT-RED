/* ============================================================
 * 🕐 Stundenplan-Helfer — reine Ableitungen über StundenplanEintrag[]
 * (Tag 0=Mo … 4=Fr, Stunde 1…8). Ohne Speicher/DOM → testbar. Ergänzt den
 * bestehenden SchuleService (der nur add/delete kennt) um Auswertungen.
 * ============================================================ */
import type { StundenplanEintrag } from "../../../../database/schema";

export const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr"];

/** Einträge eines Wochentags, nach Stunde aufsteigend sortiert. */
export function stundenplanFuerTag(eintraege: StundenplanEintrag[], tag: number): StundenplanEintrag[] {
  return eintraege.filter((e) => e.tag === tag).sort((a, b) => a.stunde - b.stunde);
}

/** Wochentag-Index (Mo=0 … Fr=4) für ein Datum; null am Wochenende. */
export function tagIndexHeute(d = new Date()): number | null {
  const i = (d.getDay() + 6) % 7; // Mo=0 … So=6
  return i <= 4 ? i : null;
}

/** Nächste Stunde an einem Tag ab (inkl.) `abStunde`, sonst null. */
export function naechsteStunde(eintraege: StundenplanEintrag[], tag: number, abStunde: number): StundenplanEintrag | null {
  return stundenplanFuerTag(eintraege, tag).find((e) => e.stunde >= abStunde) ?? null;
}

/** Wochenstunden je Fach (Anzahl Lektionen), absteigend. */
export function wochenstundenProFach(eintraege: StundenplanEintrag[]): { name: string; anzahl: number }[] {
  const map = new Map<string, number>();
  for (const e of eintraege) {
    const key = e.name.trim();
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].map(([name, anzahl]) => ({ name, anzahl })).sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name));
}

/** Freistunden eines Tages: unbelegte Stunden ZWISCHEN erster und letzter Lektion. */
export function freieStunden(eintraege: StundenplanEintrag[], tag: number): number[] {
  const tags = stundenplanFuerTag(eintraege, tag);
  if (tags.length < 2) return [];
  const belegt = new Set(tags.map((e) => e.stunde));
  const von = tags[0].stunde, bis = tags[tags.length - 1].stunde;
  const frei: number[] = [];
  for (let s = von + 1; s < bis; s++) if (!belegt.has(s)) frei.push(s);
  return frei;
}

/** Gesamtzahl belegter Lektionen der Woche. */
export function belegteStundenGesamt(eintraege: StundenplanEintrag[]): number {
  return eintraege.length;
}

/** Erste und letzte Stunde eines Tages (für „Schulbeginn/-ende"), sonst null. */
export function tagesRahmen(eintraege: StundenplanEintrag[], tag: number): { erste: number; letzte: number } | null {
  const tags = stundenplanFuerTag(eintraege, tag);
  if (!tags.length) return null;
  return { erste: tags[0].stunde, letzte: tags[tags.length - 1].stunde };
}
