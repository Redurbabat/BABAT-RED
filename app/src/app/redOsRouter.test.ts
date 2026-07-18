import { describe, expect, it } from "vitest";
import { DOMAINS } from "../registry/navigationRegistry";
import { SPACES } from "../registry/spaceRegistry";
import { parseRedRoute, routeForTab, routeHash } from "./redOsRouter";

describe("RED OS route registry", () => {
  it("keeps every space home route reachable", () => {
    for (const space of SPACES) {
      expect(parseRedRoute(`#/${space.id}`), `space ${space.id}`).toEqual({
        space: space.id,
        tab: space.tab,
      });
    }
  });

  it("keeps every domain module reachable through a direct route", () => {
    for (const domain of DOMAINS) {
      for (const module of domain.module) {
        expect(parseRedRoute(`#/${module.tab}`), `${domain.id}/${module.tab}`).not.toBeNull();
      }
    }
  });

  it("round-trips every registered domain module", () => {
    for (const domain of DOMAINS) {
      for (const module of domain.module) {
        const route = routeForTab(module.tab);
        expect(parseRedRoute(routeHash(route)), module.tab).toEqual(route);
      }
    }
  });

  it("rejects unknown routes", () => {
    expect(parseRedRoute("#/does-not-exist")).toBeNull();
  });
});
