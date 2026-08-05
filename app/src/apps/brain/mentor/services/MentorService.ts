import type { DB } from "../../../../database/schema";
import { leseRedOs, alleTags } from "../../wissen/services/WissenService";
import { findeWissensluecken } from "../../luecken/services/MissingKnowledgeService";
import { baueKnowledgeDna } from "../../dna/services/KnowledgeDnaService";
import { findeWidersprueche } from "../../widerspruch/services/ContradictionService";
import { findeChancen } from "../../chancen/services/OpportunityService";

/* ============================================================
 * 🧑‍🏫 AI Mentor (Vision #18) — RED stellt dir Fragen statt Antworten. Sokratisch:
 * fordert dich mit gezielten Fragen zu deinen Themen, Lücken & Zielen heraus.
 * Rein lokal & deterministisch aus vorhandenen Services — KEINE KI-Pflicht,
 * kein Server. Privat: nur nicht-private Bereiche.
 * ============================================================ */

export type MentorArt = "vertiefen" | "luecke" | "verbinden" | "ziel" | "reflexion" | "widerspruch" | "chance";

export interface MentorFrage {
  art: MentorArt;
  frage: string;
  anlass: string;   // worauf sich die Frage stützt
  tab?: string;
}

const ICON: Record<MentorArt, string> = { vertiefen: "🔍", luecke: "🕳", verbinden: "🔗", ziel: "🎯", reflexion: "🪞", widerspruch: "⚖️", chance: "💡" };
export function mentorIcon(a: MentorArt): string { return ICON[a]; }

export function baueMentorFragen(db: DB, heute: Date = new Date(), limit = 12): MentorFrage[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const out: MentorFrage[] = [];
  if (notizen.length === 0 && (db.ziele || []).length === 0) return out;

  const dna = baueKnowledgeDna(db, heute);
  const luecken = findeWissensluecken(db, heute);
  const tags = alleTags(notizen);

  // 1) Top-Themen vertiefen
  for (const t of tags.slice(0, 3)) {
    out.push({ art: "vertiefen", frage: `Was ist das WICHTIGSTE, das du über „${t.tag}" noch nicht aufgeschrieben hast?`, anlass: `#${t.tag} (${t.anzahl}×)`, tab: "wissen" });
  }

  // 2) Dünne Themen / Lücken challengen
  for (const g of luecken.duenneThemen.slice(0, 2)) {
    out.push({ art: "luecke", frage: `Du erwähnst „${g.tag}" oft, aber flach — was fehlt zum echten Verständnis?`, anlass: "dünnes Thema", tab: "luecken" });
  }
  for (const gh of luecken.ghosts.slice(0, 2)) {
    out.push({ art: "luecke", frage: `„${gh.ziel}" verlinkst du ${gh.referenzen}×, aber es existiert keine Notiz — schreibst du sie jetzt?`, anlass: "Ghost-Link", tab: "luecken" });
  }

  // 3) Verbinden: zwei starke, thematisch nahe Themen
  if (dna.themen.length >= 2) {
    const [a, b] = dna.themen;
    out.push({ art: "verbinden", frage: `Wie hängen „${a.tag}" und „${b.tag}" zusammen — gibt es eine Verbindung, die du übersiehst?`, anlass: "zwei Kern-Themen", tab: "verbindungen" });
  }

  // 4) Ziele hinterfragen
  for (const z of (db.ziele || []).filter((z) => !z.done).slice(0, 2)) {
    out.push({ art: "ziel", frage: `Was ist der EINE nächste Schritt für „${z.txt}" — und was hält dich davon ab?`, anlass: "offenes Ziel", tab: "ziele" });
  }

  // 4a) Innere Widersprüche zum Nachdenken (aus dem Contradiction Finder)
  for (const w of findeWidersprueche(db, 3).slice(0, 1)) {
    out.push({ art: "widerspruch", frage: `Zu „#${w.thema}" hast du dich mal zustimmend, mal ablehnend geäußert — was gilt für dich heute?`, anlass: "innerer Widerspruch", tab: "widerspruch" });
  }

  // 4b) Ungenutzte Chancen aktivieren (aus der Opportunity Engine)
  for (const c of findeChancen(db, 4).filter((x) => x.typ === "projekt-combo").slice(0, 1)) {
    out.push({ art: "chance", frage: `${c.titel} — was Neues entstünde, wenn du beides verbindest?`, anlass: "ungenutzte Chance", tab: "chancen" });
  }

  // 5) Offene Fragen aus Notizen zurückspiegeln
  for (const f of luecken.offeneFragen.slice(0, 2)) {
    out.push({ art: "reflexion", frage: f.frage, anlass: `deine Frage in „${f.notizTitel}"`, tab: "wissen" });
  }

  // 6) Reflexion, falls sonst wenig
  if (out.length < 3) {
    out.push({ art: "reflexion", frage: "Was hast du diese Woche gelernt, das du in einem Jahr noch wissen willst?", anlass: "Wochen-Reflexion", tab: "wissen" });
  }

  return out.slice(0, limit);
}
