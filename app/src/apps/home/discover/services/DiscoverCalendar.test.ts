import { describe, expect, it } from "vitest";
import { baueEntdeckungen } from "./DiscoverService";
import { dbStore } from "../../../../database/store";
import type { DB, KalenderEvent } from "../../../../database/schema";

/* Prüft die neuen Kalender-Tages-Insights in RED Discover (fließen automatisch
 * in den Morning Brief). Deterministisch: fester heute-String + injizierte Events. */

const HEUTE = "2026-03-10";
const MORGEN = "2026-03-11";

function ev(over: Partial<KalenderEvent>): KalenderEvent {
  return { id: "e" + Math.round(over.date === MORGEN ? 2 : 1) + (over.title || ""), title: "Termin", date: HEUTE, endDate: "", time: "", endTime: "", ort: "", catId: "", recur: "none", recurUntil: "", note: "", ...over };
}

function mitKalender(events: KalenderEvent[]): DB {
  return { ...dbStore.getSnapshot(), kalender: events } as DB;
}

describe("baueEntdeckungen — Kalender-Insights", () => {
  it("meldet Termine heute (höchste Priorität) mit Uhrzeit und Titel", () => {
    const db = mitKalender([ev({ title: "Zahnarzt", time: "09:30" }), ev({ title: "Lernen", time: "14:00" })]);
    const ins = baueEntdeckungen(db, HEUTE);
    const heute = ins.find((e) => e.titel.includes("Termine heute") || e.titel.includes("Termin heute"));
    expect(heute).toBeTruthy();
    expect(heute!.detail).toContain("Zahnarzt"); // frühester zuerst
    expect(heute!.prio).toBe(0);
  });

  it("meldet Termine morgen als Vorbereitungs-Hinweis", () => {
    const db = mitKalender([ev({ title: "Prüfung", date: MORGEN })]);
    const ins = baueEntdeckungen(db, HEUTE);
    expect(ins.some((e) => e.titel.includes("morgen") && e.detail.includes("Prüfung"))).toBe(true);
  });

  it("erledigte Termine erscheinen nicht", () => {
    const db = mitKalender([ev({ title: "Erledigt", erledigt: true })]);
    const ins = baueEntdeckungen(db, HEUTE);
    expect(ins.some((e) => e.detail.includes("Erledigt"))).toBe(false);
  });
});
