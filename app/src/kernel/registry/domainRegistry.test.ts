import { describe, expect, it } from "vitest";
import { domainRegistry, launcherDomains, legacyDomainToDomain, primaryMobileNavigation } from "./domainRegistry";

describe("RED Registry V3 domains", () => {
  it("definiert exakt fünf mobile Hauptziele in der verbindlichen Reihenfolge", () => {
    expect(primaryMobileNavigation.map((item) => item.id)).toEqual(["home", "time", "knowledge", "health", "more"]);
  });

  it("ordnet jede bestehende Hauptdomäne genau einer 2031-Domäne zu", () => {
    expect(Object.keys(legacyDomainToDomain).sort()).toEqual([
      "ai", "brain", "calendar", "documents", "finance", "health", "home",
      "learning", "projects", "settings", "tools", "universe",
    ]);
  });

  it("verwendet eindeutige kanonische Routen und Bereichsfarben", () => {
    const domains = Object.values(domainRegistry);
    expect(domains).toHaveLength(11);
    expect(new Set(domains.map((domain) => domain.route)).size).toBe(domains.length);
    expect(domains.every((domain) => /^#[0-9a-f]{6}$/i.test(domain.accent))).toBe(true);
  });

  it("zeigt Mehr als kompakten Launcher und nicht als Liste aller Legacy-Module", () => {
    expect(launcherDomains.map((domain) => domain.id)).toEqual(["finance", "projects", "files", "universe", "ai", "tools"]);
    expect(launcherDomains.every((domain) => domain.legacyDomainIds.length <= 1)).toBe(true);
  });

  it("behandelt Werkzeuge als eigene App und nicht als System-Unterbereich", () => {
    expect(domainRegistry.tools.legacyDomainIds).toEqual(["tools"]);
    expect(domainRegistry.system.legacyDomainIds).toEqual(["settings"]);
    expect(domainRegistry.tools.sections.map((section) => section.id)).toEqual([
      "overview", "calculate", "engineering", "textCode", "everyday", "audio", "web", "games",
    ]);
  });
});
