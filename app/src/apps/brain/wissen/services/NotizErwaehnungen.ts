import type { DB, WissenNotiz } from "../../../../database/schema";
import { regexEscape } from "../../../../utils/text";
import { leseRedOs, parseWikilinks, updateNotiz } from "./WissenService";

// Graph maintenance checks several titles against the same notes. Cache only
// parsed text, keyed by both object and content (the legacy store can mutate).
const textCache = new WeakMap<WissenNotiz, { inhalt: string; text: string; links: string[] }>();

/** Keep offsets intact: never turn code, metadata or an existing link into a link. */
function sichtbarerText(text: string): string {
  const ausblenden = (wert: string) => " ".repeat(wert.length);
  return text
    .replace(/^\uFEFF?---[^\n]*\n[\s\S]*?\n---[^\n]*(?:\n|$)/, ausblenden)
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*(?:\n|$)|(?![\s\S]))/gm, ausblenden)
    .replace(/(`+)[^\n]*?\1/g, ausblenden)
    .replace(/\[\[[\s\S]*?\]\]|!?\[[^\]\n]*\]\([^\n)]*\)|<[^>\n]*>/g, ausblenden);
}

function fundstelle(notiz: WissenNotiz, titel: string): RegExpMatchArray | null {
  const t = titel.trim();
  if (t.length < 3 || /[\[\]\r\n|#]/u.test(t)) return null;
  if (notiz.vorlage || notiz.ordner === "archive" || notiz.titel.trim().toLowerCase() === t.toLowerCase()) return null;
  let gelesen = textCache.get(notiz);
  if (!gelesen || gelesen.inhalt !== notiz.inhalt) {
    gelesen = { inhalt: notiz.inhalt, text: sichtbarerText(notiz.inhalt), links: parseWikilinks(notiz.inhalt).map(link => link.toLowerCase()) };
    textCache.set(notiz, gelesen);
  }
  if (gelesen.links.includes(t.toLowerCase())) return null;
  const re = new RegExp(`(?<![\\p{L}\\p{N}_\\[])${regexEscape(t)}(?![\\p{L}\\p{N}_\\]])`, "iu");
  return gelesen.text.match(re);
}

/** PR #386: opt-in suggestions, not automatic edits or an external index. */
export function unverlinkteErwaehnungen(notizen: WissenNotiz[], titel: string): WissenNotiz[] {
  return notizen.filter(notiz => fundstelle(notiz, titel));
}

export function verlinkeErwaehnung(notizId: string, titel: string) {
  return (db: DB) => {
    const notiz = leseRedOs(db).notizen.find(n => n.id === notizId);
    if (!notiz) return;
    const fund = fundstelle(notiz, titel);
    if (!fund || fund.index === undefined) return;
    const start = fund.index;
    // Canonical target, original display text: case differences still navigate
    // to the intended note. The normal editor mutator preserves the old version.
    const label = notiz.inhalt.slice(start, start + fund[0].length);
    const ziel = titel.trim();
    const link = label === ziel ? `[[${ziel}]]` : `[[${ziel}|${label}]]`;
    updateNotiz(notizId, { inhalt: notiz.inhalt.slice(0, start) + link + notiz.inhalt.slice(start + label.length) })(db);
  };
}
