import { describe, it, expect } from "vitest";
import type { DB, RedOs } from "../../../../database/schema";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { lernMomentum, wochentagVerteilung, besterWochentag } from "./LernTrendService";

/* Unit-Tests fuer Momentum und Wochentag-Rhythmus (rein abgeleitet). */

const TAG = 86400000;
// Fixes "heute": Montag, 15. Juni 2026 (deterministisch fuer Wochentags-Mapping).
const FIX = new Date(2026, 5, 15, 12, 0, 0);
// Tages-Schluessel fuer `off` Tage vor FIX (gleiche iso()-Basis wie der Service).
const key = (off: number): string => iso(new Date(FIX.getTime() - off * TAG));

function dbMit(fn: (r: RedOs) => void): DB {
  const r = createDefaultRedOs();
  fn(r);
  const d = createDefaultDB();
  d.redOs = r;
  return d;
}

/* ============================================================ */
describe("lernMomentum", () => {
  it("leere DB: alle Werte 0 und Richtung gleich", () => {
    expect(lernMomentum(createDefaultDB(), FIX)).toEqual({
      letzte7: 0, davor7: 0, differenz: 0, prozent: 0, richtung: "gleich", aktiveTage7: 0,
    });
  });

  it("vergleicht die letzten 7 Tage mit den 7 Tagen davor (fallend)", () => {
    const d = dbMit((r) => { r.lernAktivitaet = { [key(0)]: 5, [key(2)]: 3, [key(8)]: 4, [key(10)]: 6 }; });
    const m = lernMomentum(d, FIX);
    expect(m.letzte7).toBe(8);   // 5 + 3 (Tage 0 und 2)
    expect(m.davor7).toBe(10);   // 4 + 6 (Tage 8 und 10)
    expect(m.differenz).toBe(-2);
    expect(m.prozent).toBe(-20); // round(-2 / 10 * 100)
    expect(m.richtung).toBe("runter");
    expect(m.aktiveTage7).toBe(2);
  });

  it("Prozent = 100, wenn davor keine Aktivitaet war, jetzt aber schon", () => {
    const d = dbMit((r) => { r.lernAktivitaet = { [key(0)]: 4, [key(3)]: 2 }; });
    const m = lernMomentum(d, FIX);
    expect(m.davor7).toBe(0);
    expect(m.letzte7).toBe(6);
    expect(m.prozent).toBe(100);
    expect(m.richtung).toBe("hoch");
    expect(m.aktiveTage7).toBe(2);
  });

  it("Richtung gleich, wenn beide Fenster identisch sind", () => {
    const d = dbMit((r) => { r.lernAktivitaet = { [key(1)]: 5, [key(8)]: 5 }; });
    const m = lernMomentum(d, FIX);
    expect(m.letzte7).toBe(5);
    expect(m.davor7).toBe(5);
    expect(m.differenz).toBe(0);
    expect(m.prozent).toBe(0);
    expect(m.richtung).toBe("gleich");
  });

  it("rechnet Quiz-Verlauf und Karten-Aktivitaet zusammen", () => {
    const d = dbMit((r) => {
      r.lernAktivitaet = { [key(0)]: 2 };
      r.quizVerlauf = [{ id: "q1", fachId: "f", datum: key(1), richtig: 3, gesamt: 5 }];
    });
    const m = lernMomentum(d, FIX);
    // Karten 2 (Tag 0) + Quiz max(1, gesamt=5)=5 (Tag 1) = 7 in den letzten 7 Tagen
    expect(m.letzte7).toBe(7);
    expect(m.aktiveTage7).toBe(2);
  });
});

/* ============================================================ */
describe("wochentagVerteilung", () => {
  it("leere DB: sieben Tage Mo..So mit Wert 0", () => {
    const v = wochentagVerteilung(createDefaultDB(), 84, FIX);
    expect(v).toHaveLength(7);
    expect(v.map((w) => w.kurz)).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
    expect(v.map((w) => w.name)).toEqual(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
    expect(v.map((w) => w.tag)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(v.every((w) => w.wert === 0 && w.prozent === 0)).toBe(true);
  });

  it("verteilt Aktivitaet auf Wochentage und skaliert Prozent auf den Spitzentag", () => {
    // FIX = Montag: off0 = Mo, off6 = Di, off5 = Mi (im 7-Tage-Fenster)
    const d = dbMit((r) => { r.lernAktivitaet = { [key(0)]: 10, [key(6)]: 4, [key(5)]: 2 }; });
    const v = wochentagVerteilung(d, 7, FIX);
    const byKurz = Object.fromEntries(v.map((w) => [w.kurz, w]));
    expect(byKurz["Mo"].wert).toBe(10);
    expect(byKurz["Di"].wert).toBe(4);
    expect(byKurz["Mi"].wert).toBe(2);
    expect(byKurz["Mo"].prozent).toBe(100); // Spitzentag
    expect(byKurz["Di"].prozent).toBe(40);  // round(4 / 10 * 100)
    expect(byKurz["Mi"].prozent).toBe(20);
    expect(byKurz["Do"].wert).toBe(0);
  });
});

/* ============================================================ */
describe("besterWochentag", () => {
  it("null bei komplett leerer Verteilung", () => {
    const leer = wochentagVerteilung(createDefaultDB(), 84, FIX);
    expect(besterWochentag(leer)).toBeNull();
  });

  it("liefert den staerksten Tag; bei Gleichstand den frueheren (Mo vor Di)", () => {
    const v: import("./LernTrendService").WochentagWert[] = [
      { tag: 0, kurz: "Mo", name: "Montag", wert: 5, prozent: 100 },
      { tag: 1, kurz: "Di", name: "Dienstag", wert: 5, prozent: 100 },
      { tag: 2, kurz: "Mi", name: "Mittwoch", wert: 2, prozent: 40 },
    ];
    expect(besterWochentag(v)?.tag).toBe(0);
  });

  it("ignoriert Nullwerte und findet das Maximum", () => {
    const v: import("./LernTrendService").WochentagWert[] = [
      { tag: 0, kurz: "Mo", name: "Montag", wert: 0, prozent: 0 },
      { tag: 3, kurz: "Do", name: "Donnerstag", wert: 7, prozent: 100 },
      { tag: 5, kurz: "Sa", name: "Samstag", wert: 3, prozent: 43 },
    ];
    expect(besterWochentag(v)?.kurz).toBe("Do");
  });
});
