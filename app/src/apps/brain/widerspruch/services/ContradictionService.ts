import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseTags } from "../../wissen/services/WissenService";

/* ============================================================
 * ⚖️ Contradiction Finder — „du hast heute X geschrieben, vor Monaten Y — sie
 * widersprechen sich" (Nutzer-Vision #15). Konservativ & ehrlich: zeigt MÖGLICHE
 * Spannungen zwischen zwei Notizen zum selben Thema mit gegensätzlicher Haltung
 * (Polarität aus einer kleinen Wortliste). Rein lokal. Privat: nur redOs.notizen.
 * ============================================================ */

const POS = /\b(gut|vorteil|dafür|pro\b|richtig|sollte|lohnt|sinnvoll|empfehle|ja\b|besser|chance|stark)\w*/gi;
const NEG = /\b(schlecht|nachteil|dagegen|contra|kontra|falsch|nicht|kein|nie\b|riskant|gefährlich|problem|schwäche|nein\b|schlechter|vermeide)\w*/gi;

/** Polarität einer Notiz: >0 eher zustimmend, <0 eher ablehnend. */
export function polaritaet(text: string): number {
  const p = (text.match(POS) || []).length;
  const n = (text.match(NEG) || []).length;
  return p - n;
}

export interface Widerspruch {
  a: WissenNotiz;
  b: WissenNotiz;
  thema: string;
  polA: number;
  polB: number;
  monate: number | null; // null = Datum unbekannt/beschädigt, kein erfundener Abstand
}

const norm = (t: string) => t.trim().toLowerCase();
const monat = (iso: string | undefined) => (iso || "").slice(0, 7);

export function findeWidersprueche(db: DB, limit = 30): Widerspruch[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  // Notizen je Tag gruppieren, dann Paare mit gegensätzlicher Polarität suchen.
  const proTag = new Map<string, { n: WissenNotiz; pol: number }[]>();
  for (const n of notizen) {
    const pol = polaritaet(n.inhalt);
    if (pol === 0) continue; // ohne Haltung kein Widerspruch
    for (const t of new Set(parseTags(n.inhalt))) {
      const arr = proTag.get(t) || [];
      arr.push({ n, pol });
      proTag.set(t, arr);
    }
  }

  const gesehen = new Set<string>();
  const out: Widerspruch[] = [];
  for (const [thema, liste] of proTag) {
    for (let i = 0; i < liste.length; i++) {
      for (let j = i + 1; j < liste.length; j++) {
        const A = liste[i], B = liste[j];
        if (Math.sign(A.pol) === Math.sign(B.pol)) continue; // gleiche Richtung
        if (A.n.id === B.n.id) continue;
        const key = [A.n.id, B.n.id].sort().join("|");
        if (gesehen.has(key)) continue;
        gesehen.add(key);
        const mA = monat(A.n.geaendert || A.n.erstellt);
        const mB = monat(B.n.geaendert || B.n.erstellt);
        const abstand = monateDiff(mA, mB);
        const monate = abstand === null ? null : Math.abs(abstand);
        out.push({ a: A.n, b: B.n, thema, polA: A.pol, polB: B.pol, monate });
      }
    }
  }
  return out.sort((x, y) => Math.abs(y.polA - y.polB) - Math.abs(x.polA - x.polB)).slice(0, limit);
}

function monateDiff(a: string, b: string): number | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(a) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(b)) return null;
  const [ja, ma] = a.split("-").map(Number);
  const [jb, mb] = b.split("-").map(Number);
  if (!ja || !jb) return null;
  return (ja * 12 + ma) - (jb * 12 + mb);
}

export { norm };
