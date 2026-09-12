import { describe, expect, it } from "vitest";
import { domainRegistry, type DomainId } from "../../kernel/registry/domainRegistry";
import { groupForDomain, navigationGroups, NAVIGATION_GROUPS } from "./navigationGroups";

describe("navigationGroups", () => {
  it("ordnet jede Produkt-Domäne genau einer Gruppe zu", () => {
    const zugeordnet = NAVIGATION_GROUPS.flatMap((group) => group.domainIds);
    const alle = Object.keys(domainRegistry) as DomainId[];
    expect([...zugeordnet].sort()).toEqual([...alle].sort());
    expect(new Set(zugeordnet).size).toBe(zugeordnet.length);
  });

  it("löst Domänen in Anzeigereihenfolge auf", () => {
    const gruppen = navigationGroups();
    expect(gruppen[0]?.domains[0]?.id).toBe("home");
    expect(gruppen.flatMap((group) => group.domains)).toHaveLength(Object.keys(domainRegistry).length);
  });

  it("findet die Gruppe einer Domäne", () => {
    expect(groupForDomain("health")?.id).toBe("leben");
    expect(groupForDomain("system")?.id).toBe("system");
  });
});
