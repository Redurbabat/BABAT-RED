import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, notizTyp, parseTags } from "../../wissen/services/WissenService";

/* ============================================================
 * 📚 Automatic Book Integration (Vision #24) — jedes Buch, das du liest, wird
 * automatisch mit deinem Wissen verknüpft: RED zeigt, welche deiner Notizen &
 * Themen zu welchem Buch passen. Nutzt db.buecher UND typ:book-Notizen.
 * Rein lokal, deterministisch. Privat: nur nicht-private Bereiche.
 * ============================================================ */

const STOPP = new Set(["und","oder","der","die","das","ein","eine","mit","von","für","auf","ich","the","and","for","buch","book"]);
function begriffe(text: string): Set<string> {
  return new Set(text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOPP.has(w)));
}
const teilt = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x));

export interface BuchBezug {
  titel: string;
  autor?: string;
  quelle: "notiz" | "buecher";
  themen: string[];             // passende Tags
  verwandte: WissenNotiz[];     // Notizen mit Begriffs-Overlap
}

export function baueBuchBezuege(db: DB, limit = 30): BuchBezug[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const buchNotizen = notizen.filter((n) => notizTyp(n) === "book");
  const andere = notizen.filter((n) => notizTyp(n) !== "book");
  const out: BuchBezug[] = [];

  const bezugFuer = (titel: string, text: string, quelle: "notiz" | "buecher", autor?: string): BuchBezug => {
    const bb = begriffe(titel + " " + text);
    const verwandte = andere
      .map((n) => ({ n, gem: teilt(bb, begriffe(n.titel + " " + n.inhalt)).length }))
      .filter((x) => x.gem >= 2)
      .sort((a, b) => b.gem - a.gem)
      .slice(0, 5)
      .map((x) => x.n);
    const themen = [...new Set(verwandte.flatMap((n) => parseTags(n.inhalt)))].slice(0, 6);
    return { titel, autor, quelle, themen, verwandte };
  };

  for (const b of buchNotizen) out.push(bezugFuer(b.titel, b.inhalt, "notiz"));

  // db.buecher (klassischer Bücher-Bereich)
  for (const b of (db.buecher || [])) {
    const rec = b as { titel?: string; title?: string; autor?: string; author?: string; notizen?: string; notes?: string };
    const t = rec.titel || rec.title;
    if (!t) continue;
    out.push(bezugFuer(t, (rec.notizen || rec.notes || ""), "buecher", rec.autor || rec.author));
  }

  return out
    .filter((b) => b.verwandte.length > 0)
    .sort((a, b) => b.verwandte.length - a.verwandte.length)
    .slice(0, limit);
}
