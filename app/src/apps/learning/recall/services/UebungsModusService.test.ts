import { describe, it, expect } from "vitest";
import type { Flashcard } from "../../../../database/schema";
import {
  filtereNachReife, zaehleReifeGruppen, kartenSeiten, istGewendet,
} from "./UebungsModusService";

/* Unit-Tests fuer den konfigurierbaren Uebungs-Modus (Lernwerk recall).
 * Getestet werden die REINEN Helfer: Reifegrad-Filter (Partition der fuenf
 * masteryStufen), die Gruppen-Zaehlung und die Abfrage-Richtung. Der
 * FSRS-Kern und masteryStufe selbst werden hier nicht dupliziert. */

function karte(id: string, extra: Partial<Flashcard> = {}): Flashcard {
  return { id, fachId: "f1", front: "F-" + id, back: "B-" + id, ...extra };
}

/* Je eine Karte pro masteryStufe (abgeleitet aus RecallAnalytik.masteryStufe):
 *   neu       — nie geuebt (kein fsrsWdh / srsWdh)
 *   lernend   — effektive Stabilitaet < 7
 *   jung      — 7 <= S < 21
 *   reif      — 21 <= S < 100
 *   gefestigt — S >= 100
 * Gruppe "lernend" fasst lernend + jung, Gruppe "gefestigt" fasst reif + gefestigt. */
const NEU = karte("neu");
const LERNEND = karte("lernend", { fsrsS: 3, fsrsWdh: 1 });
const JUNG = karte("jung", { fsrsS: 10, fsrsWdh: 1 });
const REIF = karte("reif", { fsrsS: 50, fsrsWdh: 1 });
const GEFESTIGT = karte("gefestigt", { fsrsS: 200, fsrsWdh: 1 });
const ALLE = [NEU, LERNEND, JUNG, REIF, GEFESTIGT];

const ids = (l: Flashcard[]): string[] => l.map((k) => k.id);

describe("filtereNachReife", () => {
  it("Gruppe neu enthaelt nur nie geuebte Karten", () => {
    expect(ids(filtereNachReife(ALLE, "neu"))).toEqual(["neu"]);
  });
  it("Gruppe lernend fasst lernend + jung zusammen", () => {
    expect(ids(filtereNachReife(ALLE, "lernend"))).toEqual(["lernend", "jung"]);
  });
  it("Gruppe gefestigt fasst reif + gefestigt zusammen", () => {
    expect(ids(filtereNachReife(ALLE, "gefestigt"))).toEqual(["reif", "gefestigt"]);
  });
  it("Gruppe alle gibt eine Kopie mit gleichem Inhalt zurueck", () => {
    const erg = filtereNachReife(ALLE, "alle");
    expect(ids(erg)).toEqual(ids(ALLE));
    expect(erg).not.toBe(ALLE);
  });
  it("veraendert die Eingabe-Liste nicht", () => {
    const vorher = ids(ALLE);
    filtereNachReife(ALLE, "gefestigt");
    expect(ids(ALLE)).toEqual(vorher);
  });
  it("leere Eingabe ergibt fuer jede Sach-Gruppe eine leere Liste", () => {
    expect(filtereNachReife([], "neu")).toEqual([]);
    expect(filtereNachReife([], "lernend")).toEqual([]);
    expect(filtereNachReife([], "gefestigt")).toEqual([]);
  });
  it("stuft reine SM-2-Karten ueber ihr Intervall ein (nicht als neu)", () => {
    // fsrs-Felder fehlen, aber srsWdh > 0 → masteryStufe nutzt srsIntervall.
    const sm = karte("sm", { srsWdh: 2, srsIntervall: 50 }); // S=50 → reif → Gruppe gefestigt
    expect(ids(filtereNachReife([sm], "gefestigt"))).toEqual(["sm"]);
    expect(filtereNachReife([sm], "neu")).toEqual([]);
    expect(filtereNachReife([sm], "lernend")).toEqual([]);
  });
});

describe("zaehleReifeGruppen", () => {
  it("zaehlt je Gruppe korrekt", () => {
    const z = zaehleReifeGruppen(ALLE);
    expect(z.alle).toBe(5);
    expect(z.neu).toBe(1);
    expect(z.lernend).toBe(2);
    expect(z.gefestigt).toBe(2);
  });
  it("neu + lernend + gefestigt ergeben alle (echte Partition)", () => {
    const z = zaehleReifeGruppen(ALLE);
    expect(z.neu + z.lernend + z.gefestigt).toBe(z.alle);
  });
  it("leere Liste ergibt ueberall 0", () => {
    expect(zaehleReifeGruppen([])).toEqual({ alle: 0, neu: 0, lernend: 0, gefestigt: 0 });
  });
});

describe("kartenSeiten / istGewendet", () => {
  const k = karte("x"); // front "F-x", back "B-x"

  it("vorn zeigt die Vorderseite als Frage, nicht gewendet", () => {
    expect(kartenSeiten(k, "vorn")).toEqual({ frage: "F-x", antwort: "B-x", gewendet: false });
    expect(istGewendet(k, "vorn")).toBe(false);
  });
  it("hinten dreht Vorder- und Rueckseite um", () => {
    expect(kartenSeiten(k, "hinten")).toEqual({ frage: "B-x", antwort: "F-x", gewendet: true });
    expect(istGewendet(k, "hinten")).toBe(true);
  });
  it("gemischt ist deterministisch je Karte und Seed", () => {
    // hashId("a0") = 3055 (ungerade) -> gewendet; hashId("b0") = 3086 (gerade) -> nicht gewendet
    expect(istGewendet(karte("a"), "gemischt", 0)).toBe(true);
    expect(istGewendet(karte("b"), "gemischt", 0)).toBe(false);
    expect(kartenSeiten(karte("a"), "gemischt", 0)).toEqual({ frage: "B-a", antwort: "F-a", gewendet: true });
  });
  it("gemischt liefert bei gleichem Seed stets dasselbe Ergebnis", () => {
    const a = istGewendet(karte("frage-42"), "gemischt", 7);
    const b = istGewendet(karte("frage-42"), "gemischt", 7);
    expect(a).toBe(b);
  });
});
