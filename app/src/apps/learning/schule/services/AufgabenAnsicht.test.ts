import { describe, it, expect } from "vitest";
import {
  tageZwischen, tageBis, hausaufgabeStatus, sortiereHausaufgaben, filtereHausaufgaben,
  gruppiereHausaufgabenNachFach, hausaufgabenKennzahlen, pruefungBucket, pruefungenBoard,
  naechstePruefung, wochenlast,
} from "./AufgabenAnsicht";
import type { HausaufgabeEintrag, PruefungEintrag } from "../../../../database/schema";

const HEUTE = "2026-07-17";
let seq = 0;
function ha(titel: string, faellig: string, done = false, fachId = "m"): HausaufgabeEintrag {
  return { id: "h" + seq++, titel, fachId, faellig, done };
}
function pr(titel: string, date: string, fachId = "m"): PruefungEintrag {
  return { id: "p" + seq++, fachId, titel, date, gew: 1 };
}

describe("tageZwischen / tageBis", () => {
  it("zählt Ganztage, TZ-sicher", () => {
    expect(tageZwischen("2026-07-17", "2026-07-20")).toBe(3);
    expect(tageBis("2026-07-20", HEUTE)).toBe(3);
    expect(tageBis("2026-07-10", HEUTE)).toBe(-7);
    expect(tageBis(HEUTE, HEUTE)).toBe(0);
  });
  it("ungültiges Datum → 0", () => {
    expect(tageZwischen("kaputt", HEUTE)).toBe(0);
  });
});

describe("hausaufgabeStatus", () => {
  it("erledigt schlägt alles", () => {
    expect(hausaufgabeStatus(ha("A", "2026-07-01", true), HEUTE)).toBe("erledigt");
  });
  it("überfällig / heute / offen", () => {
    expect(hausaufgabeStatus(ha("A", "2026-07-10"), HEUTE)).toBe("ueberfaellig");
    expect(hausaufgabeStatus(ha("B", HEUTE), HEUTE)).toBe("heute");
    expect(hausaufgabeStatus(ha("C", "2026-07-25"), HEUTE)).toBe("offen");
  });
  it("ohne Fälligkeit → offen", () => {
    expect(hausaufgabeStatus(ha("D", ""), HEUTE)).toBe("offen");
  });
});

describe("sortiereHausaufgaben", () => {
  const list = [ha("Zebra", "2026-07-25"), ha("Alpha", "2026-07-10"), ha("Mango", HEUTE)];
  it("nach Fälligkeit aufsteigend", () => {
    expect(sortiereHausaufgaben(list, "faellig", "auf", HEUTE).map((h) => h.titel)).toEqual(["Alpha", "Mango", "Zebra"]);
  });
  it("nach Titel absteigend", () => {
    expect(sortiereHausaufgaben(list, "titel", "ab", HEUTE).map((h) => h.titel)).toEqual(["Zebra", "Mango", "Alpha"]);
  });
  it("nach Status: überfällig zuerst", () => {
    expect(sortiereHausaufgaben(list, "status", "auf", HEUTE)[0].titel).toBe("Alpha");
  });
  it("mutiert das Original nicht", () => {
    const kopie = [...list];
    sortiereHausaufgaben(list, "titel", "auf", HEUTE);
    expect(list).toEqual(kopie);
  });
});

describe("filtereHausaufgaben", () => {
  const list = [ha("Mathe-Blatt", "2026-07-10", false, "m"), ha("Deutsch-Aufsatz", "2026-07-25", false, "d"), ha("Alt", "2026-07-01", true, "m")];
  it("nach Fach", () => {
    expect(filtereHausaufgaben(list, { fachId: "m" }, HEUTE).length).toBe(2);
  });
  it("nur offen", () => {
    expect(filtereHausaufgaben(list, { nurOffen: true }, HEUTE).length).toBe(2);
  });
  it("nach Status überfällig", () => {
    expect(filtereHausaufgaben(list, { status: "ueberfaellig" }, HEUTE).map((h) => h.titel)).toEqual(["Mathe-Blatt"]);
  });
  it("Suchtext (case-insensitiv)", () => {
    expect(filtereHausaufgaben(list, { suche: "aufsatz" }, HEUTE).length).toBe(1);
  });
});

describe("gruppiereHausaufgabenNachFach / Kennzahlen", () => {
  it("gruppiert nach Fach in Vorkommens-Reihenfolge", () => {
    const g = gruppiereHausaufgabenNachFach([ha("a", HEUTE, false, "m"), ha("b", HEUTE, false, "d"), ha("c", HEUTE, false, "m")]);
    expect(g.map((x) => x.fachId)).toEqual(["m", "d"]);
    expect(g[0].eintraege.length).toBe(2);
  });
  it("Kennzahlen inkl. Erledigt-Quote", () => {
    const k = hausaufgabenKennzahlen([ha("a", "2026-07-10"), ha("b", HEUTE), ha("c", "2026-07-25"), ha("d", "2026-07-01", true)], HEUTE);
    expect(k).toEqual({ gesamt: 4, offen: 1, ueberfaellig: 1, heute: 1, erledigt: 1, quote: 25 });
  });
  it("leere Liste → Quote 0", () => {
    expect(hausaufgabenKennzahlen([], HEUTE).quote).toBe(0);
  });
});

describe("pruefungBucket / Board", () => {
  it("ordnet in Zeit-Eimer ein", () => {
    expect(pruefungBucket(pr("A", "2026-07-10"), HEUTE)).toBe("vorbei");
    expect(pruefungBucket(pr("B", HEUTE), HEUTE)).toBe("heute");
    expect(pruefungBucket(pr("C", "2026-07-22"), HEUTE)).toBe("woche"); // +5 Tage
    expect(pruefungBucket(pr("D", "2026-08-01"), HEUTE)).toBe("kommende"); // +15
    expect(pruefungBucket(pr("E", "2026-09-01"), HEUTE)).toBe("spaeter");
  });
  it("Board hat feste Spaltenreihenfolge, Einträge nach Datum", () => {
    const board = pruefungenBoard([pr("spät", "2026-09-01"), pr("heute", HEUTE), pr("woche2", "2026-07-23"), pr("woche1", "2026-07-20")], HEUTE);
    expect(board.map((b) => b.bucket)).toEqual(["heute", "woche", "kommende", "spaeter", "vorbei"]);
    expect(board[1].eintraege.map((p) => p.titel)).toEqual(["woche1", "woche2"]);
  });
});

describe("naechstePruefung / wochenlast", () => {
  it("nächste kommende Prüfung", () => {
    const list = [pr("vorbei", "2026-07-01"), pr("bald", "2026-07-20"), pr("später", "2026-08-01")];
    expect(naechstePruefung(list, HEUTE)?.titel).toBe("bald");
  });
  it("keine kommende → null", () => {
    expect(naechstePruefung([pr("alt", "2026-01-01")], HEUTE)).toBeNull();
  });
  it("Wochenlast zählt je Woche, vorbei raus", () => {
    const list = [pr("w0", "2026-07-18"), pr("w0b", "2026-07-20"), pr("w1", "2026-07-25"), pr("w3", "2026-08-08"), pr("alt", "2026-07-01")];
    const wl = wochenlast(list, HEUTE, 4);
    expect(wl.map((x) => x.anzahl)).toEqual([2, 1, 0, 1]);
  });
});

describe("Edge-Cases", () => {
  it("sortiereHausaufgaben nach Fach nutzt die fachNamen-Zuordnung", () => {
    // Gleiche Fälligkeit → nur die Fach-Namen entscheiden die Reihenfolge.
    const list = [ha("A", "2026-07-20", false, "m"), ha("B", "2026-07-20", false, "d")];
    const namen = { m: "Mathe", d: "Deutsch" };
    expect(sortiereHausaufgaben(list, "fach", "auf", HEUTE, namen).map((h) => h.titel)).toEqual(["B", "A"]);
    expect(sortiereHausaufgaben(list, "fach", "ab", HEUTE, namen).map((h) => h.titel)).toEqual(["A", "B"]);
  });
  it("pruefungenBoard mit leerer Liste → alle 5 Spalten, leer", () => {
    const board = pruefungenBoard([], HEUTE);
    expect(board.map((b) => b.bucket)).toEqual(["heute", "woche", "kommende", "spaeter", "vorbei"]);
    expect(board.every((b) => b.eintraege.length === 0)).toBe(true);
  });
});
