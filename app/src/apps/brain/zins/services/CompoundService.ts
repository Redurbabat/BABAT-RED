import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseWikilinks } from "../../wissen/services/WissenService";

/* ============================================================
 * 📈 Knowledge Compound Interest — welche Notizen den größten Mehrwert erzeugen
 * (Vision #27): NICHT die meistgelesenen, sondern die, aus denen neue Ideen
 * entstehen. Messgröße: wie viele SPÄTER angelegte Notizen auf sie zurückverweisen
 * (sie haben Denken „ausgelöst"). Rein lokal, deterministisch.
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

export interface ZinsEintrag {
  notiz: WissenNotiz;
  erzeugt: number;   // spätere Notizen, die auf sie verweisen
  gesamt: number;    // alle Backlinks
  zins: number;      // erzeugt / Alter-Faktor
}

export function berechneZins(db: DB, limit = 20): ZinsEintrag[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const titelIdx = new Map<string, WissenNotiz>();
  notizen.forEach((n) => titelIdx.set(norm(n.titel), n));

  // Für jede Notiz: Backlinks, davon "später erstellt".
  const stat = new Map<string, { erzeugt: number; gesamt: number }>();
  for (const quelle of notizen) {
    const qZeit = quelle.erstellt || "";
    for (const link of parseWikilinks(quelle.inhalt)) {
      const ziel = titelIdx.get(norm(link));
      if (!ziel || ziel.id === quelle.id) continue;
      const s = stat.get(ziel.id) || { erzeugt: 0, gesamt: 0 };
      s.gesamt += 1;
      if (qZeit && ziel.erstellt && qZeit > ziel.erstellt) s.erzeugt += 1;
      stat.set(ziel.id, s);
    }
  }

  const eintraege: ZinsEintrag[] = notizen.map((n) => {
    const s = stat.get(n.id) || { erzeugt: 0, gesamt: 0 };
    return { notiz: n, erzeugt: s.erzeugt, gesamt: s.gesamt, zins: s.erzeugt * 2 + s.gesamt };
  }).filter((e) => e.gesamt > 0).sort((a, b) => b.zins - a.zins).slice(0, limit);

  return eintraege;
}
