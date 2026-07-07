import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseTags, parseWikilinks, updateNotiz } from "../../wissen/services/WissenService";

/* ============================================================
 * 🔗 Connection Finder — „die stärkste Idee" (Nutzer-Vision #9).
 * RED entdeckt VERSTECKTE Verbindungen: zwei Notizen, die NICHT direkt
 * verlinkt sind, sich aber über gemeinsame Tags / gemeinsame Ziele / gemeinsame
 * Begriffe stark ähneln. Die Verbindung wäre dir sonst nie aufgefallen.
 * Kandidaten über invertierte Indizes (kein volles O(n²)); rein lokal.
 * Privat: nur redOs.notizen (Tagebuch/Tresor/Intima außen vor).
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

// kleine Stoppwörter für Titel-Begriffe (DE + generisch)
const STOPP = new Set(["und","oder","der","die","das","ein","eine","mit","von","für","auf","zum","zur","aus","the","and","for","with","note","notiz","idee","2025","2026"]);

export interface Verbindung {
  a: WissenNotiz;
  b: WissenNotiz;
  staerke: number;            // 0..100 (relativ zum Spitzenpaar)
  roh: number;                // Rohgewicht
  gemeinsameTags: string[];
  gemeinsameLinks: string[];
  gemeinsameBegriffe: string[];
  gruende: string[];
}

function titelBegriffe(titel: string): string[] {
  return norm(titel)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 4 && !STOPP.has(w));
}

/** Findet die stärksten VERSTECKTEN Verbindungen (nicht bereits direkt verlinkt). */
export function findeVerbindungen(db: DB, limit = 40): Verbindung[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const n = notizen.length;
  if (n < 2) return [];

  const tags = notizen.map((x) => new Set(parseTags(x.inhalt)));
  const links = notizen.map((x) => new Set(parseWikilinks(x.inhalt).map(norm)));
  const titelNorm = notizen.map((x) => norm(x.titel));
  const begriffe = notizen.map((x) => new Set(titelBegriffe(x.titel)));

  // bereits direkt verlinkt? (a→b oder b→a)
  const direkt = (i: number, j: number) =>
    links[i].has(titelNorm[j]) || links[j].has(titelNorm[i]);

  // invertierte Indizes → Kandidatenpaare
  const tagIdx = new Map<string, number[]>();
  const linkIdx = new Map<string, number[]>();
  const wortIdx = new Map<string, number[]>();
  const fuelle = (idx: Map<string, number[]>, key: string, i: number) => {
    const arr = idx.get(key); if (arr) arr.push(i); else idx.set(key, [i]);
  };
  notizen.forEach((_, i) => {
    tags[i].forEach((t) => fuelle(tagIdx, t, i));
    links[i].forEach((l) => fuelle(linkIdx, l, i));
    begriffe[i].forEach((w) => fuelle(wortIdx, w, i));
  });

  // Paar-Score akkumulieren (nur Kandidaten aus geteilten Gruppen)
  const paar = new Map<string, { i: number; j: number; roh: number }>();
  const addGruppe = (idx: Map<string, number[]>, gewicht: number) => {
    for (const arr of idx.values()) {
      if (arr.length < 2 || arr.length > 60) continue; // riesige Gruppen (z. B. #daily) überspringen
      for (let a = 0; a < arr.length; a++) {
        for (let b = a + 1; b < arr.length; b++) {
          const i = arr[a], j = arr[b];
          if (i === j || direkt(i, j)) continue;
          const key = i < j ? `${i}|${j}` : `${j}|${i}`;
          const cur = paar.get(key) || { i: Math.min(i, j), j: Math.max(i, j), roh: 0 };
          cur.roh += gewicht;
          paar.set(key, cur);
        }
      }
    }
  };
  addGruppe(tagIdx, 3);
  addGruppe(linkIdx, 2);
  addGruppe(wortIdx, 1);

  if (paar.size === 0) return [];
  const rohMax = Math.max(...[...paar.values()].map((p) => p.roh), 1);

  const verbindungen: Verbindung[] = [...paar.values()].map(({ i, j, roh }) => {
    const gemeinsameTags = [...tags[i]].filter((t) => tags[j].has(t));
    const gemeinsameLinks = [...links[i]].filter((l) => links[j].has(l));
    const gemeinsameBegriffe = [...begriffe[i]].filter((w) => begriffe[j].has(w));
    const gruende: string[] = [];
    if (gemeinsameTags.length) gruende.push(`${gemeinsameTags.length} gemeinsame Tag(s): ${gemeinsameTags.slice(0, 3).map((t) => "#" + t).join(" ")}`);
    if (gemeinsameLinks.length) gruende.push(`verweisen beide auf ${gemeinsameLinks.slice(0, 2).map((l) => `[[${l}]]`).join(", ")}`);
    if (gemeinsameBegriffe.length) gruende.push(`gemeinsame Begriffe: ${gemeinsameBegriffe.slice(0, 3).join(", ")}`);
    return {
      a: notizen[i], b: notizen[j],
      roh, staerke: Math.round((roh / rohMax) * 100),
      gemeinsameTags, gemeinsameLinks, gemeinsameBegriffe, gruende,
    };
  })
    .sort((x, y) => y.roh - x.roh)
    .slice(0, limit);

  return verbindungen;
}

/** Macht aus einer entdeckten Verbindung eine echte: hängt [[b]] an Notiz a an. */
export function verbinde(aId: string, bTitel: string) {
  return (db: DB) => {
    const a = leseRedOs(db).notizen.find((x) => x.id === aId);
    if (!a) return;
    if (parseWikilinks(a.inhalt).some((l) => norm(l) === norm(bTitel))) return; // schon verlinkt
    const zusatz = a.inhalt.includes("## Verwandt") ? `\n- [[${bTitel}]]` : `\n\n## Verwandt\n- [[${bTitel}]]`;
    updateNotiz(aId, { inhalt: a.inhalt.trimEnd() + zusatz + "\n" })(db);
  };
}
