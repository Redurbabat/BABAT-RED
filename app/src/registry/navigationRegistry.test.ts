import { describe, expect, it } from "vitest";
import { MODULES } from "./moduleRegistry";
import { featureCatalog } from "../kernel/registry/featureCatalog";
import { createDefaultDB } from "../database/schema";
import { DOMAINS, alleTabsMitMeta, domainHome, domainVonTab } from "./navigationRegistry";

describe("legacy navigation adapter", () => {
  it("preserves all catalog metadata and module ordering", () => {
    expect(DOMAINS.map(({ module, ...domain }) => ({
      ...domain, module: module.map(({ badge: _badge, ...entry }) => entry),
    }))).toEqual(featureCatalog);
    for (const domain of DOMAINS) {
      expect(domain.module.some(({ tab }) => tab === domainHome(domain))).toBe(true);
      for (const entry of domain.module) {
        expect(domainVonTab(entry.tab).id).toBe(domain.id);
        expect(alleTabsMitMeta()[entry.tab]).toEqual(entry);
      }
    }
  });

  it("retains backup and overdue homework badges", () => {
    expect(alleTabsMitMeta().denknetz?.badge).toBeTypeOf("function");
    const db = createDefaultDB();
    expect(alleTabsMitMeta().settings?.badge?.(db)).toBe(1);
    db.settings.lastBackup = new Date().toISOString();
    expect(alleTabsMitMeta().settings?.badge?.(db)).toBe(0);
    db.hausaufgaben = [
      { id: "a", fachId: "f", titel: "Test", faellig: "2000-01-01", done: false },
      { id: "b", fachId: "f", titel: "Test", faellig: "2000-01-01", done: true },
    ];
    expect(alleTabsMitMeta().schuleelektro?.badge?.(db)).toBe(1);
  });
});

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
