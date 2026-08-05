/* Kern-Kalender-Fix (Dauerlauf Welle 11): expandEvents parste e.date als UTC
 * und formatierte lokal → in Zeitzonen westlich von UTC rutschte JEDE
 * wiederkehrende Serie einen Tag nach vorn (Befund der Review-Wellen 6/8).
 * TZ wird hier VOR dem ersten Date-Aufruf gesetzt (Node/Linux: wirksam). */
(globalThis as unknown as { process: { env: Record<string, string> } }).process.env.TZ = "America/New_York";

import { describe, it, expect } from "vitest";
import { expandEvents } from "./KalenderService";
import type { KalenderEvent } from "../../../../database/schema";

const basis = (teil: Partial<KalenderEvent>): KalenderEvent => ({
  id: "e1", title: "Training (Montag)", date: "2026-07-27", endDate: "", time: "",
  endTime: "", ort: "", catId: "k1", recur: "weekly", recurUntil: "", note: "", ...teil,
});

describe("expandEvents — zeitzonenfest (America/New_York)", () => {
  it("weekly bleibt auf dem Kalendertag (Montag 27.07. rutscht NICHT auf den 26.)", () => {
    expect(new Date().getTimezoneOffset()).toBeGreaterThan(0); // TZ westlich von UTC aktiv
    const treffer = expandEvents([basis({})], "2026-07-26", "2026-08-10");
    expect(treffer.map((t) => t.date)).toEqual(["2026-07-27", "2026-08-03", "2026-08-10"]);
    for (const t of treffer) {
      const [y, m, d] = t.date.split("-").map(Number);
      expect(new Date(y, m - 1, d).getDay()).toBe(1); // immer Montag
    }
  });

  it("daily und monthly halten den Anker-Tag", () => {
    const daily = expandEvents([basis({ recur: "daily", date: "2026-07-27" })], "2026-07-27", "2026-07-29");
    expect(daily.map((t) => t.date)).toEqual(["2026-07-27", "2026-07-28", "2026-07-29"]);
    const monthly = expandEvents([basis({ recur: "monthly", date: "2026-01-31" })], "2026-01-01", "2026-03-31");
    expect(monthly.map((t) => t.date)).toEqual(["2026-01-31", "2026-02-28", "2026-03-31"]);
  });

  it("recurUntil kappt inklusiv; leeres recurUntil läuft bis zum Fenster-Ende", () => {
    const gekappt = expandEvents([basis({ recurUntil: "2026-08-03" })], "2026-07-01", "2026-09-01");
    expect(gekappt.map((t) => t.date)).toEqual(["2026-07-27", "2026-08-03"]);
    const offen = expandEvents([basis({})], "2026-07-27", "2026-08-03");
    expect(offen).toHaveLength(2);
  });

  it("Event mit Startdatum NACH recurUntil erzeugt keine Vorkommen (Geister-Guard)", () => {
    const geister = expandEvents([basis({ date: "2027-01-04", recurUntil: "2026-12-31" })], "2026-12-01", "2027-02-01");
    expect(geister).toHaveLength(0);
  });
});
