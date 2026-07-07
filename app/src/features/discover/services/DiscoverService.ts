import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { anstehendePruefungen, noteSechsFortschritt } from "../../../apps/learning/lernen/services/LernenService";
import { fsrsFaellige } from "../../../apps/learning/recall/services/FsrsService";
import { heutePlan } from "../../../apps/learning/lexis/services/LexisService";
import { berechneGami } from "../../../apps/learning/lernen/services/GamificationService";
import { leseRedOs } from "../../wissen/services/WissenService";
import type { TabId } from "../../../app/redOsSpaces";

/* ============================================================
 * ✨ RED Discover — „Jeden Tag entdeckt RED etwas Neues".
 *
 * REIN abgeleitet aus vorhandenen Daten (kein Speicher): Wissenslücken,
 * fällige Dinge, offene Ziele/Gewohnheiten, lose Notizen und interessante
 * Statistiken. Nutzt die bestehenden Services wieder — keine Doppelung.
 * ============================================================ */

export type EntdeckungTyp = "faellig" | "luecke" | "ziel" | "statistik";

export interface Entdeckung {
  typ: EntdeckungTyp;
  icon: string;
  titel: string;
  detail: string;
  zielTab: TabId;
  prio: number; // kleiner = wichtiger
}

export function baueEntdeckungen(db: DB, heute = iso(new Date())): Entdeckung[] {
  const out: Entdeckung[] = [];
  const karten = db.flashcards || [];

  // Nahe Prüfung
  const pr = anstehendePruefungen(db, heute)[0];
  if (pr && pr.inTagen <= 21) {
    out.push({ typ: "faellig", icon: "📝", titel: `${pr.fachName}-Prüfung in ${pr.inTagen} Tag${pr.inTagen === 1 ? "" : "en"}`,
      detail: pr.faelligImFach > 0 ? `${pr.faelligImFach} Karten im Fach fällig` : `${pr.kartenImFach} Karten im Fach`,
      zielTab: "pruefungscoach", prio: pr.inTagen <= 7 ? 0 : 3 });
  }

  // Fällige Recall-Karten
  const faellig = fsrsFaellige(karten, heute).length;
  if (faellig > 0) out.push({ typ: "faellig", icon: "🧠", titel: `${faellig} Karte${faellig === 1 ? "" : "n"} heute fällig`, detail: "RED Recall wartet auf dich", zielTab: "recall", prio: 1 });

  // LEXIS-Tagesziel
  const lex = heutePlan(db);
  const lexN = lex.neu.length + lex.wdh.length;
  if (lexN > 0) out.push({ typ: "faellig", icon: "📖", titel: `${lexN} Vokabel${lexN === 1 ? "" : "n"} für heute`, detail: `${lex.wdh.length} Wiederholung, ${lex.neu.length} neu`, zielTab: "lexis", prio: 4 });

  // Wissenslücke: schwächstes Fach
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.luecke > 0);
  if (schwach) out.push({ typ: "luecke", icon: "🎯", titel: `Wissenslücke: ${schwach.name}`, detail: `Ø ${schwach.schnitt} — größte Lücke zur 6 (${schwach.luecke})`, zielTab: "schule", prio: 5 });

  // Überfällige Ziele
  const ueberfaellig = (db.ziele || []).filter((z) => !z.done && z.frist && z.frist < heute).length;
  if (ueberfaellig > 0) out.push({ typ: "ziel", icon: "◎", titel: `${ueberfaellig} überfällige${ueberfaellig === 1 ? "s Ziel" : " Ziele"}`, detail: "Frist überschritten — dranbleiben oder anpassen", zielTab: "ziele", prio: 2 });

  // Gewohnheiten heute offen
  const offen = (db.gewohnheiten || []).filter((g) => !(g.checks || []).includes(heute)).length;
  if (offen > 0) out.push({ typ: "ziel", icon: "✓", titel: `${offen} Gewohnheit${offen === 1 ? "" : "en"} heute offen`, detail: "Kleiner Haken, große Wirkung", zielTab: "gewohnheiten", prio: 6 });

  // Lose Notizen (ohne [[Verknüpfung]])
  const notizen = leseRedOs(db).notizen || [];
  const lose = notizen.filter((n) => !n.vorlage && !/\[\[.+?\]\]/.test(n.inhalt)).length;
  if (lose >= 3) out.push({ typ: "luecke", icon: "🕸", titel: `${lose} Notizen ohne Verknüpfung`, detail: "Verbinde sie im Brain zu einem Netz", zielTab: "wissen", prio: 7 });

  // Statistik: Streak/Level
  const gami = berechneGami(db);
  if (gami.streak > 0 || gami.xp > 0) out.push({ typ: "statistik", icon: "🔥", titel: `${gami.streak} Tage Lern-Streak · Level ${gami.level}`, detail: `${gami.xp} XP — ${gami.titel}`, zielTab: "learning", prio: 8 });

  return out.sort((a, b) => a.prio - b.prio);
}
