/* ============================================================
 * 🤖 Lokaler DJ (MEGA-500 K11 #252/#256/#257/#262/#265/#266/#270) —
 * bewusst OHNE Cloud-KI: reine, erklärbare Regeln über Daumen + Hörverlauf
 * (Offline-Fallback-Regeln sind hier der Standard, nicht der Notnagel).
 * Reine Funktionen, unit-testbar.
 * ============================================================ */
import type { DB } from "../../../../database/schema";
import { musicState, leseMusic } from "./MusicService";
import type { KlangId } from "./SoundEngine";

/** K11 #266: Daumen setzen — nochmal derselbe Daumen = neutral. */
export function setzeDaumen(ref: string, wert: 1 | -1) {
  return (db: DB) => {
    const m = musicState(db);
    if (!m.daumen) m.daumen = {};
    if (m.daumen[ref] === wert) delete m.daumen[ref];
    else m.daumen[ref] = wert;
  };
}
export function daumenFuer(db: DB, ref: string): 1 | -1 | 0 {
  return leseMusic(db).daumen?.[ref] ?? 0;
}

export interface DjTitel {
  id: string;
  titel: string;
}
export interface DjErgebnis {
  mix: DjTitel[];
  begruendung: string[]; // #265: erklärbare Empfehlung
}

/** Erklärbarer Mix (#256/#257/#262/#270): 👍 zuerst, Vergessenes nach vorn,
 * 👎 fliegt raus, Rest gemischt. `zufall` wird hereingereicht (testbar). */
export function baueDjMix(
  titel: DjTitel[],
  daumen: Record<string, 1 | -1>,
  verlauf: { titel: string; zeit: string }[],
  zufall: () => number = Math.random,
): DjErgebnis {
  const begruendung: string[] = [];
  const runter = titel.filter((t) => daumen[t.id] === -1);
  const pool = titel.filter((t) => daumen[t.id] !== -1);
  if (runter.length) begruendung.push(`${runter.length} Titel mit 👎 ausgelassen`);

  const hoch = pool.filter((t) => daumen[t.id] === 1);
  const rest = pool.filter((t) => daumen[t.id] !== 1);
  if (hoch.length) begruendung.push(`${hoch.length} Lieblings-Titel (👍) zuerst`);

  // #262: „Vergessene Favoriten" — 👍, aber nicht in den letzten 20 Verläufen
  const zuletztGehoert = new Set(verlauf.map((v) => v.titel));
  const vergessen = hoch.filter((t) => !zuletztGehoert.has(t.titel));
  if (vergessen.length) begruendung.push(`davon ${vergessen.length} lange nicht gehört — nach vorn`);

  const mische = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(zufall() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const hochSortiert = [...mische(vergessen), ...mische(hoch.filter((t) => zuletztGehoert.has(t.titel)))];
  const mix = [...hochSortiert, ...mische(rest)];
  if (!begruendung.length) begruendung.push("noch keine Daumen — ganze Bibliothek gemischt (👍/👎 am Player verfeinern den Mix)");
  return { mix, begruendung };
}

/** K11 #252: Klangwelt-Vorschlag je Tageszeit — mit Begründung (#265). */
export function tageszeitVorschlag(stunde: number): { klang: KlangId; grund: string } {
  if (stunde >= 5 && stunde < 10) return { klang: "cafe", grund: "Morgen — Café-Murmeln zum Wachwerden" };
  if (stunde >= 10 && stunde < 17) return { klang: "regen", grund: "Tag — Regen für konzentriertes Arbeiten" };
  if (stunde >= 17 && stunde < 22) return { klang: "kamin", grund: "Abend — Kamin zum Runterfahren" };
  return { klang: "rauschen", grund: "Nacht — Rauschen deckt alles zu" };
}
