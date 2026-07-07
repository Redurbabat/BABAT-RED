import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, notizTyp } from "../../wissen/services/WissenService";

/* ============================================================
 * 💡 Opportunity Engine — „diese Dinge könnten kombiniert werden" (Vision #16).
 * Verbindet offene Ziele mit passenden Notizen/Personen (Begriffs-Overlap) und
 * findet Projekt-Notizen, die zusammenpassen. Rein lokal, deterministisch.
 * ============================================================ */

const STOPP = new Set(["und","oder","der","die","das","ein","eine","mit","von","für","auf","zum","zur","aus","ich","mein","meine","mehr","the","and","for"]);
function begriffe(text: string): Set<string> {
  return new Set(text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOPP.has(w)));
}
const teilt = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x));

export interface Chance {
  typ: "ziel-notiz" | "ziel-person" | "projekt-combo";
  titel: string;
  detail: string;
  tabZiel: "wissen" | "ziele";
}

export function findeChancen(db: DB, limit = 20): Chance[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const personen = notizen.filter((n) => notizTyp(n) === "person");
  const projekte = notizen.filter((n) => notizTyp(n) === "project");
  const offeneZiele = (db.ziele || []).filter((z) => !z.done);
  const out: Chance[] = [];

  for (const z of offeneZiele) {
    const zb = begriffe(z.txt);
    const passN = notizen.filter((n) => notizTyp(n) !== "person" && teilt(zb, begriffe(n.titel)).length).slice(0, 2);
    for (const n of passN) out.push({ typ: "ziel-notiz", titel: `„${z.txt}" ↔ „${n.titel}"`, detail: "Notiz passt zum Ziel — verknüpfen?", tabZiel: "wissen" });
    const passP = personen.filter((p) => teilt(zb, begriffe(p.titel + " " + p.inhalt)).length).slice(0, 1);
    for (const p of passP) out.push({ typ: "ziel-person", titel: `„${z.txt}" ↔ 👤 ${p.titel}`, detail: "Diese Person passt zum Ziel — ansprechen?", tabZiel: "ziele" });
  }

  // Projekt-Combos: zwei Projekte mit gemeinsamen Begriffen
  const gesehen = new Set<string>();
  for (let i = 0; i < projekte.length; i++) {
    for (let j = i + 1; j < projekte.length; j++) {
      const A = projekte[i], B = projekte[j];
      const gem = teilt(begriffe(A.titel + " " + A.inhalt), begriffe(B.titel + " " + B.inhalt));
      if (gem.length < 2) continue;
      const key = [A.id, B.id].sort().join("|");
      if (gesehen.has(key)) continue; gesehen.add(key);
      out.push({ typ: "projekt-combo", titel: `📌 „${A.titel}" + „${B.titel}"`, detail: `gemeinsam: ${gem.slice(0, 3).join(", ")} — kombinieren?`, tabZiel: "wissen" });
    }
  }
  return out.slice(0, limit);
}

export type { WissenNotiz };
