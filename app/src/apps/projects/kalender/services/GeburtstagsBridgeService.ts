import type { DB, KalenderEvent } from "../../../../database/schema";

/* ============================================================
 * 🎂 RED Geburtstags-Brücke — leitet aus `db.kontakte[].geb` virtuelle
 * Kalender-Termine für ein bestimmtes Jahr ab. Rein lesend/abgeleitet:
 * es wird NIE in `db.kalender` geschrieben, nichts wird mutiert.
 * Feld gefunden in database/schema.ts: `Kontakt.geb: string` (Formate laut
 * `apps/projects/alltaghelfer/services/AlltagService.ts::parseGeb`:
 * "YYYY-MM-DD", "DD.MM.YYYY", "DD.MM." ohne Jahr, oder grob "MM-DD"/"MM/DD").
 * ============================================================ */

/** Parst `Kontakt.geb` möglichst tolerant (gleiche Formate wie AlltagService.parseGeb). */
function parseGeb(geb: string): { monat: number; tag: number; jahr?: number } | null {
  if (!geb) return null;
  let m = geb.match(/(\d{4})-(\d{2})-(\d{2})/); // YYYY-MM-DD
  if (m) return { monat: +m[2], tag: +m[3], jahr: +m[1] };
  m = geb.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})?/); // DD.MM.YYYY oder DD.MM.
  if (m) return { tag: +m[1], monat: +m[2], ...(m[3] ? { jahr: +m[3] } : {}) };
  m = geb.match(/(\d{1,2})[-/](\d{1,2})/); // MM-DD / MM/DD grob
  if (m) return { monat: +m[1], tag: +m[2] };
  return null;
}

/**
 * Leitet für jeden Kontakt mit gültigem `geb`-Feld einen virtuellen
 * Kalender-Termin für `forYear` ab (Monat/Tag re-verankert, Jahr ignoriert).
 * Rein lesend/pur — schreibt NIE in `db.kalender`, mutiert `db` nicht.
 * Aufrufer kann die Funktion pro Jahr erneut aufrufen, um einen Bereich
 * abzudecken (deshalb hier `recur: "none"` — es wird ja schon 1 Instanz
 * je Jahr erzeugt).
 */
export function birthdaysAsEvents(db: DB, forYear: number): KalenderEvent[] {
  const kontakte = db.kontakte;
  if (!kontakte || !kontakte.length) return [];

  const events: KalenderEvent[] = [];
  for (const k of kontakte) {
    const p = parseGeb(k.geb);
    if (!p) continue;
    const monatStr = String(p.monat).padStart(2, "0");
    const tagStr = String(p.tag).padStart(2, "0");
    const datum = `${forYear}-${monatStr}-${tagStr}`;
    // 500er #305: Alter anzeigen, wenn das Geburtsjahr bekannt ist
    const alter = p.jahr && p.jahr > 1900 && p.jahr <= forYear ? forYear - p.jahr : null;
    events.push({
      id: `geb_${k.id}`,
      title: `🎂 Geburtstag: ${k.name}${alter ? ` (wird ${alter})` : ""}`,
      date: datum,
      endDate: "",
      time: "",
      endTime: "",
      ort: "",
      catId: "",
      recur: "none",
      recurUntil: "",
      note: "",
    });
  }
  return events;
}
