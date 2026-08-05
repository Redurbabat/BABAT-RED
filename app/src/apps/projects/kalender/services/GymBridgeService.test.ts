import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { rotationVor } from "../../../health/gym/services/GymRotationService";
import { gymPlanAsEvents } from "./GymBridgeService";

function db(patch?: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch?.(d);
  return d;
}

describe("GymBridgeService (Welle G7) — virtuelle Kalender-Events", () => {
  it("leere Rotation: beginnt heute mit Pull A, plant Ruhetage, schreibt NICHTS in die DB", () => {
    const d = db();
    const events = gymPlanAsEvents(d);
    expect(events[0].date).toBe(iso(new Date()));
    expect(events[0].title).toBe("Gym · Pull A");
    expect(events[0].id).toBe(`gym_${iso(new Date())}`);
    // Wochenziel 5 über 14 Tage → 10 Einheiten, 4 Ruhetage ohne Event
    expect(events).toHaveLength(10);
    // rein abgeleitet: keine echten Kalender-Einträge entstanden
    expect(d.kalender).toHaveLength(0);
  });

  it("nie mehr als 3 Trainingstage in Folge in der Projektion", () => {
    const events = gymPlanAsEvents(db());
    const tage = new Set(events.map((e) => e.date));
    let folge = 0;
    for (let n = 0; n < 14; n++) {
      const d = new Date();
      d.setDate(d.getDate() + n);
      if (tage.has(iso(d))) { folge++; expect(folge).toBeLessThanOrEqual(3); }
      else folge = 0;
    }
  });

  it("Position mitten im Zyklus: heute steht die Einheit an der Position an", () => {
    const d = db();
    rotationVor()(d);
    rotationVor()(d); // Pull A + Push A erledigt → Legs an der Reihe
    const events = gymPlanAsEvents(d);
    expect(events[0].title).toBe("Gym · Legs");
    expect(events[1].title).toBe("Gym · Pull B");
  });

  it("heute schon trainiert: Projektion beginnt morgen", () => {
    const d = db((x) => {
      x.redOs!.gym = { logs: [{ id: "l1", datum: iso(new Date()), uebungId: "kniebeuge", gewicht: 60, wdh: 8, saetze: 1 }] };
    });
    const events = gymPlanAsEvents(d);
    expect(events[0].date > iso(new Date())).toBe(true);
  });
});
