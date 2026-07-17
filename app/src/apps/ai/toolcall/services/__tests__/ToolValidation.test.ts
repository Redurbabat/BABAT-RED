import { describe, expect, it } from "vitest";
import { validiereArgs, normalisiereZahl } from "../ToolValidation";
import { WERKZEUG_BUCHUNG_ERFASSEN, WERKZEUG_TODO_ANLEGEN } from "../ToolSchema";
import { planeToolAktion } from "../ToolExecutor";
import type { RedToolCall } from "../ToolSchema";

const call = (name: string, args: Record<string, unknown>): RedToolCall => ({ id: "t", name, args });

describe("validiereArgs (schema-getrieben)", () => {
  it("meldet fehlende Pflichtfelder", () => {
    const p = validiereArgs(WERKZEUG_TODO_ANLEGEN, {});
    expect(p.join(" ")).toMatch(/text/);
  });

  it("meldet ungültige enum-Werte (Buchungs-typ)", () => {
    const p = validiereArgs(WERKZEUG_BUCHUNG_ERFASSEN, { betrag: 10, typ: "irgendwas", kategorie: "X" });
    expect(p.join(" ")).toMatch(/typ/);
  });

  it("akzeptiert gültige Argumente (keine Probleme)", () => {
    expect(validiereArgs(WERKZEUG_BUCHUNG_ERFASSEN, { betrag: 10, typ: "ein", kategorie: "Lohn" })).toEqual([]);
  });

  it("meldet nicht-numerische Zahlenfelder", () => {
    const p = validiereArgs(WERKZEUG_BUCHUNG_ERFASSEN, { betrag: "abc", typ: "aus", kategorie: "X" });
    expect(p.join(" ")).toMatch(/Zahl/);
  });

  it("blockiert KEIN ungültiges OPTIONALES enum (prio) — Executor defaultet es sicher", () => {
    const p = validiereArgs(WERKZEUG_TODO_ANLEGEN, { text: "x", prio: "urgent" });
    expect(p).toEqual([]);
  });
});

describe("normalisiereZahl (robuster Zahlen-Parser)", () => {
  it("Schweizer Apostroph-Tausender + Punkt-Dezimal", () => {
    expect(normalisiereZahl("1'234.50")).toBe(1234.5);
  });
  it("Deutsches Format (Punkt-Tausender, Komma-Dezimal)", () => {
    expect(normalisiereZahl("1.234,56")).toBe(1234.56);
  });
  it("einfaches Komma-Dezimal", () => {
    expect(normalisiereZahl("1,5")).toBe(1.5);
  });
  it("Währungssymbol/Text wird ignoriert", () => {
    expect(normalisiereZahl("CHF 12.90")).toBe(12.9);
  });
  it("Zahl bleibt Zahl, Unsinn wird NaN", () => {
    expect(normalisiereZahl(42)).toBe(42);
    expect(Number.isNaN(normalisiereZahl("abc"))).toBe(true);
  });
});

describe("planeToolAktion nutzt die Schema-Validierung", () => {
  it("blockiert eine Buchung mit ungültigem typ (statt sie still als Ausgabe zu verbuchen)", () => {
    const a = planeToolAktion(call("buchung_erfassen", { betrag: 50, typ: "Einnahme", kategorie: "Lohn" }));
    // betrag ist gültig -> der Schema-Fehler (typ) muss die Aktion blockieren
    expect(a!.fehler).toBeTruthy();
    expect(a!.fehler).toMatch(/typ/);
  });

  it("lässt eine gültige Buchung durch (kein Fehler)", () => {
    const a = planeToolAktion(call("buchung_erfassen", { betrag: 50, typ: "ein", kategorie: "Lohn" }));
    expect(a!.fehler).toBeUndefined();
  });
});
