import { describe, expect, it } from "vitest";
import type { KalenderEvent } from "../../../../database/schema";
import { exportCsv, parseCsv } from "./CsvService";
import { exportIcs, parseIcs } from "./IcsService";
import { leseKalenderDetails } from "./KalenderExportDetails";

const event: KalenderEvent = {
  id: "synthetic", title: 'Test, "Plan" 🧪', date: "2026-10-24", endDate: "2026-10-24", time: "09:30", endTime: "10:30",
  ort: "Test; Raum", catId: "category", recur: "daily", recurUntil: "2026-10-27", note: "Test\\neu\nNächste Zeile, mehr;",
  prio: "hoch", erledigt: false, checklist: [{ id: "item", text: 'Test, "Text" 🧪\nzweite Zeile', done: true }],
  farbe: "#abcdef", status: "verpasst", ausnahmen: ["2026-10-25", "2026-10-26"], url: "https://example.org/test?a=1&b=2",
};

describe("CSV/ICS-Kalenderdetails ohne Verlust alter Felder", () => {
  it.each([["CSV", exportCsv, parseCsv], ["ICS", exportIcs, parseIcs]] as const)("%s erhält neue und vorhandene Felder beim Rückimport", (_name, write, read) => {
    const result = read(write([event]));
    const { id: _id, ...expected } = event;
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ ...expected, id: expect.any(String) });
    expect(result[0].id).not.toBe(event.id);
  });
  it("liest alte CSV-Dateien mit zehn Spalten weiterhin ein", () => {
    const text = 'Titel,Datum,Bis,Zeit,BisZeit,Ort,Kategorie,Wiederholung,WiederholenBis,Notiz\r\nTest,2026-10-24,,09:30,10:30,Raum,cat,weekly,,Alt';
    expect(parseCsv(text)[0]).toEqual({ id: expect.any(String), title: "Test", date: "2026-10-24", endDate: "", time: "09:30", endTime: "10:30", ort: "Raum", catId: "cat", recur: "weekly", recurUntil: "", note: "Alt" });
  });
  it("behält Ganztagsdaten über die lokale Zeitumstellung hinweg und verwendet DATE-Ausnahmen", () => {
    const e = { ...event, time: "", endTime: "", endDate: "2026-10-25" };
    const text = exportIcs([e]);
    expect(text).toContain("DTSTART;VALUE=DATE:20261024");
    expect(text).toContain("DTEND;VALUE=DATE:20261026");
    expect(text).toContain("EXDATE;VALUE=DATE:20261025,20261026");
    expect(parseIcs(text)[0]).toEqual({ ...e, id: expect.any(String) });
  });
  it("verwendet bei lokalen Uhrzeiten passende EXDATE und ein lokales inklusives UNTIL", () => {
    const text = exportIcs([event]);
    expect(text).toContain("EXDATE:20261025T093000,20261026T093000");
    expect(text).toContain("RRULE:FREQ=DAILY;UNTIL=20261027T235959\r\n");
  });
  it("liest mehrere EXDATE-Zeilen ohne Metadaten und ohne letzte-Zeile-Verlust", () => {
    const text = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nSUMMARY:Alt\r\nDTSTART;VALUE=DATE:20261024\r\nEXDATE;VALUE=DATE:20261025\r\nEXDATE;VALUE=DATE:20261026,20261025\r\nURL:javascript:alert(1)\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
    expect(parseIcs(text)[0].ausnahmen).toEqual(["2026-10-25", "2026-10-26"]);
    expect(parseIcs(text)[0]).not.toHaveProperty("url");
  });
  it("faltet UTF-8 ohne beschädigte Emojis auf höchstens 75 Bytes je Zeile", () => {
    const title = "Ü 🧪 ".repeat(60);
    const text = exportIcs([{ ...event, title }]);
    for (const line of text.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(parseIcs(text)[0].title).toBe(title);
    expect(text).not.toContain("�");
  });
  it("beschränkt Metadaten strikt auf validierte optionale Kalenderfelder", () => {
    expect(leseKalenderDetails("kaputt")).toEqual({});
    expect(leseKalenderDetails('{"version":2,"farbe":"#abcdef"}')).toEqual({});
    const details = leseKalenderDetails(JSON.stringify({ version: 1, id: "overwrite", title: "overwrite", status: "falsch", url: "file:///private", farbe: "url(x)", ausnahmen: ["2026-02-30", "2026-10-25", false], checklist: [{ id: "ok", text: "Test", done: true, unsafe: "x" }, { id: "bad", text: "Text", done: "true" }], __proto__: { unsafe: "x" } }));
    expect(details).toEqual({ ausnahmen: ["2026-10-25"], checklist: [{ id: "ok", text: "Test", done: true }] });
    expect({}).not.toHaveProperty("unsafe");
  });
});
