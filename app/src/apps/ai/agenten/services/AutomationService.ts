import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import {
  findeDuplikate,
  findeVeraltete,
  holeOderErstelleDaily,
  holeOderErstelleWeekly,
  kalenderwoche,
  leseRedOs,
  offeneAufgaben,
  ros,
} from "../../../brain/wissen/services/WissenService";
import { baueWochenZusammenfassung, merkeEreignis, speichereWochenZusammenfassung } from "./MemoryService";
import { lexisErinnerung, lexisPausenInfo } from "../../../learning/lexis/services/LexisService";

/* ============================================================
 * RED OS — Automationen. Regelbasiert, lauffähig OHNE KI:
 * - Daily Brain Update (1× pro Tag beim App-Start)
 * - Weekly Reflection (sonntags, 1× pro Woche)
 * - Duplikate & veraltete Notizen erkennen
 * - Aufgaben (- [ ]) aus Notizen sichtbar machen
 * ============================================================ */

function log(db: DB, typ: "daily" | "weekly" | "hinweis" | "duplikat" | "veraltet", text: string) {
  const r = ros(db);
  r.automatikLog = [{ id: uid(), zeit: new Date().toISOString(), typ, text }, ...r.automatikLog].slice(0, 60);
}

/** Läuft bei jedem App-Start; tut nur 1× pro Tag wirklich etwas. Gibt zurück, ob etwas passiert ist. */
export function dailyBrainUpdate() {
  return (db: DB) => {
    const heute = iso(new Date());
    const r = ros(db);
    if (r.letzterDailyRun === heute) return;
    r.letzterDailyRun = heute;

    // 1) Daily Note sicherstellen
    const daily = holeOderErstelleDaily(db);
    if (daily.mutator) {
      daily.mutator(db);
      log(db, "daily", "Daily Note für heute angelegt.");
    }

    // 2) Analyse: Duplikate & veraltete Notizen
    const notizen = leseRedOs(db).notizen;
    const dups = findeDuplikate(notizen);
    if (dups.length) log(db, "duplikat", `${dups.length} doppelte${dups.length === 1 ? "r" : ""} Notiz-Titel: ${dups.slice(0, 3).map(([a]) => `„${a.titel}"`).join(", ")}${dups.length > 3 ? " …" : ""}`);
    const alt = findeVeraltete(notizen);
    if (alt.length) log(db, "veraltet", `${alt.length} Notiz${alt.length === 1 ? "" : "en"} seit >90 Tagen unberührt — prüfen oder archivieren.`);

    // 3) Hinweise aus App-Daten
    const morgen = iso(new Date(Date.now() + 86400000));
    const pruefungMorgen = (db.pruefungen || []).filter((p) => p.date === heute || p.date === morgen);
    pruefungMorgen.forEach((p) => log(db, "hinweis", `✏️ Prüfung „${p.titel}" ${p.date === heute ? "HEUTE" : "morgen"} — Karten wiederholen!`));
    const ueberfaellig = (db.hausaufgaben || []).filter((h) => !h.done && h.faellig && h.faellig < heute).length;
    if (ueberfaellig) log(db, "hinweis", `📚 ${ueberfaellig} Hausaufgabe${ueberfaellig === 1 ? "" : "n"} überfällig.`);

    // 4) 🦁 RED Lexis: „lange nicht gelernt"-Erinnerung (Säule 7)
    const pause = lexisPausenInfo(db);
    if (pause) {
      lexisErinnerung(pause)(db);
      log(db, "hinweis", `🦁 RED Lexis: ${pause.tage} Tage nicht geübt — Erinnerung in den Chat gelegt (${pause.faellig} fällig).`);
    }

    merkeEreignis("Daily Brain Update gelaufen.", "automation")(db);
    log(db, "daily", "Daily Brain Update abgeschlossen.");

    // 4) Weekly Reflection (sonntags)
    const woche = kalenderwoche();
    if (new Date().getDay() === 0 && r.letzteWeeklyWoche !== woche) {
      r.letzteWeeklyWoche = woche;
      const weekly = holeOderErstelleWeekly(db);
      if (weekly.mutator) weekly.mutator(db);
      speichereWochenZusammenfassung(baueWochenZusammenfassung(db))(db);
      log(db, "weekly", `Weekly Reflection ${woche} angelegt + Wochen-Zusammenfassung ins Gedächtnis geschrieben.`);
    }
  };
}

/** Aufgaben aus Notizen (- [ ]) als To-Do übernehmen. */
export function uebernimmAufgabe(text: string, notizTitel: string) {
  return (db: DB) => {
    db.todos = [
      { id: uid(), text: `${text} (aus 🧠 ${notizTitel})`, done: false, prio: "mittel" },
      ...(db.todos || []),
    ];
    merkeEreignis(`Aufgabe aus Notiz „${notizTitel}" übernommen: ${text}`, "automation")(db);
  };
}

export { offeneAufgaben, findeDuplikate, findeVeraltete };
