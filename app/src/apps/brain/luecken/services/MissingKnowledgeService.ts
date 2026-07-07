import type { DB, WissenNotiz } from "../../../../database/schema";
import {
  leseRedOs, parseWikilinks, parseTags, isolierteNotizen, neueNotiz,
} from "../../wissen/services/WissenService";
import { berechneMemoryRank } from "../../memoryrank/services/MemoryRankService";

/* ============================================================
 * 🧭 Missing Knowledge Engine — nicht „was weißt du?", sondern „was SOLLTEST
 * du wissen?" (Nutzer-Vision #8). RED erkennt Wissenslücken aus deinen eigenen
 * Notizen: Ghost-Links (verwiesen, nie geschrieben), dünne Themen, offene
 * Fragen, wichtige-aber-verstaubte Notizen, isolierte Inseln. Rein lokal.
 * Privat: nur redOs.notizen (Tagebuch/Tresor/Intima außen vor).
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

export interface GhostLuecke { ziel: string; referenzen: number; vonTiteln: string[] }
export interface ThemaLuecke { tag: string }
export interface FrageLuecke { notizId: string; notizTitel: string; frage: string }
export interface StaleLuecke { notizId: string; titel: string; score: number; tage: number }

export interface Wissensluecken {
  ghosts: GhostLuecke[];
  duenneThemen: ThemaLuecke[];
  offeneFragen: FrageLuecke[];
  verstaubt: StaleLuecke[];
  inseln: WissenNotiz[];
  gesamt: number;
}

function tageSeit(iso: string | undefined, heute: Date): number {
  if (!iso) return 999;
  const d = new Date(iso).getTime();
  return Number.isNaN(d) ? 999 : Math.max(0, Math.round((heute.getTime() - d) / 86_400_000));
}

/** Echte Fragen aus dem Text: ganze Frage-Zeilen ODER Frage-Sätze mitten im Fließtext. */
function fragenAus(inhalt: string): string[] {
  const out = new Set<string>();
  for (const roh of inhalt.split(/\r?\n/)) {
    const z = roh.replace(/^[\s>*-]+/, "").trim();
    if (!z || z.startsWith("#")) continue;
    if (z.length >= 8 && z.length <= 160 && z.endsWith("?")) { out.add(z); continue; }
    // Frage-Sätze mitten in der Zeile (Satzanfang groß … endet auf ?)
    for (const m of z.matchAll(/([A-ZÄÖÜ][^.?!\n]{6,150}\?)/g)) out.add(m[1].trim());
  }
  return [...out];
}

export function findeWissensluecken(db: DB, heute: Date = new Date()): Wissensluecken {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const titelSet = new Set(notizen.map((n) => norm(n.titel)));

  // Ghost-Links: [[Ziel]] ohne existierende Notiz, nach Referenzhäufigkeit
  const ghostMap = new Map<string, { referenzen: number; von: Set<string> }>();
  notizen.forEach((n) => {
    for (const l of parseWikilinks(n.inhalt)) {
      if (titelSet.has(norm(l))) continue;
      const cur = ghostMap.get(l) || { referenzen: 0, von: new Set<string>() };
      cur.referenzen += 1; cur.von.add(n.titel);
      ghostMap.set(l, cur);
    }
  });
  const ghosts: GhostLuecke[] = [...ghostMap.entries()]
    .map(([ziel, v]) => ({ ziel, referenzen: v.referenzen, vonTiteln: [...v.von].slice(0, 4) }))
    .sort((a, b) => b.referenzen - a.referenzen)
    .slice(0, 30);

  // Dünne Themen: Tags mit genau 1 Notiz (nur einmal berührt)
  const tagCount = new Map<string, number>();
  notizen.forEach((n) => new Set(parseTags(n.inhalt)).forEach((t) => tagCount.set(t, (tagCount.get(t) || 0) + 1)));
  const duenneThemen: ThemaLuecke[] = [...tagCount.entries()].filter(([, c]) => c === 1).map(([tag]) => ({ tag })).slice(0, 30);

  // Offene Fragen aus den Notizen
  const offeneFragen: FrageLuecke[] = [];
  for (const n of notizen) {
    for (const f of fragenAus(n.inhalt)) {
      offeneFragen.push({ notizId: n.id, notizTitel: n.titel, frage: f });
      if (offeneFragen.length >= 40) break;
    }
    if (offeneFragen.length >= 40) break;
  }

  // Wichtig aber verstaubt: hoher MemoryRank + lange nicht angefasst
  const { eintraege } = berechneMemoryRank(db, heute);
  const verstaubt: StaleLuecke[] = eintraege
    .map((e) => ({ notizId: e.notiz.id, titel: e.notiz.titel, score: e.score, tage: tageSeit(e.notiz.geaendert || e.notiz.erstellt, heute) }))
    .filter((e) => e.score >= 45 && e.tage >= 90)
    .slice(0, 15);

  const inseln = isolierteNotizen(notizen).slice(0, 20);

  const gesamt = ghosts.length + duenneThemen.length + offeneFragen.length + verstaubt.length + inseln.length;
  return { ghosts, duenneThemen, offeneFragen, verstaubt, inseln, gesamt };
}

/** Legt für einen Ghost-Link die fehlende Notiz an (Titel = Ziel), im Inbox-Ordner. */
export function fuelleGhost(ziel: string) {
  const { mutator } = neueNotiz(ziel, "inbox", `# ${ziel}\n\n`);
  return mutator;
}
