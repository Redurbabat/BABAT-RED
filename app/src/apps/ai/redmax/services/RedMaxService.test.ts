import { afterEach, describe, expect, it } from "vitest";
import { ziehPlan, redmaxTier } from "./RedMaxService";
import { dbStore } from "../../../../database/store";
import { ros } from "../../../brain/wissen/services/WissenService";
import type { RedMaxRun, RedMaxSchritt } from "../../../../database/schema";

describe("ziehPlan", () => {
  const ziel = "Lexis verbessern";

  it("parses a clean JSON plan object", () => {
    const antwort = JSON.stringify({
      ziel: "Lexis verbessern",
      module: ["lexis"],
      vorhanden: "Basis-Lexikon",
      fehlt: "Audio-Training",
      risiken: ["Umfang"],
      schritte: [{ titel: "Audio-Tab bauen", werkzeug: "create", pfad: "lexis/Audio.tsx", begruendung: "fehlt" }],
    });
    const plan = ziehPlan(antwort, ziel);
    expect(plan.schritte).toHaveLength(1);
    expect(plan.schritte[0].titel).toBe("Audio-Tab bauen");
    expect(plan.module).toEqual(["lexis"]);
  });

  it("strips a markdown code fence around the JSON", () => {
    const antwort = "```json\n" + JSON.stringify({ ziel, module: [], vorhanden: "", fehlt: "", risiken: [], schritte: [{ titel: "X" }] }) + "\n```";
    const plan = ziehPlan(antwort, ziel);
    expect(plan.schritte).toHaveLength(1);
  });

  it("strips prose surrounding the JSON object", () => {
    const antwort = `Hier ist mein Plan:\n${JSON.stringify({ ziel, module: [], vorhanden: "", fehlt: "", risiken: [], schritte: [{ titel: "Y" }] })}\nHoffe das hilft!`;
    const plan = ziehPlan(antwort, ziel);
    expect(plan.schritte).toHaveLength(1);
    expect(plan.schritte[0].titel).toBe("Y");
  });

  it("returns an empty plan (not a throw) for unparseable text", () => {
    const plan = ziehPlan("Das ist gar kein JSON.", ziel);
    expect(plan.schritte).toEqual([]);
    expect(plan.ziel).toBe(ziel);
  });

  it("caps schritte at 8 and drops steps without a titel", () => {
    const schritte = Array.from({ length: 12 }, (_, i) => ({ titel: `Schritt ${i}` }));
    schritte.push({ titel: "" } as { titel: string });
    const antwort = JSON.stringify({ ziel, module: [], vorhanden: "", fehlt: "", risiken: [], schritte });
    const plan = ziehPlan(antwort, ziel);
    expect(plan.schritte).toHaveLength(8);
  });
});

describe("redmaxTier (verworfene Runs zählen nicht)", () => {
  const okSteps = (n: number): RedMaxSchritt[] => Array.from({ length: n }, () => ({ titel: "s", status: "ok" as const }));
  const run = (status: RedMaxRun["status"], schritte: RedMaxSchritt[]): RedMaxRun =>
    ({ id: "r" + Math.round(performance.now() * 1000) + schritte.length, ziel: "z", status, phase: "bericht", schritte, log: [], zeit: "" });
  const setRuns = (runs: RedMaxRun[]) => dbStore.update((db) => { ros(db).redmax = { runs }; });

  afterEach(() => dbStore.update((db) => { ros(db).redmax = { runs: [] }; }));

  it("ein verworfener Run mit 12 ok-Schritten treibt den Tier NICHT auf auto", () => {
    setRuns([run("verworfen", okSteps(12))]);
    expect(redmaxTier(dbStore.getSnapshot())).toBe("watch");
  });

  it("ein fertiger Run mit 12 ok-Schritten treibt den Tier auf auto", () => {
    setRuns([run("fertig", okSteps(12))]);
    expect(redmaxTier(dbStore.getSnapshot())).toBe("auto");
  });

  it("verworfene Schritte werden aus der Zählbasis genommen (bleibt watch trotz fertigem Mini-Run)", () => {
    setRuns([run("fertig", okSteps(2)), run("verworfen", okSteps(50))]);
    // nur 2 gezählte Läufe -> unter der queue-Schwelle -> watch
    expect(redmaxTier(dbStore.getSnapshot())).toBe("watch");
  });
});
