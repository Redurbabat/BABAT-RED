import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseWikilinks } from "../../wissen/services/WissenService";

/* ============================================================
 * 🧩 Thinking Graph (Vision #13) — nicht nur WAS du weißt, sondern WIE ein
 * Gedanke aus dem anderen entstand. Aus [[Wikilinks]] + Erstellungs-Reihenfolge
 * bauen wir Gedanken-Ketten: „Notiz A führte zu B führte zu C". Rein lokal,
 * deterministisch. Privat: nur redOs.notizen.
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

export interface Gedankenkette {
  glieder: WissenNotiz[];   // chronologisch: ältester Ursprung → jüngster Gedanke
  laenge: number;
}

export function baueGedankenketten(db: DB, limit = 12): { ketten: Gedankenkette[]; ursprunge: number } {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const byId = new Map(notizen.map((n) => [n.id, n]));
  const titelIdx = new Map<string, WissenNotiz>();
  notizen.forEach((n) => titelIdx.set(norm(n.titel), n));
  const zeit = (n: WissenNotiz) => n.erstellt || "";

  // Kante A→B, wenn A auf B verlinkt UND A JÜNGER ist (A baut auf B auf).
  // Für jede Notiz: der stärkste „Vorfahr" = die älteste Notiz, auf die sie verweist.
  const vorfahr = new Map<string, string>();       // notizId -> ancestorId
  const kinder = new Map<string, string[]>();       // ancestorId -> [childId]
  for (const n of notizen) {
    let besterVorfahr: WissenNotiz | undefined;
    for (const l of parseWikilinks(n.inhalt)) {
      const ziel = titelIdx.get(norm(l));
      if (!ziel || ziel.id === n.id) continue;
      if (zeit(ziel) && zeit(n) && zeit(ziel) <= zeit(n)) {
        if (!besterVorfahr || zeit(ziel) < zeit(besterVorfahr)) besterVorfahr = ziel;
      }
    }
    if (besterVorfahr) {
      vorfahr.set(n.id, besterVorfahr.id);
      const arr = kinder.get(besterVorfahr.id) || [];
      arr.push(n.id);
      kinder.set(besterVorfahr.id, arr);
    }
  }

  // Ursprünge = Notizen ohne Vorfahr, aber mit Kindern.
  const ursprungIds = notizen.filter((n) => !vorfahr.has(n.id) && (kinder.get(n.id) || []).length > 0).map((n) => n.id);

  // Für jeden Ursprung den LÄNGSTEN Pfad entlang der Kinder (jüngstes Kind, zyklen-sicher).
  const ketten: Gedankenkette[] = [];
  for (const startId of ursprungIds) {
    const glieder: WissenNotiz[] = [];
    const gesehen = new Set<string>();
    let cur: string | undefined = startId;
    while (cur && !gesehen.has(cur)) {
      gesehen.add(cur);
      const n = byId.get(cur);
      if (!n) break;
      glieder.push(n);
      const kids = (kinder.get(cur) || []).map((id) => byId.get(id)!).filter(Boolean).sort((a, b) => zeit(b).localeCompare(zeit(a)));
      cur = kids[0]?.id;
    }
    if (glieder.length >= 2) ketten.push({ glieder, laenge: glieder.length });
  }

  ketten.sort((a, b) => b.laenge - a.laenge);
  return { ketten: ketten.slice(0, limit), ursprunge: ursprungIds.length };
}
