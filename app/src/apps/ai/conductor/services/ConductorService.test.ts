import { afterEach, describe, expect, it } from "vitest";
import { tick } from "./ConductorService";
import { dbStore } from "../../../../database/store";
import { ros } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";

/* tick() = der 1×/Tag-Autonomie-Scheduler mit Boot-/autoStart-/erzwinge-Gate.
 * Getestet wird die GATE-Logik (nicht die Workflow-Inhalte). */

const heute = iso(new Date());
const laenge = () => dbStore.getSnapshot().redOs?.conductor?.ticks.length ?? 0;

afterEach(() => dbStore.update((db) => { ros(db).conductor = { ticks: [] }; }));

describe("ConductorService.tick — Gate-Logik", () => {
  it("frischer tick setzt letzterTag und legt genau einen Tick an", () => {
    dbStore.update((db) => { ros(db).conductor = { ticks: [] }; });
    dbStore.update(tick());
    expect(dbStore.getSnapshot().redOs?.conductor?.letzterTag).toBe(heute);
    expect(laenge()).toBe(1);
  });

  it("zweiter tick am selben Tag ist ein No-op", () => {
    dbStore.update((db) => { ros(db).conductor = { ticks: [] }; });
    dbStore.update(tick());
    dbStore.update(tick());
    expect(laenge()).toBe(1);
  });

  it("erzwinge:true läuft trotz gleichem Tag", () => {
    dbStore.update((db) => { ros(db).conductor = { ticks: [], letzterTag: heute }; });
    dbStore.update(tick({ erzwinge: true }));
    expect(laenge()).toBe(1);
  });

  it("ausBoot mit autoStart:false → No-op (kein Tick)", () => {
    dbStore.update((db) => { ros(db).conductor = { ticks: [], autoStart: false }; });
    dbStore.update(tick({ ausBoot: true }));
    expect(laenge()).toBe(0);
  });
});
