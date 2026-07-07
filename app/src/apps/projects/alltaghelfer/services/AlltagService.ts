import type { DB, EinkaufItem, Rezept, Kontakt } from "../../../../database/schema";
import { uid } from "../../../../database/store";

/* ============================================================
 * 🧺 RED Alltag-Helfer — Rezept→Einkaufsliste + Geburtstage/Kontakt-Pflege.
 * Rein abgeleitet, außer „Zutaten auf die Liste setzen" (db.einkaufsliste).
 * ============================================================ */

/** Zutaten-Text eines Rezepts in einzelne Positionen zerlegen. */
export function zutatenListe(rezept: Rezept): string[] {
  return (rezept.zutaten || "")
    .split(/\n|,|;|·/)
    .map((z) => z.replace(/^[-*•\s]+/, "").trim())
    .filter((z) => z.length > 1);
}

/** Zutaten eines Rezepts auf die Einkaufsliste setzen (duplikatsicher). */
export function zutatenAufListe(rezept: Rezept) {
  return (db: DB) => {
    if (!db.einkaufsliste) db.einkaufsliste = [];
    const vorhanden = new Set(db.einkaufsliste.map((i) => i.name.toLowerCase()));
    const neu: EinkaufItem[] = [];
    for (const z of zutatenListe(rezept)) {
      if (vorhanden.has(z.toLowerCase())) continue;
      vorhanden.add(z.toLowerCase());
      neu.push({ id: uid(), name: z, menge: "", kat: rezept.name, done: false });
    }
    if (neu.length) db.einkaufsliste = [...db.einkaufsliste, ...neu];
  };
}

/* ---- Geburtstage / Kontakt-Pflege ---- */
export interface Geburtstag { name: string; datum: string; inTagen: number; wird?: number }

function parseGeb(geb: string): { monat: number; tag: number; jahr?: number } | null {
  if (!geb) return null;
  let m = geb.match(/(\d{4})-(\d{2})-(\d{2})/); // YYYY-MM-DD
  if (m) return { jahr: +m[1], monat: +m[2], tag: +m[3] };
  m = geb.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})?/); // DD.MM.YYYY
  if (m) return { tag: +m[1], monat: +m[2], jahr: m[3] ? +m[3] : undefined };
  m = geb.match(/(\d{1,2})[-/](\d{1,2})/); // MM-DD grob
  if (m) return { monat: +m[1], tag: +m[2] };
  return null;
}

export function kommendeGeburtstage(kontakte: Kontakt[], heute = new Date(), fensterTage = 90): Geburtstag[] {
  const out: Geburtstag[] = [];
  const heuteMitternacht = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate());
  for (const k of kontakte) {
    const p = parseGeb(k.geb);
    if (!p) continue;
    let naechster = new Date(heute.getFullYear(), p.monat - 1, p.tag);
    if (naechster < heuteMitternacht) naechster = new Date(heute.getFullYear() + 1, p.monat - 1, p.tag);
    const inTagen = Math.round((naechster.getTime() - heuteMitternacht.getTime()) / 86400000);
    if (inTagen <= fensterTage) {
      out.push({ name: k.name, datum: `${String(p.tag).padStart(2, "0")}.${String(p.monat).padStart(2, "0")}`, inTagen, wird: p.jahr ? naechster.getFullYear() - p.jahr : undefined });
    }
  }
  return out.sort((a, b) => a.inTagen - b.inTagen);
}
