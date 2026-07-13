import { describe, expect, it } from "vitest";
import type { KalenderEvent } from "../../../../database/schema";
import { eventDurationMinutes, loadPercent, scheduledMinutes, sortChronologically } from "./CalendarMetricsService";

function event(overrides: Partial<KalenderEvent>): KalenderEvent {
  return {
    id: "event",
    title: "Termin",
    date: "2026-07-13",
    endDate: "",
    time: "",
    endTime: "",
    ort: "",
    catId: "k1",
    recur: "none",
    recurUntil: "",
    note: "",
    ...overrides,
  };
}

describe("Calendar metrics", () => {
  it("uses explicit duration and a 30 minute fallback", () => {
    expect(eventDurationMinutes(event({ time: "09:00", endTime: "10:15" }))).toBe(75);
    expect(eventDurationMinutes(event({ time: "09:00" }))).toBe(30);
    expect(eventDurationMinutes(event({}))).toBe(0);
  });

  it("computes daily load without exceeding 100 percent", () => {
    const events = [event({ time: "08:00", endTime: "10:00" }), event({ id: "b", time: "11:00", endTime: "12:00" })];
    expect(scheduledMinutes(events, "2026-07-13")).toBe(180);
    expect(loadPercent(events, "2026-07-13", 360)).toBe(50);
    expect(loadPercent(events, "2026-07-13", 60)).toBe(100);
  });

  it("sorts all-day and timed entries chronologically", () => {
    const events = [event({ id: "late", date: "2026-07-14" }), event({ id: "timed", time: "14:00" }), event({ id: "early", time: "08:00" })];
    expect(sortChronologically(events).map((item) => item.id)).toEqual(["early", "timed", "late"]);
  });
});
