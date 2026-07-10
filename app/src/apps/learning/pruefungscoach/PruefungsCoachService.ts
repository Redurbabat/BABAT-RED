import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { leseRedOs } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🧑‍🏫 RED Prüfungs-Coach — Countdown + adaptiver Lernplan.
 * Rein deterministisch & lokal: aus den anstehenden Prüfungen und den
 * Lernkarten des jeweiligen Fachs leitet RED einen Tagesplan ab
 * (Karten/Tag über die verbleibenden Tage) plus Meilensteine.
 * ============================================================ */

export interface CoachPruefung {
  id: string;
  titel: string;
  fachName: string;
  date: string;
  inTagen: number;
  gew: number;
  kartenGesamt: number;
  kartenFaellig: number;
  proTag: number;
  plan: string[];
  dringlichkeit: "gruen" | "gelb" | "rot";
  /** 500er #166: letzte Quiz-Quote in diesem Fach (aus redOs.quizVerlauf). */
  letzteQuote?: { richtig: number; gesamt: number; datum: string };
}

export function coachPruefungen(db: DB, jetzt = new Date()): CoachPruefung[] {
  const heute = iso(jetzt);
  const faecher = db.faecher || [];
  const fachName = (id: string) => faecher.find((f) => f.id === id)?.name || "Fach";

  return (db.pruefungen || [])
    .filter((p) => p.date >= heute)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => {
      const inTagen = Math.max(0, Math.round((new Date(p.date).getTime() - new Date(heute).getTime()) / 86400000));
      const karten = (db.flashcards || []).filter((k) => k.fachId === p.fachId);
      const kartenGesamt = karten.length;
      const kartenFaellig = karten.filter((k) => !k.srsFaellig || k.srsFaellig <= heute).length;
      const tage = Math.max(1, inTagen);
      const proTag = kartenGesamt ? Math.ceil(kartenGesamt / tage) : 0;

      const plan: string[] = [];
      if (inTagen === 0) plan.push("🔴 Heute ist die Prüfung — nur noch kurz alles überfliegen, dann Ruhe bewahren.");
      else {
        if (kartenGesamt > 0) plan.push(`📇 Täglich ~${proTag} Karte(n) wiederholen (${kartenGesamt} gesamt auf ${inTagen} Tage).`);
        else plan.push("📝 Noch keine Lernkarten für dieses Fach — leg welche an (Tipp: Auto-Karten aus deinen Notizen!), dann plane ich dir die Wiederholung.");
        if (inTagen >= 5) plan.push("📚 Bis zur Halbzeit den Stoff einmal komplett durcharbeiten.");
        if (inTagen >= 2) plan.push("🔁 Letzter Tag: nur noch Wiederholen, nichts Neues mehr anfangen.");
        plan.push("😴 Am Abend vorher genug schlafen — Erholung schlägt Nachtschicht.");
      }

      const dringlichkeit: CoachPruefung["dringlichkeit"] = inTagen <= 2 ? "rot" : inTagen <= 6 ? "gelb" : "gruen";
      // 500er #166: jüngstes Quiz-Ergebnis dieses Fachs (quizVerlauf ist neueste-zuerst)
      const q = leseRedOs(db).quizVerlauf.find((x) => x.fachId === p.fachId && x.gesamt > 0);
      const letzteQuote = q ? { richtig: q.richtig, gesamt: q.gesamt, datum: q.datum } : undefined;
      return { id: p.id, titel: p.titel, fachName: fachName(p.fachId), date: p.date, inTagen, gew: p.gew, kartenGesamt, kartenFaellig, proTag, plan, dringlichkeit, letzteQuote };
    });
}
