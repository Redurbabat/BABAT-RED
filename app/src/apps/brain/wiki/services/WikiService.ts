import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseTags, parseWikilinks } from "../../wissen/services/WissenService";

/* ============================================================
 * 📖 Personal Wikipedia (Vision #10) — RED baut aus deinen Notizen eine
 * persönliche Enzyklopädie: jedes wiederkehrende Thema/Begriff wird ein „Artikel"
 * mit Definition (erste Notiz dazu), verwandten Notizen & Backlink-Zahl.
 * Rein lokal, deterministisch. Privat: nur redOs.notizen.
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

export interface WikiArtikel {
  begriff: string;         // Thema/Tag oder häufiger Notiz-Titel
  quelle: "tag" | "titel";
  anzahl: number;          // wie viele Notizen den Begriff berühren
  definition: string;      // erster Satz der ältesten Notiz dazu
  notizen: WissenNotiz[];  // relevante Notizen (max 6)
  backlinks: number;       // Verweise auf gleichnamige Notiz
}

/** Erster aussagekräftiger Satz aus einem Notiz-Text (ohne Frontmatter/Marker). */
function ersterSatz(inhalt: string): string {
  const text = inhalt
    .replace(/^---[\s\S]*?---/, "")            // YAML-Frontmatter weg
    .replace(/[#@]\w+/g, "")                    // Tags/Marker weg
    .replace(/\[\[|\]\]/g, "")                   // Wikilink-Klammern weg
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return "";
  const m = text.match(/^(.{15,180}?[.!?])(\s|$)/);
  return (m ? m[1] : text.slice(0, 160)).trim();
}

export function baueWiki(db: DB, minAnzahl = 2, limit = 40): WikiArtikel[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  if (!notizen.length) return [];
  const titelIdx = new Map<string, WissenNotiz>();
  notizen.forEach((n) => titelIdx.set(norm(n.titel), n));

  // 1) Artikel aus Tags: jedes Thema, das ≥ minAnzahl Notizen berührt.
  const proTag = new Map<string, WissenNotiz[]>();
  for (const n of notizen) {
    for (const t of new Set(parseTags(n.inhalt))) {
      const arr = proTag.get(t) || [];
      arr.push(n);
      proTag.set(t, arr);
    }
  }

  // 2) Backlinks je Titel für Relevanz.
  const backlinkZahl = new Map<string, number>();
  for (const n of notizen) {
    for (const l of parseWikilinks(n.inhalt)) {
      const k = norm(l);
      if (titelIdx.has(k)) backlinkZahl.set(k, (backlinkZahl.get(k) || 0) + 1);
    }
  }

  const artikel: WikiArtikel[] = [];
  for (const [tag, liste] of proTag) {
    if (liste.length < minAnzahl) continue;
    const sortiert = [...liste].sort((a, b) => (a.erstellt || "").localeCompare(b.erstellt || ""));
    const aelteste = sortiert[0];
    artikel.push({
      begriff: tag,
      quelle: "tag",
      anzahl: liste.length,
      definition: ersterSatz(aelteste.inhalt) || aelteste.titel,
      notizen: sortiert.slice(0, 6),
      backlinks: backlinkZahl.get(norm(tag)) || 0,
    });
  }

  // 3) Zusätzlich stark verlinkte Notiz-Titel, die kein Tag-Artikel sind.
  for (const [k, cnt] of backlinkZahl) {
    if (cnt < minAnzahl) continue;
    const n = titelIdx.get(k)!;
    if (artikel.some((a) => norm(a.begriff) === k)) continue;
    artikel.push({
      begriff: n.titel,
      quelle: "titel",
      anzahl: cnt,
      definition: ersterSatz(n.inhalt) || n.titel,
      notizen: [n],
      backlinks: cnt,
    });
  }

  return artikel
    .sort((a, b) => (b.anzahl + b.backlinks) - (a.anzahl + a.backlinks) || a.begriff.localeCompare(b.begriff))
    .slice(0, limit);
}
