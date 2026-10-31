import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs, parseWikilinks } from "./WissenService";

const aktive = (db: DB) => leseRedOs(db).notizen.filter(n => !n.vorlage && n.ordner !== "archive");
export interface ToterLink { notizId: string; notizTitel: string; ziel: string }
export function toteLinks(db: DB, max = 30): ToterLink[] {
  if (max <= 0) return [];
  // Archived notes still exist and must not be misreported as missing targets.
  const ziele = new Set(leseRedOs(db).notizen.filter(n => !n.vorlage).map(n => n.titel.trim().toLowerCase()));
  const ausgabe: ToterLink[] = [];
  for (const n of aktive(db)) for (const ziel of parseWikilinks(n.inhalt)) {
    if (ziele.has(ziel.toLowerCase())) continue;
    ausgabe.push({ notizId: n.id, notizTitel: n.titel, ziel });
    if (ausgabe.length >= max) return ausgabe;
  }
  return ausgabe;
}
export function verbindungsStatistik(db: DB) {
  const alle = aktive(db), verlinkte = new Set<string>();
  let linksGesamt = 0;
  for (const n of alle) {
    const links = parseWikilinks(n.inhalt);
    linksGesamt += links.length;
    if (links.length) verlinkte.add(n.titel.trim().toLowerCase());
    for (const link of links) verlinkte.add(link.toLowerCase());
  }
  return { notizen: alle.length, linksGesamt,
    oJeNotiz: alle.length ? Math.round(linksGesamt / alle.length * 10) / 10 : 0,
    mitLinks: alle.filter(n => verlinkte.has(n.titel.trim().toLowerCase())).length,
    tote: toteLinks(db, Number.MAX_SAFE_INTEGER).length };
}
/** Latest timestamps only: this is not an invented full edit-event history. */
export function aktivitaetJeTag(db: DB, tage = 30, heute = new Date()): { iso: string; neu: number; geaendert: number }[] {
  const map = new Map<string, { neu: number; geaendert: number }>();
  const anzahl = Math.max(0, Math.min(366, Math.floor(tage) || 0));
  for (let i = anzahl - 1; i >= 0; i--) {
    const tag = new Date(heute); tag.setDate(tag.getDate() - i);
    map.set(iso(tag), { neu: 0, geaendert: 0 });
  }
  for (const n of aktive(db)) {
    const e = new Date(n.erstellt), g = new Date(n.geaendert);
    const erstellt = Number.isFinite(e.getTime()) ? iso(e) : "";
    const geaendert = Number.isFinite(g.getTime()) ? iso(g) : "";
    const neu = map.get(erstellt); if (neu) neu.neu++;
    const alt = map.get(geaendert); if (alt && geaendert !== erstellt) alt.geaendert++;
  }
  return [...map.entries()].map(([iso, werte]) => ({ iso, ...werte }));
}
