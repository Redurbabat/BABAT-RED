import { describe, expect, it } from "vitest";
import { MODULES } from "./moduleRegistry";
import { DOMAINS, domainHome, domainVonTab } from "./navigationRegistry";

describe("RED OS domain navigation", () => {
  it("maps every domain home to a renderable module", () => {
    for (const domain of DOMAINS) {
      const home = domainHome(domain);
      expect(MODULES[home], `${domain.id} is missing its home module`).toBeTypeOf("function");
      expect(domainVonTab(home).id).toBe(domain.id);
    }
  });

  it("keeps domain and visible module identifiers unique", () => {
    expect(new Set(DOMAINS.map((domain) => domain.id)).size).toBe(DOMAINS.length);

    for (const domain of DOMAINS) {
      const tabs = domain.module.map((module) => module.tab);
      expect(new Set(tabs).size, `${domain.id} contains duplicate tabs`).toBe(tabs.length);
      expect(domain.module.some((module) => !module.versteckt)).toBe(true);
    }
  });
});
