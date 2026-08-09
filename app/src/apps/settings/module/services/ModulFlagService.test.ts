import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  isCoreModule,
  moduleVisibility,
  moduleVisibleInNavigation,
  moduleVisibleInSearch,
  resetModuleVisibility,
  setModuleVisibility,
} from "./ModulFlagService";

describe("Module Manager 2031 visibility", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("trennt Navigation, Suche und Deaktivierung", () => {
    expect(setModuleVisibility("timer", "visible")).toBe(true);
    expect(moduleVisibleInNavigation("timer")).toBe(true);
    expect(setModuleVisibility("timer", "searchOnly")).toBe(true);
    expect(moduleVisibleInNavigation("timer")).toBe(false);
    expect(moduleVisibleInSearch("timer")).toBe(true);
    expect(setModuleVisibility("timer", "disabled")).toBe(true);
    expect(moduleVisibleInNavigation("timer")).toBe(false);
    expect(moduleVisibleInSearch("timer")).toBe(false);
  });

  it("schuetzt Kernmodule vor Deaktivierung", () => {
    expect(isCoreModule("dashboard")).toBe(true);
    expect(setModuleVisibility("dashboard", "disabled")).toBe(false);
    expect(moduleVisibility("dashboard")).toBe("visible");
  });

  it("migriert alte ausgeblendete Module verlustfrei zu Nur-Suche", () => {
    localStorage.setItem("redOs.moduleFlags", JSON.stringify({ timer: false }));
    expect(moduleVisibility("timer")).toBe("searchOnly");
    expect(moduleVisibleInSearch("timer")).toBe(true);
  });

  it("setzt nur Geraete-Einstellungen zurueck", () => {
    localStorage.setItem("unrelated-user-data", "keep");
    setModuleVisibility("timer", "disabled");
    expect(resetModuleVisibility()).toBe(true);
    expect(moduleVisibility("timer")).toBe("searchOnly");
    expect(localStorage.getItem("unrelated-user-data")).toBe("keep");
  });
});
