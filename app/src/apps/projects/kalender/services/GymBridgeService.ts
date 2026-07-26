import type { DB, KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { naechstesTraining, wochenZiel } from "../../../health/gym/services/GymRotationService";
import { leseGymLogs } from "../../../health/gym/services/GymService";

/* 🏋️ Gym → Kalender (Welle G7). Muster HealthBridgeService: VIRTUELLE Events,
 * rein aus der Rotation abgeleitet — es werden KEINE echten Einträge
 * geschrieben (sonst Karteileichen, sobald eine Einheit verschoben wird). */

const HORIZONT_TAGE = 14;
const MAX_FOLGE = 3; // nach 3 Trainingstagen in Folge plant die Projektion einen Ruhetag

function tagAb(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return iso(d);
}

/** Bereits absolvierte Trainingstage in Folge, bis heute zurückgezählt. */
function folgeBisHeute(db: DB): number {
  const tage = new Set(leseGymLogs(db).map((log) => log.datum));
  let n = 0;
  while (tage.has(tagAb(-n))) n++;
  return n;
}

/** G7.1 — Die nächsten 14 Tage der Rotation als virtuelle Kalender-Events.
 * Projektion: wochenZiel Einheiten je 7-Tage-Block, nie mehr als 3 Trainings-
 * tage in Folge; Ruhetage erzeugen kein Event. Heute schon trainiert ⇒ die
 * Projektion beginnt morgen und zählt die heutige Folge mit. */
export function gymPlanAsEvents(db: DB): KalenderEvent[] {
  const ziel = wochenZiel(db);
  const heuteTrainiert = leseGymLogs(db).some((log) => log.datum === tagAb(0));
  const start = heuteTrainiert ? 1 : 0;
  let folge = heuteTrainiert ? folgeBisHeute(db) : 0;
  let einheit = 0;
  const proBlock = new Map<number, number>();
  const events: KalenderEvent[] = [];

  for (let tag = start; tag < start + HORIZONT_TAGE; tag++) {
    const block = Math.floor((tag - start) / 7);
    const imBlock = proBlock.get(block) ?? 0;
    if (imBlock >= ziel || folge >= MAX_FOLGE) {
      folge = 0; // Ruhetag — kein Event
      continue;
    }
    const plan = naechstesTraining(db, einheit);
    const datum = tagAb(tag);
    events.push({
      id: `gym_${datum}`,
      title: `Gym · ${plan.name}`,
      date: datum,
      endDate: datum,
      time: "",
      endTime: "",
      ort: "",
      catId: "k1",
      recur: "none",
      recurUntil: "",
      note: `${plan.fokus} · aus der RED-Gym-Rotation abgeleitet (verschiebt sich automatisch mit).`,
    });
    proBlock.set(block, imBlock + 1);
    folge++;
    einheit++;
  }
  return events;
}
