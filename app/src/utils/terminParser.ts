import { iso } from "./date";

/* ============================================================
 * 📅 Termin-Parser für die Schnellerfassung (500er #13).
 * Versteht deutsche Kurzformen — bewusst konservativ (lieber
 * nachfragen als falsch anlegen):
 *   „morgen 14:00 Zahnarzt" · „heute 9:30 Anruf" · „montag Prüfung"
 *   „15.7. 08:00 TÜV" · „24.12.2026 Weihnachten"
 * Nackte Zahlen gelten NUR mit „:" oder „Uhr" als Uhrzeit
 * („morgen 3 Bier holen" → Titel „3 Bier holen").
 * ============================================================ */

export interface GeparsterTermin {
  titel: string;
  date: string; // YYYY-MM-DD (lokale Tagesgrenze)
  time: string; // "HH:MM" oder ""
}

const WOCHENTAGE: Record<string, number> = {
  sonntag: 0, montag: 1, dienstag: 2, mittwoch: 3, donnerstag: 4, freitag: 5, samstag: 6,
};

export function parseTerminText(roh: string, jetzt = new Date()): GeparsterTermin | null {
  let text = roh.trim();
  if (!text) return null;

  const inTagen = (n: number) => {
    const d = new Date(jetzt);
    d.setDate(d.getDate() + n);
    return d;
  };

  let datum: Date | null = null;

  // 1) heute / morgen / übermorgen
  const rel = text.match(/^(heute|morgen|übermorgen|uebermorgen)\b\s*/i);
  if (rel) {
    const w = rel[1].toLowerCase();
    datum = w === "heute" ? inTagen(0) : w === "morgen" ? inTagen(1) : inTagen(2);
    text = text.slice(rel[0].length);
  }

  // 2) Wochentag → nächstes Vorkommen (nie heute)
  if (!datum) {
    const wt = text.match(/^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b\s*/i);
    if (wt) {
      const ziel = WOCHENTAGE[wt[1].toLowerCase()];
      const diff = (ziel - jetzt.getDay() + 7) % 7 || 7;
      datum = inTagen(diff);
      text = text.slice(wt[0].length);
    }
  }

  // 3) 15.7. / 15.07.2026 — ohne Jahr: liegt es zurück, nimm nächstes Jahr
  if (!datum) {
    const dm = text.match(/^(\d{1,2})\.(\d{1,2})\.?\s*(\d{4})?\s*/);
    if (dm) {
      const tag = Number(dm[1]);
      const monat = Number(dm[2]);
      if (tag >= 1 && tag <= 31 && monat >= 1 && monat <= 12) {
        const jahr = dm[3] ? Number(dm[3]) : jetzt.getFullYear();
        const d = new Date(jahr, monat - 1, tag, 12);
        if (!dm[3] && iso(d) < iso(jetzt)) d.setFullYear(d.getFullYear() + 1);
        datum = d;
        text = text.slice(dm[0].length);
      }
    }
  }

  if (!datum) return null;

  // Uhrzeit: „14:00" oder „14 Uhr" (nackte Zahl allein zählt nicht)
  let time = "";
  const tm = text.match(/^(\d{1,2})(?::(\d{2}))?\s*(uhr)?\b\s*/i);
  if (tm && (tm[2] !== undefined || tm[3]) && Number(tm[1]) <= 23 && Number(tm[2] ?? 0) <= 59) {
    time = `${tm[1].padStart(2, "0")}:${tm[2] ?? "00"}`;
    text = text.slice(tm[0].length);
  }

  const titel = text.trim();
  if (!titel) return null;
  return { titel, date: iso(datum), time };
}
