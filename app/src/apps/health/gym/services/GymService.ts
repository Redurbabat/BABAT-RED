import type { DB, GymLog } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* 🏋️ RED Gym — Trainings-Log (Nachtschicht Block 5). Rein lokal in
 * DB.redOs.gym (additiv, selbstheilend). Lesen über leseRedOs-KOPIE,
 * Schreiben über ros(db) in-place — Muster ChallengeService. */

export function leseGymLogs(db: DB): GymLog[] {
  const r = leseRedOs(db);
  return Array.isArray(r.gym?.logs) ? r.gym.logs : [];
}

function logsInPlace(db: DB): GymLog[] {
  const r = ros(db);
  if (!r.gym || !Array.isArray(r.gym.logs)) r.gym = { logs: [] };
  return r.gym.logs;
}

export function addGymLog(uebungId: string, gewicht: number, wdh: number, saetze: number) {
  return (db: DB) => {
    logsInPlace(db).push({
      id: uid(),
      datum: iso(new Date()),
      uebungId,
      gewicht: Math.max(0, gewicht),
      wdh: Math.max(1, Math.round(wdh)),
      saetze: Math.max(1, Math.round(saetze)),
    });
  };
}

export function loescheGymLog(id: string) {
  return (db: DB) => {
    const arr = logsInPlace(db);
    const i = arr.findIndex((l) => l.id === id);
    if (i >= 0) arr.splice(i, 1);
  };
}

/** Verlauf je Übung (neueste zuerst) — für die Fortschritts-Anzeige. */
export function verlaufFuer(db: DB, uebungId: string): GymLog[] {
  return leseGymLogs(db)
    .filter((l) => l.uebungId === uebungId)
    .sort((a, b) => b.datum.localeCompare(a.datum));
}

/** Bestleistung (höchstes Gewicht × Wdh als Epley-1RM) je Übung. */
export function bestwert(db: DB, uebungId: string): GymLog | null {
  const logs = verlaufFuer(db, uebungId);
  if (!logs.length) return null;
  return logs.reduce((best, l) =>
    l.gewicht * (1 + l.wdh / 30) > best.gewicht * (1 + best.wdh / 30) ? l : best,
  );
}

/** 📈 Progressions-Vorschlag (Progressive Overload, kuratiert TA-W19):
 * letzter Log der Übung → sanfte Steigerung. Richtwert, kein Trainingsplan:
 * ab 10 Wdh +2.5 kg (und zurück auf 8 Wdh), sonst +1 Wdh beim selben Gewicht. */
export function progressionsVorschlag(db: DB, uebungId: string): { letzter: GymLog; gewicht: number; wdh: number } | null {
  const letzter = verlaufFuer(db, uebungId)[0];
  if (!letzter) return null;
  if (letzter.gewicht > 0 && letzter.wdh >= 10) {
    return { letzter, gewicht: Math.round((letzter.gewicht + 2.5) * 10) / 10, wdh: 8 };
  }
  return { letzter, gewicht: letzter.gewicht, wdh: letzter.wdh + 1 };
}
