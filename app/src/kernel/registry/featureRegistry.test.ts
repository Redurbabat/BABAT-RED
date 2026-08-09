import { describe, expect, it } from "vitest";
import { DOMAINS } from "../../registry/navigationRegistry";
import { domainRegistry } from "./domainRegistry";
import { featureForTab, featureRegistry } from "./featureRegistry";

describe("Registry V3 feature inventory", () => {
  it("enthaelt jedes Legacy-Modul genau einmal", () => {
    const legacyTabs = DOMAINS.flatMap((domain) => domain.module.map((module) => module.tab));
    expect(featureRegistry).toHaveLength(legacyTabs.length);
    expect(new Set(featureRegistry.map((feature) => feature.id)).size).toBe(featureRegistry.length);
    expect(new Set(featureRegistry.map((feature) => feature.legacyTab))).toEqual(new Set(legacyTabs));
  });

  it("verweist nur auf vorhandene Apps und Bereiche", () => {
    for (const feature of featureRegistry) {
      const domain = domainRegistry[feature.domainId];
      expect(domain).toBeDefined();
      expect(domain.sections.some((section) => section.id === feature.sectionId)).toBe(true);
    }
  });

  it("klassifiziert private Kernbereiche restriktiv", () => {
    expect(featureForTab("passwort")?.privacy).toEqual(expect.arrayContaining(["private", "neverAi", "neverCloud"]));
    expect(featureForTab("intima")?.privacy).toEqual(expect.arrayContaining(["neverAi", "neverCloud"]));
    expect(featureForTab("finance")?.privacy).toContain("sensitive");
  });
});
