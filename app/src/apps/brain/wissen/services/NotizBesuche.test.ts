import { describe, it, expect, beforeEach } from "vitest";
import { merkeBesuch, leseBesuche, maxBesuch } from "./NotizBesuche";

/* Notiz-Besuche speisen die Graph-Heatmap (localStorage, nie DB). */

beforeEach(() => localStorage.removeItem("redOs.notizBesuche"));

describe("Notiz-Besuche", () => {
  it("zählt Besuche je Notiz hoch", () => {
    merkeBesuch("n1");
    merkeBesuch("n1");
    merkeBesuch("n2");
    const b = leseBesuche();
    expect(b.n1).toBe(2);
    expect(b.n2).toBe(1);
  });

  it("ignoriert leere IDs", () => {
    merkeBesuch("");
    expect(leseBesuche()).toEqual({});
  });

  it("liefert die höchste Besuchszahl für die Normierung", () => {
    merkeBesuch("a"); merkeBesuch("a"); merkeBesuch("a");
    merkeBesuch("b");
    expect(maxBesuch(leseBesuche())).toBe(3);
  });
});
