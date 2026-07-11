import type { DB } from "../database/schema";
import type { SpaceId } from "./redOsSpaces";
import { iso } from "../utils/date";
import { computeHome } from "../apps/home/home/services/HomeService";
import { fsrsFaellige } from "../apps/learning/recall/services/FsrsService";

/* 📡 Live-Status je Space-Kachel (Phase 6): EINE Ableitung für die
 * „Deine Bereiche"-Kacheln auf dem Dashboard — echte Zahlen statt
 * statischer Beschreibung. Rein lesend; unbekannte Spaces → null
 * (die Kachel fällt auf ihre normale Beschreibung zurück). */

export function spaceLiveStatusAlle(db: DB): Partial<Record<SpaceId, string>> {
  const home = computeHome(db);
  const heute = iso(new Date());
  const status: Partial<Record<SpaceId, string>> = {};

  const faellig = fsrsFaellige(db.flashcards || []).length;
  status.learning = faellig > 0 ? `🃏 ${faellig} Karte${faellig === 1 ? "" : "n"} fällig — jetzt üben` : "✅ Keine Karten fällig";

  status.finance = `${home.monat.bilanz >= 0 ? "＋" : "−"}${Math.abs(home.monat.bilanz).toFixed(0)} CHF Monatsbilanz`;

  const notizen = (db.redOs?.notizen || []).filter((n) => !n.vorlage);
  // TQ-W5-Bugfix: geaendert ist ein UTC-Zeitstempel — erst in die LOKALE
  // Tagesgrenze umrechnen, sonst zaehlt die Kachel abends (22-24 Uhr CH) falsch.
  const heuteBearbeitet = notizen.filter((n) => n.geaendert && iso(new Date(n.geaendert)) === heute).length;
  status.knowledge = heuteBearbeitet > 0
    ? `🧠 ${heuteBearbeitet} Notiz${heuteBearbeitet === 1 ? "" : "en"} heute bearbeitet`
    : `🧠 ${notizen.length} Notizen im Brain`;

  const chats = db.redOs?.chats?.length ?? 0;
  status.council = chats > 0 ? `💬 ${chats} Chat${chats === 1 ? "" : "s"} mit deinem Team` : "🤖 Team bereit — frag etwas";

  status.health = home.habitsTotal > 0
    ? `${home.habitsDone}/${home.habitsTotal} Gewohnheiten heute`
    : "Leg deine erste Gewohnheit an";

  const orte = db.atlas?.orte?.length ?? 0;
  if (orte > 0) status.atlas = `📍 ${orte} gespeicherte${orte === 1 ? "r" : ""} Ort${orte === 1 ? "" : "e"}`;

  return status;
}
