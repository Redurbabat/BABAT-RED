import { describe, it, expect } from "vitest";
import {
  todoStatus, sortiereTodos, filtereTodos, gruppiereTodosNachPrio, todoKennzahlen,
  PRIO_RANG, type TodoPrio,
} from "./TodoAnsicht";
import type { TodoEintrag } from "../../../../database/schema";

let seq = 0;
function td(text: string, prio: TodoPrio, done = false): TodoEintrag {
  return { id: "t" + seq++, text, done, prio };
}

describe("todoStatus", () => {
  it("leitet aus done ab", () => {
    expect(todoStatus(td("A", "hoch", true))).toBe("erledigt");
    expect(todoStatus(td("B", "hoch", false))).toBe("offen");
  });
});

describe("PRIO_RANG", () => {
  it("hoch schlaegt mittel schlaegt niedrig", () => {
    expect(PRIO_RANG.hoch).toBeLessThan(PRIO_RANG.mittel);
    expect(PRIO_RANG.mittel).toBeLessThan(PRIO_RANG.niedrig);
  });
});

describe("sortiereTodos", () => {
  const list = [td("Zebra", "niedrig"), td("Alpha", "hoch"), td("Mango", "mittel")];
  it("nach Prioritaet aufsteigend (hoch zuerst)", () => {
    expect(sortiereTodos(list, "prio", "auf").map((t) => t.text)).toEqual(["Alpha", "Mango", "Zebra"]);
  });
  it("nach Text absteigend", () => {
    expect(sortiereTodos(list, "text", "ab").map((t) => t.text)).toEqual(["Zebra", "Mango", "Alpha"]);
  });
  it("nach Status: offen vor erledigt", () => {
    const l2 = [td("A", "hoch", true), td("B", "hoch", false)];
    expect(sortiereTodos(l2, "status", "auf").map((t) => t.text)).toEqual(["B", "A"]);
  });
  it("mutiert das Original nicht", () => {
    const kopie = [...list];
    sortiereTodos(list, "text", "auf");
    expect(list).toEqual(kopie);
  });
});

describe("filtereTodos", () => {
  const list = [td("Mathe lernen", "hoch"), td("Deutsch Aufsatz", "mittel"), td("Alt erledigt", "niedrig", true)];
  it("nach Prioritaet", () => {
    expect(filtereTodos(list, { prio: "hoch" }).map((t) => t.text)).toEqual(["Mathe lernen"]);
  });
  it("nach Status offen", () => {
    expect(filtereTodos(list, { status: "offen" }).length).toBe(2);
  });
  it("nach Status erledigt", () => {
    expect(filtereTodos(list, { status: "erledigt" }).map((t) => t.text)).toEqual(["Alt erledigt"]);
  });
  it("Suchtext (case-insensitiv)", () => {
    expect(filtereTodos(list, { suche: "AUFSATZ" }).length).toBe(1);
  });
  it("leerer Suchtext filtert nicht", () => {
    expect(filtereTodos(list, { suche: "  " }).length).toBe(3);
  });
});

describe("gruppiereTodosNachPrio", () => {
  it("feste Reihenfolge hoch -> mittel -> niedrig", () => {
    const g = gruppiereTodosNachPrio([td("a", "mittel"), td("b", "hoch"), td("c", "mittel"), td("d", "niedrig")]);
    expect(g.map((x) => x.prio)).toEqual(["hoch", "mittel", "niedrig"]);
    expect(g[1].eintraege.map((t) => t.text)).toEqual(["a", "c"]);
  });
  it("leere Gruppen entfallen", () => {
    const g = gruppiereTodosNachPrio([td("x", "hoch"), td("y", "hoch")]);
    expect(g.map((x) => x.prio)).toEqual(["hoch"]);
    expect(g[0].eintraege.length).toBe(2);
  });
  it("leere Liste -> keine Gruppen", () => {
    expect(gruppiereTodosNachPrio([])).toEqual([]);
  });
});

describe("todoKennzahlen", () => {
  it("zaehlt Status und Prioritaeten inkl. Quote", () => {
    const k = todoKennzahlen([td("a", "hoch"), td("b", "mittel"), td("c", "niedrig"), td("d", "hoch", true)]);
    expect(k).toEqual({ gesamt: 4, offen: 3, erledigt: 1, hoch: 2, mittel: 1, niedrig: 1, quote: 25 });
  });
  it("leere Liste -> Quote 0", () => {
    expect(todoKennzahlen([])).toEqual({ gesamt: 0, offen: 0, erledigt: 0, hoch: 0, mittel: 0, niedrig: 0, quote: 0 });
  });
});
