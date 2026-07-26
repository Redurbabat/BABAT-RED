import { beforeEach, describe, expect, it } from "vitest";
import { CATEGORY_FILTER_KEY, ladeKategorieFilter, speichereKategorieFilter } from "./kategorieFilter";

/* Welle 12: Der persistierte Kalender-Kategorie-Filter merkt sich zusätzlich,
 * welche Kategorien beim Speichern BEKANNT waren — damit frisch angelegte
 * Kategorien (Fitness-Brücken!) nicht still im Teilfilter verschwinden. */

describe("kategorieFilter", () => {
  beforeEach(() => localStorage.removeItem(CATEGORY_FILTER_KEY));

  it("liefert null-Filter ohne gespeicherten Eintrag", () => {
    const s = ladeKategorieFilter();
    expect(s.filter).toBeNull();
    expect(s.bekannt.size).toBe(0);
  });

  it("liest das Alt-Format (reines Id-Array) weiter — als legacy markiert", () => {
    localStorage.setItem(CATEGORY_FILTER_KEY, JSON.stringify(["k1", "k3"]));
    const s = ladeKategorieFilter();
    expect([...(s.filter ?? [])].sort()).toEqual(["k1", "k3"]);
    expect([...s.bekannt].sort()).toEqual(["k1", "k3"]);
    expect(s.legacy).toBe(true);
  });

  it("liest das Neu-Format {aktiv, bekannt} — abgewählte bleiben bekannt, kein legacy", () => {
    localStorage.setItem(CATEGORY_FILTER_KEY, JSON.stringify({ aktiv: ["k1"], bekannt: ["k1", "k2"] }));
    const s = ladeKategorieFilter();
    expect([...(s.filter ?? [])]).toEqual(["k1"]);
    expect(s.bekannt.has("k2")).toBe(true);
    expect(s.legacy).toBe(false);
  });

  it("Roundtrip: speichere schreibt Neu-Format, null räumt den Eintrag weg", () => {
    speichereKategorieFilter(new Set(["k2"]), new Set(["k1", "k2"]));
    expect(JSON.parse(localStorage.getItem(CATEGORY_FILTER_KEY) || "")).toEqual({ aktiv: ["k2"], bekannt: ["k1", "k2"] });
    speichereKategorieFilter(null, new Set(["k1"]));
    expect(localStorage.getItem(CATEGORY_FILTER_KEY)).toBeNull();
  });

  it("kaputtes JSON fällt sicher auf alle-sichtbar zurück", () => {
    localStorage.setItem(CATEGORY_FILTER_KEY, "{kaputt");
    const s = ladeKategorieFilter();
    expect(s.filter).toBeNull();
    expect(s.bekannt.size).toBe(0);
  });
});
