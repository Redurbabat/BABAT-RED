import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 📊 Fokus-Statistik (100er-Liste #51 + #55) — Minuten mit Lern-Klang je Tag
 * + Musik-Streak. Reine Bau-Metadaten unter redOs.music (Datenpaket-tabu).
 * Kappe ~180 Tage, selbstheilend. Die EINE tolerante Streak-Logik des Projekts
 * (heute offen → ab gestern zählen) wird hier fürs Musik-Feld gespiegelt.
 * ============================================================ */

const KAPPE = 180;

/** Mutator: +1 Minute für heute (von der SoundEngine 1×/Minute gerufen). */
export function verbucheFokusMinute() {
  return (db: DB) => {
    const r = ros(db);
    if (!r.music) r.music = {};
    if (!r.music.fokusMinuten) r.music.fokusMinuten = {};
    const heute = iso(new Date());
    r.music.fokusMinuten[heute] = (r.music.fokusMinuten[heute] ?? 0) + 1;
    // Kappe: älteste Einträge verwerfen
    const tage = Object.keys(r.music.fokusMinuten).sort();
    while (tage.length > KAPPE) {
      const alt = tage.shift();
      if (alt) delete r.music.fokusMinuten[alt];
    }
  };
}

export function fokusMinutenHeute(db: DB): number {
  return leseRedOs(db).music?.fokusMinuten?.[iso(new Date())] ?? 0;
}

/** #55 Musik-Streak: Tage in Folge mit ≥1 Fokus-Minute (heute offen → ab gestern). */
export function musikStreak(db: DB): number {
  const min = leseRedOs(db).music?.fokusMinuten ?? {};
  let streak = 0;
  const d = new Date();
  if (!min[iso(d)]) d.setDate(d.getDate() - 1); // heute noch offen → tolerant ab gestern
  while (min[iso(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Letzte 7 Tage (für eine Mini-Anzeige): [{datum, minuten}] alt→neu. */
export function fokusWoche(db: DB): { datum: string; minuten: number }[] {
  const min = leseRedOs(db).music?.fokusMinuten ?? {};
  const aus: { datum: string; minuten: number }[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    const key = iso(d);
    aus.push({ datum: key, minuten: min[key] ?? 0 });
    d.setDate(d.getDate() + 1);
  }
  return aus;
}
