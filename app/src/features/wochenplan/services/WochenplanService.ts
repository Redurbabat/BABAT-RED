import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { anstehendePruefungen, noteSechsFortschritt } from "../../../apps/learning/lernen/services/LernenService";
import { fsrsFaellige } from "../../../apps/learning/recall/services/FsrsService";
import { heutePlan } from "../../../apps/learning/lexis/services/LexisService";
import type { TabId } from "../../../app/redOsSpaces";

/* ============================================================
 * 🗓 RED Wochenplan (Path 2.0) — leitet einen 7-Tage-Lernplan REIN aus den
 * Daten ab (kein Speicher): Prüfungs-Vorbereitung nahe am Termin, tägliche
 * Recall-/LEXIS-Wiederholung, schwaches Fach an Fixtagen.
 * ============================================================ */

export interface PlanPunkt { icon: string; titel: string; detail: string; tab: TabId }
export interface PlanTag { datum: string; wochentag: string; heute: boolean; punkte: PlanPunkt[] }

const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export function baueWochenplan(db: DB, start = new Date()): PlanTag[] {
  const heuteIso = iso(start);
  const pruefungen = anstehendePruefungen(db, heuteIso).filter((p) => p.inTagen >= 0 && p.inTagen <= 10);
  const faellig = fsrsFaellige(db.flashcards || [], heuteIso).length;
  const lex = heutePlan(db);
  const lexN = lex.neu.length + lex.wdh.length;
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.luecke > 0);

  const tage: PlanTag[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const datum = iso(d);
    const punkte: PlanPunkt[] = [];

    // Prüfungs-Vorbereitung: an den Tagen VOR der Prüfung
    for (const p of pruefungen) {
      if (p.inTagen - i >= 0 && p.inTagen - i <= 3 && p.inTagen - i >= 0) {
        if (p.inTagen === i) punkte.push({ icon: "📝", titel: `Prüfung ${p.fachName}`, detail: "Heute ist die Prüfung — kurz drüberschauen.", tab: "schule" });
        else if (p.inTagen - i <= 3) punkte.push({ icon: "📚", titel: `${p.fachName} vorbereiten`, detail: `Prüfung in ${p.inTagen - i} Tag(en)`, tab: "pruefungscoach" });
      }
    }
    // Tägliche Wiederholung
    if (faellig > 0) punkte.push({ icon: "🧠", titel: "Recall wiederholen", detail: `${faellig} Karten heute fällig`, tab: "recall" });
    if (lexN > 0) punkte.push({ icon: "📖", titel: "LEXIS-Vokabeln", detail: `${lex.wdh.length} Wdh · ${lex.neu.length} neu`, tab: "lexis" });
    // Schwaches Fach an 2 Fixtagen (Di/Do)
    if (schwach && (d.getDay() === 2 || d.getDay() === 4)) {
      punkte.push({ icon: "🎯", titel: `Schwaches Fach: ${schwach.name}`, detail: `Ø ${schwach.schnitt} — gezielt üben`, tab: "flashcards" });
    }
    // Sonntag: Wochen-Rückblick
    if (d.getDay() === 0) punkte.push({ icon: "🔬", titel: "Wochen-Rückblick", detail: "Lernlabor & Sprachreport ansehen", tab: "lernlabor" });

    tage.push({ datum, wochentag: WOCHENTAGE[d.getDay()], heute: datum === heuteIso, punkte });
  }
  return tage;
}
