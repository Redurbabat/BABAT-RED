import { describe, expect, it } from "vitest";
import { groupOverviewModules, uniqueOverviewModules } from "./overviewModules";

describe("Bereichsmodul-Gruppen", () => {
  it("entfernt doppelte Tabs und Namen", () => {
    const modules = uniqueOverviewModules([
      { tab: "a", label: "Plan" }, { tab: "a", label: "Anders" }, { tab: "b", label: "plan" },
    ]);
    expect(modules).toEqual([{ tab: "a", label: "Plan" }]);
  });

  it("zeigt höchstens vier Gruppen", () => {
    const modules = Array.from({ length: 8 }, (_, index) => ({ tab: `m${index}`, label: `Modul ${index}`, group: `Gruppe ${index}` }));
    expect(groupOverviewModules(modules)).toHaveLength(4);
  });

  it("trennt lange ungruppierte Listen in Kern und Weitere", () => {
    const modules = Array.from({ length: 6 }, (_, index) => ({ tab: `m${index}`, label: `Modul ${index}` }));
    expect(groupOverviewModules(modules).map((group) => group.label)).toEqual(["Kernmodule", "Weitere Module"]);
  });
});
