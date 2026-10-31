import { describe, expect, it } from "vitest";
import type { KalenderEvent } from "../../../../database/schema";
import { bekannteTerminDauer, kalenderMarkierungen, LEERE_KALENDERSUCHE, parseSmartQuery, sucheKalender, type KalenderSuchfilter } from "./KalenderSuche";

const base = new Date(2026, 9, 24, 12);
const event = (extra: Partial<KalenderEvent> = {}): KalenderEvent => ({ id: "test", title: "Meeting #Projekt @Lea", date: "2026-10-25", endDate: "", time: "09:00", endTime: "10:00", ort: "Testort", catId: "k1", recur: "none", recurUntil: "", note: "#Planung", prio: "hoch", ...extra });
const search = (events: KalenderEvent[], filter: Partial<KalenderSuchfilter> = {}, query = "") => sucheKalender(events, query, { ...LEERE_KALENDERSUCHE, ...filter }, base);

describe("lokale Kalender-Zusatzsuche", () => {
  it.each([
    ["morgen", "", "2026-10-25"], ["Meeting morgen", "Meeting", "2026-10-25"],
    ["Meeting nächsten Freitag", "Meeting", "2026-10-30"], ["Meeting in 2 Wochen", "Meeting", "2026-11-07"],
    ["Meeting 2026-11-01", "Meeting", "2026-11-01"], ["Meeting 31.02.2026", "Meeting 31.02.2026", null],
    ["Notiz ohne Datum", "Notiz ohne Datum", null], ["", "", null],
  ])("zerlegt %s nachvollziehbar", (query, text, datum) => expect(parseSmartQuery(query!, base)).toEqual({ text, datum }));
  it("schaltet Datumsphrasen nicht ungefragt für bestehende Textsuchen ein", () => {
    expect(search([event()], {}, "Meeting morgen")).toEqual([]);
    expect(search([event()], { datumssprache: true }, "Meeting morgen")).toHaveLength(1);
    expect(parseSmartQuery("in 999999999999999 Tagen", base).datum).toBeNull();
  });
  it("erkennt Unicode-Tags und Personen, nicht E-Mails oder URL-Fragmente", () => {
    const text = "#Übung #u\u0308bung @Lea #Plan @lea name@example.org https://example.org/#kein ( #Teil) [@Zoe]";
    expect(kalenderMarkierungen(text, "#")).toEqual(["übung", "plan", "teil"]);
    expect(kalenderMarkierungen(text, "@")).toEqual(["lea", "zoe"]);
  });
  it("kombiniert Tags, Personen, Ort, Priorität und Status ohne Mutation", () => {
    const events = [event({ status: "verpasst" }), event({ id: "other", prio: "niedrig" })];
    const before = structuredClone(events);
    expect(search(events, { tag: "#PROJEKT", person: "@LEA", ort: "testort", prio: "hoch", status: "verpasst", nurNotizen: true })).toEqual([events[0]]);
    expect(search(events, { tag: "projektchen" })).toEqual([]);
    expect(search(events, { status: "offen" })).toEqual([events[1]]);
    expect(events).toEqual(before);
  });
  it("bezieht mehrtägige Überschneidungen und inklusive Tagesgrenzen ein", () => {
    const events = [event({ date: "2026-10-23", endDate: "2026-10-26" }), event({ id: "later", date: "2026-10-27" })];
    expect(search(events, { von: "2026-10-24", bis: "2026-10-25" })).toEqual([events[0]]);
    expect(search(events, { datumssprache: true }, "morgen")).toEqual([events[0]]);
  });
  it("schätzt fehlende Dauern nicht und rechnet Zeitumstellung in Kalenderzeit", () => {
    expect(bekannteTerminDauer(event({ date: "2026-10-24", endDate: "2026-10-25", time: "23:30", endTime: "00:30" }))).toBe(60);
    expect(bekannteTerminDauer(event({ endTime: "" }))).toBeNull();
    expect(bekannteTerminDauer(event({ time: "" }))).toBeNull();
    expect(bekannteTerminDauer(event({ endTime: "08:00" }))).toBeNull();
    const events = [event(), event({ id: "unknown", endTime: "" }), event({ id: "all-day", time: "", endTime: "" })];
    expect(search(events, { minDauer: "60", maxDauer: "60" })).toEqual([events[0]]);
    expect(search(events, { nurGanztag: true })).toEqual([events[2]]);
  });
});
