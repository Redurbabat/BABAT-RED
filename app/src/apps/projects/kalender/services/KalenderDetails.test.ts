import { describe, expect, it } from "vitest";
import type { DB, KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { addEvent, duplicateEvent, expandEvents, toggleEventErledigt, updateEvent } from "./KalenderService";
import { lokalesKalenderDatum, normalisiereTerminUrl, serienAusnahmen, terminEntwurf, terminFarbe, terminFehler, terminStatus } from "./KalenderEventDetails";
import { previewNextOccurrences } from "./RecurrencePreviewService";

const event = (extra: Partial<KalenderEvent> = {}): KalenderEvent => ({
  id: "synthetic-series", title: "Synthetische Serie", date: "2026-10-24", endDate: "", time: "09:00", endTime: "10:00",
  ort: "Test", catId: "test", recur: "daily", recurUntil: "2026-10-27", note: "Test", prio: "hoch",
  checklist: [{ id: "item", text: "Nur Testdaten", done: true }], ...extra,
});

describe("verlustfreie Kalenderdetails", () => {
  it("bearbeitet die gespeicherte Serie statt des ausgewählten Vorkommens und isoliert Abbrechen", () => {
    const original = event({ ausnahmen: ["2026-10-25"] });
    const draft = terminEntwurf([original], { ...original, date: "2026-10-27" })!;
    expect(draft.date).toBe("2026-10-24");
    expect(draft.prio).toBe("hoch");
    draft.checklist![0].done = false;
    draft.ausnahmen!.push("2026-10-26");
    expect(original.checklist![0].done).toBe(true);
    expect(original.ausnahmen).toEqual(["2026-10-25"]);
    expect(terminEntwurf([], original)).toBeNull();
    expect(draft).not.toHaveProperty("id");
  });
  it("Anlegen, Speichern und Duplizieren teilen keine verschachtelten Daten", () => {
    const input = event();
    const db = { kalender: [] } as unknown as DB;
    const { id: _id, ...draft } = input;
    addEvent(draft)(db);
    draft.checklist![0].text = "Neuer Entwurf";
    expect(db.kalender[0].checklist![0].text).toBe("Nur Testdaten");
    updateEvent(db.kalender[0].id, draft)(db);
    draft.checklist![0].text = "Nicht gespeichert";
    expect(db.kalender[0].checklist![0].text).toBe("Neuer Entwurf");
    duplicateEvent(db.kalender[0].id)(db);
    db.kalender[1].checklist![0].done = false;
    expect(db.kalender[0].checklist![0].done).toBe(true);
    expect(db.kalender[1].id).not.toBe(db.kalender[0].id);
  });
  it.each([undefined, "verpasst", "erledigt"] as const)("hält Status und bisherige Checkbox kohärent (%s)", status => {
    const e = event({ status, erledigt: false });
    const db = { kalender: [e] } as unknown as DB;
    const vorher = terminStatus(e);
    toggleEventErledigt(e.id)(db);
    expect(terminStatus(e)).toBe(vorher === "erledigt" ? "offen" : "erledigt");
    expect(e.erledigt).toBe(vorher !== "erledigt");
    toggleEventErledigt(e.id)(db);
    expect(terminStatus(e)).toBe(vorher === "erledigt" ? "erledigt" : "offen");
  });
  it("prüft lokale Kalenderdaten einschließlich Schaltjahren und Überlauf", () => {
    for (const date of ["2024-02-29", "2026-10-25"]) expect(iso(lokalesKalenderDatum(date)!)).toBe(date);
    expect(lokalesKalenderDatum("0099-01-01")!.getFullYear()).toBe(99);
    for (const date of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-01-00", "2026-1-1", ""]) expect(lokalesKalenderDatum(date)).toBeNull();
    expect(serienAusnahmen(["2026-10-25", "kaputt", "2026-10-25", "2026-10-24"])).toEqual(["2026-10-24", "2026-10-25"]);
  });
  it("akzeptiert nur sichtbare HTTP/HTTPS-Links ohne eingebettete Zugangsdaten", () => {
    expect(normalisiereTerminUrl(" example.org/test ")).toBe("https://example.org/test");
    expect(normalisiereTerminUrl(" ")).toBe("");
    for (const url of ["javascript:alert(1)", "data:text/html,test", "file:///tmp/test", "https://name:secret@example.org", "https://"]) expect(normalisiereTerminUrl(url)).toBeNull();
  });
  it("validiert vor dem Speichern, ohne Termine oder Erinnerungen zu verändern", () => {
    expect(terminFehler(event())).toBeNull();
    for (const extra of [{ title: " " }, { date: "2026-02-30" }, { endDate: "2026-10-23" }, { recurUntil: "2026-10-23" }, { time: "24:00" }, { url: "javascript:alert(1)" }, { farbe: "red" }]) expect(terminFehler(event(extra))).toBeTruthy();
    expect(terminFarbe({ farbe: "url(example.org)" }, "fallback")).toBe("fallback");
    expect(terminFarbe({ farbe: "#AbCdEf" }, "fallback")).toBe("#AbCdEf");
  });
});

describe("Serienausnahmen in Vorschau und tatsächlichem Kalender", () => {
  it("behält über Jahre bestehende Tages-/Wochenserien im sichtbaren Fenster", () => {
    expect(expandEvents([event({ date: "2010-01-01", recurUntil: "" })], "2026-10-24", "2026-10-26").map(e => e.date)).toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
    expect(expandEvents([event({ date: "2010-01-02", recur: "weekly", recurUntil: "" })], "2026-10-24", "2026-10-31").map(e => e.date)).toEqual(["2026-10-24", "2026-10-31"]);
  });
  it.each(["daily", "weekly", "monthly", "yearly"] as const)("%s verschiebt mehrtägige Enden mit und erhält Überlappungen am Fensterrand", recur => {
    const e = event({ recur, date: "2020-10-24", endDate: "2020-10-26", recurUntil: "" });
    const result = expandEvents([e], "2026-10-25", "2026-10-25");
    expect(result).toContainEqual(expect.objectContaining({ date: "2026-10-24", endDate: "2026-10-26" }));
    expect(e.endDate).toBe("2020-10-26");
  });
  it.each([
    ["daily", "2026-10-24", "2026-10-27", ["2026-10-25"], ["2026-10-24", "2026-10-26", "2026-10-27"]],
    ["weekly", "2026-10-24", "2026-11-07", ["2026-10-31"], ["2026-10-24", "2026-11-07"]],
    ["monthly", "2026-01-31", "2026-04-30", ["2026-02-28"], ["2026-01-31", "2026-03-31", "2026-04-30"]],
    ["yearly", "2024-02-29", "2028-02-29", ["2026-02-28"], ["2024-02-29", "2025-02-28", "2027-02-28", "2028-02-29"]],
  ] as const)("%s hält Ausnahmen, Monatsanker und inklusives Serienende ein", (recur, date, recurUntil, excluded, expected) => {
    const e = event({ recur, date, recurUntil, ausnahmen: [...excluded] });
    expect(expandEvents([e], date, recurUntil).map(e => e.date)).toEqual(expected);
    expect(previewNextOccurrences(e, 10)).toEqual(expected);
    expect(e.ausnahmen).toEqual(excluded);
  });
  it("erzeugt jährliche Termine weder vor dem Serienanfang noch nach dem Ende", () => {
    expect(expandEvents([event({ recur: "yearly", date: "2026-10-24", recurUntil: "2027-10-24" })], "2024-01-01", "2029-12-31").map(e => e.date)).toEqual(["2026-10-24", "2027-10-24"]);
  });
  it("ignoriert Ausnahmen für nicht wiederholte Termine und beendet ungültige Vorschauen", () => {
    const e = event({ recur: "none", ausnahmen: ["2026-10-24"] });
    expect(expandEvents([e], e.date, e.date)).toHaveLength(1);
    expect(previewNextOccurrences(e)).toEqual([e.date]);
    expect(previewNextOccurrences({ ...e, date: "2026-02-30" })).toEqual([]);
    expect(previewNextOccurrences(e, NaN)).toEqual([]);
    expect(previewNextOccurrences(e, 0)).toEqual([]);
    expect(previewNextOccurrences(event({ recurUntil: "" }), 1.9)).toHaveLength(1);
  });
});
