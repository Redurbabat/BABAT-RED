import { afterEach, describe, expect, it, vi } from "vitest";
import { GRAPH_TRAUM_KEY, graphTraumFaktor, leseGraphTraum } from "./graphTraum";
import { GRAPH_ICONS_KEY, leseGraphIcons } from "./graphIcons";
afterEach(() => { vi.restoreAllMocks(); localStorage.removeItem(GRAPH_TRAUM_KEY); localStorage.removeItem(GRAPH_ICONS_KEY); });
describe("optionaler Graph-Traum-Modus", () => {
  it("ist standardmässig aus und versteht nur den alten expliziten An-Wert", () => {
    localStorage.removeItem(GRAPH_TRAUM_KEY); expect(leseGraphTraum()).toBe(false);
    localStorage.setItem(GRAPH_TRAUM_KEY, "true"); expect(leseGraphTraum()).toBe(false);
    localStorage.setItem(GRAPH_TRAUM_KEY, "1"); expect(leseGraphTraum()).toBe(true);
  });
  it("bleibt bei gesperrtem Speicher aus", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("denied"); });
    expect(leseGraphTraum()).toBe(false);
  });
  it("verlangsamt nur vorhandene Bewegung, ohne Pause/reduzierte Bewegung aufzuheben", () => {
    expect(graphTraumFaktor(false)).toBe(1);
    expect(graphTraumFaktor(true)).toBe(.3);
    expect(graphTraumFaktor(true, "rotation")).toBe(.45);
  });
  it("schaltet zusätzliche Knoten-Icons nur ausdrücklich zu; vorhandene Titel bleiben unverändert", () => {
    expect(leseGraphIcons()).toBe(false);
    localStorage.setItem(GRAPH_ICONS_KEY, "1"); expect(leseGraphIcons()).toBe(true);
    localStorage.setItem(GRAPH_ICONS_KEY, "0"); expect(leseGraphIcons()).toBe(false);
  });
});
