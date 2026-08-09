import { describe, expect, it } from "vitest";
import { domainRegistry, launcherDomains, legacyDomainToDomain, primaryMobileNavigation } from "./domainRegistry";

describe("RED Registry V2", () => {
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
    expect(new Set(domains.map((domain) => domain.route)).size).toBe(domains.length);
    expect(domains.every((domain) => /^#[0-9a-f]{6}$/i.test(domain.accent))).toBe(true);
  });

  it("zeigt Mehr als kompakten Launcher und nicht als Liste aller Legacy-Module", () => {
    expect(launcherDomains.map((domain) => domain.id)).toEqual(["finance", "projects", "files", "universe", "ai"]);
    expect(launcherDomains.every((domain) => domain.legacyDomainIds.length <= 1)).toBe(true);
  });
});
